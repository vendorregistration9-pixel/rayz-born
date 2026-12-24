import type { Page } from "@/config/content";

export function TextPage({ page }: { page: Page }) {
  return (
    <article className="wrap max-w-3xl pt-8 md:pt-14">
      <h1 className="h1 mb-5">{page.title}</h1>
      <p className="text-xl">{page.intro}</p>
      {page.sections.map((s) => (
        <section key={s.heading} className="mt-9">
          <h2 className="h3 mb-2 text-2xl">{s.heading}</h2>
          {s.body.map((b) => <p key={b} className="mb-3 text-lg text-soft">{b}</p>)}
        </section>
      ))}
    </article>
  );
}
