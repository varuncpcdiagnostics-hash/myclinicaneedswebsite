import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  DeleteObjectCommand, GetObjectCommand, HeadBucketCommand, PutObjectCommand, S3Client,
} from "@aws-sdk/client-s3";
import { localAdminEnabled } from "./auth";

export const maximumAttachmentBytes = 25 * 1024 * 1024;
export type StorageProvider = "local" | "s3";

export function storageProvider(): StorageProvider | undefined {
  if (process.env.ATTACHMENT_BUCKET) return "s3";
  if (localAdminEnabled()) return "local";
}

function s3() {
  const Bucket = process.env.ATTACHMENT_BUCKET;
  if (!Bucket) throw new Error("Attachment bucket is missing.");
  const client = new S3Client({
    region: process.env.ATTACHMENT_REGION || "auto",
    endpoint: process.env.ATTACHMENT_ENDPOINT || undefined,
    forcePathStyle: process.env.ATTACHMENT_PATH_STYLE === "1",
    maxAttempts: 2,
  });
  return { client, Bucket };
}

const folder = () => join(process.cwd(), ".local-attachments");
const key = (id: string) => "software-attachments/" + id;

export async function checkStorage() {
  if (storageProvider() === "local") {
    await mkdir(folder(), { recursive: true });
    return;
  }
  const { client, Bucket } = s3();
  await client.send(new HeadBucketCommand({ Bucket }), { abortSignal: AbortSignal.timeout(8000) });
}

export async function putAttachment(provider: StorageProvider, id: string, bytes: Uint8Array) {
  if (provider === "local") {
    await mkdir(folder(), { recursive: true });
    await writeFile(join(folder(), id), bytes, { flag: "wx" });
    return;
  }
  const { client, Bucket } = s3();
  await client.send(new PutObjectCommand({ Bucket, Key: key(id), Body: bytes, ContentType: "application/octet-stream" }), {
    abortSignal: AbortSignal.timeout(20000),
  });
}

export async function readAttachment(provider: StorageProvider, id: string) {
  if (provider === "local") {
    if (!localAdminEnabled()) throw new Error("Local attachments are unavailable.");
    return new Uint8Array(await readFile(join(folder(), id)));
  }
  const { client, Bucket } = s3();
  const { Body } = await client.send(new GetObjectCommand({ Bucket, Key: key(id) }), { abortSignal: AbortSignal.timeout(15000) });
  if (!Body) throw new Error("Attachment body is missing.");
  return Body.transformToWebStream();
}

export async function removeAttachment(provider: StorageProvider, id: string) {
  if (provider === "local") {
    await rm(join(folder(), id), { force: true });
    return;
  }
  const { client, Bucket } = s3();
  await client.send(new DeleteObjectCommand({ Bucket, Key: key(id) }), { abortSignal: AbortSignal.timeout(8000) });
}
