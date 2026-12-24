/** The original Rayz Born logo image, unchanged. To replace it, swap public/logo.png. */
export function Logo({ className = "" }: { className?: string }) {
  return <img src="/logo.png" alt="Rayz Born, Born to Create, established 2017" width={672} height={326} className={`w-auto bg-white ${className}`} />;
}
