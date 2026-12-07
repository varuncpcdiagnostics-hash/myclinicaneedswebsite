import Link from "next/link";
import Testimonials from "./testimonials";
import WorkflowPreview from "./workflow-preview";
import { ArrowDown, ArrowRight, ArrowUpRight, Building2, ClipboardList, FlaskConical, Link2, MessageCircle, Monitor, Pill, Receipt, Workflow } from "lucide-react";
import { healthcareServices } from "../lib/services";

const solutionIcons = {
  hms: Building2,
  lis: FlaskConical,
  middleware: Link2,
  pharmacy: Pill,
  clinic: Monitor,
  billing: Receipt,
  patient: ClipboardList,
  whatsapp: MessageCircle,
  integration: Workflow,
};

const values = [
  { name: "Innovation", text: "Continuously developing smarter healthcare technologies." },
  { name: "Affordability", text: "Making advanced software accessible to healthcare institutions of all sizes." },
  { name: "Reliability", text: "Delivering dependable and secure software solutions." },
  { name: "Customer Commitment", text: "Providing dedicated technical assistance and customer support." },
  { name: "Continuous Improvement", text: "Adapting to evolving healthcare and technology requirements." },
];

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow"><span />MyClinicalNeed</p>
            <h1>Powerful Software. <em>Affordable Solutions.</em> Limitless Possibilities.</h1>
            <p className="intro">Intelligent software. Since 2008.</p>
            <div className="buttons">
              <Link className="button primary" href="/live-demo">Try live demo <ArrowUpRight size={18} /></Link>
              <a className="button secondary" href="#solutions">Explore products <ArrowDown size={16} /></a>
              <Link className="button secondary" href="/contact?quote=1">Get a free quotation</Link>
            </div>
          </div>
          <WorkflowPreview />
        </div>
      </section>

      <div className="highlights">
        <dl className="wrap highlights-grid">
          <div><dt>2008</dt><dd>Founded in Kerala</dd></div>
          <div><dt>Healthcare</dt><dd>Software built for care teams</dd></div>
          <div><dt>Online &amp; offline</dt><dd>Deployment options vary by product</dd></div>
        </dl>
      </div>

      <section className="wrap section" id="solutions">
        <div className="section-title"><h2>One company. Multiple solutions.</h2><p>Explore software for your healthcare team.</p></div>
        <div className="cards">
          {healthcareServices.map(({ id, name, text }) => {
            const Icon = solutionIcons[id];
            return (
              <Link className="card" id={`solution-${id}`} key={id} href={`/products/${id}`}>
                <span className="symbol"><Icon size={22} aria-hidden="true" /></span>
                <ArrowRight className="card-arrow" size={20} aria-hidden="true" />
                <h3>{name}</h3>
                <p>{text}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="about" id="demos">
        <div className="wrap about-grid">
          <h2>Try a workflow before you book a demo</h2>
          <div className="profile-copy">
            <p>Explore registration, billing, reporting and stock workflows with fictional data in a guest session.</p>
            <div><Link className="button primary" href="/live-demo">Browse live demos <ArrowUpRight size={18} /></Link></div>
          </div>
        </div>
      </section>

      <section className="about" id="industries">
        <div className="wrap about-grid">
          <h2>Built for healthcare teams</h2>
          <p>We work with hospitals, laboratories, pharmacies, clinics and diagnostic centres. Tell us how your team works and which systems you need to connect.</p>
        </div>
      </section>

      <section className="wrap section about-grid" id="technology">
        <h2>Deployment and integration</h2>
        <div className="profile-copy">
          <p>Discuss cloud and desktop deployment, API integrations, and instrument connectivity for your workflow. Analyzer and protocol compatibility depend on the product and equipment.</p>
          <p>Contact our team for implementation, training or product support.</p>
          <div><Link className="button secondary" href="/contact">Contact support <ArrowUpRight size={18} /></Link></div>
        </div>
      </section>

      <section className="about" id="about">
        <div className="wrap about-grid">
          <h2>About Us</h2>
          <div className="profile-copy">
            <p>Established in 2008, MyClinicalNeed is a healthcare software development company dedicated to delivering innovative, reliable and affordable digital solutions for the healthcare industry.</p>
            <p>Founded by <strong>Mr. Satheek K</strong>, our journey began with a vision to make healthcare technology accessible to everyone, from small-scale diagnostic laboratories to large healthcare institutions.</p>
          </div>
        </div>
      </section>

      <section className="wrap section about-grid">
        <h2>Our Journey</h2>
        <div className="profile-copy">
          <p>Our technological journey started in 2008 with Java and Microsoft SQL Server. We initially developed and launched affordable laboratory management software specifically designed for small-scale diagnostic laboratories.</p>
          <p>Understanding the challenges faced by healthcare professionals, we introduced budget-friendly, offline-capable software solutions that enabled laboratories to manage their daily operations without depending on continuous internet connectivity.</p>
          <p>As part of our commitment to innovation, we pioneered WhatsApp-integrated healthcare software in Kerala, enabling more convenient digital communication between healthcare providers and patients.</p>
          <p>Over the years, we have expanded our expertise, strengthened our development team and introduced a diverse portfolio of healthcare software solutions.</p>
          <p>Today, MyClinicalNeed is supported by a growing team of developers and technical professionals committed to building modern, scalable and user-friendly healthcare applications.</p>
        </div>
      </section>

      <section className="about">
        <div className="wrap profile-pair">
          <div className="profile-copy">
            <h2>Our Mission</h2>
            <p>To simplify healthcare operations through affordable, innovative and reliable software solutions that improve operational efficiency and enhance patient care.</p>
          </div>
          <div className="profile-copy">
            <h2>Our Vision</h2>
            <p>To become a trusted healthcare technology partner by delivering intelligent, accessible and scalable digital solutions to healthcare institutions across India and beyond.</p>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-title"><h2>Why choose MyClinicalNeed</h2></div>
        <div className="cards">
          {values.map(({ name, text }) => (
            <article className="value-card" key={name}>
              <h3>{name}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <Testimonials />

      <section className="wrap section">
        <div className="section-title"><h2>Frequently asked questions</h2></div>
        <details className="notice"><summary>Can I try the software before booking a demo?</summary><p>Yes. <Link href="/live-demo">Open a guest demo</Link> to explore sample workflows.</p></details>
        <details className="notice"><summary>Do you offer offline software?</summary><p>Offline options vary by product. Tell our team about your workflow and internet availability to discuss deployment.</p></details>
        <details className="notice"><summary>How do I get a quotation?</summary><p><Link href="/contact?quote=1">Request a free quotation</Link> and share the product and configuration you need.</p></details>
      </section>

      <section className="about">
        <div className="wrap about-grid">
          <h2>Building the Future of Digital Healthcare</h2>
          <div className="profile-copy">
            <p>From our humble beginnings in 2008 to becoming a growing healthcare software development company, our commitment remains the same &mdash; empowering healthcare professionals through technology.</p>
            <p><strong>MyClinicalNeed &ndash; Your Trusted Partner in Digital Healthcare.</strong></p>
            <div><Link className="button primary" href="/contact">Discuss your project <ArrowUpRight size={18} /></Link></div>
          </div>
        </div>
      </section>
    </main>
  );
}





