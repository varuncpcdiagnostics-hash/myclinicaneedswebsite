import "server-only";

import { checkStorage, storageProvider } from "./attachments";
import { database } from "./db";

export async function integrationSettings() {
  const { rows } = await (await database()).query<{ channel: string; account: string | null; api_version: string | null }>(
    "SELECT channel, account, api_version FROM integration_settings",
  );
  const email = rows.find(({ channel }) => channel === "email");
  const whatsapp = rows.find(({ channel }) => channel === "whatsapp");
  return {
    emailDomain: email?.account ?? "",
    whatsappId: whatsapp?.account ?? process.env.WHATSAPP_PHONE_NUMBER_ID ?? "",
    whatsappVersion: whatsapp?.api_version ?? process.env.WHATSAPP_GRAPH_VERSION ?? "",
  };
}

export type Settings = Awaited<ReturnType<typeof integrationSettings>>;

async function providerRequest(url: string, token: string) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error("Provider rejected the connection check.");
  }
  return response;
}

async function checkEmail(settings: Settings) {
  const token = process.env.RESEND_API_KEY;
  if (!token) throw new Error("Email integration is awaiting configuration.");
  let url: string | undefined = "https://api.resend.com/domains?limit=100";
  for (let page = 0; url && page < 20; page += 1) {
    const response = await providerRequest(url, token);
    if (!settings.emailDomain) {
      await response.body?.cancel();
      return;
    }
    const result = await response.json() as { data?: { id: string; name: string; status: string }[]; has_more?: boolean };
    if (result.data?.some(({ name, status }) => name.toLowerCase() === settings.emailDomain && status === "verified")) return;
    const last = result.data?.at(-1);
    url = result.has_more && last ? "https://api.resend.com/domains?limit=100&after=" + encodeURIComponent(last.id) : undefined;
  }
  throw new Error("The selected domain could not be verified.");
}

function validWhatsApp(settings: Settings) {
  return /^\d{5,25}$/.test(settings.whatsappId) && /^v\d{1,3}\.\d+$/.test(settings.whatsappVersion);
}

async function checkWhatsApp(settings: Settings) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token || !validWhatsApp(settings)) throw new Error("WhatsApp integration is awaiting configuration.");
  const response = await providerRequest(
    `https://graph.facebook.com/${settings.whatsappVersion}/${settings.whatsappId}?fields=id`,
    token,
  );
  const result = await response.json() as { id?: string };
  if (result.id !== settings.whatsappId) throw new Error("Unexpected phone number ID.");
}

export const integrations = {
  email: {
    title: "Email", provider: "Resend",
    description: "Verify access to the Resend account or a specific sending domain.",
    configured: () => Boolean(process.env.RESEND_API_KEY),
    check: checkEmail,
  },
  whatsapp: {
    title: "WhatsApp", provider: "Meta WhatsApp Cloud API",
    description: "Verify access to the configured WhatsApp Business phone number.",
    configured: (settings: Settings) => Boolean(process.env.WHATSAPP_ACCESS_TOKEN) && validWhatsApp(settings),
    check: checkWhatsApp,
  },
  storage: {
    title: "Software attachments", provider: "S3-compatible storage",
    description: "Check access to the private bucket or local attachment directory.",
    configured: () => Boolean(storageProvider()),
    check: checkStorage,
  },
} as const;

export type Channel = keyof typeof integrations;

export function isChannel(value: string): value is Channel {
  return Object.hasOwn(integrations, value);
}
