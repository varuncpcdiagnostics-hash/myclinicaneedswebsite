import Link from "next/link";
import { redirect } from "next/navigation";
import { staffSignedIn } from "../../../lib/auth";
import { database } from "../../../lib/db";
import { storageProvider } from "../../../lib/attachments";
import { healthcareServices } from "../../../lib/services";
import { uploadAttachment } from "./actions";

export const metadata = { title: "Software attachments", robots: { index: false } };
export const dynamic = "force-dynamic";

type Attachment = { id: string; product: string; filename: string; bytes: number; provider: string };

export default async function Attachments({ searchParams }: { searchParams: Promise<{ result?: string; page?: string }> }) {
  if (!(await staffSignedIn())) redirect("/login");
  const { result, page } = await searchParams;
  const pageNumber = Math.min(10000, Math.max(1, Number.parseInt(page ?? "", 10) || 1));
  const pageSize = 25;
  const provider = storageProvider();
  let attachments: Attachment[] = [];
  let unavailable = false;
  try {
    attachments = (await (await database()).query<Attachment>(
      "SELECT id, product, filename, bytes, provider FROM software_attachments ORDER BY created_at DESC, id DESC LIMIT $1 OFFSET $2",
      [pageSize + 1, (pageNumber - 1) * pageSize],
    )).rows;
  } catch {
    unavailable = true;
  }

  return (
    <main className="wrap section">
      <Link href="/workspace">Back to enquiries</Link>
      <h1 className="page-title workspace-heading">Software attachments</h1>
      <p className="intro">Store installers and product documentation. Downloads require staff sign-in.</p>
      {result === "saved" && <p className="success notice" role="status">Attachment uploaded.</p>}
      {result === "invalid" && <p className="error notice" role="alert">Choose a product and a valid PDF, ZIP, EXE or MSI file up to 25 MiB.</p>}
      {(result === "failed" || unavailable) && <p className="error notice" role="alert">Attachments are unavailable. Check the database and storage settings.</p>}
      {(!provider || result === "configuration") && <p className="notice">Configure private object storage to upload files.</p>}

      {provider && !unavailable && (
        <form className="form-card demo-title" action={uploadAttachment}>
          <h2>Upload a software attachment</h2>
          <p className="help">{provider === "local" ? "Files in this preview are stored on this machine." : "Files are stored in the configured private bucket."}</p>
          <label>Product<select name="product" required defaultValue="">
            <option value="" disabled>Select a product</option>
            {healthcareServices.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
          </select></label>
          <label>File<input type="file" name="file" accept=".pdf,.zip,.exe,.msi" required /></label>
          <button type="submit" className="button primary">Upload attachment</button>
        </form>
      )}

      {!unavailable && attachments.length === 0 && <p>No attachments on this page.</p>}
      {attachments.length > 0 && (
        <ul className="attachment-list">
          {attachments.slice(0, pageSize).map((item) => (
            <li className="inquiry" key={item.id}>
              <div><strong>{item.filename}</strong><p>{healthcareServices.find(({ id }) => id === item.product)?.name} · {new Intl.NumberFormat("en-IN", { style: "unit", unit: "kilobyte", maximumFractionDigits: 1 }).format(item.bytes / 1000)} · {item.provider === "local" ? "Local" : "Cloud"}</p></div>
              <a className="button secondary small" href={`/workspace/attachments/${item.id}`} aria-label={`Download ${item.filename}`}>Download</a>
            </li>
          ))}
        </ul>
      )}
      {!unavailable && (pageNumber > 1 || attachments.length > pageSize) && (
        <nav className="filters" aria-label="Attachment pages">
          {pageNumber > 1 && <Link href={`?page=${pageNumber - 1}`}>Previous</Link>}
          {attachments.length > pageSize && <Link href={`?page=${pageNumber + 1}`}>Next</Link>}
        </nav>
      )}
    </main>
  );
}
