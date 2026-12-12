import { Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { CONTACT, profileLink } from "@/data/site";

/** Facebook's "f" as a solid shape, the way their logo draws it. */
function FacebookMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13.5 22v-8.5h2.85l.45-3.35h-3.3V8.05c0-.97.3-1.63 1.68-1.63h1.77V3.42c-.3-.04-1.36-.13-2.59-.13-2.56 0-4.31 1.56-4.31 4.43v2.43H7.15v3.35h2.9V22h3.45Z" />
    </svg>
  );
}

/** Each network's own colours, so it is recognised at a glance, like the WhatsApp button. */
const BRAND = {
  facebook: "bg-[#1877F2]",
  instagram: "bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285AEB_90%)]",
  linkedin: "bg-[#0A66C2]",
  youtube: "bg-[#FF0000]",
  x: "bg-black ring-1 ring-white/20",
} as const;

const NETWORKS = [
  ["facebook", FacebookMark, "Facebook"],
  ["instagram", Instagram, "Instagram"],
  ["linkedin", Linkedin, "LinkedIn"],
  ["youtube", Youtube, "YouTube"],
  ["x", Twitter, "X"],
] as const;

/**
 * Social icons in their brand colours, only for the networks that have a link. "profile" opens the account itself (for Follow us);
 * "message" opens the chat with it (Instagram and Facebook), as the footer does.
 */
export function SocialIcons({ mode, className = "", inline = false }: { mode: "profile" | "message"; className?: string; /** Sit directly in the surrounding row instead of in a row of their own. */ inline?: boolean }) {
  const items = NETWORKS.flatMap(([key, Icon, label]) => {
    const href = mode === "profile" ? profileLink(key, CONTACT.social[key]) : CONTACT.social[key];
    return href ? [{ key, Icon, label, href }] : [];
  });
  if (!items.length) return null;
  const links = items.map(({ key, Icon, label, href }) => (
    <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={mode === "message" && (key === "instagram" || key === "facebook") ? `Message us on ${label}` : `${label}, follow us`} className={`grid h-10 w-10 place-items-center rounded-lg text-white transition hover:-translate-y-0.5 hover:brightness-110 ${BRAND[key]}`}>
      <Icon className="h-5 w-5" />
    </a>
  ));
  return inline ? <>{links}</> : <div className={`flex flex-wrap items-center gap-2 ${className}`}>{links}</div>;
}
