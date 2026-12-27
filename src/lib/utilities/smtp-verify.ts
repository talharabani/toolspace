import net from "node:net";

export type SmtpMailboxStatus =
  | "verified"
  | "not_found"
  | "catch_all"
  | "deferred"
  | "blocked";

export interface SmtpMailboxResult {
  mailboxStatus: SmtpMailboxStatus;
  smtpCode?: number;
  detail: string;
}

const MAJOR_PROVIDERS_NO_CATCHALL = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "ymail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
]);

export function validateProviderLocalPart(
  localPart: string,
  domain: string
): string | null {
  const cleanDomain = domain.toLowerCase();
  if (cleanDomain === "gmail.com" || cleanDomain === "googlemail.com") {
    const base = localPart.split("+")[0] ?? "";
    if (base.length < 6 || base.length > 30) {
      return "Gmail usernames must be between 6 and 30 characters";
    }
    if (base.startsWith(".") || base.endsWith(".") || base.includes("..")) {
      return "Gmail username has invalid leading, trailing, or consecutive dots";
    }
    if (!/^[a-zA-Z0-9.]+$/.test(base)) {
      return "Gmail username contains unsupported characters";
    }
  }
  return null;
}

export function interpretSmtpReply(
  code: number,
  message: string
): { mailboxStatus: SmtpMailboxStatus; detail: string } {
  const lower = message.toLowerCase();
  if (code === 250 || code === 251) {
    return {
      mailboxStatus: "verified",
      detail: `Mailbox verified via SMTP (${code})`,
    };
  }
  if (
    code === 550 ||
    code === 551 ||
    code === 553 ||
    code === 554 ||
    (code >= 500 &&
      (lower.includes("does not exist") ||
        lower.includes("no such user") ||
        lower.includes("user unknown") ||
        lower.includes("recipient rejected") ||
        lower.includes("5.1.1")))
  ) {
    return {
      mailboxStatus: "not_found",
      detail: `Mailbox does not exist (SMTP ${code} Hard Bounce)`,
    };
  }
  if (code === 421 || code === 450 || code === 451 || code === 452) {
    return {
      mailboxStatus: "deferred",
      detail: `Mail server temporarily deferred check (SMTP ${code})`,
    };
  }
  return {
    mailboxStatus: "deferred",
    detail: `Inconclusive SMTP response (${code})`,
  };
}

function runSmtpCommand(
  socket: net.Socket,
  command: string | null,
  timeoutMs: number
): Promise<{ code: number; message: string }> {
  return new Promise((resolve, reject) => {
    let buffer = "";
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error("SMTP command timeout"));
      }
    }, timeoutMs);

    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const match = line.match(/^(\d{3})([ -])(.*)$/);
        if (match && match[2] === " ") {
          if (!settled) {
            settled = true;
            cleanup();
            resolve({ code: Number(match[1]), message: line });
          }
          return;
        }
      }
    };

    const onError = (err: Error) => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(err);
      }
    };

    const onClose = () => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error("SMTP connection closed"));
      }
    };

    function cleanup() {
      clearTimeout(timer);
      socket.off("data", onData);
      socket.off("error", onError);
      socket.off("close", onClose);
    }

    socket.on("data", onData);
    socket.on("error", onError);
    socket.on("close", onClose);

    if (command !== null) {
      socket.write(`${command}\r\n`);
    }
  });
}

