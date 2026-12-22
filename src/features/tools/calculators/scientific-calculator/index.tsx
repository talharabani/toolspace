"use client";

import { useState } from "react";
import { Delete } from "lucide-react";

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function evaluateExpression(expr: string, isDeg: boolean): number {
  const cleaned = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`);

  // Tokenize numbers, identifiers, operators, parens
  const tokens: string[] = [];
  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < cleaned.length && /[0-9.]/.test(cleaned[i])) {
        num += cleaned[i++];
      }
      tokens.push(num);
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = "";
      while (i < cleaned.length && /[a-zA-Z]/.test(cleaned[i])) {
        id += cleaned[i++];
      }
      tokens.push(id);
      continue;
    }
    if ("+-*/^()%!".includes(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }
    throw new Error("Invalid character");
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseExpr(): number {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const right = parseTerm();
      val = op === "+" ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = consume();
      const right = parsePower();
      if (op === "*") val *= right;
      else if (op === "/") val /= right;
      else val %= right;
    }
    return val;
  }

  function parsePower(): number {
    const base = parsePostfix();
    if (peek() === "^") {
      consume();
      return Math.pow(base, parsePower());
    }
    return base;
  }

  function parsePostfix(): number {
    let val = parseUnary();
    while (peek() === "!") {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parseUnary(): number {
    if (peek() === "-") {
      consume();
      return -parseUnary();
    }
    if (peek() === "+") {
      consume();
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end");

    if (tok === "(") {
      consume();
      const val = parseExpr();
      if (consume() !== ")") throw new Error("Missing )");
      return val;
    }

    if (/^[a-zA-Z]+$/.test(tok)) {
      const fn = consume().toLowerCase();
      if (consume() !== "(") throw new Error("Expected (");
      const arg = parseExpr();
      if (consume() !== ")") throw new Error("Expected )");
      const rad = isDeg ? (arg * Math.PI) / 180 : arg;

      switch (fn) {
        case "sin":
          return Math.sin(rad);
        case "cos":
          return Math.cos(rad);
        case "tan":
          return Math.tan(rad);
        case "sqrt":
          return Math.sqrt(arg);
        case "log":
          return Math.log10(arg);
        case "ln":
          return Math.log(arg);
        case "abs":
          return Math.abs(arg);
        default:
          throw new Error(`Unknown function ${fn}`);
      }
    }

    consume();
    const num = Number(tok);
    if (Number.isNaN(num)) throw new Error("Invalid number");
    return num;
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error("Unexpected token");
  return result;
}

export default function ScientificCalculatorModule() {
  const [expr, setExpr] = useState("sin(30) + sqrt(144)");
  const [isDeg, setIsDeg] = useState(true);
  const [displayResult, setDisplayResult] = useState<string>("12.5");
  const [error, setError] = useState<string | null>(null);

  function append(token: string) {
    setError(null);
    setExpr((prev) => prev + token);
  }

  function handleEvaluate() {
    if (!expr.trim()) return;
    try {
      const val = evaluateExpression(expr, isDeg);
      if (!Number.isFinite(val)) {
        setError("Math error (division by zero or out of domain).");
        return;
      }
      const formatted = Number(val.toPrecision(12)).toString();
      setDisplayResult(formatted);
      setError(null);
    } catch {
      setError("Invalid expression. Check parentheses and operators.");
    }
  }

  const buttons = [
    ["sin(", "cos(", "tan(", "Deg/Rad", "C"],
    ["sqrt(", "log(", "ln(", "(", ")"],
    ["7", "8", "9", "÷", "^"],
    ["4", "5", "6", "×", "!"],
    ["1", "2", "3", "-", "π"],
    ["0", ".", "e", "+", "="],
  ];

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 max-w-xl">
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span>Mode: {isDeg ? "Degrees" : "Radians"}</span>
          <button
            type="button"
            onClick={() => setExpr((e) => e.slice(0, -1))}
            aria-label="Backspace"
            className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Delete className="h-3.5 w-3.5" />
            Backspace
          </button>
        </div>
        <input
          type="text"
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleEvaluate();
            }
          }}
          aria-label="Mathematical expression"
          className="w-full bg-transparent font-mono text-base text-[var(--text-primary)] focus:outline-none"
        />
        <p className="text-right text-2xl font-bold font-mono text-[var(--accent-primary)]">
          {error ? "Error" : displayResult}
        </p>
      </div>

      {error && <p className="text-xs text-[var(--status-error)]">{error}</p>}

      <div className="grid grid-cols-5 gap-2">
        {buttons.flat().map((btn) => (
          <button
            key={btn}
            type="button"
            onClick={() => {
              if (btn === "C") {
                setExpr("");
                setDisplayResult("0");
                setError(null);
              } else if (btn === "Deg/Rad") {
                setIsDeg((d) => !d);
              } else if (btn === "=") {
                handleEvaluate();
              } else {
                append(btn);
              }
            }}
            className={`h-11 rounded-md text-sm font-medium transition-colors cursor-pointer ${
              btn === "="
                ? "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)]"
                : btn === "C"
                  ? "border border-[var(--border-default)] bg-[var(--status-error-bg)] text-[var(--status-error)]"
                  : "border border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {btn === "Deg/Rad" ? (isDeg ? "DEG" : "RAD") : btn}
          </button>
        ))}
      </div>
    </div>
  );
}
