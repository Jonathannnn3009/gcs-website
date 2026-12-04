import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, MessageCircle, Phone, ArrowRight } from "lucide-react";
import { CONTACT, SERVICES } from "@/data/site";
import { isHiddenProduct, PRODUCT_GROUPS } from "@/data/products";
import { useMorePhones } from "@/lib/public-settings";
import { FOOTER_EXPLORE, FOOTER_PRODUCTS } from "@/data/page-lists";
import { useCities, useList } from "@/lib/page-lists";
import { useCustomPages } from "@/lib/site-content";
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { SiteLink } from "@/components/site-link";
import { useSiteText } from "@/lib/site-content";

// Names that are easy to type, or were used before, for a loan whose address is different.
const PRODUCT_ALIASES: Record<string, string> = {
  "cgtmse-funding": "cgtmse",
  "car-loan": "new-car-loan",
  "overdraft-facility": "overdraft-limit",
};

function productLink(to: string) {
  const [page, slug] = to.split("#");
  return slug && PRODUCT_ALIASES[slug] ? `${page}#${PRODUCT_ALIASES[slug]}` : to;
}

export function SiteFooter() {
  const t = useSiteText();
  const exploreLinks = useList("footer.explore", FOOTER_EXPLORE);
  const productLinks = useList("footer.products", FOOTER_PRODUCTS);
  const cities = useCities();
  const legalPages = useCustomPages().pages.filter((p) => p.showInFooter);
  const morePhones = useMorePhones();
  return (
    <footer className="relative mt-24 overflow-hidden">
      {/* Gold accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-gold to-transparent"></div>

      <div className="navy-panel">
        {/* Main footer grid */}
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr] lg:px-8">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <img
              src="/brand/gcs-logo.png"
              alt="Growth Capital Services — Your growth, our financial expertise"
              width={870}
              height={595}
              className="h-28 w-auto rounded-xl bg-white object-contain p-3"
            />
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {(() => {
                // The closing sentence (the tagline) sits on a line of its own.
                const sentences = t("footer.blurb").trim().split(/(?<=\.)\s+/);
                if (sentences.length < 2) return t("footer.blurb");
                return (
                  <>
                    {sentences.slice(0, -1).join(" ")}
                    <span className="mt-1.5 block">{sentences[sentences.length - 1]}</span>
                  </>
                );
              })()}
            </p>
            <div className="mt-5 flex gap-3">
              <a
                href={CONTACT.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-10 w-10 place-items-center rounded-lg bg-[#25D366]/15 text-[#25D366] transition-colors hover:bg-[#25D366]/25"
                aria-label="WhatsApp"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <path d="M12.04 2A10 10 0 0 0 2 12.04a9.94 9.94 0 0 0 1.34 4.99L2 22l5.13-1.34A9.95 9.95 0 0 0 12.04 22 10 10 0 0 0 22 12.04 10 10 0 0 0 12.04 2zm5.82 14.12c-.24.67-1.42 1.24-1.96 1.32-.5.07-1.14.1-1.84-.12a16.84 16.84 0 0 1-1.67-.62c-2.93-1.27-4.84-4.23-4.99-4.43-.15-.2-1.2-1.6-1.2-3.06 0-1.45.76-2.17 1.03-2.46.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.59.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.31.4-.44.53-.15.15-.3.31-.13.61.17.3.77 1.27 1.65 2.06 1.13.99 2.09 1.3 2.39 1.44.3.15.47.13.64-.07.17-.21.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.35.07.12.07.72-.17 1.4z" />
                </svg>
              </a>
              <a
                href={CONTACT.phoneHref}
                className="grid h-10 w-10 place-items-center rounded-lg bg-gold/10 text-gold transition-colors hover:bg-gold/20"
                aria-label="Call us"
              >
                <Phone className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${CONTACT.email}`}
                className="grid h-10 w-10 place-items-center rounded-lg bg-gold/10 text-gold transition-colors hover:bg-gold/20"
                aria-label="Email us"
              >
                <Mail className="h-4 w-4" />
              </a>
              {(
                [
                  ["facebook", Facebook, "Facebook"],
                  ["instagram", Instagram, "Instagram"],
                  ["linkedin", Linkedin, "LinkedIn"],
                  ["youtube", Youtube, "YouTube"],
                  ["x", Twitter, "X"],
                ] as const
              ).map(([key, Icon, label]) =>
                CONTACT.social[key] ? (
                  <a
                    key={key}
                    href={CONTACT.social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-10 w-10 place-items-center rounded-lg bg-gold/10 text-gold transition-colors hover:bg-gold/20"
                    aria-label={label}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ) : null,
              )}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.18em] text-gold uppercase">{t("footer.explore")}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {exploreLinks.map((l) => (
                <li key={String(l["to"])}>
                  <SiteLink
                    to={String(l["to"])}
                    className="text-white/70 transition-colors hover:text-gold"
                  >
                    {String(l["label"])}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Loan Products */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.18em] text-gold uppercase">
              {t("footer.products")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {productLinks
                .map((s) => ({ label: s["label"], to: productLink(String(s["to"])) }))
                // Only a loan that staff have switched off is left out; every other link they add is shown.
                .filter((s) => !isHiddenProduct(s.to.split("#")[1] ?? ""))
                .map((s) => (
                  <li key={String(s["to"])}>
                    <SiteLink
                      to={String(s["to"])}
                      className="text-white/70 transition-colors hover:text-gold"
                    >
                      {String(s["label"])}
                    </SiteLink>
                  </li>
                ))}
            </ul>
          </div>

          {/* Reach Us */}
          <div>
            <h3 className="text-xs font-bold tracking-[0.18em] text-gold uppercase">{t("footer.reach")}</h3>
            <ul className="mt-4 space-y-4 text-sm">
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a
                  href={CONTACT.phoneHref}
                  className="text-white transition-colors hover:text-gold"
                >
                  {CONTACT.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a href={CONTACT.whatsappLink} className="text-white transition-colors hover:text-gold">
                  {CONTACT.whatsappDisplay} <span className="text-white/60">(WhatsApp)</span>
                </a>
              </li>
              {morePhones.map((ph) => (
                <li key={ph.href} className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <a href={ph.href} className="text-white transition-colors hover:text-gold">
                    {ph.display}
                  </a>
                </li>
              ))}
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="text-white transition-colors hover:text-gold"
                >
                  {CONTACT.email}
                </a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a
                  href={CONTACT.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open our address in Google Maps"
                  className="text-white transition-colors hover:text-gold"
                >
                  {CONTACT.address}
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="text-white/70">{CONTACT.hours}</span>
              </li>
            </ul>

            {/* CTA */}
            <Link to="/contact" className="gold-btn mt-6 inline-flex">
              {t("footer.callback")}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gold/15">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-white/70 sm:flex-row sm:px-6 lg:px-8">
            <span className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>
                {t("footer.copyright").replace("{year}", String(new Date().getFullYear()))}
              </span>
              <Link to="/privacy-policy" className="text-white/70 underline-offset-2 hover:text-gold hover:underline">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-white/70 underline-offset-2 hover:text-gold hover:underline">
                Terms &amp; Conditions
              </Link>
              {legalPages.filter((p) => p.slug !== "privacy-policy" && p.slug !== "terms-and-conditions").map((p) => (
                <Link
                  key={p.slug}
                  to="/p/$slug"
                  params={{ slug: p.slug }}
                  className="text-white/70 underline-offset-2 hover:text-gold hover:underline"
                >
                  {p.title}
                </Link>
              ))}
            </span>
            <span className="flex flex-wrap items-center justify-center gap-1.5">
              Serving
              {cities.map((city, i) => (
                <span key={city}>
                  <Link
                    to={`/${city.toLowerCase().replace(/\s+/g, "-")}`}
                    className="text-gold/80 transition-colors hover:text-gold"
                  >
                    {city}
                  </Link>
                  {i < cities.length - 1 && " · "}
                </span>
              ))}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
