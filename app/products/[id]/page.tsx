import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { isDemoProduct } from "../../../lib/demo";
import { pageMetadata } from "../../../lib/seo";
import { healthcareServices } from "../../../lib/services";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return healthcareServices.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = healthcareServices.find((item) => item.id === id);
  return product ? pageMetadata(product.name, product.text, `/products/${id}`) : {};
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = healthcareServices.find((item) => item.id === id);
  if (!product) notFound();

  return (
    <main className="wrap section">
      <Link className="button secondary" href="/#solutions"><ArrowLeft size={17} /> All products</Link>
      <div className="product-intro">
        <h1 className="page-title">{product.name}</h1>
        <p className="intro">{product.text}</p>
        <div className="buttons">
          {isDemoProduct(id) && <Link className="button primary" href={`/live-demo/${id}`}>Try live demo <ArrowUpRight size={18} /></Link>}
          <Link className="button secondary" href={`/contact?demo=1&source=product&service=${id}`}>Request a demo</Link>
          <Link className="button secondary" href={`/contact?quote=1&source=product&service=${id}`}>Get a free quotation</Link>
        </div>
      </div>
    </main>
  );
}

