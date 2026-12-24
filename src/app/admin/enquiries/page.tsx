import { setResolved } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { None, pageOf, pick, Tabs, Title, url, type Search } from "@/components/admin/parts";
import { Pager } from "@/components/ui";
import { ADMIN_ROWS_PER_PAGE } from "@/config/site";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";

export default async function Enquiries({ searchParams }: { searchParams: Search }) {
  await requireAdmin();
  const sp = await searchParams;
  const show = ["resolved", "all"].includes(pick(sp.show)) ? pick(sp.show) : "";
  const where = show === "all" ? {} : { resolved: show === "resolved" };
  const { page, pages } = pageOf(pick(sp.page), await db.enquiry.count({ where }), ADMIN_ROWS_PER_PAGE);
  const rows = await db.enquiry.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * ADMIN_ROWS_PER_PAGE, take: ADMIN_ROWS_PER_PAGE });
  return (
    <>
      <Title>Enquiries</Title>
      <Tabs items={[["", "Open"], ["resolved", "Resolved"], ["all", "All"]].map(([k, label]) => ({ label, href: url("/admin/enquiries", { show: k }), on: k === show }))} />
      {rows.length ? (
        <ul className="space-y-4">{rows.map((e) => (
          <li key={e.id} className="panel">
            <div className="flex flex-wrap items-center gap-2"><h2 className="h3 mr-1">{e.name}</h2><span className={`tag ${e.type === "BULK" ? "bg-aqua" : "bg-mist"}`}>{e.type === "BULK" ? "Bulk order" : "Contact"}</span>{e.resolved && <span className="tag bg-ink text-white">Resolved</span>}</div>
            <p className="mt-1 flex flex-wrap gap-x-4 text-[0.95rem]"><a href={`mailto:${e.email}`} className="link break-all">{e.email}</a>{e.phone && <a href={`tel:${e.phone}`} className="link">{e.phone}</a>}<span className="text-soft">{dateTime(e.createdAt)}</span></p>
            {e.type === "BULK" && <p className="mt-3"><b>{e.company}</b>, {e.quantity?.toLocaleString("en-IN")} pieces</p>}
            <p className="mt-2 mb-4 max-w-prose break-words whitespace-pre-line">{e.message}</p>
            <ActionButton action={setResolved.bind(null, e.id, !e.resolved)} className={`btn btn-sm ${e.resolved ? "btn-line" : "btn-main"}`}>{e.resolved ? "Move back to open" : "Mark as resolved"}</ActionButton>
          </li>))}</ul>
      ) : <None>{show ? "Nothing here yet." : "No open enquiries. You are up to date."}</None>}
      <Pager page={page} pages={pages} href={(p) => url("/admin/enquiries", { show, page: p > 1 ? String(p) : "" })} />
    </>
  );
}
