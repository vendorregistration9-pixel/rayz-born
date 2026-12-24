import { Logo } from "@/components/logo";

export function AuthBox({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <div className="wrap max-w-md pt-10 md:pt-14">
      <Logo className="mx-auto mb-8 h-28" />
      <h1 className="h2 mb-2 text-center">{title}</h1>
      {text && <p className="mb-2 text-center text-soft">{text}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}
