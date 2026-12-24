"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="h1 mb-3">This page did not load</h1>
      <p className="mb-6 max-w-sm text-soft">Try again. If it keeps happening, go back to the home page.</p>
      <div className="flex gap-3"><button type="button" onClick={reset} className="btn btn-main">Try again</button><Link href="/" className="btn btn-line">Home page</Link></div>
    </div>
  );
}
