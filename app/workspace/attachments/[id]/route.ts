import { staffSignedIn } from "../../../../lib/auth";
import { database } from "../../../../lib/db";
import { readAttachment, type StorageProvider } from "../../../../lib/attachments";

type Attachment = { filename: string; bytes: number; provider: StorageProvider };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await staffSignedIn())) return new Response("Sign in required.", { status: 401 });
  const { id } = await params;
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
    return new Response("Attachment not found.", { status: 404 });
  }

  try {
    const { rows: [attachment] } = await (await database()).query<Attachment>(
      "SELECT filename, bytes, provider FROM software_attachments WHERE id = $1",
      [id],
    );
    if (!attachment) return new Response("Attachment not found.", { status: 404 });

    const payload = await readAttachment(attachment.provider, id);
    const body = payload instanceof Uint8Array ? new ArrayBuffer(payload.length) : payload;
    if (payload instanceof Uint8Array && body instanceof ArrayBuffer) new Uint8Array(body).set(payload);
    const filename = attachment.filename.replace(/[^a-zA-Z0-9 _().-]/g, "_");

    return new Response(body, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(attachment.bytes),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Attachment unavailable.", { status: 503 });
  }
}
