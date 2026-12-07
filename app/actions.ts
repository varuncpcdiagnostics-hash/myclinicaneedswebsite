"use server";

import { redirect } from "next/navigation";
import { isDemoProduct } from "../lib/demo";
import { database } from "../lib/db";
import { endSession, passwordMatches, staffConfigured, staffSignedIn, startSession } from "../lib/auth";
import { services, statuses } from "../lib/services";

type FormState = { message: string; success?: boolean };

export async function submitInquiry(_: FormState, form: FormData): Promise<FormState> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const name = read("name");
  const email = read("email").toLowerCase();
  const organization = read("organization");
  const service = read("service");
  const details = read("message");
  const kind = read("kind") === "demo" ? "demo" : read("kind") === "quotation" ? "quotation" : "enquiry";
  const demo = kind === "demo";
  const source = ["live-demo", "product"].find((value) => value === read("source")) ?? "contact";
  const phone = read("phone");
  const preferredDate = read("preferredDate");
  if (demo && (!/^[+0-9 ().-]{7,30}$/.test(phone) || phone.replace(/\D/g, "").length < 7 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) ||
      new Date(preferredDate).toJSON()?.slice(0, 10) !== preferredDate ||
      preferredDate < new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date()))) {
    return { message: "Enter a valid phone number and preferred date." };
  }
  const submissionId = read("submissionId");
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(submissionId) ||
      name.length < 2 || name.length > 100 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !organization ||
      organization.length > 150 || (!demo && details.length < 10) || details.length > 2000 ||
      !services.some((item) => item.id === service)) {
    return { message: "Check your contact details and enter a message of at least 10 characters." };
  }
  if (read("website")) return { message: "Your enquiry was received.", success: true };
  try {
    await (await database()).query(
      `INSERT INTO inquiries (submission_id, name, email, organization, service, message, kind, phone, preferred_date, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (submission_id) DO NOTHING`,
      [submissionId, name, email, organization, service, details, kind, demo ? phone : null, demo ? preferredDate : null, source],
    );
  } catch {
    return { message: "We couldn’t save your enquiry. Please retry or email info@myclinicalneeds.com." };
  }
  return { message: demo ? "Your demo request was received. Our team will confirm availability by email." : "Your enquiry was received. Our team will follow up by email.", success: true };
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!staffConfigured()) return { message: "Staff sign-in is awaiting configuration." };
  const username = form.has("username") ? String(form.get("username") ?? "").trim() : undefined;
  if (!(await passwordMatches(String(form.get("password") ?? ""), username))) {
    return { message: "The sign-in details are incorrect." };
  }
  await startSession();
  redirect("/workspace");
}

export async function signOut() {
  await endSession();
  redirect("/login");
}

export async function updateInquiry(form: FormData) {
  if (!(await staffSignedIn())) redirect("/login");
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");
  const resultPath = "/workspace?" + (form.get("kind") === "demo" ? "kind=demo&" : "");
  if (!/^[1-9][0-9]{0,17}$/.test(id) || !Object.hasOwn(statuses, status)) {
    redirect(resultPath + "update=invalid");
  }
  let updated = false;
  try {
    const result = await (await database()).query("UPDATE inquiries SET status = $1 WHERE id = $2", [status, id]);
    updated = result.rowCount === 1;
  } catch {
    redirect(resultPath + "update=failed");
  }
  redirect(updated ? resultPath + "update=saved" : resultPath + "update=invalid");
}




export async function recordDemoStart(product: string) {
  if (!isDemoProduct(product)) return;
  try {
    await (await database()).query(
      `INSERT INTO demo_usage (product) VALUES ($1)
       ON CONFLICT (product, day) DO UPDATE SET starts = demo_usage.starts + 1`,
      [product],
    );
  } catch {
    console.error("Demo usage could not be recorded.");
  }
}


