import { asset } from "@/lib/base-path";
import { site } from "@/lib/site";
import employees from "../employees.json";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => employees.map(({ slug }) => ({ slug }));

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const person = employees.find(p => p.slug === slug);
  if (!person) return new Response(null, { status: 404 });
  const p = { ...person, name: person.first + " " + person.last };
  const url = site.url + asset("/cards/" + p.slug + "/");
  const phone = p.phone?.replaceAll(" ", "");
  const escapeValue = (value: string) => value.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
  const vcard = [
    "BEGIN:VCARD", "VERSION:3.0", "N:" + escapeValue(p.last) + ";" + escapeValue(p.first) + ";;;",
    "FN:" + escapeValue(p.name), "ORG:" + site.name, "TITLE:" + escapeValue(p.role),
    ...(phone ? ["TEL;TYPE=CELL:" + phone] : []),
    "EMAIL;TYPE=WORK:" + p.email,
    ...(p.city && p.country ? ["ADR;TYPE=WORK:;;;" + escapeValue(p.city) + ";;;" + escapeValue(p.country)] : []),
    "URL:" + url, "END:VCARD", ""
  ].join("\r\n");

  return new Response(vcard, {
    headers: { "Content-Type": "text/vcard; charset=utf-8" },
  });
}
