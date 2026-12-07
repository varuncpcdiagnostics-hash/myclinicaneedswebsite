"use server";

import { redirect } from "next/navigation";
import { staffSignedIn } from "../../../lib/auth";
import { database } from "../../../lib/db";
import { integrationSettings, integrations, isChannel } from "../../../lib/integrations";

export async function testIntegration(form: FormData) {
  if (!(await staffSignedIn())) redirect("/login");
  const channel = String(form.get("channel") ?? "");
  if (!isChannel(channel)) redirect("/workspace/integrations?result=configuration");
  const settings = await integrationSettings().catch(() => null);
  if (!settings) redirect("/workspace/integrations?result=unavailable");
  if (!integrations[channel].configured(settings)) redirect("/workspace/integrations?result=configuration");

  let passed = false;
  try {
    await integrations[channel].check(settings);
    passed = true;
  } catch {
    // Provider responses may contain account details. Only persist the outcome.
  }

  try {
    await (await database()).query(
      `INSERT INTO integration_checks (channel, passed) VALUES ($1, $2)
       ON CONFLICT (channel) DO UPDATE SET passed = excluded.passed, checked_at = now()`,
      [channel, passed],
    );
  } catch {
    redirect("/workspace/integrations?result=unavailable");
  }

  redirect("/workspace/integrations?result=" + (passed ? "passed" : "failed"));
}


export async function saveIntegration(form: FormData) {
  if (!(await staffSignedIn())) redirect("/login");
  const channel = String(form.get("channel") ?? "");
  const account = String(form.get("account") ?? "").trim();
  const version = String(form.get("version") ?? "").trim();
  const emailValid = channel === "email" && (!account || (account.length <= 253 && /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(account)));
  const whatsappValid = channel === "whatsapp" && /^\d{5,25}$/.test(account) && /^v\d{1,3}\.\d+$/.test(version);
  if (!emailValid && !whatsappValid) redirect("/workspace/integrations?result=invalid");

  try {
    await (await database()).query(
      `WITH settings AS (
        INSERT INTO integration_settings (channel, account, api_version) VALUES ($1, $2, $3)
        ON CONFLICT (channel) DO UPDATE SET account = excluded.account, api_version = excluded.api_version
      )
      DELETE FROM integration_checks WHERE channel = $1`,
      [channel, channel === "email" ? account.toLowerCase() : account, channel === "whatsapp" ? version : null],
    );
  } catch {
    redirect("/workspace/integrations?result=unavailable");
  }
  redirect("/workspace/integrations?result=saved");
}
