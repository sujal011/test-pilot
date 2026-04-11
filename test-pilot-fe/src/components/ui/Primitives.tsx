import React from "react";
import { C } from "../../theme";
import type { LogMessage, RunStatus } from "../../types";

export function Badge({ status }: { status: RunStatus }) {
  const map: Record<string, { bg: string; color: string; label: string }> = {
    pending: { bg: C.warnBg, color: C.warn, label: "Pending" },
    running: { bg: C.bluePale, color: C.blue, label: "Running" },
    passed: { bg: C.successBg, color: C.success, label: "Passed" },
    failed: { bg: C.errorBg, color: C.error, label: "Failed" },
    error: { bg: C.errorBg, color: C.error, label: "Error" },
  };

  const s = map[status] ?? { bg: "#f1f5f9", color: C.textMuted, label: String(status) };

  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        padding: "2px 10px",
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
      }}
    >
      {status === "running" && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: C.blue,
            animation: "pulse 1.2s ease-in-out infinite",
            display: "inline-block",
          }}
        />
      )}
      {s.label}
    </span>
  );
}

export type ButtonVariant = "primary" | "ghost" | "danger";

export interface BtnProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  small?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
  type?: "button" | "submit" | "reset";
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  small,
  disabled,
  style,
  type = "button",
}: BtnProps) {
  const base: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    padding: small ? "6px 14px" : "9px 20px",
    borderRadius: 8,
    fontWeight: 600,
    fontSize: small ? 12 : 13,
    cursor: disabled ? "not-allowed" : "pointer",
    border: "none",
    transition: "all 0.15s",
    opacity: disabled ? 0.5 : 1,
    fontFamily: "inherit",
  };

  const variants: Record<ButtonVariant, React.CSSProperties> = {
    primary: { background: C.blue, color: C.white, boxShadow: "0 1px 3px rgba(26,86,232,0.3)" },
    ghost: { background: "transparent", color: C.blue, border: `1.5px solid ${C.border}` },
    danger: { background: C.errorBg, color: C.error, border: `1.5px solid #fca5a5` },
  };

  return (
    <button
      type={type}
      onClick={disabled ? undefined : onClick}
      style={{ ...base, ...variants[variant], ...(style ?? {}) }}
    >
      {children}
    </button>
  );
}

export interface InputProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}

export function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: InputProps) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label
          style={{
            display: "block",
            fontSize: 12,
            fontWeight: 600,
            color: C.textMid,
            marginBottom: 5,
            letterSpacing: "0.03em",
          }}
        >
          {label}
          {required && <span style={{ color: C.blue, marginLeft: 2 }}>*</span>}
        </label>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "9px 12px",
          borderRadius: 8,
          border: `1.5px solid ${C.border}`,
          background: C.white,
          fontSize: 13,
          color: C.text,
          outline: "none",
          transition: "border-color 0.15s",
          boxSizing: "border-box",
          fontFamily: "inherit",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = C.blue;
        }}
        onBlur={(e) => {
          e.target.style.borderColor = C.border;
        }}
      />
    </div>
  );
}

export interface TextareaProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export function Textarea({ label, value, onChange, placeholder, rows = 3 }: TextareaProps) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label
          style={{
            display: "block",
            fontSize: 12,
            fontWeight: 600,
            color: C.textMid,
            marginBottom: 5,
            letterSpacing: "0.03em",
          }}
        >
          {label}
        </label>
      )}
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        style={{
          width: "100%",
          padding: "9px 12px",
          borderRadius: 8,
          border: `1.5px solid ${C.border}`,
          background: C.white,
          fontSize: 13,
          color: C.text,
          outline: "none",
          resize: "vertical",
          transition: "border-color 0.15s",
          boxSizing: "border-box",
          fontFamily: "inherit",
          lineHeight: 1.5,
        }}
        onFocus={(e) => {
          e.target.style.borderColor = C.blue;
        }}
        onBlur={(e) => {
          e.target.style.borderColor = C.border;
        }}
      />
    </div>
  );
}

export interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(10,22,40,0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        backdropFilter: "blur(3px)",
        animation: "fadeIn 0.15s ease",
      }}
    >
      <div
        style={{
          background: C.white,
          borderRadius: 14,
          width: "100%",
          maxWidth: 520,
          boxShadow: "0 20px 60px rgba(10,22,40,0.25)",
          animation: "slideUp 0.2s ease",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px 0",
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: C.navy }}>{title}</h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: C.textMuted,
              fontSize: 20,
              lineHeight: 1,
              padding: 4,
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: "16px 24px 24px" }}>{children}</div>
      </div>
    </div>
  );
}

export interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export function Card({ children, style, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background: C.white,
        border: `1.5px solid ${C.border}`,
        borderRadius: 12,
        padding: "18px 20px",
        transition: "box-shadow 0.2s, border-color 0.2s",
        ...(style ?? {}),
      }}
    >
      {children}
    </div>
  );
}

export interface SectionTitleProps {
  children: React.ReactNode;
  action?: React.ReactNode;
}

export function SectionTitle({ children, action }: SectionTitleProps) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 16,
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize: 15,
          fontWeight: 700,
          color: C.navy,
          letterSpacing: "-0.01em",
        }}
      >
        {children}
      </h2>
      {action}
    </div>
  );
}

export interface EmptyProps {
  icon: string;
  message: string;
}

export function Empty({ icon, message }: EmptyProps) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "36px 20px",
        color: C.textMuted,
        fontSize: 13,
      }}
    >
      <div style={{ fontSize: 32, marginBottom: 10 }}>{icon}</div>
      {message}
    </div>
  );
}

export function LogConsole({ logs }: { logs: LogMessage[] }) {
  const ref = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [logs]);

  const color = (level: string | undefined) =>
    ({ error: "#f87171", debug: "#94a3b8", info: "#e2e8f0" }[level ?? ""] ?? "#e2e8f0");

  return (
    <div
      ref={ref}
      style={{
        background: C.navy,
        borderRadius: 10,
        padding: "14px 16px",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontSize: 11.5,
        lineHeight: 1.7,
        color: "#94a3b8",
        maxHeight: 300,
        overflowY: "auto",
        minHeight: 120,
      }}
    >
      {logs.length === 0 ? (
        <span style={{ color: "#475569" }}>Waiting for logs…</span>
      ) : (
        logs.map((l, i) => {
          if (l.type === "command") {
            return (
              <div key={i} style={{ color: color("info") }}>
                <span style={{ color: "#38bdf8" }}>$ </span>
                <span style={{ color: "#7dd3fc" }}>{(l as any).command}</span>
                {(l as any).output && (
                  <div
                    style={{
                      color: "#64748b",
                      paddingLeft: 14,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {(l as any).output}
                  </div>
                )}
              </div>
            );
          }

          if (l.type === "status") {
            return (
              <div key={i} style={{ color: "#a78bfa" }}>
                ◆ status: {(l as any).status}
              </div>
            );
          }

          if (l.type === "summary") {
            return (
              <div
                key={i}
                style={{
                  color: "#34d399",
                  borderTop: "1px solid #1e293b",
                  marginTop: 8,
                  paddingTop: 8,
                }}
              >
                ✦ {(l as any).summary}
              </div>
            );
          }

          if (l.type === "log") {
            return (
              <div key={i} style={{ color: color((l as any).level) }}>
                {(l as any).message}
              </div>
            );
          }

          // Fallback for unknown messages
          return (
            <div key={i} style={{ color: "#e2e8f0" }}>
              {JSON.stringify(l)}
            </div>
          );
        })
      )}
    </div>
  );
}

