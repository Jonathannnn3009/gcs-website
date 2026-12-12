import { useEffect, useId, useState } from "react";
import { ArrowRight, Download } from "lucide-react";
import { ConsentCheck, consentLine } from "@/components/consent-check";
import { submitLead } from "@/lib/leads";
import { resolveChecklistHref, useChecklistDocuments } from "@/lib/checklist-documents";
import type { ChecklistIntakeField } from "@/data/products";
import { amountProblem, fieldAmountBounds, loanAmountBounds } from "@/lib/validation";

const PHONE_RE = /^(?:\+?91[-\s]?|0)?[6-9]\d{9}$/;

// Groups typed digits Indian-style as they type: 5000000 -> 50,00,000.
function formatIndianAmount(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  return digits ? Number(digits).toLocaleString("en-IN") : "";
}

const THEMES = {
  dark: {
    field:
      "mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white outline-none transition-all duration-300 placeholder:text-white/40 focus:border-gold focus:ring-2 focus:ring-gold/20",
    unlockedLink:
      "mt-5 flex items-center justify-center gap-2 rounded-lg border border-gold/30 bg-gold/10 py-3 text-sm font-bold text-gold-light transition-colors hover:bg-gold/20",
    trigger:
      "mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-gold/30 py-3 text-sm font-bold text-gold-light transition-colors hover:bg-white/5",
    form: "mt-5 rounded-lg border border-white/15 bg-white/5 p-4",
    intro: "text-xs leading-relaxed text-white/60",
    label: "text-[10px] font-bold tracking-[0.16em] text-gold uppercase",
    presetValue:
      "mt-1 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm font-bold text-white",
    error: "mt-1 block text-xs text-red-300",
  },
  light: {
    field:
      "mt-1 w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-ink outline-none transition-all duration-300 placeholder:text-muted-foreground/70 focus:border-gold focus:ring-2 focus:ring-gold/20 dark:bg-card dark:text-white",
    unlockedLink:
      "mt-5 flex items-center justify-center gap-2 rounded-lg border border-gold/30 bg-gold-pale/40 py-3 text-sm font-bold text-gold-dark transition-colors hover:bg-gold-pale/70 dark:bg-gold/10 dark:hover:bg-gold/15",
    trigger:
      "mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-gold/30 py-3 text-sm font-bold text-gold-dark transition-colors hover:bg-gold-pale/30 dark:hover:bg-gold/10",
    form: "mt-5 rounded-lg border border-border bg-secondary/40 p-4",
    intro: "text-xs leading-relaxed text-muted-foreground",
    label: "text-[10px] font-bold tracking-[0.16em] text-gold-dark uppercase",
    presetValue:
      "mt-1 rounded-lg border border-border bg-white px-3.5 py-2.5 text-sm font-bold text-navy dark:bg-card dark:text-white",
    error: "mt-1 block text-xs text-destructive",
  },
} as const;

