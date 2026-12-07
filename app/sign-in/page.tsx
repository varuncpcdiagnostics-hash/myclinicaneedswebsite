import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { staffSignedIn, staffConfigured, localAdminEnabled } from "../../lib/auth";
import SignInForm from "./form";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SignIn() {
  if (localAdminEnabled()) redirect("/login");
  if (await staffSignedIn()) redirect("/workspace");
  return <main className="wrap section centered">
    <div className="form-card">
      <p className="eyebrow"><span/>Staff workspace</p>
      <h1 className="page-title">Sign in</h1>
      {staffConfigured() ? <SignInForm/> : <p>Staff sign-in is awaiting configuration.</p>}
    </div>
  </main>;
}

