import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap section centered">
      <h1 className="page-title">Page not found</h1>
      <div className="buttons"><Link className="button primary" href="/">Back to home</Link><Link className="button secondary" href="/#solutions">Browse products</Link></div>
    </main>
  );
}
