import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { staffSignedIn } from "../../lib/auth";
import { database } from "../../lib/db";
import { services, statuses, type Status } from "../../lib/services";
import { signOut, updateInquiry } from "../actions";

export const metadata: Metadata = { title: "Enquiries", robots: { index: false } };
export const dynamic = "force-dynamic";

type Inquiry = {
  id: string; name: string; email: string; organization: string; service: string;
  message: string; kind: string; phone: string | null; preferred_date: string | null; source: string | null; status: Status; created_at: Date;
};

const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
const pageSize = 25;

export default async function Workspace({ searchParams }: {
  searchParams: Promise<{ status?: string; page?: string; update?: string; kind?: string }>;
}) {
  if (!(await staffSignedIn())) redirect("/login");
  const query = await searchParams;
  const filter = query.status && Object.hasOwn(statuses, query.status) ? query.status : "";
  const kind = query.kind === "demo" ? "demo" : "";
  const page = Math.max(1, Math.min(100000, Number.parseInt(query.page || "", 10) || 1));
  let records: Inquiry[] = [];
  let loadFailed = false;
  let demoStarts: string | undefined;
  try {
    demoStarts = (await (await database()).query<{ total: string }>(
      "SELECT coalesce(sum(starts), 0)::text AS total FROM demo_usage WHERE day >= current_date - 29",
    )).rows[0]?.total;
  } catch {
    // The enquiry inbox is still available if usage reporting is unavailable.
  }
  try {
    records = (await (await database()).query<Inquiry>(
      `SELECT id, name, email, organization, service, message, kind, phone, preferred_date::text, source, status, created_at FROM inquiries
       WHERE ($1 = '' OR status = $1) AND ($4 = '' OR kind = $4) ORDER BY created_at DESC, id DESC LIMIT $2 OFFSET $3`,
      [filter, pageSize + 1, (page - 1) * pageSize, kind],
    )).rows;
  } catch {
    loadFailed = true;
  }
  const pageLink = (number: number) => "/workspace?" + new URLSearchParams({ status: filter, page: String(number), kind });

  return <main className="wrap section">
    <div className="section-title"><div><p className="eyebrow"><span/>Staff workspace</p><h1 className="page-title">{kind ? "Demo requests" : "Enquiries"}</h1></div><form action={signOut}><button type="submit" className="button secondary">Sign out</button></form></div>
    {demoStarts !== undefined && <p className="notice">Demo sessions started in the last 30 days: {demoStarts}</p>}
    <nav className="workspace-tools" aria-label="Workspace tools">
      <Link className="button secondary small" href="/workspace">All enquiries</Link>
      <Link className="button secondary small" href="/workspace?kind=demo">Demo requests</Link>
      <Link className="button secondary small" href="/workspace/integrations">Integrations</Link>
      <Link className="button secondary small" href="/workspace/attachments">Attachments</Link>
      <Link className="button secondary small" href="/workspace/testimonials">Manage testimonials</Link>
    </nav>
    <nav className="filters" aria-label="Filter enquiries">
      <Link href={"/workspace?" + new URLSearchParams({ kind })} aria-current={!filter ? "page" : undefined}>All statuses</Link>
      {Object.entries(statuses).map(([value, label]) => <Link key={value} href={"/workspace?" + new URLSearchParams({ status: value, kind })} aria-current={filter === value ? "page" : undefined}>{label}</Link>)}
    </nav>
    {query.update === "saved" && <p className="success notice" role="status">Enquiry status saved.</p>}
    {["invalid", "failed"].includes(query.update || "") && <p className="error notice" role="alert">The status couldn’t be updated.</p>}
    {loadFailed ? <p className="error notice" role="alert">Enquiries are unavailable. Check the database connection and schema.</p> :
      records.length === 0 ? <p className="notice">No enquiries to show.</p> :
      <div className="inquiries">
        {records.slice(0, pageSize).map((item) => <article className="inquiry" key={item.id}>
          <div className="inquiry-head"><div><h2>{item.organization}</h2><p>{item.name} · <a href={"mailto:" + item.email}>{item.email}</a></p></div><span className={"status " + item.status}>{statuses[item.status]}</span></div>
          <p className="inquiry-service">{services.find(({id}) => item.service === id)?.name ?? item.service} · {date.format(item.created_at)}</p>
                    <p>{item.kind === "demo" ? "Demo request" : item.kind === "quotation" ? "Quotation request" : "Enquiry"}{item.source && ` · ${item.source}`}</p>
          {item.phone && <p>Phone {item.phone}{/^\+[1-9]\d{7,14}$/.test(item.phone.replace(/[ ().-]/g, "")) && (
            <> · <a href={`https://wa.me/${item.phone.replace(/\D/g, "")}`}>Open WhatsApp</a></>
          )}</p>}
          {item.preferred_date && <p>Preferred date {item.preferred_date}</p>}
          {item.message && <p className="inquiry-message">{item.message}</p>}
          <form className="status-form" action={updateInquiry}>
            <input type="hidden" name="id" value={item.id}/>
            <input type="hidden" name="kind" value={kind}/>
            <label>Status<select name="status" defaultValue={item.status}>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            <button type="submit" className="button secondary small">Save status</button>
          </form>
        </article>)}
      </div>}
    {!loadFailed && (page > 1 || records.length > pageSize) && <nav className="filters" aria-label="Enquiry pages">
      {page > 1 && <Link href={pageLink(page - 1)}>Previous</Link>}
      {records.length > pageSize && <Link href={pageLink(page + 1)}>Next</Link>}
    </nav>}
  </main>;
}







