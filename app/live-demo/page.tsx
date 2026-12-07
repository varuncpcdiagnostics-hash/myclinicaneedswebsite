import { pageMetadata } from "../../lib/seo";
import Link from "next/link";
import { healthcareServices } from "../../lib/services";
import { isDemoProduct } from "../../lib/demo";

export const metadata = pageMetadata("Live software demos", "Try interactive healthcare software workflows using fictional data.", "/live-demo");

export default function DemoIndex() {
  return (
    <main className="wrap section">
      <div className="section-title"><h1 className="page-title">Live software demos</h1></div>
      <p className="intro">Explore workflows with fictional data. Guest access is available for 30 minutes per session.</p>
      <div className="cards conversion-grid">
        {healthcareServices.filter(({ id }) => isDemoProduct(id)).map(({ id, name, text }) => (
          <Link className="card" href={`/live-demo/${id}`} key={id}><h2>{name}</h2><p>{text}</p><strong>Open demo</strong></Link>
        ))}
      </div>
    </main>
  );
}