export function ChecklistGate({
  pdfHref,
  pdfHrefByCategory,
  variantOf,
  productTitle,
  productSlug,
  categories,
  presetCategory,
  onCategoryChange,
  theme = "dark",
  intakeFields,
}: {
  pdfHref: string;
  /** When the checklist itself differs by category (e.g. Home Loan's Salaried/Self-Employed/NRI each have their own PDF), map category label to its PDF path — takes priority over `pdfHref` once a category is picked. */
  pdfHrefByCategory?: Record<string, string>;
  /** When the dropdown's names are not the checklist's own (for example "Proprietor" for "Self-Employed"), the name to look the checklist up by. */
  variantOf?: Record<string, string>;
  productTitle: string;
  /** The product's slug, so the CRM files the lead under that loan product. */
  productSlug?: string;
  categories?: string[];
  /** Set when the user already picked their category elsewhere on the page (e.g. a profile card) — locks that category in. */
  presetCategory?: string | null;
  /** Called when the visitor picks a different category in the dropdown, so the buttons on the page follow. */
  onCategoryChange?: (category: string) => void;
  /** "dark" for a navy panel background (loan pages), "light" for a white card background (CA & Legal pages). */
  theme?: "dark" | "light";
  /** Extra product-specific questions asked alongside name/phone, e.g. course name for Education Loan. */
  intakeFields?: ChecklistIntakeField[];
}) {
  const uid = useId();
  const docs = useChecklistDocuments();
  const t = THEMES[theme];
  const [unlocked, setUnlocked] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [intakeValues, setIntakeValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  // What was typed when "Other" was picked in a drop-down, by question ("category" for You Are).
  const [otherText, setOtherText] = useState<Record<string, string>>({});
  const setOther = (key: string, value: string) => setOtherText((o) => ({ ...o, [key]: value }));
  // A drop-down of kinds ends in "Other"; a short either-or one does not need to.
  const withOther = (options: string[]) =>
    options.includes("Other") || options.length < 3 ? options : [...options, "Other"];
  const said = (key: string, value: string | undefined) =>
    value === "Other" ? `Other (${(otherText[key] ?? "").trim()})` : (value ?? "");
  const otherBox = (key: string, label: string) => (
    <input
      value={otherText[key] ?? ""}
      onChange={(e) => setOther(key, e.target.value)}
      className={t.field}
      placeholder={`Please tell us: ${label.toLowerCase()}`}
      maxLength={100}
      aria-label={`${label}: please tell us`}
    />
  );
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    if (presetCategory) {
      setCategory(presetCategory);
    }
  }, [presetCategory]);

  const setIntakeValue = (key: string, value: string) =>
    setIntakeValues((v) => ({ ...v, [key]: value }));

  // A question with a show-when rule appears only when the question it depends on is showing and
  // has one of the listed answers. Questions that are hidden are not asked, not required and not sent.
  const showing = (f: ChecklistIntakeField, depth = 0): boolean => {
    if (!f.showWhen) return true;
    if (depth > 5) return false;
    const parent = (intakeFields ?? []).find((x) => x.key === f.showWhen!.key);
    if (!parent || !showing(parent, depth + 1)) return false;
    return f.showWhen.values.includes(intakeValues[parent.key] ?? "");
  };
  const visibleFields = (intakeFields ?? []).filter((f) => showing(f));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next["name"] = "Enter your name";
    if (!PHONE_RE.test(phone.replace(/[\s-]/g, "")))
      next["phone"] = "Enter a valid 10-digit mobile number";
    if (categories && !category) next["category"] = "Select one";
    else if (category === "Other" && !(otherText["category"] ?? "").trim())
      next["category"] = "Please tell us";
    for (const f of visibleFields) {
      const typed = intakeValues[f.key]?.trim();
      if (!typed) next[f.key] = "Required";
      else if (f.type === "select" && typed === "Other" && !(otherText[f.key] ?? "").trim())
        next[f.key] = "Please tell us";
      else if (f.type === "text" && f.format === "amount") {
        // The loan amount follows the loan page's minimum; any other figure follows its own range.
        const bounds =
          f.key === "loanAmount" ? loanAmountBounds(productSlug) : fieldAmountBounds(f.key);
        const msg = amountProblem(Number(typed.replace(/\D/g, "")), bounds);
        if (msg) next[f.key] = msg;
      }
    }
    if (!agreed) next["consent"] = "Please tick to agree before sending";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    const intakeDetail = visibleFields
      .map((f) => `${f.label}: ${said(f.key, intakeValues[f.key]?.trim())}`)
      .join("\n");
    const detailParts = [
      `Checklist: ${category ? `${productTitle} — ${said("category", category)}` : productTitle}`,
      consentLine(),
      intakeDetail,
    ].filter(Boolean);
    await submitLead({
      name: name.trim(),
      phone: phone.trim(),
      source: "checklist-download",
      ...(productSlug ? { productSlug } : {}),
      amount: intakeValues["loanAmount"] ?? "",
      detail: detailParts.join("\n"),
    });
    setSubmitting(false);
    setUnlocked(true);
  };

  if (unlocked) {
    const baseHref = (category && pdfHrefByCategory?.[category]) || pdfHref;
    const resolvedHref = resolveChecklistHref(docs, baseHref, (variantOf?.[category] ?? category) || undefined);
    return (
      <a href={resolvedHref} download className={t.unlockedLink}>
        <Download className="h-4 w-4" /> Download Now
      </a>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={t.form}>
      <p className={t.intro}>
        Share your name and number and we'll unlock the download — an expert may follow up.
      </p>
      <div className="mt-3 space-y-3">
        {categories ? (
          <div>
            <label htmlFor={`${uid}-category`} className={t.label}>
              You Are
            </label>
            <select
              id={`${uid}-category`}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (e.target.value) onCategoryChange?.(e.target.value);
              }}
              className={`${t.field} appearance-none`}
            >
              <option value="" className="text-ink dark:text-white">
                Select one
              </option>
              {withOther(categories).map((c) => (
                <option key={c} value={c} className="text-ink dark:text-white">
                  {c}
                </option>
              ))}
            </select>
            {category === "Other" ? otherBox("category", "You are") : null}
            {errors["category"] && <span className={t.error}>{errors["category"]}</span>}
          </div>
        ) : null}
        <div>
          <label htmlFor={`${uid}-name`} className={t.label}>
            Full Name
          </label>
          <input
            id={`${uid}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={t.field}
            placeholder="Enter your name"
            maxLength={100}
          />
          {errors["name"] && <span className={t.error}>{errors["name"]}</span>}
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={t.label}>
            Phone
          </label>
          <input
            id={`${uid}-phone`}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={t.field}
            placeholder="10-digit mobile"
            inputMode="tel"
            maxLength={15}
          />
          {errors["phone"] && <span className={t.error}>{errors["phone"]}</span>}
        </div>
        {visibleFields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`${uid}-${f.key}`} className={t.label}>
              {f.label}
            </label>
            {f.type === "select" ? (
              <>
                <select
                  id={`${uid}-${f.key}`}
                  value={intakeValues[f.key] ?? ""}
                  onChange={(e) => setIntakeValue(f.key, e.target.value)}
                  className={`${t.field} appearance-none`}
                >
                  <option value="" className="text-ink dark:text-white">
                    Select one
                  </option>
                  {withOther(f.options).map((o) => (
                    <option key={o} value={o} className="text-ink dark:text-white">
                      {o}
                    </option>
                  ))}
                </select>
                {intakeValues[f.key] === "Other" ? otherBox(f.key, f.label) : null}
              </>
            ) : (
              <input
                id={`${uid}-${f.key}`}
                type={f.type === "date" ? "date" : "text"}
                value={intakeValues[f.key] ?? ""}
                onChange={(e) =>
                  setIntakeValue(
                    f.key,
                    f.type === "text" && f.format === "amount"
                      ? formatIndianAmount(e.target.value)
                      : e.target.value,
                  )
                }
                inputMode={f.type === "text" && f.format === "amount" ? "numeric" : undefined}
                className={t.field}
                placeholder={f.type === "text" ? f.placeholder : undefined}
                maxLength={100}
              />
            )}
            {errors[f.key] && <span className={t.error}>{errors[f.key]}</span>}
          </div>
        ))}
      </div>
      <ConsentCheck checked={agreed} onChange={setAgreed} error={errors["consent"]} />
      <button
        type="submit"
        disabled={submitting}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-gold py-2.5 text-sm font-bold text-navy transition-colors hover:bg-gold-light disabled:opacity-60"
      >
        {submitting ? "Please wait..." : "Unlock Download"}
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
