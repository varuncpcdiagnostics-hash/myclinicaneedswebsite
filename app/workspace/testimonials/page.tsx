import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { staffSignedIn } from "../../../lib/auth";
import { database } from "../../../lib/db";
import { publishTestimonial, unpublishTestimonial } from "./actions";

export const metadata: Metadata = { title: "Manage testimonials", robots: { index: false } };

export const dynamic = "force-dynamic";

type Testimonial = { id: string; attribution: string; organization: string; quote: string };

export default async function TestimonialAdmin({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  if (!(await staffSignedIn())) redirect("/login");
  const { result } = await searchParams;
  let entries: Testimonial[] = [];
  let unavailable = false;
  try {
    entries = (await (await database()).query<Testimonial>(
      "SELECT id, attribution, organization, quote FROM testimonials WHERE published ORDER BY id DESC LIMIT 100",
    )).rows;
  } catch {
    unavailable = true;
  }
  return (
    <main className="wrap section">
      <Link href="/workspace">Back to enquiries</Link>
      <h1 className="page-title demo-title">Manage testimonials</h1>
      {result === "saved" && <p role="status">Publication settings saved.</p>}
      {result === "invalid" && <p role="alert">Check the quotation, attribution and approval.</p>}
      {(result === "failed" || unavailable) && <p role="alert">Testimonials are temporarily unavailable.</p>}
      <form className="form-card" action={publishTestimonial}>
        <h2>Publish an approved testimonial</h2>
        <div className="field-grid">
          <label>Customer name or role<input name="attribution" required maxLength={150} /></label>
          <label>Organization<input name="organization" required maxLength={150} /></label>
        </div>
        <label>Approved quotation<textarea name="quote" required minLength={10} maxLength={1000} rows={4} /></label>
        <label className="check-line"><input name="approved" type="checkbox" required />I verified this quotation and have approval to publish it.</label>
        <button type="submit" className="button primary" disabled={unavailable}>Publish testimonial</button>
      </form>
      {entries.map((entry) => (
        <article className="inquiry demo-title" key={entry.id}>
          <p>{entry.quote}</p>
          <p>{entry.attribution} · {entry.organization}</p>
          <form action={unpublishTestimonial}><input type="hidden" name="id" value={entry.id} /><button type="submit" className="button secondary small">Unpublish</button></form>
        </article>
      ))}
    </main>
  );
}



