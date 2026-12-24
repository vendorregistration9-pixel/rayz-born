import { AccountNav } from "@/components/shop/account-nav";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap gap-14 pt-6 md:pt-12 lg:grid lg:grid-cols-[14rem_1fr]">
      <AccountNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
