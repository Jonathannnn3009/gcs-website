import { SocialIcons } from "@/components/social-icons";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { Section } from "@/components/section";
import { Reveal } from "@/components/reveal";
import { LeadForm } from "@/components/lead-form";
import { CONTACT_FAQS } from "@/data/faqs";
import { useContactText, useFaqs } from "@/lib/site-content";
import { CONTACT_BENEFITS } from "@/data/page-lists";
import { useList } from "@/lib/page-lists";
import { CONTACT } from "@/data/site";
import { useMorePhones } from "@/lib/public-settings";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact & Free Loan Consultation | Growth Capital Services" },
      {
        name: "description",
        content:
          "Call +91 88280 01700 or send a loan enquiry. Growth Capital Services, Ghatkopar West, Mumbai. Monday to Saturday, 10 AM to 6 PM.",
      },
      { property: "og:title", content: "Contact Growth Capital Services" },
      {
        property: "og:description",
        content: "Free expert consultation on home, business, property and personal loans.",
      },
    ],
  }),
  component: ContactPage,
});

const reachMethods = () => [
  { icon: Phone, label: "Call", value: CONTACT.phone, href: CONTACT.phoneHref },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: CONTACT.whatsappDisplay,
    href: CONTACT.whatsappLink,
  },
  { icon: Mail, label: "Email", value: "Send a query", href: `mailto:${CONTACT.email}` },
];

function FaqAccordion() {
  const faqs = useFaqs("contact", CONTACT_FAQS);
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white dark:bg-card">
      {faqs.map((f, i) => (
        <div key={f.q}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
          >
            <span className="text-sm font-bold text-navy dark:text-white">{f.q}</span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-gold transition-transform duration-300 ${open === i ? "rotate-180" : ""}`}
            />
          </button>
          {/* always in the page, only hidden while closed, so the answer is there for search and the chat assistant */}
          <p
            hidden={open !== i}
            className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground"
          >
            {f.a}
          </p>
        </div>
      ))}
    </div>
  );
}

function ContactPage() {
  const REACH_METHODS = reachMethods();
  const morePhones = useMorePhones();
  const t = useContactText();
  const BENEFITS = useList("contact.benefits", CONTACT_BENEFITS).map((b) => String(b["text"]));
  return (
    <>
      {/* Split hero: navy intro (now carrying the reach-methods inline) + form */}
      <section className="bg-bg-light py-10 sm:py-14 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-2">
            <Reveal>
              <div className="navy-panel relative flex h-full flex-col overflow-hidden rounded-3xl p-8 sm:p-10">
                <div className="absolute top-0 right-0 h-72 w-72 rounded-full bg-gold/10 blur-[100px]" />
                <p className="relative text-xs font-bold tracking-[0.2em] text-gold uppercase">
                  {t("hero.eyebrow")}
                </p>
                <h1 className="relative mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
                  {t("hero.title")} <span className="italic text-gold-light">{t("hero.gold")}</span>
                </h1>
                <p className="relative mt-4 text-sm leading-relaxed text-white/65">
                  {t("hero.body")}
                </p>

                {/* Reach methods, folded directly into the hero as chips */}
                <div className="relative mt-7 grid grid-cols-3 gap-2.5">
                  {[
                    ...REACH_METHODS.slice(0, 1),
                    ...morePhones.map((ph) => ({
                      icon: Phone,
                      label: "Call",
                      value: ph.display,
                      href: ph.href,
                    })),
                    ...REACH_METHODS.slice(1),
                  ].map((m) => (
                    <a
                      key={m.label}
                      href={m.href}
                      target={m.label === "Call" ? undefined : "_blank"}
                      rel={m.label === "Call" ? undefined : "noopener noreferrer"}
                      className="group flex flex-col items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-2 py-3.5 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/40 hover:bg-white/10"
                    >
                      <m.icon className="h-4 w-4 text-gold-light" />
                      <span className="text-[11px] font-bold text-white">{m.label}</span>
                    </a>
                  ))}
                </div>

                {(CONTACT.social["instagram"] || CONTACT.social["facebook"]) && (
                  <div className="relative mt-4 flex items-center gap-3">
                    <span className="text-[11px] font-bold tracking-wide text-white/70 uppercase">Message us on</span>
                    <SocialIcons mode="message" tone="dark" />
                  </div>
                )}

                <ul className="relative mt-6 space-y-2.5">
                  {BENEFITS.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-white/75">
                      <span className="mt-0.5 text-gold-light">✓</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="relative mt-auto pt-8">
                  <p className="font-heading text-base italic leading-relaxed text-white/80">
                    "<span className="font-bold text-gold-light not-italic">{t("quote.lead")}</span>{" "}
                    {t("quote.body")}"
                  </p>
                  <p className="mt-2 text-[11px] font-bold tracking-[0.18em] text-gold-light uppercase">
                    {t("quote.by")}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <LeadForm source="contact-enquiry" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Visit our office */}
      <Section className="pt-0">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow">{t("office.eyebrow")}</p>
            <h2 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl dark:text-white">
              {t("office.title")} <span className="gold-text-static italic">{t("office.gold")}</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {t("office.body")}
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg navy-panel text-gold-light">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-gold-dark uppercase">
                    {t("office.addressLabel")}
                  </p>
                  <a
                    href={CONTACT.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open our address in Google Maps"
                    className="mt-0.5 block text-sm font-semibold text-navy transition-colors hover:text-gold-dark dark:text-white"
                  >
                    {CONTACT.address}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg navy-panel text-gold-light">
                  <Clock className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-gold-dark uppercase">
                    {t("office.hoursLabel")}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-navy dark:text-white">
                    {CONTACT.hours}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://maps.google.com/?q=Avadhoot+Chhaya+CHS+R+B+Kadam+Marg+Bhatwadi+Ghatkopar+West+Mumbai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-soft"
              >
                <Navigation className="h-4 w-4" /> {t("office.directions")}
              </a>
              <a
                href={CONTACT.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-navy/20 px-5 py-3 text-sm font-bold text-navy transition-colors hover:border-gold/40 dark:text-white"
              >
                {t("office.appointment")}
              </a>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="overflow-hidden rounded-2xl border border-border">
              <iframe
                title="Growth Capital Services Office Location"
                src="https://www.google.com/maps?q=Avadhoot+Chhaya+CHS+R+B+Kadam+Marg+Bhatwadi+Ghatkopar+West+Mumbai&output=embed"
                width="100%"
                height="360"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>
        </div>
      </Section>

      {/* FAQ */}
      <Section className="pt-0">
        <Reveal>
          <p className="eyebrow text-center">{t("faq.eyebrow")}</p>
          <h2 className="mt-2 text-center text-2xl font-extrabold text-navy sm:text-3xl dark:text-white">
            {t("faq.title")}
          </h2>
        </Reveal>
        <Reveal delay={100} className="mx-auto mt-8 max-w-2xl">
          <FaqAccordion />
        </Reveal>
      </Section>
    </>
  );
}
