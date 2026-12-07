"use server";

import { redirect } from "next/navigation";
import { staffSignedIn } from "../../../lib/auth";
import { database } from "../../../lib/db";

export async function publishTestimonial(form: FormData) {
  if (!(await staffSignedIn())) redirect("/login");
  const attribution = String(form.get("attribution") ?? "").trim();
  const organization = String(form.get("organization") ?? "").trim();
  const quote = String(form.get("quote") ?? "").trim();
  const approved = form.get("approved") === "on";
  if (!attribution || attribution.length > 150 || !organization || organization.length > 150 ||
      quote.length < 10 || quote.length > 1000 || !approved) {
    redirect("/workspace/testimonials?result=invalid");
  }
  try {
    await (await database()).query(
      "INSERT INTO testimonials (attribution, organization, quote, published) VALUES ($1, $2, $3, true)",
      [attribution, organization, quote],
    );
  } catch {
    redirect("/workspace/testimonials?result=failed");
  }
  redirect("/workspace/testimonials?result=saved");
}

export async function unpublishTestimonial(form: FormData) {
  if (!(await staffSignedIn())) redirect("/login");
  const id = String(form.get("id") ?? "");
  if (!/^[1-9][0-9]{0,17}$/.test(id)) redirect("/workspace/testimonials?result=invalid");
  try {
    await (await database()).query("UPDATE testimonials SET published = false WHERE id = $1", [id]);
  } catch {
    redirect("/workspace/testimonials?result=failed");
  }
  redirect("/workspace/testimonials?result=saved");
}

