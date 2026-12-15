import Image from "next/image";
import { notFound } from "next/navigation";
import { asset } from "@/lib/base-path";
import { site } from "@/lib/site";
import "@/app/globals.css";
import employees from "./employees.json";
import Share from "./Share";

export const dynamicParams = false;
export const generateStaticParams = () => employees.map(({ slug }) => ({ slug }));
type Props = { params: Promise<{ slug: string }> };

async function employee({ params }: Props) {
  const { slug } = await params;
  const person = employees.find(p => p.slug === slug);
  if (!person) notFound();
  return { ...person, name: person.first + " " + person.last };
}

export async function generateMetadata(props: Props) {
  const p = await employee(props);
  const launcher = asset("/cards/" + p.slug + "/launcher/");
  return {
    title: p.name + " | Reispeq",
    description: p.role + " at Reispeq",
    robots: "noindex, nofollow",
    appleWebApp: { capable: true, title: p.first },
    manifest: launcher + "card.webmanifest",
    icons: { apple: [{ url: launcher + "portrait-180.png", sizes: "180x180", type: "image/png" }] },
  };
}

export default async function Card(props: Props) {
  const p = await employee(props);
  const url = site.url + asset("/cards/" + p.slug + "/");
  const phone = p.phone?.replaceAll(" ", "");
  return <html lang="en"><body style={{ fontFamily: "system-ui, sans-serif" }}>
    <main className="grid min-h-dvh place-items-center bg-brand-50 px-3 py-5 text-brand-900">
      <article className="w-full max-w-[430px] overflow-hidden rounded-3xl bg-white shadow-xl shadow-brand-900/10">
        <header className="flex justify-between items-center px-6 py-3">
          <a href={site.url}><Image src={asset("/logo-reispeq.svg")} alt="Reispeq Technologies" width={146} height={32}/></a>
          <Share title={p.name + " • Reispeq"} url={url}/>
        </header>
        <section className="flex items-center gap-4 bg-linear-to-br from-brand-500 to-brand-900 text-white px-5 py-7">
          <Image priority src={asset("/cards/" + p.slug + ".webp")} alt={p.name} width={110} height={110}
            className="size-[clamp(74px,24vw,110px)] shrink-0 rounded-full object-cover object-[50%_25%] ring-2 ring-white/70"/>
          <div>
            <h1 className="text-[clamp(21px,5.6vw,25px)] leading-tight font-bold tracking-tight">{p.name}</h1>
            <p className="mt-1 font-medium">{p.role}</p>
            {p.city && p.country && <p className="mt-2 text-sm text-brand-100">{p.city}, {p.country}</p>}
          </div>
        </section>
        <div className="px-5 sm:px-7 py-5">
          <a href={asset("/cards/" + p.slug + "/contact.vcf")}
            className="block rounded-xl bg-brand-500 hover:bg-brand-700 text-white text-center py-3 font-semibold">Save contact</a>
          {[
            ...(phone ? [["Mobile", p.phone, "tel:" + phone]] : []),
            ["Email", p.email, "mailto:" + p.email],
            ["Website", site.domain, site.url]
          ].map(([label, value, href]) => (
            <a key={label} href={href} className="flex items-center justify-between gap-2 border-b border-brand-50 py-3 hover:text-brand-500">
              <div className="min-w-0">
                <span className="block text-xs text-brand-500 font-semibold mb-0.5">{label}</span>
                <span className="text-[15px] font-medium [overflow-wrap:anywhere]">{value}</span>
              </div>
              <span aria-hidden="true" className="text-brand-400">↗</span>
            </a>
          ))}
          <div className="flex items-center justify-between gap-2 pt-4">
            <div><p className="font-semibold">Scan to connect</p>
              <p className="text-sm text-slate-600 mt-1">Open {p.first}’s card on another phone.</p></div>
            <a href={asset("/cards/" + p.slug + "-qr.png")} className="shrink-0">
              <Image src={asset("/cards/" + p.slug + "-qr.png")} width={111} height={111} alt="Enlarge QR code"/>
            </a>
          </div>
        </div>
      </article>
    </main>
  </body></html>;
}
