import { pageMetadata } from "../../../lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isDemoProduct } from "../../../lib/demo";
import { healthcareServices } from "../../../lib/services";
import Demo from "./sandbox";

type Props = { params: Promise<{ product: string }> };
export async function generateMetadata({ params }: Props) {
  const { product } = await params;
  const service = healthcareServices.find(({ id }) => id === product);
  return service ? pageMetadata(`${service.name} demo`, service.text, `/live-demo/${product}`) : {};
}

export function generateStaticParams() {
  return healthcareServices.filter(({ id }) => isDemoProduct(id)).map(({ id }) => ({ product: id }));
}

export default async function DemoPage({ params }: Props) {
  const { product } = await params;
  if (!isDemoProduct(product)) notFound();
  const service = healthcareServices.find(({ id }) => id === product);
  if (!service) notFound();
  return (
    <main className="wrap section">
      <Link href="/live-demo">All live demos</Link>
      <h1 className="page-title demo-title">{service.name}</h1>
      <Demo product={product} />
      <Link className="button primary demo-title" href={`/contact?demo=1&source=live-demo&service=${product}`}>Request a full demonstration</Link>
    </main>
  );
}


