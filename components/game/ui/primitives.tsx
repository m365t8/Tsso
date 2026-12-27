"use client";

import { ReactNode } from "react";
import { X } from "lucide-react";

export function Sheet({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div
      className="pointer-events-auto fixed inset-0 z-40 flex items-end justify-center bg-foreground/35 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-pop flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[1.75rem] border border-line bg-card shadow-2xl sm:max-w-lg sm:rounded-[1.75rem]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="font-display text-xl font-extrabold text-foreground">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-background text-foreground transition hover:bg-sky"
          >
            <X size={18} />
          </button>
        </header>
        <div className="no-scrollbar flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <footer className="border-t border-line bg-background/60 px-5 py-3">{footer}</footer> : null}
      </section>
    </div>
  );
}

const variants: Record<string, string> = {
  primary: "bg-primary text-white hover:brightness-110",
  accent: "bg-accent text-white hover:brightness-110",
  ghost: "border border-line bg-background text-foreground hover:border-primary/50",
  danger: "bg-danger text-white hover:brightness-110",
  soft: "bg-sky/60 text-foreground hover:bg-sky",
};

export function Btn({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled,
  type = "button",
  ariaLabel,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: keyof typeof variants | string;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
  ariaLabel?: string;
}) {
  return (
    <button
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={`btn-3d inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold ${variants[variant] ?? variants.primary} ${className}`}
    >
      {children}
    </button>
  );
}

export function SegTabs<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-2xl bg-background p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-xl px-3 py-2 text-sm font-extrabold transition ${
            value === o.value ? "bg-primary text-white shadow-sm" : "text-muted hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-extrabold uppercase tracking-wide text-muted">{label}</span>
      {children}
    </label>
  );
}

export function Row({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex items-center justify-between gap-3 ${className}`}>{children}</div>;
}

export function Stat({ label, value, tone }: { label: string; value: ReactNode; tone?: "good" | "bad" | "muted" }) {
  return (
    <div className="rounded-2xl bg-background px-3 py-2">
      <div className="text-[11px] font-extrabold uppercase tracking-wide text-muted">{label}</div>
      <div
        className={`font-display text-base font-extrabold ${
          tone === "good" ? "text-primary" : tone === "bad" ? "text-danger" : "text-foreground"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

export function Stars({ n, max = 5 }: { n: number; max?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${n}/${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`inline-block size-2 rounded-full ${i < n ? "bg-accent" : "bg-line"}`}
        />
      ))}
    </span>
  );
}
