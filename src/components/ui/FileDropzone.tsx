"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Upload } from "lucide-react";

interface FileDropzoneProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  title: string;
  subtitle?: string;
  buttonLabel: string;
  onFiles: (files: File[]) => void;
  children?: ReactNode;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const rules = accept
    .split(",")
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (rules.length === 0) return true;

  const fileType = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  return rules.some((rule) => {
    if (rule.startsWith(".")) {
      return fileName.endsWith(rule);
    }
    if (rule.endsWith("/*")) {
      const prefix = rule.slice(0, -1);
      return fileType.startsWith(prefix);
    }
    return fileType === rule;
  });
}

export function FileDropzone({
  accept,
  multiple = false,
  disabled = false,
  title,
  subtitle,
  buttonLabel,
  onFiles,
  children,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const onFilesRef = useRef(onFiles);

  useEffect(() => {
    onFilesRef.current = onFiles;
  }, [onFiles]);

  useEffect(() => {
    if (disabled) return;

    function handlePaste(e: ClipboardEvent) {
      const dt = e.clipboardData;
      if (!dt) return;

      const collected: File[] = [];
      if (dt.files && dt.files.length > 0) {
        for (const f of Array.from(dt.files)) {
          collected.push(f);
        }
      } else if (dt.items && dt.items.length > 0) {
        for (const item of Array.from(dt.items)) {
          if (item.kind === "file") {
            const f = item.getAsFile();
            if (f) collected.push(f);
          }
        }
      }

      if (collected.length === 0) return;

      const valid = collected.filter((f) => matchesAccept(f, accept));
      if (valid.length === 0) {
        setPasteNotice("Clipboard file format is not supported by this tool.");
        setTimeout(() => setPasteNotice(null), 2500);
        return;
      }

      e.preventDefault();
      setPasteNotice(null);
      onFilesRef.current(multiple ? valid : [valid[0]]);
    }

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [accept, multiple, disabled]);

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    const dropped = Array.from(e.dataTransfer.files || []);
    const valid = dropped.filter((f) => matchesAccept(f, accept));
    if (valid.length === 0) {
      if (dropped.length > 0) {
        setPasteNotice("Dropped file format is not supported by this tool.");
        setTimeout(() => setPasteNotice(null), 2500);
      }
      return;
    }
    setPasteNotice(null);
    onFiles(multiple ? valid : [valid[0]]);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`rounded-lg border border-dashed p-6 text-center transition-colors ${
        isDragging
          ? "border-[var(--accent-primary)] bg-[var(--bg-accent-soft)]"
          : "border-[var(--border-strong)] bg-[var(--bg-canvas)]"
      }`}
    >
      <Upload
        className="mx-auto h-6 w-6 text-[var(--accent-primary)]"
        aria-hidden="true"
      />
      <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
        {title}
      </p>
      <p className="mt-1 text-xs text-[var(--text-secondary)]">
        {subtitle || "Drag & drop, choose a file, or press Ctrl+V to paste"}
      </p>
      {pasteNotice && (
        <p className="mt-1 text-xs font-medium text-[var(--status-error)]">
          {pasteNotice}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        <label
          className={`inline-flex items-center rounded-md bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white transition-colors ${
            disabled
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:bg-[var(--accent-hover)]"
          }`}
        >
          <span>{buttonLabel}</span>
          <input
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            onChange={(e) => {
              const list = Array.from(e.target.files || []);
              e.target.value = "";
              if (list.length > 0) {
                setPasteNotice(null);
                onFiles(multiple ? list : [list[0]]);
              }
            }}
            className="sr-only"
          />
        </label>
        {children}
      </div>
    </div>
  );
}
