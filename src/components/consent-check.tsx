import { CONSENT_TEXT, CONSENT_VERSION } from "@/data/consent";

/** The line sent with an enquiry, so the CRM records which wording was agreed to and when. */
export const consentLine = () =>
  `Consent given: yes (wording ${CONSENT_VERSION}, ${new Date().toISOString()})`;

/** The one consent tick box for enquiry forms. The wording is shown in full, in a box that scrolls. */
export function ConsentCheck({
  checked,
  onChange,
  error,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string | undefined;
}) {
  return (
    <div className="mt-4">
      <label className="flex cursor-pointer items-start gap-2.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#e4b028]"
        />
        <span
          tabIndex={0}
          className="max-h-16 overflow-y-auto text-[11px] leading-relaxed opacity-75"
        >
          {CONSENT_TEXT}
        </span>
      </label>
      {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
