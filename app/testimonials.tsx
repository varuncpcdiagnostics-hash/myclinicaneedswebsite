import { database } from "../lib/db";

type Testimonial = { id: string; attribution: string; organization: string; quote: string };

export default async function Testimonials() {
  let entries: Testimonial[];
  try {
    entries = (await (await database()).query<Testimonial>(
      "SELECT id, attribution, organization, quote FROM testimonials WHERE published ORDER BY id DESC LIMIT 6",
    )).rows;
  } catch {
    return null;
  }
  if (entries.length === 0) return null;
  return (
    <section className="wrap section">
      <div className="section-title"><h2>What customers say</h2></div>
      <div className="cards">
        {entries.map(({ id, attribution, organization, quote }) => (
          <figure className="value-card testimonial" key={id}>
            <blockquote>{quote}</blockquote>
            <figcaption>{attribution} · {organization}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
