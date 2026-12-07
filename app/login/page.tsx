import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { staffConfigured, staffSignedIn } from "../../lib/auth";
import SignInForm from "../sign-in/form";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Login() {
  if (await staffSignedIn()) redirect("/workspace");
  return (
    <main className="wrap section centered">
      <div className="form-card login-card">
        <span className="symbol"><ShieldCheck size={23} /></span>
        <h1 className="page-title">Admin login</h1>
        {staffConfigured() ? <SignInForm admin /> : <p>Admin login is awaiting server configuration.</p>}
      </div>
    </main>
  );
}
