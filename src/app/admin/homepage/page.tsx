import Link from "next/link";
import { deleteBanner } from "@/app/actions/admin";
import { ActionButton } from "@/components/action-button";
import { None, Title } from "@/components/admin/parts";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";

const names: Record<string, string> = { categories: "Popular categories", tools: "Logo preview and bag finder", new: "New arrivals", sale: "On-sale products", offer: "Offer banner", story: "Brand story" };
const On = ({ on }: { on: boolean }) => <span className={`tag ${on ? "bg-aqua" : "border border-line"}`}>{on ? "Showing" : "Hidden"}</span>;

export default async function Homepage() {
  await requireAdmin();
  const [banners, sections] = await Promise.all([db.banner.findMany({ orderBy: [{ sort: "asc" }, { id: "asc" }] }), db.homeSection.findMany({ orderBy: { sort: "asc" } })]);
  return (
    <>
      <Title action={<Link href="/" className="btn btn-line">View homepage</Link>}>Homepage</Title>
      <div className="mb-4 flex items-center justify-between gap-3"><h2 className="h3">Slider banners</h2><Link href="/admin/homepage/banner/new" className="btn btn-sm btn-main">Add banner</Link></div>
      {banners.length ? (
        <table className="rtable">
          <thead><tr><th>Banner</th><th>Position</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{banners.map((b) => (
            <tr key={b.id}>
              <td data-label=""><div className="flex items-center gap-3"><img src={b.image || "/images/placeholder.svg"} alt="" className={`h-14 w-20 shrink-0 rounded-[3px] object-contain ${b.theme === "navy" ? "bg-ink" : b.theme === "light" ? "bg-mist" : "bg-aqua"}`} /><span className="font-semibold">{b.title}</span></div></td>
              <td data-label="Position"><span>{b.sort}</span></td>
              <td data-label="Status"><On on={b.active} /></td>
              <td data-label=""><div className="flex gap-2 lg:justify-end"><Link href={`/admin/homepage/banner/${b.id}`} className="btn btn-sm btn-line">Edit</Link><ActionButton action={deleteBanner.bind(null, b.id)} confirm={`Delete the banner "${b.title}"?`} confirmLabel="Delete banner" className="btn btn-sm text-bad hover:bg-mist">Delete</ActionButton></div></td>
            </tr>))}</tbody>
        </table>
      ) : <None>No banners. The slider is hidden until you add one.</None>}
      <h2 className="h3 mt-12 mb-4">Sections</h2>
      <table className="rtable">
        <thead><tr><th>Section</th><th>Heading</th><th>Position</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{sections.map((s) => {
          const over = s.key === "offer" && s.endsAt && s.endsAt < new Date();
          return (
            <tr key={s.key}>
              <td data-label=""><span className="font-semibold">{names[s.key] ?? s.key}</span></td>
              <td data-label="Heading"><span>{s.title}{s.endsAt && <span className="block text-sm text-soft">{over ? "Ended" : "Ends"} {dateTime(s.endsAt)}</span>}</span></td>
              <td data-label="Position"><span>{s.sort}</span></td>
              <td data-label="Status"><On on={s.enabled && !over} /></td>
              <td data-label=""><Link href={`/admin/homepage/section/${s.key}`} className="btn btn-sm btn-line">Edit</Link></td>
            </tr>
          );
        })}</tbody>
      </table>
    </>
  );
}