export async function verifySmtpBatchForDomain(
  emails: string[],
  mxHosts: string[],
  domain: string
): Promise<Map<string, SmtpMailboxResult>> {
  const results = new Map<string, SmtpMailboxResult>();
  const host = mxHosts[0];
  if (!host || emails.length === 0) {
    for (const e of emails) {
      results.set(e, {
        mailboxStatus: "blocked",
        detail: "No MX host available for mailbox probe",
      });
    }
    return results;
  }

  // Split into chunks of 8 per socket so a single connection verifies up to 8 addresses fast
  const chunks: string[][] = [];
  for (let i = 0; i < emails.length; i += 8) {
    chunks.push(emails.slice(i, i + 8));
  }

  let catchAllChecked = false;
  let domainIsCatchAll = false;

  await Promise.all(
    chunks.map(async (chunk, chunkIdx) => {
      let socket: net.Socket | null = null;
      try {
        socket = await new Promise<net.Socket>((resolve, reject) => {
          const s = net.createConnection({ host, port: 25 });
          const timer = setTimeout(() => {
            s.destroy();
            reject(new Error("SMTP connect timeout"));
          }, 2600);
          s.once("connect", () => {
            clearTimeout(timer);
            resolve(s);
          });
          s.once("error", (err) => {
            clearTimeout(timer);
            reject(err);
          });
        });

        const greeting = await runSmtpCommand(socket, null, 2500);
        if (greeting.code !== 220) {
          for (const e of chunk) {
            results.set(e, {
              mailboxStatus: "deferred",
              smtpCode: greeting.code,
              detail: `Unexpected mail server greeting (${greeting.code})`,
            });
          }
          return;
        }

        const helo = await runSmtpCommand(
          socket,
          "HELO verify.omnitools.local",
          2200
        );
        if (helo.code >= 500) {
          for (const e of chunk) {
            results.set(e, {
              mailboxStatus: "deferred",
              smtpCode: helo.code,
              detail: `Mail server rejected HELO (${helo.code})`,
            });
          }
          return;
        }

        const mailFrom = await runSmtpCommand(
          socket,
          "MAIL FROM:<verify@omnitools.local>",
          2200
        );
        if (mailFrom.code >= 500) {
          for (const e of chunk) {
            results.set(e, {
              mailboxStatus: "deferred",
              smtpCode: mailFrom.code,
              detail: `Mail server rejected sender probe (${mailFrom.code})`,
            });
          }
          return;
        }

        for (const email of chunk) {
          try {
            const rcpt = await runSmtpCommand(socket, `RCPT TO:<${email}>`, 2800);
            const interpreted = interpretSmtpReply(rcpt.code, rcpt.message);

            if (
              interpreted.mailboxStatus === "verified" &&
              !MAJOR_PROVIDERS_NO_CATCHALL.has(domain.toLowerCase())
            ) {
              if (!catchAllChecked && chunkIdx === 0) {
                catchAllChecked = true;
                try {
                  const probeAddr = `__catchall_probe_${Date.now().toString(36)}__@${domain}`;
                  const catchAllRcpt = await runSmtpCommand(
                    socket,
                    `RCPT TO:<${probeAddr}>`,
                    2200
                  );
                  if (catchAllRcpt.code === 250 || catchAllRcpt.code === 251) {
                    domainIsCatchAll = true;
                  }
                } catch {
                  // Ignore catch-all probe failure
                }
              }
              if (domainIsCatchAll) {
                results.set(email, {
                  mailboxStatus: "catch_all",
                  smtpCode: rcpt.code,
                  detail:
                    "Catch-all mail server (accepts all addresses — individual mailbox unconfirmed)",
                });
                continue;
              }
            }

            results.set(email, {
              mailboxStatus: interpreted.mailboxStatus,
              smtpCode: rcpt.code,
              detail: interpreted.detail,
            });
          } catch {
            // If socket dropped mid-batch, fall back to a fresh single probe for this email
            const fallback = await verifySmtpMailbox(email, mxHosts, domain);
            results.set(email, fallback);
          }
        }

        try {
          socket.write("QUIT\r\n");
        } catch {
          // Ignore
        }
      } catch {
        for (const e of chunk) {
          if (!results.has(e)) {
            results.set(e, {
              mailboxStatus: "blocked",
              detail:
                "Domain MX valid, but outbound SMTP port 25 is unreachable from host",
            });
          }
        }
      } finally {
        if (socket && !socket.destroyed) {
          socket.destroy();
        }
      }
    })
  );

  return results;
}

export async function verifySmtpMailbox(
  email: string,
  mxHosts: string[],
  domain: string
): Promise<SmtpMailboxResult> {
  const host = mxHosts[0];
  if (!host) {
    return {
      mailboxStatus: "blocked",
      detail: "No MX host available for mailbox probe",
    };
  }

  let socket: net.Socket | null = null;
  try {
    socket = await new Promise<net.Socket>((resolve, reject) => {
      const s = net.createConnection({ host, port: 25 });
      const timer = setTimeout(() => {
        s.destroy();
        reject(new Error("SMTP connect timeout"));
      }, 4500);
      s.once("connect", () => {
        clearTimeout(timer);
        resolve(s);
      });
      s.once("error", (err) => {
        clearTimeout(timer);
        reject(err);
      });
    });

    const greeting = await runSmtpCommand(socket, null, 4500);
    if (greeting.code !== 220) {
      return {
        mailboxStatus: "deferred",
        smtpCode: greeting.code,
        detail: `Unexpected mail server greeting (${greeting.code})`,
      };
    }

    const helo = await runSmtpCommand(socket, "HELO verify.omnitools.local", 4000);
    if (helo.code >= 500) {
      return {
        mailboxStatus: "deferred",
        smtpCode: helo.code,
        detail: `Mail server rejected HELO (${helo.code})`,
      };
    }

    const mailFrom = await runSmtpCommand(
      socket,
      "MAIL FROM:<verify@omnitools.local>",
      4000
    );
    if (mailFrom.code >= 500) {
      return {
        mailboxStatus: "deferred",
        smtpCode: mailFrom.code,
        detail: `Mail server rejected sender probe (${mailFrom.code})`,
      };
    }

    const rcpt = await runSmtpCommand(socket, `RCPT TO:<${email}>`, 5000);
    const interpreted = interpretSmtpReply(rcpt.code, rcpt.message);

    // For custom domains, test a random non-existent address to detect catch-all servers
    if (
      interpreted.mailboxStatus === "verified" &&
      !MAJOR_PROVIDERS_NO_CATCHALL.has(domain.toLowerCase())
    ) {
      try {
        const probeAddr = `__catchall_probe_${Date.now().toString(36)}__@${domain}`;
        const catchAllRcpt = await runSmtpCommand(
          socket,
          `RCPT TO:<${probeAddr}>`,
          3500
        );
        if (catchAllRcpt.code === 250 || catchAllRcpt.code === 251) {
          return {
            mailboxStatus: "catch_all",
            smtpCode: rcpt.code,
            detail:
              "Catch-all mail server (accepts all addresses — individual mailbox unconfirmed)",
          };
        }
      } catch {
        // Ignore catch-all probe failure; keep primary result
      }
    }

    try {
      socket.write("QUIT\r\n");
    } catch {
      // Ignore
    }

    return {
      mailboxStatus: interpreted.mailboxStatus,
      smtpCode: rcpt.code,
      detail: interpreted.detail,
    };
  } catch {
    return {
      mailboxStatus: "blocked",
      detail: "Domain MX valid, but outbound SMTP port 25 is unreachable from host",
    };
  } finally {
    if (socket && !socket.destroyed) {
      socket.destroy();
    }
  }
}
