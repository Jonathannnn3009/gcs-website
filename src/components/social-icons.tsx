import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import { CONTACT, profileLink } from "@/data/site";

const NETWORKS = [
  ["facebook", Facebook, "Facebook"],
  ["instagram", Instagram, "Instagram"],
  ["linkedin", Linkedin, "LinkedIn"],
  ["youtube", Youtube, "YouTube"],
  ["x", Twitter, "X"],
] as const;

/**
 * Round social icons, only for the networks that have a link. "profile" opens the account itself (for Follow us);
 * "message" opens the chat with it (Instagram and Facebook), as the footer does.
 */
export function SocialIcons({ mode, tone = "light", className = "" }: { mode: "profile" | "message"; tone?: "light" | "dark"; className?: string }) {
  const items = NETWORKS.flatMap(([key, Icon, label]) => {
    const href = mode === "profile" ? profileLink(key, CONTACT.social[key]) : CONTACT.social[key];
    return href ? [{ key, Icon, label, href }] : [];
  });
  if (!items.length) return null;
  const look = tone === "dark" ? "bg-white/10 text-gold-light hover:bg-white/20" : "bg-gold/10 text-gold hover:bg-gold/20";
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map(({ key, Icon, label, href }) => (
        <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={mode === "message" && (key === "instagram" || key === "facebook") ? `Message us on ${label}` : `${label}, follow us`} className={`grid h-10 w-10 place-items-center rounded-lg transition-colors ${look}`}>
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
