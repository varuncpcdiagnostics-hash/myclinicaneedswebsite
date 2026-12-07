import Link from "next/link";
import { redirect } from "next/navigation";
import { staffSignedIn } from "../../../lib/auth";
import { database } from "../../../lib/db";
import { storageProvider } from "../../../lib/attachments";
import { integrationSettings, integrations, type Channel } from "../../../lib/integrations";
import { saveIntegration, testIntegration } from "./actions";

export const metadata = { title: "Integrations", robots: { index: false } };
export const dynamic = "force-dynamic";

type Check = { channel: Channel; passed: boolean; checked_at: Date };

export default async function IntegrationsPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  if (!(await staffSignedIn())) redirect("/login");
  const { result } = await searchParams;
  let checks: Check[] = [];
  const settings = await integrationSettings().catch(() => null);
  let unavailable = !settings;

  try {
    checks = (await (await database()).query<Check>("SELECT channel, passed, checked_at FROM integration_checks")).rows;
  } catch {
    unavailable = true;
  }

  return (
    <main className="wrap section">
      <Link href="/workspace">Back to enquiries</Link>
      <h1 className="page-title workspace-heading">Integrations</h1>
      {result === "saved" && <p className="success notice" role="status">Integration settings saved.</p>}
      {result === "invalid" && <p className="error notice" role="alert">Check the domain, phone number ID or Graph API version.</p>}
      {result === "passed" && <p className="success notice" role="status">Connection check passed.</p>}
      {result === "failed" && <p className="error notice" role="alert">Connection check failed. Check credentials, permissions and provider settings.</p>}
      {result === "configuration" && <p className="error notice" role="alert">Configure this provider on the server before running a check.</p>}
      {(unavailable || result === "unavailable") && <p className="error notice" role="alert">Connection history is unavailable. Check the database and migration.</p>}
      <div className="admin-grid">
        {(Object.keys(integrations) as Channel[]).map((channel) => {
          const integration = integrations[channel];
          const configured = settings !== null && integration.configured(settings);
          const check = checks.find((item) => item.channel === channel);
          return (
            <article className="form-card" key={channel}>
              <h2>{integration.title}</h2>
              <p><strong>{channel === "storage" && storageProvider() === "local" ? "Local preview storage" : integration.provider}</strong></p>
              <p>{integration.description}</p>
              <p>{configured ? "Configured on the server" : "Awaiting server configuration"}</p>
              {configured && check && <p>Last check {check.passed ? "passed" : "failed"} · {new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(check.checked_at)}</p>}
              {settings && channel !== "storage" && <form action={saveIntegration}>
                <input type="hidden" name="channel" value={channel} />
                {channel === "email" ? (
                  <label>Verified sending domain<input name="account" maxLength={253} defaultValue={settings.emailDomain} placeholder="example.com" /></label>
                ) : (
                  <>
                    <label>Business phone number ID<input name="account" inputMode="numeric" maxLength={25} defaultValue={settings.whatsappId} required /></label>
                    <label>Graph API version<input name="version" maxLength={12} defaultValue={settings.whatsappVersion} required /></label>
                  </>
                )}
                <button type="submit" className="button secondary small">Save settings</button>
              </form>}
              <form action={testIntegration}>
                <input type="hidden" name="channel" value={channel} />
                <button type="submit" className="button secondary small" disabled={!configured || unavailable}>Check connection</button>
              </form>
            </article>
          );
        })}
      </div>
    </main>
  );
}

