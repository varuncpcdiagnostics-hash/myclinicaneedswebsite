import type { Metadata } from "next";
import Link from "next/link";
import { Activity } from "lucide-react";
import { pageMetadata } from "../lib/seo";
import "./styles.css";

const description = "Healthcare software since 2008 for hospitals, laboratories, pharmacies and clinics, including instrument integration and WhatsApp-enabled applications.";

export const metadata: Metadata = {
  ...pageMetadata("MyClinicalNeed | Healthcare Software", description, "/"),
  title: { default: "MyClinicalNeed | Healthcare Software", template: "%s | MyClinicalNeed" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const whatsapp = process.env.WHATSAPP_ENQUIRY_NUMBER;
  return (
    <html lang="en">
      <body>
        <header className="header">
          <div className="wrap nav">
            <Link href="/" className="brand"><span className="brand-icon"><Activity size={21}/></span>MyClinical<span>Need</span></Link>
            <nav aria-label="Main navigation">
              <Link href="/#solutions">Products</Link>
              <Link href="/#industries">Solutions</Link>
              <Link href="/#technology">Services</Link>
              <Link href="/#about">Company</Link>
              <Link href="/contact">Support</Link>
            </nav>
            <Link className="button small primary" href="/contact?demo=1">Request demo</Link>
          </div>
        </header>
        {children}
        {whatsapp && /^[1-9]\d{7,14}$/.test(whatsapp) && <a className="button primary whatsapp-enquiry" href={`https://wa.me/${whatsapp}`}>WhatsApp enquiry</a>}
        <footer className="footer">
          <div className="wrap footer-grid">
            <div className="footer-identity">
              <Link href="/" className="brand">
                <span className="brand-icon"><Activity size={21} aria-hidden="true" /></span>
                MyClinical<span>Need</span>
              </Link>
              <p>Healthcare software since 2008</p>
            </div>
            <nav aria-label="Footer navigation">
              <Link href="/#solutions">Products</Link>
              <Link href="/#about">Company</Link>
              <Link href="/live-demo">Live demos</Link>
              <Link href="/contact?demo=1">Request a demo</Link>
            </nav>
            <address>
              <a href="mailto:info@myclinicalneeds.com">info@myclinicalneeds.com</a>
              <a href="tel:+919961018888">+91 99610 18888</a>
              <span>Thrissur, Kerala, India</span>
            </address>
          </div>
        </footer>
      </body>
    </html>
  );
}
