"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { staffSignedIn } from "../../../lib/auth";
import { database } from "../../../lib/db";
import { maximumAttachmentBytes, putAttachment, removeAttachment, storageProvider } from "../../../lib/attachments";
import { healthcareServices } from "../../../lib/services";

const signatures: Record<string, number[][]> = {
  pdf: [[0x25, 0x50, 0x44, 0x46, 0x2d]],
  zip: [[0x50, 0x4b, 0x03, 0x04], [0x50, 0x4b, 0x05, 0x06]],
  exe: [[0x4d, 0x5a]],
  msi: [[0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]],
};

export async function uploadAttachment(form: FormData) {
  if (!(await staffSignedIn())) redirect("/login");
  const provider = storageProvider();
  if (!provider) redirect("/workspace/attachments?result=configuration");

  const product = String(form.get("product") ?? "");
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > maximumAttachmentBytes ||
      !healthcareServices.some(({ id }) => id === product)) {
    redirect("/workspace/attachments?result=invalid");
  }

  const filename = (file.name.split(/[\\/]/).at(-1) ?? "").replace(/[^a-zA-Z0-9 _().-]/g, "_").trim();
  const extension = filename.split(".").at(-1)?.toLowerCase() ?? "";
  if (filename.length > 180 || !filename.includes(".") || !Object.hasOwn(signatures, extension)) {
    redirect("/workspace/attachments?result=invalid");
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!signatures[extension].some((prefix) => prefix.every((byte, index) => bytes[index] === byte))) {
    redirect("/workspace/attachments?result=invalid");
  }

  const id = randomUUID();
  try {
    const db = await database();
    await putAttachment(provider, id, bytes);
    try {
      await db.query(
        "INSERT INTO software_attachments (id, product, filename, bytes, provider) VALUES ($1, $2, $3, $4, $5)",
        [id, product, filename, bytes.length, provider],
      );
    } catch (error) {
      try {
        const saved = await db.query("SELECT id FROM software_attachments WHERE id = $1", [id]);
        if (saved.rows.length === 0) await removeAttachment(provider, id);
      } catch {
        console.error("Attachment cleanup could not be confirmed.");
      }
      throw error;
    }
  } catch {
    redirect("/workspace/attachments?result=failed");
  }

  redirect("/workspace/attachments?result=saved");
}
