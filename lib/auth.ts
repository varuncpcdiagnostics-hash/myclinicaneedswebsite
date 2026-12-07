import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

const cookieName = "mcn_staff";
const sessionSeconds = 8 * 60 * 60;

export function localAdminEnabled() {
  return process.env.LOCAL_ADMIN === "1" && process.env.LOCAL_DATABASE === "1" && !process.env.DATABASE_URL;
}

async function localRequest() {
  return localAdminEnabled() && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test((await headers()).get("host") ?? "");
}

export function staffConfigured() {
  const minimumPasswordLength = process.env.ALLOW_SHORT_STAFF_PASSWORD === "1" ? 8 : 24;
  return (process.env.SESSION_SECRET?.length ?? 0) >= 32 &&
    (localAdminEnabled() || (process.env.STAFF_PASSWORD?.length ?? 0) >= minimumPasswordLength);
}


export async function passwordMatches(value: string, username?: string) {
  if (!staffConfigured() || value.length > 256) return false;
  if (localAdminEnabled() && (!(await localRequest()) || username !== "admin")) return false;
  if (!localAdminEnabled() && username !== undefined && username !== (process.env.STAFF_USERNAME || "admin")) return false;
  const digest = (input: string) => createHash("sha256").update(input).digest();
  return timingSafeEqual(digest(value), digest(staffPassword()));
}

function staffPassword() {
  return localAdminEnabled() ? "admin123" : process.env.STAFF_PASSWORD ?? "";
}

function signature(payload: string) {
  return createHmac("sha256", process.env.SESSION_SECRET ?? "")
    .update(payload).update("\n").update(staffPassword()).digest("hex");
}

export async function staffSignedIn() {
  if (!staffConfigured() || (localAdminEnabled() && !(await localRequest()))) return false;
  const token = (await cookies()).get(cookieName)?.value ?? "";
  const parts = /^(\d{1,13})\.([0-9a-f]{32})\.([0-9a-f]{64})$/.exec(token);
  if (!parts || Number(parts[1]) <= Date.now()) return false;
  return timingSafeEqual(
    Buffer.from(parts[3], "hex"),
    Buffer.from(signature(parts[1] + "." + parts[2]), "hex"),
  );
}

export async function startSession() {
  const payload = (Date.now() + sessionSeconds * 1000) + "." + randomBytes(16).toString("hex");
  (await cookies()).set(cookieName, payload + "." + signature(payload), {
    httpOnly: true, secure: process.env.NODE_ENV === "production" && !localAdminEnabled(),
    sameSite: "lax", path: "/", maxAge: sessionSeconds,
  });
}

export async function endSession() {
  (await cookies()).delete(cookieName);
}

