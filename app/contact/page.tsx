import type { Metadata } from "next";
import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import { Mail, MapPin, Phone } from "lucide-react";
import { pageMetadata } from "../../lib/seo";
import InquiryForm from "./form";

export const metadata: Metadata = pageMetadata("Contact and demo requests", "Contact MyClinicalNeed to request a product demo or quotation.", "/contact");

export default async function Contact({ searchParams }: { searchParams: Promise<{ service?: string; demo?: string; quote?: string; source?: string }> }) {
  await connection();
  const { service, demo, quote, source } = await searchParams;
  return <main className="wrap section contact-grid">
    <div>
      <p className="eyebrow"><span/>Contact</p>
      <h1 className="page-title">Let’s talk about your workflow.</h1>
      <p className="intro">Request a product demo or tell us what you’d like to build.</p>
      <address>
        <a href="mailto:info@myclinicalneeds.com"><Mail size={19}/>info@myclinicalneeds.com</a>
        <a href="tel:+919961018888"><Phone size={19}/>+91 99610 18888</a>
        <p><MapPin size={19}/>1st Floor, Mariya Complex, Paravattani, Thrissur 680655, Kerala</p>
      </address>
    </div>
    <InquiryForm submissionId={randomUUID()} selected={service} kind={demo === "1" ? "demo" : quote === "1" ? "quotation" : "enquiry"} source={source}/>
  </main>;
}



