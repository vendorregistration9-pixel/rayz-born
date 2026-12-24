"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useId, useRef, useState, useTransition } from "react";
import type { Result } from "@/lib/form";
import { useToast } from "./toast";

type Action = (fd: FormData) => Promise<Result>;
const Ctx = createContext<{ errors: Record<string, string>; pending: boolean; clear: (k: string) => void }>({ errors: {}, pending: false, clear: () => {} });

/** Runs a server action, keeps what was typed when there is an error, and shows field messages */
export function ActionForm({ action, children, className, resetOnDone, onDone }: {
  action: Action; children: React.ReactNode; className?: string; resetOnDone?: boolean; onDone?: (r: Result) => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [problem, setProblem] = useState("");
  const [pending, start] = useTransition();
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const toast = useToast();

  const clear = (k: string) => setErrors((e) => { if (!e[k]) return e; const n = { ...e }; delete n[k]; return n; });

  return (
    <form
      ref={ref}
      method="post"
      noValidate
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        const fd = new FormData(e.currentTarget);
        start(async () => {
          setProblem("");
          let r: Result;
          try {
            r = await action(fd);
          } catch (err) {
            if ((err as { digest?: string })?.digest?.startsWith("NEXT_")) throw err;
            r = { ok: false, message: "Something went wrong. Check your connection and try again." };
          }
          if (!r) return; // the server sent the visitor to another page
          setErrors(r.errors ?? {});
          if (r.ok) {
            if (r.message && !r.demoLink) toast({ text: r.message });
            if (resetOnDone) ref.current?.reset();
          } else {
            setProblem(r.message ?? "");
            const first = Object.keys(r.errors ?? {})[0];
            if (first) setTimeout(() => ref.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(), 50);
          }
          onDone?.(r);
          if (r.redirect) router.push(r.redirect);
        });
      }}
    >
      <Ctx.Provider value={{ errors, pending, clear }}>
        {problem && <p role="alert" className="mb-4 rounded-[3px] border border-bad px-3 py-2.5 text-[0.95rem] font-medium text-bad">{problem}</p>}
        {children}
      </Ctx.Provider>
    </form>
  );
}

export const useFormState = () => useContext(Ctx);

export function FieldError({ name }: { name: string }) {
  const { errors } = useContext(Ctx);
  return errors[name] ? <p className="error" id={`${name}-error`}>{errors[name]}</p> : null;
}

type Base = { name: string; label: string; hint?: string; className?: string };

export function Field({ name, label, hint, className, ...rest }: Base & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">) {
  const { errors, clear } = useContext(Ctx);
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} name={name} className="input" aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-error` : undefined} onInput={() => clear(name)} {...rest} />
      {errors[name] ? <FieldError name={name} /> : hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function TextArea({ name, label, hint, className, rows = 4, ...rest }: Base & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name">) {
  const { errors, clear } = useContext(Ctx);
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      <textarea id={id} name={name} rows={rows} className="input" aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-error` : undefined} onInput={() => clear(name)} {...rest} />
      {errors[name] ? <FieldError name={name} /> : hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function Select({ name, label, hint, className, children, ...rest }: Base & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name">) {
  const { errors, clear } = useContext(Ctx);
  const id = useId();
  return (
    <div className={className}>
      <label className="label" htmlFor={id}>{label}</label>
      <select id={id} name={name} className="input" aria-invalid={!!errors[name]} onInput={() => clear(name)} {...rest}>{children}</select>
      {errors[name] ? <FieldError name={name} /> : hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function Check({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="flex min-h-11 items-center gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} /> <span>{label}</span>
    </label>
  );
}

export function Submit({ children, busy = "Please wait", className = "btn btn-main" }: { children: React.ReactNode; busy?: string; className?: string }) {
  const { pending } = useContext(Ctx);
  return <button type="submit" disabled={pending} className={className}>{pending ? busy : children}</button>;
}
