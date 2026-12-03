// The optional second form shown after a visitor submits the short enquiry form on a loan page.
// It asks the deeper questions a lender's policy turns on, so the team can shortlist suitable lenders.
// The visitor can skip it. Whatever the short form already collected (name, phone, email, city,
// applicant type, loan amount) is never asked again.

import type { QuestionField, QuestionStep } from "@/data/product-questionnaires";
import { LOAN_EXTRAS, LOAN_KINDS, seedsForKind } from "@/data/loan-kinds";

export type FollowUpForm = {
  /** Loan pages this applies to. */
  slugs: string[];
  /** Why the form is being asked: shown in italics above it. */
  reason: string;
  title: string;
  intro: string;
  /** The line that makes clear the form is the visitor's choice. */
  choice: string;
  skip: string;
  steps: QuestionStep[];
  submit: string;
  disclaimer: string;
  /** What a chosen type of loan already answers in the form. */
  kindSeeds?: (kind: string) => Record<string, string>;
};

const YES_NO = ["Yes", "No"];
/** How the co-applicant or another earner is related to the applicant, as the banks list it. */
const REL_OPTIONS = ["Spouse", "Father", "Mother", "Brother", "Sister", "Son", "Daughter", "Business partner", "Other"];
const rupee = "e.g. 50,00,000";
const only = (...values: string[]) => values;

/** The work-and-income questions. `cat` is the answer that says whether the applicant is salaried, self-employed or an NRI. */
const workStep = (cat: string, askType = false): QuestionStep => ({
  title: "Your work and income",
  help: "Lenders judge income by how steady it is and how it can be shown on paper.",
  fields: [
    // Already known from the short form, so it arrives answered; the visitor can correct it and the questions follow.
    ...(askType
      ? [
          {
            key: cat,
            label: "Type of income (salaried, self-employed or NRI)",
            kind: "choice" as const,
            options: ["Salaried", "Self-Employed", "NRI"],
          },
        ]
      : []),
    {
      key: "employerType",
      label: "Type of employer",
      kind: "choice",
      options: [
        "Government or PSU",
        "Listed or MNC company",
        "Private limited company",
        "Small firm or proprietorship",
        "Other",
      ],
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "yearsInJob",
      label: "Years in the current job",
      kind: "choice",
      options: ["Less than 1 year", "1 to 3 years", "3 to 5 years", "More than 5 years"],
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "totalExperience",
      label: "Total work experience, all jobs together",
      kind: "choice",
      options: ["Less than 1 year", "1 to 3 years", "3 to 5 years", "More than 5 years"],
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "designation",
      label: "Your designation",
      kind: "text",
      placeholder: "e.g. Senior Manager, Accountant",
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "netSalary",
      label: "Monthly take-home salary",
      kind: "amount",
      placeholder: "e.g. 1,00,000",
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "grossSalary",
      label: "Monthly gross salary",
      kind: "amount",
      placeholder: "e.g. 95,000",
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "workingSince",
      label: "Working with the current company since (month and year)",
      kind: "text",
      placeholder: "e.g. June 2019",
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "underTwoYears",
      label: "Working with the current company for less than 2 years?",
      kind: "choice",
      options: YES_NO,
      help: "Most lenders want at least 2 years with the current company, or the previous employer's details.",
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "previousEmployer",
      label: "Previous company name",
      kind: "text",
      showWhen: { key: "underTwoYears", values: ["Yes"] },
    },
    {
      key: "previousPeriod",
      label: "Period worked in the previous company",
      kind: "text",
      placeholder: "e.g. 2016 to 2019",
      showWhen: { key: "underTwoYears", values: ["Yes"] },
    },
    {
      key: "relievingLetter",
      label: "Do you have the relieving or experience letter?",
      kind: "choice",
      options: YES_NO,
      showWhen: { key: "underTwoYears", values: ["Yes"] },
    },
    {
      key: "form16",
      label: "Do you have Form 16?",
      kind: "choice",
      options: YES_NO,
      showWhen: { key: cat, values: ["Salaried"] },
    },
    {
      key: "salaryMode",
      label: "How is the salary paid?",
      kind: "choice",
      options: ["Credited to a bank account", "Partly cash", "Cash"],
      help: "Cash salary is accepted by some lenders, so say it as it is.",
      showWhen: {
        key: "employerType",
        values: ["Private limited company", "Small firm or proprietorship", "Other"],
      },
    },
    {
      key: "entityType",
      label: "Type of business entity",
      kind: "choice",
      options: [
        "Proprietorship",
        "Partnership firm",
        "LLP",
        "Private Limited company",
        "Public Limited company",
        "HUF",
        "Trust or society",
        "Other",
      ],
      help: "Banks ask for different papers, and for details of the partners or directors, depending on this.",
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "businessNature",
      label: "Nature of the business",
      kind: "choice",
      options: [
        "Manufacturer",
        "Wholesale trader",
        "Retail trader",
        "Service provider",
        "Professional (doctor, CA, lawyer, architect, engineer)",
        "Other",
      ],
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "businessType",
      label: "What the business or profession does, in a few words",
      kind: "text",
      placeholder: "e.g. Trading in electrical goods, Practising doctor, Civil contractor",
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "officeLocation",
      label: "Business or office location",
      kind: "text",
      placeholder: "Area and city",
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "factoryLocation",
      label: "Factory or unit location, if any",
      kind: "text",
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "staffCount",
      label: "Number of staff or workers",
      kind: "text",
      placeholder: "A number",
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "businessBanks",
      label: "Business bank accounts (current, CC or OD) and how many",
      kind: "text",
      placeholder: "e.g. 2 current accounts, 1 CC",
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "premises",
      label: "Are the business premises owned or rented?",
      kind: "choice",
      options: ["Owned", "Rented", "Parental or family-owned", "Other"],
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "partnerCount",
      label: "How many partners or directors does the firm or company have, including you?",
      kind: "choice",
      options: ["2", "3", "4", "5 or more"],
      showWhen: { key: "entityType", values: ["Partnership firm", "LLP", "Private Limited company", "Public Limited company", "HUF", "Trust or society"] },
    },
    {
      key: "yourShare",
      label: "Your own profit share or shareholding in it",
      kind: "percent",
      showWhen: { key: "entityType", values: ["Partnership firm", "LLP", "Private Limited company", "Public Limited company"] },
    },
    ...[2, 3, 4].flatMap((n) => {
      const shownFor = ["2", "3", "4", "5 or more"].slice(n - 2);
      const cond = { key: "partnerCount", values: shownFor };
      const who = n === 2 ? "second" : n === 3 ? "third" : "fourth";
      return [
        { key: `partner${n}Name`, label: `Name of the ${who} partner or director`, kind: "text" as const, showWhen: cond },
        {
          key: `partner${n}Role`,
          label: `Designation of the ${who} partner or director`,
          kind: "choice" as const,
          options: ["Partner", "Designated partner", "Managing partner", "Director", "Managing director", "Whole-time director", "Trustee", "Karta (HUF)", "Other"],
          showWhen: cond,
        },
        { key: `partner${n}Share`, label: `Profit share or shareholding of the ${who} partner or director`, kind: "percent" as const, showWhen: cond },
        { key: `partner${n}Experience`, label: `Years of experience of the ${who} partner or director`, kind: "text" as const, placeholder: "In years", showWhen: cond },
      ];
    }),
    {
      key: "yearsInBusiness",
      label: "Years in the business or profession",
      kind: "choice",
      options: ["Less than 2 years", "2 to 3 years", "3 to 5 years", "More than 5 years"],
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "gstRegistered",
      label: "Is the business registered under GST?",
      kind: "choice",
      options: [
        "Yes, and returns are filed regularly",
        "Yes, but returns are irregular",
        "No, GST does not apply to me",
      ],
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "itrYears",
      label: "ITR filed for how many years?",
      kind: "choice",
      options: ["None", "1 year", "2 years", "3 years or more"],
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "bankStatements",
      label: "Do you have 12 months of business bank statements?",
      kind: "choice",
      options: YES_NO,
      help: "Without ITR, lenders go by your bank statements instead.",
      showWhen: { key: "itrYears", values: ["None"] },
    },
    {
      key: "annualTurnover",
      label: "Gross annual turnover (last financial year)",
      kind: "amount",
      placeholder: "e.g. 75,00,000",
      showWhen: { key: cat, values: ["Self-Employed"] },
    },
    {
      key: "annualProfit",
      label: "Net profit as per ITR (last financial year)",
      kind: "amount",
      allowZero: true,
      placeholder: "e.g. 12,00,000",
      showWhen: { key: "itrYears", values: ["1 year", "2 years", "3 years or more"] },
    },
    ...[
      { key: "previousTurnover", label: "Turnover of the year before (as per ITR)", kind: "amount" as const, placeholder: rupee },
      { key: "previousProfit", label: "Net profit of the year before (as per ITR)", kind: "amount" as const, placeholder: rupee },
      { key: "depreciation", label: "Depreciation shown in the latest ITR", kind: "amount" as const, allowZero: true, placeholder: rupee },
      { key: "bankInterest", label: "Bank interest paid, as shown in the latest ITR", kind: "amount" as const, allowZero: true, placeholder: rupee },
    ].map((f) => ({ ...f, showWhen: { key: "itrYears", values: ["1 year", "2 years", "3 years or more"] } })),
    {
      key: "country",
      label: "Country you live and work in",
      kind: "text",
      placeholder: "e.g. UAE, UK, USA, Singapore",
      showWhen: { key: cat, values: ["NRI"] },
    },
    {
      key: "yearsAbroad",
      label: "Years working abroad",
      kind: "choice",
      options: ["Less than 2 years", "2 to 5 years", "More than 5 years"],
      showWhen: { key: cat, values: ["NRI"] },
    },
    {
      key: "nriIncome",
      label: "Monthly income, in rupees",
      kind: "amount",
      placeholder: "Roughly what it comes to in rupees",
      showWhen: { key: cat, values: ["NRI"] },
    },
    {
      key: "nriAccount",
      label: "Do you have an NRE or NRO account in India?",
      kind: "choice",
      options: YES_NO,
      showWhen: { key: cat, values: ["NRI"] },
    },
    {
      key: "indiaSigner",
      label: "Is there someone in India who can sign for you on a Power of Attorney?",
      kind: "choice",
      options: ["Yes", "No", "Not sure"],
      showWhen: { key: cat, values: ["NRI"] },
    },
    {
      key: "otherIncome",
      label: "Other regular monthly income (rent, interest, etc.)",
      kind: "amount",
      allowZero: true,
      placeholder: "e.g. 15,000, or 0 if none",
    },
  ],
});

/** What the applicant already owes and how they have repaid it: asked the same way on every loan. */
/** A third, fourth and fifth running loan, each asked only if the one before it exists. */
const extraLoans = (): QuestionField[] =>
  [3, 4, 5].flatMap((n) => {
    const own = ["third", "fourth", "fifth"][n - 3]!;
    const when = { key: n === 3 ? "hasLoan2" : `hasLoan${n - 1}`, values: ["Yes"] };
    const here = { key: `hasLoan${n}`, values: ["Yes"] };
    return [
      { key: `hasLoan${n}`, label: `Is there a ${own} running loan?`, kind: "choice" as const, options: YES_NO, showWhen: when },
      { key: `loan${n}Bank`, label: `Loan ${n}: bank or NBFC`, kind: "text" as const, showWhen: here },
      { key: `loan${n}Type`, label: `Loan ${n}: type of loan`, kind: "choice" as const, options: ["Home Loan", "Loan Against Property", "Business Loan", "Personal Loan", "Vehicle Loan", "Overdraft or Cash Credit", "Other"], showWhen: here },
      { key: `loan${n}Original`, label: `Loan ${n}: original sanctioned amount`, kind: "amount" as const, placeholder: rupee, showWhen: here },
      { key: `loan${n}Outstanding`, label: `Loan ${n}: present outstanding amount`, kind: "amount" as const, placeholder: rupee, showWhen: here },
      { key: `loan${n}Emi`, label: `Loan ${n}: monthly EMI`, kind: "amount" as const, allowZero: true, placeholder: "e.g. 25,000", showWhen: here },
      { key: `loan${n}Roi`, label: `Loan ${n}: rate of interest (%)`, kind: "percent" as const, showWhen: here },
      { key: `loan${n}Left`, label: `Loan ${n}: balance tenure, and the date it started`, kind: "text" as const, placeholder: "e.g. 6 years left, running since 2021", showWhen: here },
    ];
  });

const creditStep = (
  loan: string,
  { apart = false, business = false }: { apart?: boolean; business?: boolean } = {},
): QuestionStep => ({
  title: "Your existing loans and credit",
  help: "Lenders subtract what you already repay from what you can afford, so this matters.",
  fields: [
    {
      key: "hasLoans",
      label: business
        ? `Does the business have any ${apart ? "other " : ""}running loans or credit limits?`
        : apart
          ? "Do you have any other running loans or credit cards, apart from this one?"
          : "Do you have any running loans or credit cards?",
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "existingEmi",
      label: business
        ? "Total monthly EMI obligations of the business"
        : "Total monthly EMI obligations",
      kind: "amount",
      allowZero: true,
      placeholder: "e.g. 25,000",
      help: business
        ? "Include term loans, equipment finance and the interest on any overdraft or cash credit."
        : "Include car, personal and education loans, and credit-card minimums.",
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    // The biggest running loan in detail, then one more; the monthly total above covers the rest.
    {
      key: "loan1Bank",
      label: "Existing loan 1: bank or NBFC",
      kind: "text",
      placeholder: "e.g. HDFC Bank",
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "loan1Type",
      label: "Type of loan",
      kind: "choice",
      dropdown: true,
      options: [
        "Home Loan",
        "Loan Against Property",
        "Business Loan",
        "Personal Loan",
        "Vehicle Loan",
        "Overdraft or Cash Credit",
        "Credit card",
        "Other",
      ],
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "loan1Original",
      label: "Original sanctioned amount",
      kind: "amount",
      placeholder: rupee,
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "loan1Outstanding",
      label: "Present outstanding amount",
      kind: "amount",
      placeholder: rupee,
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "loan1Emi",
      label: "Monthly EMI",
      kind: "amount",
      allowZero: true,
      placeholder: "e.g. 25,000",
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "loan1Roi",
      label: "Rate of interest (%)",
      kind: "percent",
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "loan1Left",
      label: "Balance tenure, and the date the loan started",
      kind: "text",
      placeholder: "e.g. 6 years left, running since 2021",
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "hasLoan2",
      label: "Is there another running loan you would like to tell us about?",
      kind: "choice",
      options: YES_NO,
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "loan2Bank",
      label: "Its bank or NBFC",
      kind: "text",
      showWhen: { key: "hasLoan2", values: ["Yes"] },
    },
    {
      key: "loan2Type",
      label: "Type of loan",
      kind: "choice",
      dropdown: true,
      options: [
        "Home Loan",
        "Loan Against Property",
        "Business Loan",
        "Personal Loan",
        "Vehicle Loan",
        "Overdraft or Cash Credit",
        "Credit card",
        "Other",
      ],
      showWhen: { key: "hasLoan2", values: ["Yes"] },
    },
    {
      key: "loan2Outstanding",
      label: "Present outstanding amount",
      kind: "amount",
      placeholder: rupee,
      showWhen: { key: "hasLoan2", values: ["Yes"] },
    },
    {
      key: "loan2Emi",
      label: "Monthly EMI",
      kind: "amount",
      allowZero: true,
      placeholder: "e.g. 10,000",
      showWhen: { key: "hasLoan2", values: ["Yes"] },
    },
    {
      key: "latePayments",
      label: business
        ? "Any late or missed repayments or cheque returns in the last 12 months?"
        : "Any delay or default in EMI or card payments in the last 12 months?",
      kind: "choice",
      options: ["No", "Yes, once or twice", "Yes, more often", "Not sure"],
      showWhen: { key: "hasLoans", values: ["Yes"] },
    },
    {
      key: "cibilKnown",
      label: business
        ? "Roughly what is the owner's or promoters' CIBIL score?"
        : "Your approximate CIBIL score",
      kind: "choice",
      options: ["750 or above", "700 to 749", "650 to 699", "Below 650", "I don't know"],
    },
    ...extraLoans(),
    {
      key: "creditConcern",
      label: "Is there anything on your credit report that worries you? (tick all that apply)",
      kind: "multi",
      options: [
        "Nothing that I know of",
        "EMI delay",
        "EMI bounce",
        "Overdue",
        "Loan settlement",
        "Write-off",
        "Cheque bounce",
        "Credit card overdue",
        "CIBIL reporting issue",
        "A mistake in the credit report",
        "Other",
      ],
    },
    {
      key: "creditConcernNote",
      label: "A line about it, if you can",
      kind: "text",
      placeholder: "What happened, and when",
      showWhen: { key: "creditConcern", values: ["EMI delay", "EMI bounce", "Overdue", "Loan settlement", "Write-off", "Cheque bounce", "Credit card overdue", "CIBIL reporting issue", "A mistake in the credit report", "Other"] },
    },
    {
      key: "appliedElsewhere",
      label: `Have you applied for ${/^[aeiou]/i.test(loan) ? "an" : "a"} ${loan} with another bank or NBFC?`,
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "appliedBank",
      label: "Name of the bank or NBFC",
      kind: "text",
      showWhen: { key: "appliedElsewhere", values: ["Yes"] },
    },
    {
      key: "appliedStatus",
      label: "Present status of that application",
      kind: "choice",
      options: ["Under process", "Approved", "Sanctioned", "Declined", "On hold", "Withdrawn", "Other"],
      showWhen: { key: "appliedElsewhere", values: ["Yes"] },
    },
    {
      key: "appliedRemarks",
      label: "Reason or remark given by the lender",
      kind: "text",
      placeholder: "If you know it",
      showWhen: { key: "appliedElsewhere", values: ["Yes"] },
    },
    {
      key: "pastRejection",
      label: `Was any ${loan} application of yours rejected earlier?`,
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "pastRejectionNote",
      label: "Name of the lender and the year",
      kind: "text",
      placeholder: "If you remember",
      showWhen: { key: "pastRejection", values: ["Yes"] },
    },
  ],
});

/** A second and a third co-applicant or earning member, each asked only if the one before exists. */
const moreCoApplicants = (): QuestionField[] =>
  [2, 3].flatMap((n) => {
    const own = n === 2 ? "second" : "third";
    const when = { key: n === 2 ? "coApplicant" : "hasCoApplicant2", values: ["Yes"] };
    const here = { key: `hasCoApplicant${n}`, values: ["Yes"] };
    return [
      { key: `hasCoApplicant${n}`, label: `Is there a ${own} co-applicant or earning member?`, kind: "choice" as const, options: YES_NO, showWhen: when },
      { key: `coApplicant${n}Name`, label: `${own[0]!.toUpperCase()}${own.slice(1)} co-applicant's full name`, kind: "text" as const, showWhen: here },
      { key: `coApplicant${n}Relation`, label: `Relationship of the ${own} co-applicant with you`, kind: "choice" as const, options: REL_OPTIONS, showWhen: here },
      { key: `coApplicant${n}Age`, label: `Age of the ${own} co-applicant (years)`, kind: "text" as const, placeholder: "In years", showWhen: here },
      { key: `coApplicant${n}Work`, label: `Occupation of the ${own} co-applicant`, kind: "choice" as const, options: ["Salaried", "Runs a business", "Practises a profession", "Retired, with a pension", "Not earning"], showWhen: here },
      { key: `coApplicant${n}Company`, label: `Company, or business name of the ${own} co-applicant`, kind: "text" as const, showWhen: here },
      { key: `coApplicant${n}Income`, label: `Monthly income of the ${own} co-applicant`, kind: "amount" as const, allowZero: true, placeholder: "e.g. 60,000", showWhen: here },
    ];
  });

/** Asked last on a form, so it does not interrupt the applicant's own answers: does anyone apply along with them, and who. */
const coApplicantStep = (): QuestionStep => ({
  title: "Anyone applying with you?",
  help: "A co-applicant's income can raise the loan you are eligible for.",
  fields: [
    {
      key: "coApplicant",
      label: "Is there a co-applicant (spouse, father, mother, brother, sister or partner)?",
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "coApplicantName",
      label: "Co-applicant's full name, as on the PAN card",
      kind: "text",
      showWhen: { key: "coApplicant", values: ["Yes"] },
    },
    {
      key: "coApplicantRelation",
      label: "Relationship of the co-applicant with you",
      kind: "choice",
      options: REL_OPTIONS,
      showWhen: { key: "coApplicant", values: ["Yes"] },
    },
    {
      key: "coApplicantMobile",
      label: "Co-applicant's mobile number",
      kind: "text",
      placeholder: "10-digit mobile",
      showWhen: { key: "coApplicant", values: ["Yes"] },
    },
    {
      key: "coApplicantOwner",
      label: "Is the co-applicant also an owner of the property?",
      kind: "choice",
      options: ["Yes", "No", "There is no property yet"],
      showWhen: { key: "coApplicant", values: ["Yes"] },
    },
    {
      key: "coApplicantWork",
      label: "Occupation of the co-applicant",
      kind: "choice",
      options: [
        "Salaried",
        "Runs a business",
        "Practises a profession",
        "Retired, with a pension",
        "Not earning",
      ],
      showWhen: { key: "coApplicant", values: ["Yes"] },
    },
    ...[
      { key: "coApplicantAge", label: "Co-applicant's age (years)", kind: "text" as const, placeholder: "In years, e.g. 36" },
      { key: "coApplicantCompany", label: "Co-applicant's company, or business name", kind: "text" as const },
      { key: "coApplicantDesignation", label: "Co-applicant's designation, if salaried", kind: "text" as const },
      { key: "coApplicantSince", label: "Working, or in business, since (month and year)", kind: "text" as const, placeholder: "e.g. June 2018" },
      { key: "coApplicantGross", label: "Co-applicant's monthly gross salary, if salaried", kind: "amount" as const, placeholder: "e.g. 85,000" },
    ].map((f) => ({ ...f, showWhen: { key: "coApplicant", values: ["Yes"] } })),
    {
      key: "coApplicantIncome",
      label: "Co-applicant's monthly income (take-home salary, or business income)",
      kind: "amount",
      allowZero: true,
      placeholder: "e.g. 60,000",
      showWhen: {
        key: "coApplicantWork",
        values: [
          "Salaried",
          "Runs a business",
          "Practises a profession",
          "Retired, with a pension",
        ],
      },
    },
    {
      key: "coApplicantEmi",
      label: "EMIs the co-applicant already pays every month",
      kind: "amount",
      allowZero: true,
      placeholder: "e.g. 10,000, or 0 if none",
      showWhen: {
        key: "coApplicantWork",
        values: [
          "Salaried",
          "Runs a business",
          "Practises a profession",
          "Retired, with a pension",
        ],
      },
    },
    ...moreCoApplicants(),
  ],
});

/**
 * Asked at the end of every second form: property the applicant already owns, rent they receive, and anyone else
 * whose income should count. Lenders weigh all three when they decide how much to lend.
 */
const profileStep = (): QuestionStep => ({
  title: "More about your finances",
  help: "Other property, rent and a second earner can all raise what a lender is willing to give.",
  fields: [
    {
      key: "ownsOtherProperty",
      label: "Do you own any property today?",
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "otherPropertyType",
      label: "Type of that property",
      kind: "choice",
      dropdown: true,
      options: ["Residential flat", "Shop", "Office", "Commercial", "Industrial", "Other"],
      showWhen: { key: "ownsOtherProperty", values: ["Yes"] },
    },
    {
      key: "otherPropertyLocation",
      label: "Location of that property",
      kind: "text",
      placeholder: "Area or locality",
      showWhen: { key: "ownsOtherProperty", values: ["Yes"] },
    },
    {
      key: "otherPropertyUse",
      label: "Present use of that property",
      kind: "choice",
      options: ["I live in it", "It is rented out", "It is empty"],
      showWhen: { key: "ownsOtherProperty", values: ["Yes"] },
    },
    {
      key: "otherPropertyOwner",
      label: "In whose name is that property?",
      kind: "choice",
      options: ["Self", "Spouse", "Jointly with family", "Parent or family member", "My firm or company"],
      showWhen: { key: "ownsOtherProperty", values: ["Yes"] },
    },
    {
      key: "otherPropertyValue",
      label: "Approximate market value of that property",
      kind: "amount",
      placeholder: rupee,
      showWhen: { key: "ownsOtherProperty", values: ["Yes"] },
    },
    ...[2, 3].flatMap((n): QuestionField[] => {
      const when = { key: n === 2 ? "ownsOtherProperty" : "hasOtherProperty2", values: ["Yes"] };
      const here = { key: `hasOtherProperty${n}`, values: ["Yes"] };
      return [
        { key: `hasOtherProperty${n}`, label: `Do you own a ${n === 2 ? "second" : "third"} property?`, kind: "choice", options: YES_NO, showWhen: when },
        { key: `otherProperty${n}Type`, label: `Property ${n + 0}: type`, kind: "choice", options: ["Residential flat", "Shop", "Office", "Commercial", "Industrial", "Plot or land", "Other"], showWhen: here },
        { key: `otherProperty${n}Location`, label: `Property ${n}: location`, kind: "text", placeholder: "Area or locality", showWhen: here },
        { key: `otherProperty${n}Use`, label: `Property ${n}: present use`, kind: "choice", options: ["I live in it", "It is rented out", "It is empty"], showWhen: here },
        { key: `otherProperty${n}Owner`, label: `Property ${n}: in whose name`, kind: "choice", options: ["Self", "Spouse", "Jointly with family", "Parent or family member", "My firm or company"], showWhen: here },
        { key: `otherProperty${n}Value`, label: `Property ${n}: approximate market value`, kind: "amount", placeholder: rupee, showWhen: here },
      ];
    }),
    {
      key: "hasRentalIncome",
      label: "Do you receive any rent?",
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "rentalProperty",
      label: "Is the rent from a property you already own, or one you plan to buy?",
      kind: "choice",
      options: ["One I already own", "One I plan to buy"],
      showWhen: { key: "hasRentalIncome", values: ["Yes"] },
    },
    {
      key: "rentalMonthly",
      label: "Rent you receive every month",
      kind: "amount",
      placeholder: "e.g. 25,000",
      showWhen: { key: "hasRentalIncome", values: ["Yes"] },
    },
    {
      key: "rentalMode",
      label: "How is that rent received?",
      kind: "choice",
      options: ["Bank transfer", "Cheque", "Cash", "Part in cash"],
      showWhen: { key: "hasRentalIncome", values: ["Yes"] },
    },
    {
      key: "rentalAgreement",
      label: "Is there a rent agreement?",
      kind: "choice",
      options: YES_NO,
      showWhen: { key: "hasRentalIncome", values: ["Yes"] },
    },
    ...[2, 3].flatMap((n): QuestionField[] => {
      const when = { key: n === 2 ? "hasRentalIncome" : "hasRental2", values: ["Yes"] };
      const here = { key: `hasRental${n}`, values: ["Yes"] };
      return [
        { key: `hasRental${n}`, label: `Is there rent from a ${n === 2 ? "second" : "third"} property?`, kind: "choice", options: YES_NO, showWhen: when },
        { key: `rental${n}Monthly`, label: `Rent ${n}: received every month`, kind: "amount", placeholder: "e.g. 25,000", showWhen: here },
        { key: `rental${n}Mode`, label: `Rent ${n}: how it is received`, kind: "choice", options: ["Bank transfer", "Cheque", "Cash", "Part in cash"], showWhen: here },
        { key: `rental${n}Agreement`, label: `Rent ${n}: is there a rent agreement?`, kind: "choice", options: YES_NO, showWhen: here },
      ];
    }),
    {
      key: "extraEarner",
      label: "Is there another earning member whose income should be counted?",
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "extraEarnerRelation",
      label: "Relationship of that person with you",
      kind: "choice",
      options: REL_OPTIONS,
      showWhen: { key: "extraEarner", values: ["Yes"] },
    },
    {
      key: "extraEarnerAge",
      label: "Their age",
      kind: "text",
      placeholder: "In years",
      showWhen: { key: "extraEarner", values: ["Yes"] },
    },
    {
      key: "extraEarnerWork",
      label: "Are they salaried or self-employed?",
      kind: "choice",
      options: ["Salaried", "Self-employed"],
      showWhen: { key: "extraEarner", values: ["Yes"] },
    },
    {
      key: "extraEarnerEmployer",
      label: "Their company, or business name",
      kind: "text",
      showWhen: { key: "extraEarner", values: ["Yes"] },
    },
    {
      key: "extraEarnerIncome",
      label: "Their monthly income, or net profit if they run a business",
      kind: "amount",
      placeholder: "e.g. 40,000",
      showWhen: { key: "extraEarner", values: ["Yes"] },
    },
  ],
});

/** Home loan types that buy a property, and those that move or top up a loan already running. */
const HL_BUY = ["Home Loan", "NRI Home Loan", "Resale Property Home Loan"];
const HL_MOVE = [
  "Home Loan Balance Transfer",
  "Home Loan Balance Transfer + Top-Up",
  "Home Loan Top-Up",
];
const HL_PLOT_OWNED = [
  "Yes, it is in my name",
  "Yes, jointly or in the family",
  "No, I am yet to buy it",
];

const HOME_LOAN: FollowUpForm = {
  slugs: ["home-loan"],
  reason:
    "We ask these extra questions so our experts can read your profile the way a lender does and shortlist the Banks & NBFCs that may suit you.",
  title: "A Few More Details Can Help Us Find a Better Fit",
  intro:
    "If you're comfortable, share a few more details in this short form. It's completely your choice.",
  choice: "More accurate details help us make a more relevant assessment for you.",
  skip: "Skip for now",
  submit: "Submit my details",
  disclaimer:
    "You may skip this step if you prefer. Final eligibility, interest rate, terms and approval are subject to the respective Bank/NBFC's assessment and policy.",
  steps: [
    {
      title: "About the home you want to buy or build",
      help: "Lenders value the property as much as the borrower, so this shapes which of them are a fit.",
      fields: [
        {
          key: "homeLoanType",
          label: "Type of home loan",
          kind: "choice",
          required: true,
          noOther: true,
          options: [
            "Home Loan",
            "Home Construction Loan",
            "Home Loan Balance Transfer",
            "Home Loan Balance Transfer + Top-Up",
            "Home Loan Top-Up",
            "NRI Home Loan",
            "Home Renovation Loan",
            "Home Extension Loan",
            "Resale Property Home Loan",
          ],
        },
        // The property being bought: asked only for the loans that buy one.
        {
          key: "purpose",
          label: "Type of property",
          kind: "choice",
          required: true,
          noOther: true,
          options: [
            "Ready-to-move flat or house",
            "Under-construction property (builder purchase)",
            "Resale property",
            "Plot or land",
            "Self-construction",
          ],
          showWhen: { key: "homeLoanType", values: HL_BUY },
        },
        {
          key: "propertyKind",
          label: "Is it a flat or a house?",
          kind: "choice",
          options: ["Flat or apartment", "Independent house or villa", "Row house", "Other"],
          showWhen: {
            key: "purpose",
            values: only(
              "Ready-to-move flat or house",
              "Under-construction property (builder purchase)",
              "Resale property",
            ),
          },
        },
        {
          key: "propertyStatus",
          label: "Where are you with the property?",
          kind: "choice",
          options: ["Already finalised", "Shortlisted a few", "Still searching"],
          showWhen: {
            key: "purpose",
            values: only(
              "Ready-to-move flat or house",
              "Under-construction property (builder purchase)",
              "Resale property",
              "Plot or land",
            ),
          },
        },
        {
          key: "bookingPaid",
          label: "Have you already paid a booking amount?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "propertyStatus", values: ["Already finalised"] },
        },
        {
          key: "plotOwned",
          label: "Do you already own the plot?",
          kind: "choice",
          options: HL_PLOT_OWNED,
          showWhen: { key: "purpose", values: ["Self-construction"] },
        },
        {
          key: "constructionPlotOwned",
          label: "Do you already own the plot?",
          kind: "choice",
          options: HL_PLOT_OWNED,
          showWhen: { key: "homeLoanType", values: ["Home Construction Loan"] },
        },
        {
          key: "propertyArea",
          label: "Location of the property",
          kind: "text",
          placeholder: "Area or locality and city",
          help: "Lenders differ by city and by locality.",
        },
        {
          key: "builderName",
          label: "Name of the builder or project",
          kind: "text",
          placeholder: "If you have one in mind",
          showWhen: { key: "purpose", values: ["Under-construction property (builder purchase)"] },
        },
        {
          key: "agreementValue",
          label: "Agreement value or cost of the property",
          kind: "amount",
          placeholder: rupee,
          help: "A rough figure is fine if it is not final yet.",
          showWhen: {
            key: "purpose",
            values: only(
              "Ready-to-move flat or house",
              "Under-construction property (builder purchase)",
              "Resale property",
              "Plot or land",
            ),
          },
        },
        {
          key: "workCost",
          label: "Estimated cost of construction or renovation",
          kind: "amount",
          placeholder: rupee,
          help: "A rough figure is fine.",
          showWhen: {
            key: "homeLoanType",
            values: ["Home Construction Loan", "Home Renovation Loan", "Home Extension Loan"],
          },
        },
        {
          key: "selfBuildCost",
          label: "Estimated cost of the construction",
          kind: "amount",
          placeholder: rupee,
          help: "A rough figure is fine.",
          showWhen: { key: "purpose", values: ["Self-construction"] },
        },
        // Moving or topping up a running home loan.
        {
          key: "bank",
          label: "Present lender (bank or NBFC)",
          kind: "text",
          placeholder: "Name of the lender",
          showWhen: { key: "homeLoanType", values: HL_MOVE },
        },
        {
          key: "outstanding",
          label: "Present outstanding amount",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "homeLoanType", values: HL_MOVE },
        },
        {
          key: "topUp",
          label: "Top-up amount you need",
          kind: "amount",
          placeholder: rupee,
          showWhen: {
            key: "homeLoanType",
            values: ["Home Loan Balance Transfer + Top-Up", "Home Loan Top-Up"],
          },
        },
        ...[
          { key: "propertyConfig", label: "Configuration of the property", kind: "choice" as const, options: ["1 RK", "1 BHK", "2 BHK", "3 BHK", "4 BHK or more", "Other"] },
          { key: "areaSqft", label: "Area of the property (sq. ft.)", kind: "text" as const, placeholder: "e.g. 650" },
          { key: "areaType", label: "Is that area carpet or built-up?", kind: "choice" as const, options: ["Carpet", "Built-up"] },
          { key: "buildingName", label: "Name of the building", kind: "text" as const },
          { key: "totalFloors", label: "Total floors in the building or tower", kind: "text" as const, placeholder: "A number" },
          { key: "flatFloor", label: "On which floor is the flat?", kind: "text" as const, placeholder: "A number" },
          { key: "tokenPaid", label: "Token amount paid", kind: "amount" as const, allowZero: true, placeholder: "e.g. 1,00,000, or 0" },
        ].map((f) => ({ ...f, showWhen: { key: "homeLoanType", values: HL_BUY } })),
        {
          key: "presentOwner",
          label: "Present owner(s) of the property",
          kind: "text",
          showWhen: { key: "purpose", values: ["Resale property"] },
        },
        {
          key: "possessionDate",
          label: "Expected possession date (month and year)",
          kind: "text",
          placeholder: "e.g. March 2028",
          showWhen: { key: "purpose", values: ["Under-construction property (builder purchase)"] },
        },
        {
          key: "constructionDone",
          label: "Construction completed up to (floor, stage or %)",
          kind: "text",
          showWhen: { key: "purpose", values: ["Under-construction property (builder purchase)"] },
        },
        {
          key: "titleName",
          label: "In whose name will the property be bought?",
          kind: "choice",
          options: ["My name", "Jointly with the co-applicant", "Another family member", "My firm or company"],
          showWhen: { key: "homeLoanType", values: [...HL_BUY, "Home Construction Loan"] },
        },
        {
          key: "firstHome",
          label: "Is this the first residential property in your family?",
          kind: "choice",
          options: YES_NO,
          help: "Some government interest-subsidy schemes depend on this.",
          showWhen: { key: "homeLoanType", values: HL_BUY },
        },
        {
          key: "ownContribution",
          label: "Own contribution (margin money)",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
          help: "Lenders fund only a part of the cost, so the rest has to come from you.",
          showWhen: {
            key: "homeLoanType",
            values: [
              ...HL_BUY,
              "Home Construction Loan",
              "Home Renovation Loan",
              "Home Extension Loan",
            ],
          },
        },
        {
          key: "contributionSource",
          label: "Where will your own contribution come from?",
          kind: "choice",
          options: ["Savings", "Fixed deposits", "Shares or mutual funds", "Sale of another property", "PF or insurance", "Other"],
          showWhen: {
            key: "homeLoanType",
            values: [...HL_BUY, "Home Construction Loan", "Home Renovation Loan", "Home Extension Loan"],
          },
        },
      ],
    },
    {
      title: "How you would like to repay",
      fields: [
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: [
            "Up to 10 years",
            "10 to 15 years",
            "15 to 20 years",
            "20 to 25 years",
            "25 to 30 years",
            "Not sure",
          ],
        },
        {
          key: "timeline",
          label: "When do you need the loan?",
          kind: "choice",
          options: ["Immediately", "Within a month", "In 1 to 3 months", "Just exploring"],
        },
      ],
    },
    workStep("applicantCategory", true),
    creditStep("home loan"),
    coApplicantStep(),
  ],
};

const COMMON = {
  title: "A Few More Details Can Help Us Find a Better Fit",
  intro:
    "If you're comfortable, share a few more details in this short form. It's completely your choice.",
  choice: "More accurate details help us make a more relevant assessment for you.",
  skip: "Skip for now",
  submit: "Submit my details",
  disclaimer:
    "You may skip this step if you prefer. Final eligibility, interest rate, terms and approval are subject to the respective Bank/NBFC's assessment and policy.",
};

const TENURE_5_20 = [
  "Up to 5 years",
  "5 to 10 years",
  "10 to 15 years",
  "15 to 20 years",
  "Not sure",
];
const TIMELINE = ["Immediately", "Within a month", "In 1 to 3 months", "Just exploring"];

const MORTGAGE_WISH: QuestionField = {
  key: "mortgageWish",
  label: "What would you like to do with that loan?",
  kind: "choice",
  options: [
    "Move it to a cheaper lender and take a top-up",
    "Keep it and raise a second loan",
    "Not sure",
  ],
  showWhen: { key: "existingMortgage", values: ["Yes"] },
};

/** The property a loan against property is raised on. Each answer decides which question follows. */
const securityStep = (
  typeKey: string,
  lead: QuestionField[] = [],
  askMortgageWish = true,
): QuestionStep => ({
  title: "About the property you would offer as security",
  help: "The loan is sized on the property, so lenders look at it as closely as they look at you.",
  fields: [
    ...lead,
    // The reasons that fit a business owner are not the ones that fit a salaried person, so each sees their own list.
    {
      key: "purposeBusiness",
      label: "Purpose of the loan",
      kind: "choice",
      required: true,
      options: [
        "Business expansion or working capital",
        "Buying machinery or stock",
        "Repaying other loans",
        "Buying another property",
        "Personal or family need",
        "Other",
      ],
      showWhen: { key: typeKey, values: ["Self-Employed"] },
    },
    {
      key: "purpose",
      label: "Purpose of the loan",
      kind: "choice",
      required: true,
      options: [
        "Repaying other loans",
        "Medical need",
        "Education or marriage",
        "Buying another property",
        "Starting or supporting a business",
        "Other",
      ],
      showWhen: {
        key: typeKey,
        values: typeKey === "applicantType" ? ["Salaried"] : ["Salaried", "NRI"],
      },
    },
    {
      key: "propertyKind",
      label: "Nature of the property",
      kind: "choice",
      options: [
        "Residential (flat or house)",
        "Commercial (shop or office)",
        "Industrial (factory or warehouse)",
        "Mixed-use or specialised property",
        "Plot or land",
      ],
    },
    {
      key: "propertyUse",
      label: "Present status of the property",
      kind: "choice",
      options: ["Self-occupied or self-used", "Rented out", "Vacant"],
      showWhen: {
        key: "propertyKind",
        values: only(
          "Residential (flat or house)",
          "Commercial (shop or office)",
          "Industrial (factory or warehouse)",
        ),
      },
    },
    {
      key: "monthlyRent",
      label: "Rent you receive every month",
      kind: "amount",
      placeholder: "e.g. 40,000",
      showWhen: { key: "propertyUse", values: ["Rented out"] },
    },
    {
      key: "propertyArea",
      label: "Location of the property",
      kind: "text",
      placeholder: "Area or locality and city",
      help: "Lenders differ by city and by locality.",
    },
    {
      key: "propertyAge",
      label: "Age of the property",
      kind: "choice",
      options: ["Under construction", "Less than 5 years", "5 to 10 years", "10 to 20 years", "More than 20 years"],
    },
    { key: "areaSqft", label: "Area of the property (sq. ft.)", kind: "text", placeholder: "e.g. 650" },
    { key: "areaType", label: "Is that area carpet or built-up?", kind: "choice", options: ["Carpet", "Built-up"] },
    {
      key: "propertyValue",
      label: "Estimated market value of the property",
      kind: "amount",
      placeholder: rupee,
      help: "A rough figure is fine.",
    },
    {
      key: "ownership",
      label: "Title of the property is in whose name?",
      kind: "choice",
      options: [
        "My own name",
        "Jointly with spouse or family",
        "A parent or family member",
        "My company or firm",
      ],
    },
    {
      key: "ownerJoins",
      label: "Will the owner(s) sign the application along with you?",
      kind: "choice",
      options: ["Yes", "No", "Not sure"],
      help: "Lenders usually need every owner of the property to be part of the loan.",
      showWhen: {
        key: "ownership",
        values: only(
          "Jointly with spouse or family",
          "A parent or family member",
          "My company or firm",
        ),
      },
    },
    {
      key: "existingMortgage",
      label: "Is there already a loan on this property?",
      kind: "choice",
      options: YES_NO,
    },
    {
      key: "mortgageOutstanding",
      label: "Present outstanding amount",
      kind: "amount",
      allowZero: true,
      placeholder: rupee,
      showWhen: { key: "existingMortgage", values: ["Yes"] },
    },
    ...(askMortgageWish ? [MORTGAGE_WISH] : []),
    {
      key: "titleClear",
      label: "Is the title clear, with all the original documents with you?",
      kind: "choice",
      options: ["Yes", "Some documents are missing", "Not sure"],
    },
  ],
});

const OVERDRAFT_CHOICE: QuestionField = {
  key: "structure",
  label: "Which kind of loan would suit you?",
  kind: "choice",
  noOther: true,
  options: [
    "A term loan with fixed EMIs",
    "An overdraft limit I can draw and repay",
    "Not sure, advise me",
  ],
  help: "An overdraft charges interest only on what you use.",
};

const repayStep = (tenure: string[], overdraft: boolean): QuestionStep => ({
  title: "How you would like to repay",
  fields: [
    {
      key: "tenure",
      label: "Loan tenure required",
      kind: "choice",
      options: tenure,
    },
    ...(overdraft ? [OVERDRAFT_CHOICE] : []),
    {
      key: "timeline",
      label: "When do you need the loan?",
      kind: "choice",
      options: TIMELINE,
    },
  ],
});

const LOAN_AGAINST_PROPERTY: FollowUpForm = {
  ...COMMON,
  slugs: ["loan-against-property"],
  reason:
    "We ask these extra questions so our experts can read your profile and your property the way a lender does and shortlist the Banks & NBFCs that may suit you.",
  steps: [
    securityStep("applicantCategory"),
    repayStep(TENURE_5_20, true),
    workStep("applicantCategory", true),
    creditStep("loan against property"),
    coApplicantStep(),
  ],
};

/** Micro LAP does not ask about the applicant's type on the short form, so it is asked here first. */
const MICRO_LAP: FollowUpForm = {
  ...COMMON,
  slugs: ["micro-lap"],
  reason:
    "We ask these extra questions so our experts can match your property and your income, with or without ITR, to the Banks & NBFCs that may suit you.",
  steps: [
    securityStep("applicantType", [
      {
        key: "applicantType",
        label: "Type of income (salaried or self-employed)",
        kind: "choice",
        required: true,
        options: ["Salaried", "Self-Employed"],
      },
    ]),
    repayStep(
      ["Up to 3 years", "3 to 5 years", "5 to 7 years", "7 to 10 years", "Not sure"],
      false,
    ),
    (() => {
      const step = workStep("applicantType");
      return { ...step, fields: step.fields.filter((f) => !f.showWhen?.values.includes("NRI")) };
    })(),
    creditStep("loan against property"),
    coApplicantStep(),
  ],
};

const LEASE_RENTAL: FollowUpForm = {
  ...COMMON,
  slugs: ["lease-rental-discounting"],
  reason:
    "We ask these extra questions so our experts can judge the lease and the tenant the way a lender does and shortlist the Banks & NBFCs that may suit you.",
  steps: [
    {
      title: "About the let-out property and the lease",
      help: "Here the rent pays the loan, so lenders look first at the lease and the tenant.",
      fields: [
        {
          key: "propertyKind",
          label: "Type of property",
          kind: "choice",
          required: true,
          options: [
            "Office",
            "Shop or retail space",
            "Warehouse",
            "Mall or multi-tenant building",
            "Educational institute",
            "Hotel or service apartments",
            "Other",
          ],
        },
        {
          key: "propertyArea",
          label: "Location of the property",
          kind: "text",
          placeholder: "Area or locality and city",
        },
        {
          key: "leaseRegistered",
          label: "Is the lease registered?",
          kind: "choice",
          options: ["Yes", "Registration is under way", "No"],
        },
        {
          key: "leaseRemaining",
          label: "How long does the lease still have to run?",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "5 to 10 years", "More than 10 years"],
        },
        { key: "leaseExpiry", label: "When does the lease expire?", kind: "text", placeholder: "Month and year, e.g. March 2031" },
        {
          key: "tenantType",
          label: "Who is the tenant?",
          kind: "choice",
          options: [
            "A listed or multinational company",
            "A private limited company",
            "A partnership or proprietorship",
            "Government or PSU",
            "An individual",
            "More than one tenant",
          ],
        },
        { key: "tenantName", label: "Name of the tenant", kind: "text", placeholder: "Company, office or person" },
        {
          key: "monthlyRent",
          label: "Total rent received every month",
          kind: "amount",
          placeholder: "e.g. 5,00,000",
        },
        {
          key: "rentMode",
          label: "How is the rent paid to you?",
          kind: "choice",
          options: ["By bank transfer", "By cheque", "In cash"],
        },
        { key: "rentOwnAccount", label: "Is the rent credited directly into your bank account?", kind: "choice", options: YES_NO },
        {
          key: "rentRecord",
          label: "Has the rent come in on time?",
          kind: "choice",
          options: ["Always", "Mostly, with a few delays", "There have been long gaps"],
        },
        {
          key: "existingMortgage",
          label: "Is there already a loan on this property?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "mortgageOutstanding",
          label: "Present outstanding amount",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
          showWhen: { key: "existingMortgage", values: ["Yes"] },
        },
        {
          key: "mortgageWish",
          label: "Do you want to refinance it through this loan?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "existingMortgage", values: ["Yes"] },
        },
      ],
    },
    {
      title: "How you would like to repay",
      fields: [
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: TENURE_5_20,
        },
        { key: "timeline", label: "When do you need the loan?", kind: "choice", options: TIMELINE },
        {
          key: "purpose",
          label: "Purpose of the loan",
          kind: "choice",
          options: [
            "Business needs",
            "Buying another property",
            "Repaying other loans",
            "Personal need",
            "Other",
          ],
        },
      ],
    },
    {
      title: "About you, the owner",
      fields: [
        {
          key: "ownerType",
          label: "Who owns the property?",
          kind: "choice",
          options: [
            "An individual (or jointly with family)",
            "A company",
            "A partnership firm or LLP",
          ],
        },
        {
          key: "ownerIncome",
          label: "Your other regular monthly income, apart from this rent",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 1,00,000, or 0 if none",
          showWhen: { key: "ownerType", values: ["An individual (or jointly with family)"] },
        },
        {
          key: "itrYears",
          label: "ITR filed for how many years?",
          kind: "choice",
          options: ["None", "1 year", "2 years", "3 years or more"],
          showWhen: { key: "ownerType", values: ["An individual (or jointly with family)"] },
        },
        {
          key: "firmYears",
          label: "Years the company or firm has been running",
          kind: "choice",
          options: ["Less than 2 years", "2 to 5 years", "More than 5 years"],
          showWhen: { key: "ownerType", values: ["A company", "A partnership firm or LLP"] },
        },
        {
          key: "firmTurnover",
          label: "Gross annual turnover (last financial year)",
          kind: "amount",
          placeholder: "e.g. 5,00,00,000",
          showWhen: { key: "ownerType", values: ["A company", "A partnership firm or LLP"] },
        },
      ],
    },
    creditStep("lease rental discounting"),
  ],
};

/** The loans that move a running loan to a lender that charges less, or add money to it. */
const BT_TYPES = [
  "Home Loan Balance Transfer",
  "Home Loan Balance Transfer + Top-Up",
  "Home Loan Top-Up",
  "LAP Balance Transfer",
  "LAP Balance Transfer + Top-Up",
  "LAP Top-Up Loan",
  "Drop-Line Overdraft Balance Transfer",
];
const BT_TOP_UP = BT_TYPES.filter((t) => t.includes("Top-Up"));
// An overdraft is judged on its limit, how much is drawn and how the limit comes down, not only on an EMI.
const BT_OD = ["Drop-Line Overdraft Balance Transfer"];
// Home loans are asked no property type; the others are secured on a property.
const BT_PROPERTY = BT_TYPES.filter((t) => !t.startsWith("Home Loan"));

/** Moving a running loan to a lender that charges less, with or without more money on top. */
const BALANCE_TRANSFER: FollowUpForm = {
  ...COMMON,
  slugs: ["balance-transfer"],
  reason:
    "We ask these extra questions so our experts can see what your present loan costs you and which Banks & NBFCs may take it over on better terms.",
  steps: [
    {
      title: "About the loan you have today",
      help: "A lender taking over a loan looks first at how it has been repaid and how much is left.",
      fields: [
        {
          key: "loanType",
          label: "Type of loan",
          kind: "choice",
          required: true,
          noOther: true,
          options: BT_TYPES,
        },
        {
          key: "applicantType",
          label: "You are",
          kind: "choice",
          required: true,
          noOther: true,
          options: ["Salaried", "Self-Employed", "Partnership", "Pvt Ltd Co"],
        },
        {
          key: "bank",
          label: "Present lender (bank or NBFC)",
          kind: "text",
          placeholder: "Name of the lender",
        },
        {
          key: "outstanding",
          label: "Present outstanding amount",
          kind: "amount",
          placeholder: rupee,
        },
        { key: "rate", label: "Present rate of interest (%)", kind: "percent" },
        {
          key: "emi",
          label: "Your EMI for this loan",
          kind: "amount",
          placeholder: "e.g. 45,000",
        },
        {
          key: "remaining",
          label: "How long is left on the loan?",
          kind: "choice",
          options: [
            "Less than 5 years",
            "5 to 10 years",
            "10 to 15 years",
            "15 to 20 years",
            "More than 20 years",
          ],
        },
        {
          key: "vintage",
          label: "How long have you been repaying it?",
          kind: "choice",
          options: [
            "Less than 1 year",
            "1 to 2 years",
            "2 to 3 years",
            "3 to 5 years",
            "More than 5 years",
          ],
          help: "Most lenders want at least a year of EMIs paid before they take a loan over.",
        },
        {
          key: "track",
          label: "How regular has the repayment been?",
          kind: "choice",
          options: ["Every EMI on time", "A few delays or bounces", "Something is overdue now"],
        },
        {
          key: "timeline",
          label: "When would you like to move the loan?",
          kind: "choice",
          options: TIMELINE,
        },
        {
          key: "trackReason",
          label: "Briefly, what caused the delay or overdue?",
          kind: "text",
          long: true,
          showWhen: {
            key: "track",
            values: ["A few delays or bounces", "Something is overdue now"],
          },
        },
      ],
    },
    {
      title: "Your present overdraft facility",
      help: "A lender taking over an overdraft looks at the limit, how much of it is used and how the limit comes down.",
      fields: [
        { key: "odSanctioned", label: "Original sanctioned limit", kind: "amount", placeholder: rupee, showWhen: { key: "loanType", values: BT_OD } },
        { key: "odCurrentLimit", label: "Current sanctioned limit, after any reductions", kind: "amount", placeholder: rupee, showWhen: { key: "loanType", values: BT_OD } },
        { key: "odDrawing", label: "Drawing power or unused limit available today", kind: "amount", allowZero: true, placeholder: rupee, showWhen: { key: "loanType", values: BT_OD } },
        { key: "odRateType", label: "Is the interest rate fixed or floating?", kind: "choice", options: ["Floating", "Fixed", "Not sure"], showWhen: { key: "loanType", values: BT_OD } },
        {
          key: "odRepayment",
          label: "How is your monthly payment structured?",
          kind: "choice",
          options: ["Interest plus principal", "Interest only", "Not sure"],
          showWhen: { key: "loanType", values: BT_OD },
        },
        { key: "odInterestDebit", label: "Interest debited to the account each month", kind: "amount", allowZero: true, placeholder: "e.g. 1,20,000", showWhen: { key: "loanType", values: BT_OD } },
        { key: "odReduction", label: "How does the limit come down?", kind: "text", placeholder: "e.g. reduces by 1 lakh every month", showWhen: { key: "loanType", values: BT_OD } },
        { key: "odRenewal", label: "Renewal or maturity date of the facility", kind: "text", placeholder: "e.g. March 2031", showWhen: { key: "loanType", values: BT_OD } },
        { key: "odOverdue", label: "Is any amount overdue right now?", kind: "choice", options: ["No", "Yes"], showWhen: { key: "loanType", values: BT_OD } },
        { key: "odOverdueAmount", label: "How much is overdue?", kind: "amount", placeholder: "e.g. 1,55,000", showWhen: { key: "odOverdue", values: ["Yes"] } },
      ],
    },
    {
      title: "The top-up you would like",
      fields: [
        {
          key: "topUp",
          label: "Top-up amount you need",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "loanType", values: BT_TOP_UP },
        },
        {
          key: "topUpPurpose",
          label: "What is the top-up for?",
          kind: "choice",
          options: [
            "Business expansion or working capital",
            "Buying or building a property",
            "Home renovation",
            "Repaying other loans",
            "Education",
            "Medical or personal need",
            "Other",
          ],
          showWhen: { key: "loanType", values: BT_TOP_UP },
        },
      ],
    },
    {
      title: "The property behind the loan",
      fields: [
        {
          key: "propertyKind",
          label: "Type of property",
          kind: "choice",
          options: ["Residential", "Commercial", "Industrial", "Other"],
          showWhen: { key: "loanType", values: BT_PROPERTY },
        },
        {
          key: "propertyArea",
          label: "Location of the property",
          kind: "text",
          placeholder: "Area or locality and city",
        },
        {
          key: "propertyValue",
          label: "Approximate market value today",
          kind: "amount",
          placeholder: rupee,
        },
        {
          key: "ownership",
          label: "Whose name is the property in?",
          kind: "choice",
          options: [
            "My own name",
            "Jointly with spouse or family",
            "A parent or family member",
            "My company or firm",
          ],
        },
        {
          key: "ownerSign",
          label: "Will the property owner(s) sign the application and the mortgage papers?",
          kind: "choice",
          options: ["Yes", "No", "Not sure"],
          showWhen: { key: "ownership", values: ["Jointly with spouse or family", "A parent or family member", "My company or firm"] },
        },
        {
          key: "docsReady",
          label: "Do you have the latest loan statement and the sanction letter?",
          kind: "choice",
          options: ["Yes, both", "Only one of them", "Not yet"],
        },
      ],
    },
    (() => {
      // A partnership or private limited company is asked the business questions, like a self-employed person.
      const step = workStep("applicantType");
      return {
        ...step,
        fields: step.fields
          .filter((f) => !f.showWhen?.values.includes("NRI"))
          .map((f) =>
            f.showWhen?.key === "applicantType" && f.showWhen.values.includes("Self-Employed")
              ? {
                  ...f,
                  showWhen: {
                    ...f.showWhen,
                    values: ["Self-Employed", "Partnership", "Pvt Ltd Co"],
                  },
                }
              : f,
          ),
      };
    })(),
    creditStep("balance transfer", { apart: true }),
  ],
};

/** The limit being asked for: new, or moved from another lender, and how it will be used. */
const limitStep = (): QuestionStep => ({
  title: "The limit you would like",
  fields: [
    {
      key: "requirement",
      label: "Is this a new limit or a move from another lender?",
      kind: "choice",
      options: [
        "A fresh limit",
        "Move my present overdraft or loan",
        "Move it and add more funding",
      ],
    },
    {
      key: "btLender",
      label: "Present lender",
      kind: "text",
      placeholder: "Name of the bank or finance company",
      showWhen: {
        key: "requirement",
        values: ["Move my present overdraft or loan", "Move it and add more funding"],
      },
    },
    {
      key: "btOutstanding",
      label: "Present outstanding or limit",
      kind: "amount",
      placeholder: rupee,
      showWhen: {
        key: "requirement",
        values: ["Move my present overdraft or loan", "Move it and add more funding"],
      },
    },
    {
      key: "btRate",
      label: "Present rate of interest (%)",
      kind: "percent",
      showWhen: {
        key: "requirement",
        values: ["Move my present overdraft or loan", "Move it and add more funding"],
      },
    },
    {
      key: "btSanctioned",
      label: "Current sanctioned limit",
      kind: "amount",
      placeholder: rupee,
      showWhen: {
        key: "requirement",
        values: ["Move my present overdraft or loan", "Move it and add more funding"],
      },
    },
    {
      key: "btDrawing",
      label: "Unused limit or drawing power available today",
      kind: "amount",
      allowZero: true,
      placeholder: rupee,
      showWhen: {
        key: "requirement",
        values: ["Move my present overdraft or loan", "Move it and add more funding"],
      },
    },
    {
      key: "btRenewal",
      label: "Renewal or maturity date of the present facility",
      kind: "text",
      placeholder: "e.g. March 2031",
      showWhen: {
        key: "requirement",
        values: ["Move my present overdraft or loan", "Move it and add more funding"],
      },
    },
    {
      key: "btOverdue",
      label: "Is any amount overdue on it right now?",
      kind: "choice",
      options: ["No", "Yes"],
      showWhen: {
        key: "requirement",
        values: ["Move my present overdraft or loan", "Move it and add more funding"],
      },
    },
    {
      key: "btExtra",
      label: "Extra funding you need",
      kind: "amount",
      placeholder: rupee,
      showWhen: { key: "requirement", values: ["Move it and add more funding"] },
    },
    {
      key: "usage",
      label: "How will you use the limit?",
      kind: "choice",
      options: [
        "Draw and repay often, as cash needs go up and down",
        "Draw most of it once and repay steadily",
        "Not sure",
      ],
      help: "You pay interest only on what you draw.",
    },
    { key: "tenure", label: "Preferred period", kind: "choice", options: TENURE_5_20 },
    { key: "timeline", label: "When do you need it?", kind: "choice", options: TIMELINE },
  ],
});

/** A limit against property that comes down on a schedule: for a business or professional with steady banking. */
const DROP_LINE_OVERDRAFT: FollowUpForm = {
  ...COMMON,
  slugs: ["dlod"],
  reason:
    "We ask these extra questions so our experts can read your property and your banking the way a lender does and shortlist the Banks & NBFCs that may suit you.",
  steps: [
    securityStep(
      "applicantType",
      [
        {
          key: "applicantType",
          label: "Type of income (salaried or self-employed)",
          kind: "choice",
          required: true,
          options: ["Salaried", "Self-Employed"],
        },
        {
          key: "constitution",
          label: "How is your business or practice set up?",
          kind: "choice",
          options: [
            "Professional (doctor, CA, architect, etc.)",
            "Proprietorship",
            "Partnership or LLP",
            "Private limited company",
            "Limited company",
          ],
          showWhen: { key: "applicantType", values: ["Self-Employed"] },
        },
      ],
      false,
    ),
    limitStep(),
    {
      title: "Your banking",
      help: "For an overdraft, lenders go by how your main account has run over the last year.",
      fields: [
        {
          key: "primaryBank",
          label: "Name of your main bank",
          kind: "text",
          placeholder: "Name of the bank",
        },
        {
          key: "monthlyCredits",
          label: "Average amount that comes into the account every month",
          kind: "amount",
          placeholder: "e.g. 5,00,000",
        },
        {
          key: "chequeReturns",
          label: "Any cheque returns or missed instalments in the last 6 months?",
          kind: "choice",
          options: ["No", "Yes, once or twice", "Yes, more often"],
        },
      ],
    },
    (() => {
      const step = workStep("applicantType");
      return { ...step, fields: step.fields.filter((f) => !f.showWhen?.values.includes("NRI")) };
    })(),
    creditStep("drop-line overdraft"),
  ],
};

/** Funding for a developer's or promoter's project. */
const PROJECT_FUNDING: FollowUpForm = {
  ...COMMON,
  slugs: ["project-funding"],
  reason:
    "We ask these extra questions so our experts can judge the project and its promoters the way a lender does and shortlist the Banks & NBFCs that may fund it.",
  steps: [
    {
      title: "About the project",
      help: "Project lenders look at the project's viability first, then at the people behind it.",
      fields: [
        {
          key: "projectType",
          label: "What kind of project is it?",
          kind: "choice",
          required: true,
          options: [
            "Residential project or township",
            "Commercial project, mall or office",
            "Infrastructure",
            "Industrial or manufacturing unit",
            "Other",
          ],
        },
        {
          key: "projectArea",
          label: "Location of the project",
          kind: "text",
          placeholder: "Area or locality and city",
        },
        {
          key: "stage",
          label: "Where is the project today?",
          kind: "choice",
          noOther: true,
          options: [
            "Still to buy the land",
            "Land bought, approvals pending",
            "Approvals in place, yet to start",
            "Under construction",
            "Built, with units left to sell or let",
          ],
        },
        {
          key: "progress",
          label: "How much of the construction is done?",
          kind: "choice",
          options: ["Less than 25%", "25% to 50%", "50% to 75%", "More than 75%"],
          showWhen: { key: "stage", values: ["Under construction"] },
        },
        {
          key: "sold",
          label: "How much of the project is already sold or let?",
          kind: "choice",
          options: ["Nothing yet", "Up to 25%", "25% to 50%", "50% to 75%", "More than 75%"],
          showWhen: {
            key: "stage",
            values: ["Under construction", "Built, with units left to sell or let"],
          },
        },
      ],
    },
    {
      title: "Cost, contribution and security",
      fields: [
        {
          key: "projectCost",
          label: "Total project cost",
          kind: "amount",
          placeholder: rupee,
          help: "Land, building, machinery, set-up and other costs.",
        },
        {
          key: "landOwned",
          label: "Is the land in the project's or promoter's name?",
          kind: "choice",
          options: ["Yes, fully owned", "Under a joint development agreement"],
          showWhen: {
            key: "stage",
            values: [
              "Land bought, approvals pending",
              "Approvals in place, yet to start",
              "Under construction",
              "Built, with units left to sell or let",
            ],
          },
        },
        {
          key: "ownContribution",
          label: "Your own contribution so far",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
          help: "Lenders fund only a part of the cost, so the rest has to come from the promoters.",
        },
        {
          key: "security",
          label: "What security can you offer? (pick all that apply)",
          kind: "multi",
          options: [
            "The project itself",
            "Other residential property",
            "Commercial property",
            "Industrial property",
            "Land",
            "Plant & machinery",
            "Nothing else",
          ],
        },
        {
          key: "securityValue",
          label: "Approximate value of the security",
          kind: "amount",
          placeholder: rupee,
        },
        {
          key: "projectDebt",
          label: "Is there already a loan on the project or the land?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "projectDebtAmount",
          label: "Present outstanding amount",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
          showWhen: { key: "projectDebt", values: ["Yes"] },
        },
        {
          key: "timeline",
          label: "When do you need the funds?",
          kind: "choice",
          options: TIMELINE,
        },
      ],
    },
    {
      title: "About the promoters",
      fields: [
        {
          key: "constitution",
          label: "How is the promoter entity set up?",
          kind: "choice",
          options: [
            "Proprietorship",
            "Partnership or LLP",
            "Private limited company",
            "Limited company",
            "Trust or society",
            "Other",
          ],
        },
        {
          key: "venture",
          label: "Is this a new venture or an existing business?",
          kind: "choice",
          options: ["An existing business", "A new venture"],
        },
        {
          key: "yearsInBusiness",
          label: "Years in business",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "5 to 10 years", "More than 10 years"],
          showWhen: { key: "venture", values: ["An existing business"] },
        },
        {
          key: "turnover",
          label: "Latest annual turnover of the business",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "venture", values: ["An existing business"] },
        },
        {
          key: "profit",
          label: "Net profit or cash accruals last year",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 40,00,000",
          showWhen: { key: "venture", values: ["An existing business"] },
        },
      ],
    },
    {
      title: "Experience and approvals",
      help: "Lenders look at who is building and at how far the permissions are.",
      fields: [
        {
          key: "projectsDone",
          label: "How many similar projects have the promoters completed?",
          kind: "choice",
          options: ["None, this is the first", "1 or 2", "3 to 5", "More than 5"],
        },
        {
          key: "experience",
          label: "The promoters' relevant experience",
          kind: "text",
          long: true,
          placeholder: "Years in the industry, roles held, projects handled",
          showWhen: { key: "projectsDone", values: ["None, this is the first"] },
        },
        {
          key: "approvals",
          label: "How far are the main approvals and licences?",
          kind: "choice",
          options: ["All in place", "Some are pending", "Yet to apply"],
          showWhen: {
            key: "stage",
            values: [
              "Land bought, approvals pending",
              "Approvals in place, yet to start",
              "Under construction",
            ],
          },
        },
        {
          key: "approvalsPending",
          label: "Which ones are still pending?",
          kind: "text",
          placeholder: "e.g. RERA, environmental clearance, commencement certificate",
          showWhen: { key: "approvals", values: ["Some are pending", "Yet to apply"] },
        },
        {
          key: "rera",
          label: "Is the project registered under RERA?",
          kind: "choice",
          options: ["Yes", "Applied", "No", "Not applicable"],
          showWhen: {
            key: "projectType",
            values: ["Residential project or township", "Commercial project, mall or office"],
          },
        },
        {
          key: "dpr",
          label: "Is the Detailed Project Report ready?",
          kind: "choice",
          options: ["Yes", "In process", "No"],
          showWhen: {
            key: "stage",
            values: [
              "Still to buy the land",
              "Land bought, approvals pending",
              "Approvals in place, yet to start",
            ],
          },
        },
      ],
    },
    creditStep("project funding", { business: true }),
  ],
};

const NATURE_OF_BUSINESS = [
  "Manufacturing",
  "Trading or distribution",
  "Retail",
  "Services",
  "Export or import",
  "Construction",
  "Healthcare",
  "Other",
];

const natureField = (): QuestionField => ({
  key: "nature",
  label: "What does your business do?",
  kind: "choice",
  options: NATURE_OF_BUSINESS,
});

const PURPOSE_OTHER: QuestionField = {
  key: "purposeOther",
  label: "Please say what it is for",
  kind: "text",
  showWhen: { key: "purpose", values: ["Other"] },
};

/** Turnover, profit and the papers that show them. Where there is no ITR, the bank statements stand in. */
const moneyFields = (opts: {
  gst: boolean;
  months?: number;
  practice?: boolean;
}): QuestionField[] => [
  ...(opts.gst
    ? [
        {
          key: "gstRegistered",
          label: "Is your business registered under GST?",
          kind: "choice" as const,
          options: [
            "Yes, and returns are filed regularly",
            "Yes, but returns are irregular",
            "No, GST does not apply to me",
          ],
        },
      ]
    : []),
  {
    key: "itrYears",
    label: "ITR filed for how many years?",
    kind: "choice",
    options: ["None", "1 year", "2 years", "3 years or more"],
  },
  {
    key: "bankStatements",
    label: `Do you have ${opts.months ?? 12} months of ${opts.practice ? "practice" : "business"} bank statements?`,
    kind: "choice",
    options: YES_NO,
    help: "Without ITR, lenders go by your bank statements instead.",
    showWhen: { key: "itrYears", values: ["None"] },
  },
  {
    key: "annualTurnover",
    label: "Gross annual turnover (last financial year)",
    kind: "amount",
    placeholder: "e.g. 75,00,000",
  },
  {
    key: "annualProfit",
    label: opts.practice
      ? "Net income as shown in the ITR (last financial year)"
      : "Net profit as per ITR (last financial year)",
    kind: "amount",
    allowZero: true,
    placeholder: "e.g. 12,00,000",
    showWhen: { key: "itrYears", values: ["1 year", "2 years", "3 years or more"] },
  },
  {
    key: "monthlyCredits",
    label: `Average amount that comes into your ${opts.practice ? "practice" : "business"} accounts every month`,
    kind: "amount",
    placeholder: "e.g. 5,00,000",
  },
];

const BUSINESS_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["business-loan"],
  reason:
    "We ask these extra questions so our experts can read your business the way a lender does and shortlist the Banks & NBFCs that may suit it.",
  steps: [
    {
      title: "About your business",
      help: "An unsecured business loan is judged on the business itself: how long it has run, what it earns and how it banks.",
      fields: [
        {
          key: "constitution",
          label: "How is your business set up?",
          kind: "choice",
          required: true,
          options: [
            "Proprietorship",
            "Partnership",
            "LLP",
            "Private limited company",
            "Limited company",
            "Self-employed professional",
          ],
        },
        {
          key: "vintage",
          label: "How long has the business been running?",
          kind: "choice",
          options: [
            "Less than 2 years",
            "2 to 3 years",
            "3 to 5 years",
            "5 to 10 years",
            "More than 10 years",
          ],
        },
      ],
    },
    {
      title: "Turnover and proof of income",
      fields: moneyFields({ gst: true }),
    },
    {
      title: "What you need the money for",
      fields: [
        {
          key: "purpose",
          label: "Purpose of the loan",
          kind: "choice",
          options: [
            "Working capital",
            "Expanding the business",
            "Buying machinery or equipment",
            "Buying stock",
            "Repaying other loans",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "repayAmount",
          label: "Amount of the loans you want to repay",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "purpose", values: ["Repaying other loans"] },
        },
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "Not sure"],
        },
        { key: "timeline", label: "When do you need the loan?", kind: "choice", options: TIMELINE },
      ],
    },
    creditStep("business loan", { business: true }),
  ],
};

const MICRO_BUSINESS_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["micro-business-loan"],
  reason:
    "We ask these extra questions so our experts can match your business and your banking, with or without ITR and GST, to the Banks & NBFCs that may suit you.",
  steps: [
    {
      title: "About you and your business",
      help: "Lenders for smaller loans go by your banking, how long you have been in business and who stands with you on the loan.",
      fields: [
        {
          key: "constitution",
          label: "How is your business set up?",
          kind: "choice",
          required: true,
          options: [
            "Self-employed individual",
            "Sole proprietorship",
            "Partnership firm",
            "LLP",
            "Private limited company",
          ],
        },
        natureField(),
        {
          key: "vintage",
          label: "How long has the business been running?",
          kind: "choice",
          options: [
            "Less than 1 year",
            "1 to 2 years",
            "2 to 3 years",
            "3 to 5 years",
            "More than 5 years",
          ],
        },
        {
          key: "age",
          label: "Your age (years)",
          kind: "choice",
          options: ["Below 25", "25 to 40", "41 to 55", "56 to 65", "Above 65"],
          help: "Lenders for this loan usually take applicants between 25 and 65.",
        },
        {
          key: "womanCoApplicant",
          label: "Can a woman from your family apply with you as co-applicant?",
          kind: "choice",
          options: ["Yes", "I am a woman applicant", "No"],
          help: "Many lenders ask for a woman co-applicant when the applicant is a man.",
        },
      ],
    },
    {
      title: "Your banking and income",
      fields: [
        {
          key: "accountAge",
          label: "Has your business account been in use for at least 6 months?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "audited",
          label: "Do you have audited or CA-certified statements for the last 2 to 3 years?",
          kind: "choice",
          options: ["Yes, all years", "Some years", "No"],
        },
        ...moneyFields({ gst: true, months: 6 }),
      ],
    },
    {
      title: "Property and repayment",
      fields: [
        {
          key: "propertyOwner",
          label: "Does anyone in your family own a house or shop that could be on the deal?",
          kind: "choice",
          options: ["Yes, I own one", "Yes, a family member owns one", "No"],
          help: "Loans above ₹2 Lakh usually need a property owner on the deal. No property is mortgaged.",
        },
        {
          key: "propertyKind",
          label: "Type of that property",
          kind: "choice",
          options: ["Residential", "Commercial", "Other"],
          showWhen: {
            key: "propertyOwner",
            values: ["Yes, I own one", "Yes, a family member owns one"],
          },
        },
        {
          key: "purpose",
          label: "Purpose of the loan",
          kind: "choice",
          options: [
            "Working capital",
            "Expanding the business",
            "Buying stock or equipment",
            "Repaying other loans",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 1 year", "1 to 2 years", "2 to 3 years", "3 to 4 years", "Not sure"],
        },
        { key: "timeline", label: "When do you need the loan?", kind: "choice", options: TIMELINE },
      ],
    },
    creditStep("micro business loan", { business: true }),
  ],
};

const UNSECURED_DOD: FollowUpForm = {
  ...COMMON,
  slugs: ["unsecured-dod"],
  reason:
    "We ask these extra questions so our experts can read your business and your current account the way a lender does and shortlist the Banks & NBFCs that may suit you.",
  steps: [
    {
      title: "About you",
      help: "An unsecured limit rests on steady income and a healthy account.",
      fields: [
        {
          key: "applicantType",
          label: "Type of income (salaried or self-employed)",
          kind: "choice",
          required: true,
          options: ["Salaried", "Self-Employed"],
        },
        {
          key: "constitution",
          label: "How is your business or practice set up?",
          kind: "choice",
          showWhen: { key: "applicantType", values: ["Self-Employed"] },
          options: [
            "Professional (doctor, CA, architect, etc.)",
            "Proprietorship",
            "Partnership or LLP",
            "Private limited company",
            "Limited company",
          ],
        },
        { ...natureField(), showWhen: { key: "applicantType", values: ["Self-Employed"] } },
        {
          key: "vintage",
          label: "Years since the institution or business started",
          kind: "choice",
          showWhen: { key: "applicantType", values: ["Self-Employed"] },
          options: ["Less than 3 years", "3 to 5 years", "5 to 10 years", "More than 10 years"],
        },
      ],
    },
    {
      title: "Your bank account",
      help: "Lenders go by how your main account has run over the last year.",
      fields: [
        {
          key: "primaryBank",
          label: "Name of your main bank",
          kind: "text",
          placeholder: "Name of the bank",
        },
        {
          key: "avgBalance",
          label: "Average balance you keep in the account",
          kind: "amount",
          placeholder: "e.g. 2,00,000",
        },
        {
          key: "monthlyCredits",
          label: "Average amount that comes into the account every month",
          kind: "amount",
          placeholder: "e.g. 5,00,000",
        },
        {
          key: "chequeReturns",
          label: "Any cheque returns or missed instalments in the last 6 months?",
          kind: "choice",
          options: ["No", "Yes, once or twice", "Yes, more often"],
        },
        {
          key: "adverse",
          label: "Any overdue or adverse remark on your present credit facilities?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "adverseNote",
          label: "Please give brief details",
          kind: "text",
          long: true,
          showWhen: { key: "adverse", values: ["Yes"] },
        },
      ],
    },
    (() => {
      const step = workStep("applicantType");
      return {
        ...step,
        fields: step.fields.filter(
          (f) => f.key !== "applicantType" && !f.showWhen?.values.includes("NRI"),
        ),
      };
    })(),
    limitStep(),
    creditStep("unsecured drop-line overdraft"),
  ],
};

const PROFESSIONAL_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["professional-loan"],
  reason:
    "We ask these extra questions so our experts can read your practice the way a lender does and shortlist the Banks & NBFCs that price professionals best.",
  steps: [
    {
      title: "About your practice",
      help: "Professional loans are priced on your qualification, your registration and how long you have practised.",
      fields: [
        {
          key: "registered",
          label: "Are you registered with your professional body or council?",
          kind: "choice",
          options: ["Yes", "Applied", "No"],
        },
        {
          key: "experience",
          label: "Years in practice",
          kind: "choice",
          options: ["Less than 2 years", "2 to 5 years", "5 to 10 years", "More than 10 years"],
        },
        {
          key: "practiceType",
          label: "How do you practise?",
          kind: "choice",
          options: ["My own practice", "Partner in a firm", "Consultant or visiting practitioner"],
        },
        {
          key: "premises",
          label: "Do you own the practice premises?",
          kind: "choice",
          options: ["Yes, I own them", "Rented", "Shared or provided by a hospital or firm"],
          showWhen: { key: "practiceType", values: ["My own practice", "Partner in a firm"] },
        },
      ],
    },
    {
      title: "Your income",
      fields: [
        {
          key: "receipts",
          label: "Gross receipts from your practice last financial year",
          kind: "amount",
          placeholder: "e.g. 40,00,000",
        },
        ...moneyFields({ gst: false, practice: true }).filter((f) => f.key !== "annualTurnover"),
      ],
    },
    {
      title: "What you need the money for",
      fields: [
        {
          key: "purpose",
          label: "Purpose of the loan",
          kind: "choice",
          options: [
            "Setting up or moving a practice",
            "Buying equipment",
            "Working capital",
            "Personal need",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "quotation",
          label: "Do you have a quotation for the equipment?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "purpose", values: ["Buying equipment"] },
        },
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 2 years", "2 to 4 years", "4 to 6 years", "6 to 7 years", "Not sure"],
        },
        { key: "timeline", label: "When do you need the loan?", kind: "choice", options: TIMELINE },
      ],
    },
    creditStep("professional loan"),
  ],
};

/** Quick unsecured funding for larger businesses. It does not look at CIBIL, so that is not asked. */
const PRIVATE_FUNDING: FollowUpForm = {
  ...COMMON,
  slugs: ["private-funding"],
  reason:
    "We ask these extra questions so our experts can read your business the way a private lender does and bring you the options that fit, quickly.",
  steps: [
    {
      title: "About your business",
      help: "Private funding is only for self-employed businesses with a steady turnover.",
      fields: [
        {
          key: "constitution",
          label: "How is your business set up?",
          kind: "choice",
          required: true,
          options: [
            "Proprietorship",
            "Partnership",
            "LLP",
            "Private limited company",
            "Limited company",
            "Other",
          ],
        },
        {
          key: "vintage",
          label: "How long has the business been running?",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "5 to 10 years", "More than 10 years"],
        },
      ],
    },
    {
      title: "Turnover and accounts",
      fields: [
        {
          key: "annualTurnover",
          label: "Latest annual turnover",
          kind: "amount",
          softMin: {
            amount: 20 * 10_000_000,
            note: "Private funding usually suits businesses with a turnover of ₹20 Cr or more (₹100 Cr or more outside the four big cities). You can still carry on, and our experts will tell you honestly what fits.",
          },
          placeholder: "e.g. 25,00,00,000",
        },
        {
          key: "annualProfit",
          label: "Net profit last financial year",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 2,00,00,000",
        },
        {
          key: "itrCertified",
          label: "Are your ITRs with CA-certified financials ready for the last 3 years?",
          kind: "choice",
          options: ["Yes, all 3 years", "Some years", "No"],
        },
        {
          key: "gstFiled",
          label: "Are your GSTR-3B returns filed for the last 12 months?",
          kind: "choice",
          options: ["Yes", "Mostly", "No", "GST does not apply to me"],
        },
        {
          key: "bankStatements",
          label: "Do you have 12 months of business bank statements?",
          kind: "choice",
          options: YES_NO,
        },
      ],
    },
    {
      title: "The funding you need",
      fields: [
        {
          key: "purpose",
          label: "What is the funding for?",
          kind: "choice",
          options: [
            "Working capital",
            "Business expansion",
            "Short-term cash flow",
            "Buying stock",
            "A business opportunity",
            "An existing business obligation",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "fundingTenure",
          label: "For how long do you need the money?",
          kind: "choice",
          options: ["Up to 4 months", "4 to 6 months", "6 to 8 months", "Longer than 8 months"],
        },
        {
          key: "urgency",
          label: "How soon do you need the funds?",
          kind: "choice",
          options: ["Within 48 hours", "Within a week", "Within a month"],
        },
        {
          key: "repaySource",
          label: "How will you repay it?",
          kind: "choice",
          options: [
            "From sales and money owed to me",
            "From selling stock",
            "From a project or order payment",
            "By refinancing with a bank",
            "Other",
          ],
        },
        {
          key: "pdc",
          label: "Are you comfortable giving post-dated cheques as the repayment security?",
          kind: "choice",
          options: ["Yes", "No", "I need to know more"],
        },
      ],
    },
    {
      title: "Your existing loans",
      help: "There is no CIBIL check, but lenders do look at what the business already repays.",
      fields: [
        {
          key: "hasLoans",
          label: "Does the business have any running loans or credit limits?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "monthlyObligation",
          label: "Total monthly EMI obligations of the business",
          kind: "amount",
          placeholder: "e.g. 8,00,000",
          showWhen: { key: "hasLoans", values: ["Yes"] },
        },
        {
          key: "loanOutstanding",
          label: "Total amount still to be repaid on them",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "hasLoans", values: ["Yes"] },
        },
        {
          key: "latePayments",
          label: "Any cheque returns or missed repayments in the last 12 months?",
          kind: "choice",
          options: ["No", "Yes, once or twice", "Yes, more often"],
          showWhen: { key: "hasLoans", values: ["Yes"] },
        },
        {
          key: "pastRejection",
          label: "Has any funding request of yours been rejected earlier?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "pastRejectionNote",
          label: "Name of the lender and the year",
          kind: "text",
          placeholder: "If you remember",
          showWhen: { key: "pastRejection", values: ["Yes"] },
        },
      ],
    },
  ],
};

/** "Please say what it is for", shown when the answer to `key` is Other. */
const PURPOSE_OTHER_FOR = (key: string): QuestionField => ({
  key: `${key}Other`,
  label: "Please say what it is for",
  kind: "text",
  showWhen: { key, values: ["Other"] },
});

/** Asks whether the applicant is salaried or self-employed, then the work and income questions that follow from it. Resident applicants only. */
const workWithType = (): QuestionStep => {
  const step = workStep("applicantType");
  return {
    ...step,
    fields: [
      {
        key: "applicantType",
        label: "Type of income (salaried or self-employed)",
        kind: "choice" as const,
        required: true,
        options: ["Salaried", "Self-Employed"],
      },
      ...step.fields.filter((f) => !f.showWhen?.values.includes("NRI")),
    ],
  };
};

/** How the main account has run: the last thing a limit-based lender looks at. */
const bankingStep = (): QuestionStep => ({
  title: "Your banking",
  help: "Lenders go by how your main account has run over the last year.",
  fields: [
    { key: "primaryBank", label: "Name of your main bank", kind: "text", placeholder: "Name of the bank" },
    {
      key: "monthlyCredits",
      label: "Average amount that comes into the account every month",
      kind: "amount",
      placeholder: "e.g. 5,00,000",
    },
    {
      key: "chequeReturns",
      label: "Any cheque returns or missed instalments in the last 6 months?",
      kind: "choice",
      options: ["No", "Yes, once or twice", "Yes, more often"],
    },
  ],
});

const businessStep = (constitution: string[], vintage: string[], help?: string): QuestionStep => ({
  title: "About your business",
  ...(help ? { help } : {}),
  fields: [
    {
      key: "constitution",
      label: "How is your business set up?",
      kind: "choice",
      required: true,
      options: constitution,
    },
    natureField(),
    {
      key: "vintage",
      label: "How long has the business been running?",
      kind: "choice",
      options: vintage,
    },
  ],
});

const ENTITIES = [
  "Proprietorship",
  "Partnership",
  "LLP",
  "Private limited company",
  "Limited company",
];
const VINTAGE_2 = [
  "Less than 2 years",
  "2 to 3 years",
  "3 to 5 years",
  "5 to 10 years",
  "More than 10 years",
];

/** Facts about a present limit or loan that the applicant may want moved. */
const moveFields = (
  options: [fresh: string, move: string, more: string],
  noun: string,
): QuestionField[] => [
  {
    key: "requirement",
    label: `Is this a new ${noun} or a move from another lender?`,
    kind: "choice",
    options,
  },
  {
    key: "presentLender",
    label: "Present lender",
    kind: "text",
    placeholder: "Name of the bank or finance company",
    showWhen: { key: "requirement", values: [options[1], options[2]] },
  },
  {
    key: "presentLimit",
    label: "Present limit or outstanding",
    kind: "amount",
    placeholder: rupee,
    showWhen: { key: "requirement", values: [options[1], options[2]] },
  },
  {
    key: "presentRate",
    label: "Present rate of interest (%)",
    kind: "percent",
    showWhen: { key: "requirement", values: [options[1], options[2]] },
  },
];

// ───────────── Cash Flow & Trade ─────────────

const CGTMSE: FollowUpForm = {
  ...COMMON,
  slugs: ["cgtmse"],
  reason:
    "We ask these extra questions so our experts can check whether your enterprise fits the government-guaranteed scheme and shortlist the lenders that offer it.",
  steps: [
    {
      title: "About your enterprise",
      help: "The scheme covers micro and small enterprises registered under Udyam.",
      fields: [
        {
          key: "udyam",
          label: "Is your enterprise registered under Udyam?",
          kind: "choice",
          required: true,
          options: ["Yes", "Applied", "No"],
        },
        {
          key: "udyamSize",
          label: "Which category is your Udyam certificate in?",
          kind: "choice",
          options: ["Micro", "Small", "Not sure"],
          showWhen: { key: "udyam", values: ["Yes"] },
        },
        {
          key: "constitution",
          label: "How is your enterprise set up?",
          kind: "choice",
          options: [
            "Proprietorship",
            "Partnership",
            "LLP",
            "Private limited company",
            "Limited company",
          ],
        },
        {
          key: "activity",
          label: "What does your enterprise do?",
          kind: "choice",
          options: ["Manufacturing", "Services", "Trading", "Retail trade"],
          help: "Some activities, such as retail trade, may not be covered.",
        },
        {
          key: "vintage",
          label: "Years since the institution or business started",
          kind: "choice",
          options: [
            "Less than 1 year",
            "1 to 2 years",
            "2 to 3 years",
            "3 to 5 years",
            "More than 5 years",
          ],
        },
      ],
    },
    {
      title: "The facility you need",
      fields: [
        {
          key: "structure",
          label: "What kind of facility do you need?",
          kind: "choice",
          noOther: true,
          options: ["A term loan", "A working capital limit", "Both", "Not sure, advise me"],
        },
        {
          key: "termFor",
          label: "What will the term loan be used for?",
          kind: "choice",
          options: [
            "Machinery or equipment",
            "Building or premises",
            "Setting up a new unit",
            "Expanding the unit",
            "Other",
          ],
          showWhen: { key: "structure", values: ["A term loan", "Both"] },
        },
        {
          key: "planReady",
          label: "Is a business or project plan ready?",
          kind: "choice",
          options: ["Yes", "In process", "No"],
          showWhen: { key: "termFor", values: ["Setting up a new unit", "Expanding the unit"] },
        },
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: [
            "Up to 3 years",
            "3 to 5 years",
            "5 to 7 years",
            "More than 7 years",
            "Not sure",
          ],
        },
        { key: "timeline", label: "When do you need it?", kind: "choice", options: TIMELINE },
      ],
    },
    { title: "Turnover and proof of income", fields: moneyFields({ gst: true }) },
    creditStep("CGTMSE loan", { business: true }),
  ],
};

const MACHINE_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["machine-loan"],
  reason:
    "We ask these extra questions so our experts can read your business and the equipment the way a lender does and shortlist the Banks & NBFCs that fund it.",
  steps: [
    {
      title: "The equipment",
      help: "The equipment itself is the security, so lenders look at what it is and what it costs.",
      fields: [
        {
          key: "equipment",
          label: "What do you want to finance?",
          kind: "choice",
          required: true,
          options: [
            "Machinery for production",
            "Medical equipment",
            "A genset",
            "Other",
            "Equipment on lease",
          ],
        },
        { key: "condition", label: "Is it new or used?", kind: "choice", options: ["New", "Used"] },
        {
          key: "machineAge",
          label: "How old is the machine?",
          kind: "text",
          placeholder: "e.g. 5 years old",
          showWhen: { key: "condition", values: ["Used"] },
        },
        {
          key: "quotation",
          label: "Do you have a quotation or proforma invoice?",
          kind: "choice",
          options: ["Yes", "Not yet"],
        },
        {
          key: "vendorStatus",
          label: "Have you finalised the machine vendor?",
          kind: "choice",
          options: ["Yes, finalised", "Not finalised yet"],
        },
        {
          key: "vendorName",
          label: "Name of the vendor or supplier",
          kind: "text",
          placeholder: "Name of the vendor or supplier",
          showWhen: { key: "vendorStatus", values: ["Yes, finalised"] },
        },
        {
          key: "cost",
          label: "Total cost of the equipment (including GST)",
          kind: "amount",
          placeholder: rupee,
        },
        {
          key: "ownContribution",
          label: "Own contribution (margin money)",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
          help: "Many lenders fund most of the cost, but not always all of it.",
        },
        {
          key: "leaseTerm",
          label: "For how long would you like to lease it?",
          kind: "choice",
          options: ["1 year", "2 years", "3 years"],
          showWhen: { key: "equipment", values: ["Equipment on lease"] },
        },
      ],
    },
    businessStep(ENTITIES, VINTAGE_2),
    {
      title: "Profit, turnover and banking",
      fields: [
        {
          key: "profitable",
          label: "Has the business made a profit in each of the last 2 years?",
          kind: "choice",
          options: ["Yes, both years", "One of the two", "No"],
        },
        ...moneyFields({ gst: true }),
        {
          key: "premisesOwned",
          label: "Does the business or its owner own a factory or property?",
          kind: "choice",
          options: ["Yes", "No"],
          help: "Lenders may take it into account.",
        },
      ],
    },
    {
      title: "How you would like to repay",
      fields: [
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 2 years", "2 to 4 years", "4 to 6 years", "6 to 7 years", "Not sure"],
        },
        {
          key: "timeline",
          label: "When do you need the funds?",
          kind: "choice",
          options: TIMELINE,
        },
      ],
    },
    creditStep("machine loan", { business: true }),
  ],
};

const WORKING_CAPITAL_TERM_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["working-capital-term-loan"],
  reason:
    "We ask these extra questions so our experts can read your cash cycle the way a lender does and shortlist the Banks & NBFCs that may suit it.",
  steps: [
    businessStep(
      [...ENTITIES, "Self-employed professional"],
      VINTAGE_2,
      "A working-capital term loan is judged on the cash gap it fills and on the accounts behind it.",
    ),
    {
      title: "The cash gap",
      fields: [
        {
          key: "gapCause",
          label: "What do you need it for?",
          kind: "choice",
          required: true,
          options: [
            "A gap between paying suppliers and getting paid",
            "To regularise a stretched cash credit or overdraft",
            "To consolidate several short-term dues",
            "A seasonal build-up of stock",
            "Other",
          ],
        },
        {
          key: "stretchedBank",
          label: "Which bank has the cash credit or overdraft?",
          kind: "text",
          placeholder: "Name of the bank",
          showWhen: {
            key: "gapCause",
            values: ["To regularise a stretched cash credit or overdraft"],
          },
        },
        {
          key: "stretchedAmount",
          label: "Amount outstanding on it",
          kind: "amount",
          placeholder: rupee,
          showWhen: {
            key: "gapCause",
            values: ["To regularise a stretched cash credit or overdraft"],
          },
        },
        {
          key: "duesAmount",
          label: "Total of the dues you want to consolidate",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "gapCause", values: ["To consolidate several short-term dues"] },
        },
        PURPOSE_OTHER_FOR("gapCause"),
      ],
    },
    {
      title: "Accounts and turnover",
      fields: [
        {
          key: "audited",
          label: "Do you have audited or CA-certified statements for the last 2 to 3 years?",
          kind: "choice",
          options: ["Yes, all years", "Some years", "No"],
        },
        ...moneyFields({ gst: true }),
      ],
    },
    {
      title: "How you would like to repay",
      fields: [
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "Not sure"],
        },
        {
          key: "moratorium",
          label: "Would a gap before the EMIs start help you?",
          kind: "choice",
          options: ["Yes", "No"],
          help: "A few lenders allow a moratorium.",
        },
        { key: "timeline", label: "When do you need the loan?", kind: "choice", options: TIMELINE },
      ],
    },
    creditStep("working capital term loan", { business: true }),
  ],
};

const CASH_CREDIT: FollowUpForm = {
  ...COMMON,
  slugs: ["cash-credit"],
  reason:
    "We ask these extra questions so our experts can read your stock and customer cycle the way a lender does and size the limit the Banks & NBFCs may give.",
  steps: [
    businessStep(
      ENTITIES,
      VINTAGE_2,
      "A cash credit limit is sized on your stock and money owed to you, so lenders ask about both.",
    ),
    {
      title: "Stock and customers",
      fields: [
        {
          key: "avgStock",
          label: "Value of the stock you usually hold",
          kind: "amount",
          placeholder: rupee,
        },
        {
          key: "avgDebtors",
          label: "Money customers owe you at any time",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
        },
        {
          key: "avgCreditors",
          label: "Money you owe your suppliers at any time",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
        },
        {
          key: "projectedTurnover",
          label: "Sales you expect in the coming year",
          kind: "amount",
          placeholder: "e.g. 1,20,00,000",
        },
        {
          key: "creditPeriod",
          label: "How long do customers take to pay you?",
          kind: "choice",
          options: [
            "They pay in cash",
            "Up to 30 days",
            "30 to 60 days",
            "60 to 90 days",
            "More than 90 days",
          ],
        },
        {
          key: "stockStatements",
          label: "Can you give the lender a stock statement every month?",
          kind: "choice",
          options: ["Yes", "Yes, with my accountant's help", "Not sure"],
          help: "The limit you can draw is reassessed each month on the stock statement.",
        },
      ],
    },
    {
      title: "The limit you would like",
      fields: [
        ...moveFields(
          ["A new limit", "Move my present limit to another bank", "Raise my present limit"],
          "limit",
        ),
        {
          key: "security",
          label: "What can you offer as security, besides stock and money owed to you?",
          kind: "choice",
          options: ["A property", "Fixed deposits or securities", "Nothing else"],
        },
        {
          key: "securityValue",
          label: "Approximate value of it",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "security", values: ["A property", "Fixed deposits or securities"] },
        },
        { key: "timeline", label: "When do you need it?", kind: "choice", options: TIMELINE },
      ],
    },
    {
      title: "Accounts and turnover",
      fields: [
        {
          key: "audited",
          label: "Are your accounts audited?",
          kind: "choice",
          options: ["Yes", "Not yet", "No"],
        },
        ...moneyFields({ gst: true }),
      ],
    },
    creditStep("cash credit", { business: true }),
  ],
};

const OVERDRAFT_LIMIT: FollowUpForm = {
  ...COMMON,
  slugs: ["overdraft-limit", "overdraft-facility"],
  reason:
    "We ask these extra questions so our experts can read your account and your security the way a lender does and shortlist the Banks & NBFCs that may suit you.",
  steps: [
    {
      title: "About you",
      fields: [
        {
          key: "applicantType",
          label: "Type of income (salaried or self-employed)",
          kind: "choice",
          required: true,
          options: ["Salaried", "Self-Employed"],
        },
        {
          key: "constitution",
          label: "How is your business or practice set up?",
          kind: "choice",
          options: [
            "Professional (doctor, CA, architect, etc.)",
            "Proprietorship",
            "Partnership or LLP",
            "Private limited company",
            "Limited company",
          ],
          showWhen: { key: "applicantType", values: ["Self-Employed"] },
        },
      ],
    },
    {
      title: "The overdraft you would like",
      fields: [
        {
          key: "securityKind",
          label: "How would you like it secured?",
          kind: "choice",
          noOther: true,
          options: [
            "Against a property",
            "Against fixed deposits or securities",
            "Without security",
            "Not sure, advise me",
          ],
        },
        {
          key: "propertyKind",
          label: "What kind of property?",
          kind: "choice",
          options: ["Residential", "Commercial", "Industrial", "Other"],
          showWhen: { key: "securityKind", values: ["Against a property"] },
        },
        {
          key: "propertyValue",
          label: "Approximate market value of the property",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "securityKind", values: ["Against a property"] },
        },
        {
          key: "ownership",
          label: "Whose name is the property in?",
          kind: "choice",
          options: [
            "My own name",
            "Jointly with spouse or family",
            "A parent or family member",
            "My company or firm",
          ],
          showWhen: { key: "securityKind", values: ["Against a property"] },
        },
        {
          key: "depositValue",
          label: "Approximate value of the deposits or securities",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "securityKind", values: ["Against fixed deposits or securities"] },
        },
        ...moveFields(
          [
            "A fresh overdraft",
            "Move my present overdraft or loan",
            "Move it and add more funding",
          ],
          "overdraft",
        ),
        {
          key: "presentUsed",
          label: "How much of the present limit do you use on average?",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
          showWhen: { key: "requirement", values: ["Move my present overdraft or loan", "Move it and add more funding"] },
        },
        {
          key: "odPurpose",
          label: "What will the overdraft be used for?",
          kind: "choice",
          options: [
            "Business cash flow",
            "Buying stock or paying suppliers",
            "Seasonal needs",
            "Repaying other loans",
            "Personal needs",
            "Other",
          ],
        },
        { key: "timeline", label: "When do you need it?", kind: "choice", options: TIMELINE },
      ],
    },
    bankingStep(),
    (() => {
      const step = workStep("applicantType");
      return { ...step, fields: step.fields.filter((f) => !f.showWhen?.values.includes("NRI")) };
    })(),
    creditStep("overdraft"),
  ],
};

const BANK_GUARANTEE: FollowUpForm = {
  ...COMMON,
  slugs: ["bank-guarantee"],
  reason:
    "We ask these extra questions so our experts can see what the guarantee is for and shortlist the banks that will issue it on the best terms.",
  steps: [
    {
      title: "The guarantee",
      help: "A bank issues a guarantee against a contract or tender, so it starts with what yours is for.",
      fields: [
        {
          key: "bgType",
          label: "What kind of guarantee do you need?",
          kind: "choice",
          required: true,
          options: [
            "Performance guarantee",
            "Financial guarantee",
            "Bid bond or EMD",
            "Advance-payment guarantee",
            "Security deposit",
            "Other",
          ],
        },
        {
          key: "beneficiary",
          label: "Who is it for?",
          kind: "choice",
          options: ["A government department or PSU", "A private company", "Other"],
        },
        {
          key: "contractDoc",
          label: "Do you have the tender or contract document?",
          kind: "choice",
          options: ["Yes", "Not yet"],
        },
        {
          key: "validity",
          label: "For how long does it have to run?",
          kind: "choice",
          options: ["Up to 6 months", "6 to 12 months", "1 to 2 years", "More than 2 years"],
        },
        {
          key: "timeline",
          label: "By when do you need it?",
          kind: "choice",
          options: ["Within a week", "Within a month", "Later"],
        },
      ],
    },
    {
      title: "Margin and security",
      help: "Banks usually ask for part of the amount as cash margin.",
      fields: [
        {
          key: "margin",
          label: "How much cash margin can you keep with the bank?",
          kind: "choice",
          options: ["10%", "10% to 25%", "More than 25%", "I cannot give cash margin"],
        },
        {
          key: "collateral",
          label: "What collateral can you offer instead?",
          kind: "choice",
          options: ["A property", "Fixed deposits or securities", "Nothing"],
          showWhen: { key: "margin", values: ["I cannot give cash margin"] },
        },
        {
          key: "bank",
          label: "Name of your main bank",
          kind: "text",
          placeholder: "Name of the bank",
        },
        {
          key: "existingLimit",
          label: "Do you already have a bank guarantee or working-capital limit?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "existingLimitAmount",
          label: "Amount of that limit",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "existingLimit", values: ["Yes"] },
        },
      ],
    },
    businessStep(ENTITIES, VINTAGE_2),
    { title: "Turnover and proof of income", fields: moneyFields({ gst: true }) },
    creditStep("bank guarantee", { business: true }),
  ],
};

const LETTER_OF_CREDIT: FollowUpForm = {
  ...COMMON,
  slugs: ["letter-of-credit"],
  reason:
    "We ask these extra questions so our experts can see what you are buying and from whom, and shortlist the banks that will open the letter of credit.",
  steps: [
    {
      title: "The letter of credit",
      help: "A bank opens a letter of credit against a purchase, so it starts with the deal.",
      fields: [
        {
          key: "lcType",
          label: "What kind of letter of credit do you need?",
          kind: "choice",
          required: true,
          options: ["Inland (within India)", "Import"],
        },
        {
          key: "country",
          label: "Country of the supplier",
          kind: "text",
          placeholder: "e.g. China, UAE, Germany",
          showWhen: { key: "lcType", values: ["Import"] },
        },
        {
          key: "goods",
          label: "Goods to be imported or purchased",
          kind: "text",
          placeholder: "e.g. Raw material, machinery, finished goods",
        },
        {
          key: "usance",
          label: "When will you pay the supplier?",
          kind: "choice",
          options: [
            "At sight, when the documents arrive",
            "Within 90 days",
            "Within 90 to 180 days",
          ],
        },
        {
          key: "supplierDoc",
          label: "Do you have a supplier contract or proforma invoice?",
          kind: "choice",
          options: ["Yes", "Not yet"],
        },
      ],
    },
    {
      title: "Your limit and margin",
      fields: [
        {
          key: "hasLcLimit",
          label: "Do you already have a letter of credit limit?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "lcLimitBank",
          label: "Which bank has it?",
          kind: "text",
          placeholder: "Name of the bank",
          showWhen: { key: "hasLcLimit", values: ["Yes"] },
        },
        {
          key: "lcLimitAmount",
          label: "Amount of the limit",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "hasLcLimit", values: ["Yes"] },
        },
        {
          key: "cashMargin",
          label: "Can you pay the full amount as cash margin?",
          kind: "choice",
          options: ["Yes", "Part of it", "No"],
          help: "Without a limit, the bank asks for a full cash margin.",
          showWhen: { key: "hasLcLimit", values: ["No"] },
        },
        {
          key: "timeline",
          label: "By when do you need it?",
          kind: "choice",
          options: ["Within a week", "Within a month", "Later"],
        },
      ],
    },
    businessStep(ENTITIES, VINTAGE_2),
    { title: "Turnover and proof of income", fields: moneyFields({ gst: true }) },
    creditStep("letter of credit", { business: true }),
  ],
};

const BILL_DISCOUNTING: FollowUpForm = {
  ...COMMON,
  slugs: ["bill-discounting"],
  reason:
    "We ask these extra questions so our experts can read your invoices and customers the way a lender does and shortlist the Banks & NBFCs that discount them.",
  steps: [
    businessStep(ENTITIES, VINTAGE_2, "Here lenders look as much at your customers as at you."),
    {
      title: "Your invoices and customers",
      fields: [
        {
          key: "invoiceVolume",
          label: "Value of invoices you raise every month",
          kind: "amount",
          placeholder: "e.g. 50,00,000",
        },
        {
          key: "creditPeriod",
          label: "How long do customers take to pay?",
          kind: "choice",
          options: ["Up to 30 days", "30 to 60 days", "60 to 90 days", "More than 90 days"],
        },
        {
          key: "buyers",
          label: "How many customers make up most of your sales?",
          kind: "choice",
          options: ["1 or 2", "3 to 5", "6 to 10", "More than 10"],
        },
        {
          key: "buyerQuality",
          label: "Are your main customers large, well-known companies?",
          kind: "choice",
          options: ["Yes", "A mix", "Mostly small businesses"],
        },
        {
          key: "overdueInvoices",
          label: "Are any invoices overdue by more than 90 days?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "alreadyDiscounting",
          label: "Do you already discount bills or have a cash credit or overdraft?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "presentLender",
          label: "Which lender, and what is the limit?",
          kind: "text",
          placeholder: "e.g. ABC Bank, ₹50 Lakh",
          showWhen: { key: "alreadyDiscounting", values: ["Yes"] },
        },
        { key: "timeline", label: "When do you need it?", kind: "choice", options: TIMELINE },
      ],
    },
    { title: "Turnover and proof of income", fields: moneyFields({ gst: true }) },
    creditStep("bill discounting", { business: true }),
  ],
};

// ───────────── Education, Vehicle & Other Loans ─────────────

const AGE_BANDS = ["Below 21", "21 to 35", "36 to 50", "51 to 60", "Above 60"];

/** The questions behind a loan consolidation (from the credit manager's plan). */
const consolidationStep = (): QuestionStep => ({
  title: "Your loans and cards to consolidate",
  help: "Consolidation does not always reduce what you pay in total, so we look at every loan and card before suggesting anything.",
  fields: [
    { key: "consolLoanCount", label: "How many active loans do you have?", kind: "choice", options: ["1", "2", "3", "4", "5 or more"] },
    { key: "consolOutstanding", label: "Total outstanding on all these loans", kind: "amount", placeholder: "e.g. 8,00,000" },
    { key: "consolEmi", label: "What is your total existing EMI every month?", kind: "amount", allowZero: true, placeholder: "e.g. 26,000", help: "Add up the EMIs of every loan. Leave out credit cards, they come next." },
    { key: "consolRate", label: "Roughly what interest rate are you paying now?", kind: "choice", options: ["Below 12%", "12% to 16%", "16% to 20%", "Above 20%", "Not sure"] },
    { key: "consolRemaining", label: "How much time is left on these loans?", kind: "choice", options: ["Less than 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "More than 5 years", "Not sure"] },
    { key: "consolForeclosure", label: "Will the current lenders charge anything to close these loans early?", kind: "choice", options: ["Yes", "No", "Not sure"] },
    { key: "consolCards", label: "Do you have credit-card dues you want to include?", kind: "choice", options: YES_NO },
    { key: "consolCardCount", label: "How many credit cards have an outstanding amount?", kind: "choice", options: ["1", "2", "3", "4 or more"], showWhen: { key: "consolCards", values: ["Yes"] } },
    { key: "consolCardOutstanding", label: "Total outstanding on these credit cards", kind: "amount", placeholder: "e.g. 2,00,000", showWhen: { key: "consolCards", values: ["Yes"] } },
    { key: "consolCardMinimum", label: "Total minimum payment due on these cards every month", kind: "amount", allowZero: true, placeholder: "e.g. 8,000", showWhen: { key: "consolCards", values: ["Yes"] } },
    { key: "consolMinimumOnly", label: "Are you paying only the minimum due on your credit cards?", kind: "choice", options: ["Yes", "No"], showWhen: { key: "consolCards", values: ["Yes"] } },
    { key: "consolOverdue", label: "Are any EMIs overdue?", kind: "choice", options: YES_NO },
    { key: "consolSettled", label: "Have you settled or restructured any loan?", kind: "choice", options: YES_NO, help: "Please answer honestly: it changes which lenders can look at your case." },
    { key: "consolReason", label: "What is the reason for consolidation?", kind: "choice", options: ["Too many EMIs to manage", "Lower the monthly outgo", "Lower the interest rate", "Clear credit-card dues", "Other"] },
    { key: "consolExtraFunds", label: "Do you need additional funds as well?", kind: "choice", options: YES_NO },
    { key: "consolExtraAmount", label: "How much additional money do you need?", kind: "amount", placeholder: "e.g. 1,00,000", showWhen: { key: "consolExtraFunds", values: ["Yes"] } },
  ],
});

const PERSONAL_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["personal-loan"],
  reason:
    "We ask these extra questions so our experts can read your profile the way a lender does and shortlist the Banks & NBFCs that may offer you the best rate.",
  steps: [
    {
      title: "About you",
      fields: [
        {
          key: "age",
          label: "Your age (years)",
          kind: "choice",
          options: AGE_BANDS,
          help: "Lenders for this loan usually take applicants between about 21 and 60.",
        },
        {
          key: "residence",
          label: "Present residence",
          kind: "choice",
          options: [
            "In my own house",
            "In a rented house",
            "With my parents",
            "In company accommodation",
          ],
        },
      ],
    },
    workWithType(),
    {
      title: "What you need the loan for",
      fields: [
        {
          key: "purpose",
          label: "Purpose of the loan",
          kind: "choice",
          options: [
            "Medical need",
            "Wedding",
            "Travel",
            "Home renovation",
            "Repaying other loans",
            "A business need",
            "Education",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "repayAmount",
          label: "Amount of the loans you want to repay",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "purpose", values: ["Repaying other loans"] },
        },
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "Not sure"],
        },
        {
          key: "timeline",
          label: "When do you need the money?",
          kind: "choice",
          options: TIMELINE,
        },
      ],
    },
    creditStep("personal loan"),
  ],
};

/** Loan Consolidation is a service of its own, listed under Personal Loan: its questions are about the loans and cards to combine. */
const LOAN_CONSOLIDATION: FollowUpForm = {
  ...COMMON,
  slugs: ["loan-consolidation"],
  reason:
    "We ask these extra questions so our experts can compare what you pay today with the options, and shortlist the Banks & NBFCs that may suit you.",
  steps: [
    PERSONAL_LOAN.steps[0]!,
    workWithType(),
    consolidationStep(),
    {
      title: "Your repayment plan",
      fields: [
        { key: "tenure", label: "Loan tenure required", kind: "choice", options: ["Up to 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "Not sure"] },
        { key: "timeline", label: "When do you need the money?", kind: "choice", options: TIMELINE },
      ],
    },
  ],
};

const EDUCATION_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["education-loan"],
  reason:
    "We ask these extra questions so our experts can read the course and the co-applicant the way a lender does and shortlist the Banks & NBFCs that fund it.",
  steps: [
    {
      title: "The course",
      help: "An education loan is judged on the course, the institution and the co-applicant's income.",
      fields: [
        {
          key: "destination",
          label: "Study destination",
          kind: "choice",
          required: true,
          options: ["In India", "Abroad"],
        },
        {
          key: "country",
          label: "Country of study",
          kind: "text",
          placeholder: "e.g. USA, UK, Canada, Australia",
          showWhen: { key: "destination", values: ["Abroad"] },
        },
        {
          key: "level",
          label: "What level is the course?",
          kind: "choice",
          options: [
            "Undergraduate",
            "Postgraduate",
            "Doctorate",
            "Diploma or certificate",
            "Other",
          ],
        },
        {
          key: "courseName",
          label: "Name of the course",
          kind: "text",
          placeholder: "e.g. MBA, MS in Computer Science",
        },
        { key: "institution", label: "College or university", kind: "text" },
        {
          key: "admission",
          label: "Status of admission",
          kind: "choice",
          noOther: true,
          options: ["Confirmed", "Waiting for the result", "Applied", "Not yet applied"],
        },
        {
          key: "startsIn",
          label: "When does the course start?",
          kind: "choice",
          options: ["Within 3 months", "In 3 to 6 months", "In 6 to 12 months", "Later"],
        },
        {
          key: "duration",
          label: "How long is the course?",
          kind: "choice",
          options: ["Up to 1 year", "2 years", "3 years", "4 years or more"],
        },
        {
          key: "test",
          label: "Have you taken the entrance or language test (GRE, GMAT, IELTS or similar)?",
          kind: "choice",
          options: ["Yes", "Preparing for it", "Not needed"],
          showWhen: { key: "destination", values: ["Abroad"] },
        },
      ],
    },
    {
      title: "Cost and own funds",
      fields: [
        {
          key: "totalCost",
          label: "Total cost of the course, including living expenses",
          kind: "amount",
          placeholder: "e.g. 40,00,000",
        },
        {
          key: "ownFunds",
          label: "Family contribution (margin money)",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 5,00,000, or 0 if none",
        },
        {
          key: "scholarship",
          label: "Has a scholarship been awarded?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "scholarshipAmount",
          label: "Amount of the scholarship",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "scholarship", values: ["Yes"] },
        },
        {
          key: "marks",
          label: "Marks in the last exam",
          kind: "choice",
          options: ["Above 75%", "60% to 75%", "50% to 60%", "Below 50%"],
        },
      ],
    },
    {
      title: "The co-applicant",
      help: "A resident Indian co-applicant with a steady income, usually a parent or guardian, stands with the student.",
      fields: [
        {
          key: "coRelation",
          label: "Relationship of the co-applicant with the student",
          kind: "choice",
          required: true,
          options: ["Father", "Mother", "Spouse", "Guardian", "Other"],
        },
        {
          key: "coWork",
          label: "Occupation of the co-applicant",
          kind: "choice",
          options: [
            "Salaried",
            "Runs a business",
            "Practises a profession",
            "Retired, with a pension",
            "Not earning",
          ],
        },
        {
          key: "coIncome",
          label: "Co-applicant's monthly income",
          kind: "amount",
          placeholder: "e.g. 1,00,000",
          showWhen: {
            key: "coWork",
            values: [
              "Salaried",
              "Runs a business",
              "Practises a profession",
              "Retired, with a pension",
            ],
          },
        },
        {
          key: "coEmi",
          label: "EMIs the co-applicant already pays every month",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 20,000, or 0 if none",
        },
        {
          key: "collateral",
          label: "Can the family offer a property or deposit as security?",
          kind: "choice",
          options: ["Yes, a property", "Yes, a fixed deposit", "No"],
          help: "Larger loans, especially for study abroad, usually need security.",
        },
        {
          key: "collateralValue",
          label: "Approximate value of it",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "collateral", values: ["Yes, a property", "Yes, a fixed deposit"] },
        },
      ],
    },
  ],
};

/** Funding for a school, college or institute: the lender looks at the institution first, then at the property. */
const EDUCATION_INFRASTRUCTURE_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["education-infrastructure-loan"],
  reason:
    "We ask these extra questions so our experts can read your institution the way a lender does and shortlist the Banks & NBFCs whose programmes fit it best.",
  steps: [
    {
      title: "About your institution",
      help: "Lenders fund schools and institutes by student strength, years running and affiliation, so these come first.",
      fields: [
        {
          key: "constitution",
          label: "How is the institution run?",
          kind: "choice",
          required: true,
          options: [
            "Trust",
            "Society",
            "Private limited company",
            "Section 8 or not-for-profit company",
            "Partnership or LLP",
            "Proprietorship",
            "Other",
          ],
        },
        {
          key: "institutionType",
          label: "What kind of institution is it?",
          kind: "choice",
          options: ["School", "College or higher education institute", "Other"],
        },
        {
          key: "boardAffiliation",
          label: "Which board is the school affiliated to?",
          kind: "choice",
          options: ["CBSE", "ICSE", "IB", "State Board", "More than one board", "Other"],
          showWhen: { key: "institutionType", values: ["School"] },
        },
        {
          key: "affiliatedBody",
          label: "University, board or council it is affiliated to",
          kind: "text",
          placeholder: "e.g. Mumbai University, Pharmacy Council of India",
          showWhen: {
            key: "institutionType",
            values: ["College or higher education institute", "Other"],
          },
        },
        {
          key: "courses",
          label: "Courses run by the institution",
          kind: "choice",
          options: ["B.Ed", "Pharmacy", "Nursing", "Management", "More than one of these", "Other"],
          showWhen: { key: "institutionType", values: ["College or higher education institute"] },
        },
        {
          key: "studentStrength",
          label: "Total student strength",
          kind: "choice",
          options: ["Less than 200", "200 to 300", "300 to 400", "More than 400"],
          help: "Lenders ask for a minimum, from 200 to 400 depending on the programme. Say it as it is.",
        },
        {
          key: "yearsRunning",
          label: "Years since the institution or business started",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "More than 5 years"],
        },
        {
          key: "premises",
          label: "Who owns the land and building it runs from?",
          kind: "choice",
          options: [
            "The institution owns both",
            "The institution owns the building on leased land",
            "Rented premises",
            "Other",
          ],
        },
      ],
    },
    {
      title: "Income and accounts",
      help: "The loan is assessed on the institution's reported income, so lenders look at how it can be shown on paper.",
      fields: [
        {
          key: "annualTurnover",
          label: "Total yearly income of the institution (fees and other receipts)",
          kind: "amount",
          placeholder: "e.g. 5,00,00,000",
          help: "For the last financial year.",
        },
        {
          key: "annualProfit",
          label: "Surplus after expenses (last financial year)",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 60,00,000",
        },
        {
          key: "auditedYears",
          label: "For how many years are the audited accounts ready?",
          kind: "choice",
          options: ["None", "1 year", "2 years", "3 years or more"],
        },
        {
          key: "itrYears",
          label: "Income tax returns filed for how many years?",
          kind: "choice",
          options: ["None", "1 year", "2 years", "3 years or more"],
        },
        {
          key: "bankStatements",
          label: "Do you have 12 months of the institution's bank statements?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "feeRecords",
          label: "Do you keep fee collection records for the last 12 months?",
          kind: "choice",
          options: YES_NO,
        },
      ],
    },
    {
      title: "The funding you need",
      fields: [
        {
          key: "purpose",
          label: "What is the funding for?",
          kind: "choice",
          options: [
            "Building a new school or campus",
            "Adding classrooms, floors or a new wing",
            "Labs, library, sports or smart-class facilities",
            "Buying land or a building",
            "Repairs and renovation",
            "Repaying an existing loan",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "securityOffered",
          label: "Can you offer property as security?",
          kind: "choice",
          options: ["Yes, property", "No, I want it without security", "Not sure"],
          help: "A secured loan can be larger and run longer. An unsecured loan is smaller and shorter.",
        },
        {
          key: "propertyKind",
          label: "Type of that property",
          kind: "choice",
          options: [
            "School or college building or land",
            "Commercial property",
            "Residential property",
            "Other",
          ],
          showWhen: { key: "securityOffered", values: ["Yes, property"] },
        },
        {
          key: "propertyOwner",
          label: "Whose name is the property in?",
          kind: "choice",
          options: [
            "The institution (trust, society, company or firm)",
            "A trustee, director or partner",
            "A family member of one of them",
            "Other",
          ],
          showWhen: { key: "securityOffered", values: ["Yes, property"] },
        },
        {
          key: "propertyArea",
          label: "Location of the property",
          kind: "text",
          placeholder: "Area or locality and city",
          showWhen: { key: "securityOffered", values: ["Yes, property"] },
        },
        {
          key: "propertyValue",
          label: "Approximate market value of the property",
          kind: "amount",
          placeholder: "e.g. 8,00,00,000",
          help: "A rough figure is fine.",
          showWhen: { key: "securityOffered", values: ["Yes, property"] },
        },
        {
          key: "existingMortgage",
          label: "Is there already a loan on this property?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "securityOffered", values: ["Yes, property"] },
        },
        {
          key: "mortgageOutstanding",
          label: "Present outstanding amount",
          kind: "amount",
          allowZero: true,
          placeholder: rupee,
          showWhen: { key: "existingMortgage", values: ["Yes"] },
        },
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 5 years", "5 to 10 years", "10 to 15 years", "Not sure"],
        },
        { key: "timeline", label: "When do you need the funds?", kind: "choice", options: TIMELINE },
      ],
    },
    creditStep("education infrastructure loan", { business: true }),
  ],
};

const carWork = (): QuestionStep[] => [
  workWithType(),
  {
    title: "Registration and repayment",
    fields: [
      {
        key: "registeredIn",
        label: "In whose name will the car be registered?",
        kind: "choice",
        options: ["My own name", "My spouse", "My company or firm"],
      },
      {
        key: "tenure",
        label: "Loan tenure required",
        kind: "choice",
        options: ["Up to 2 years", "2 to 3 years", "3 to 5 years", "5 to 7 years", "Not sure"],
      },
      {
        key: "emiComfort",
        label: "The monthly EMI you are comfortable with",
        kind: "amount",
        placeholder: "e.g. 20,000",
      },
      { key: "timeline", label: "When do you need the loan?", kind: "choice", options: TIMELINE },
    ],
  },
];

const NEW_CAR_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["new-car-loan"],
  reason:
    "We ask these extra questions so our experts can read your profile the way a lender does and shortlist the Banks & NBFCs that may fund the car on the best terms.",
  steps: [
    {
      title: "The car",
      fields: [
        {
          key: "carModel",
          label: "Make and model of the car",
          kind: "text",
          required: true,
          placeholder: "Make and model, e.g. Hyundai Creta",
        },
        {
          key: "booked",
          label: "Have you booked it?",
          kind: "choice",
          options: ["Yes, booked", "Finalised, not booked", "Still shortlisting"],
        },
        {
          key: "onRoad",
          label: "On-road price",
          kind: "amount",
          placeholder: "e.g. 12,00,000",
        },
        {
          key: "downPayment",
          label: "Down payment or margin money",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 2,00,000, or 0 if none",
          help: "Some lenders fund up to the full on-road price.",
        },
        {
          key: "usage",
          label: "Is the car for personal or business use?",
          kind: "choice",
          options: ["Personal use", "Business use"],
        },
      ],
    },
    ...carWork(),
    creditStep("car loan"),
  ],
};

const USED_CAR_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["used-car-loan"],
  reason:
    "We ask these extra questions so our experts can read the car and your profile the way a lender does and shortlist the Banks & NBFCs that may fund it.",
  steps: [
    {
      title: "The car",
      help: "Lenders value the car first, so its age and papers matter.",
      fields: [
        {
          key: "carModel",
          label: "Make and model of the car",
          kind: "text",
          required: true,
          placeholder: "Make and model, e.g. Maruti Swift",
        },
        {
          key: "carAge",
          label: "How old is the car?",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "5 to 8 years", "More than 8 years"],
          help: "Most lenders take cars up to 8 years old when the loan ends.",
        },
        {
          key: "seller",
          label: "Who are you buying it from?",
          kind: "choice",
          options: ["A dealer", "A private owner"],
        },
        {
          key: "price",
          label: "Price agreed for the car",
          kind: "amount",
          placeholder: "e.g. 6,00,000",
        },
        {
          key: "downPayment",
          label: "Down payment or margin money",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 1,50,000, or 0 if none",
        },
        {
          key: "papers",
          label: "Are the RC and insurance papers clear?",
          kind: "choice",
          options: ["Yes", "Not sure", "Insurance has lapsed"],
        },
      ],
    },
    ...carWork(),
    creditStep("car loan"),
  ],
};

const CAR_REFINANCE: FollowUpForm = {
  ...COMMON,
  slugs: ["car-refinance"],
  reason:
    "We ask these extra questions so our experts can read your car and your profile the way a lender does and shortlist the Banks & NBFCs that may lend against it.",
  steps: [
    {
      title: "Your car",
      help: "Refinance is a loan against a car you already own, so lenders start with the car.",
      fields: [
        {
          key: "carModel",
          label: "Which car do you own?",
          kind: "text",
          required: true,
          placeholder: "Make and model, e.g. Honda City",
        },
        {
          key: "carAge",
          label: "How old is it?",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "5 to 8 years", "More than 8 years"],
        },
        {
          key: "ownName",
          label: "Is the car registered in your own name?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "carValue",
          label: "What do you think the car is worth today?",
          kind: "amount",
          placeholder: "e.g. 7,00,000",
        },
        {
          key: "carLoan",
          label: "Is there a loan on the car now?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "carLoanLender",
          label: "Which lender?",
          kind: "text",
          placeholder: "Name of the bank or finance company",
          showWhen: { key: "carLoan", values: ["Yes"] },
        },
        {
          key: "carLoanOutstanding",
          label: "Present outstanding amount",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "carLoan", values: ["Yes"] },
        },
        {
          key: "carLoanTakeover",
          label: "Do you want this loan taken over as part of the new one?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "carLoan", values: ["Yes"] },
        },
      ],
    },
    {
      title: "What you need the money for",
      fields: [
        {
          key: "purpose",
          label: "What is the money for?",
          kind: "choice",
          options: [
            "A business need",
            "A personal need",
            "Repaying other loans",
            "Medical need",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 1 year", "1 to 2 years", "2 to 3 years", "3 to 5 years", "Not sure"],
        },
        {
          key: "timeline",
          label: "When do you need the money?",
          kind: "choice",
          options: TIMELINE,
        },
      ],
    },
    workWithType(),
    creditStep("car refinance"),
  ],
};

const COMMERCIAL_VEHICLE: FollowUpForm = {
  ...COMMON,
  slugs: ["commercial-vehicle"],
  reason:
    "We ask these extra questions so our experts can read the vehicle and your transport business the way a lender does and shortlist the Banks & NBFCs that may fund it.",
  steps: [
    {
      title: "The vehicle",
      help: "Lenders fund a commercial vehicle on its value and on how it will earn.",
      fields: [
        {
          key: "vehicleType",
          label: "What kind of vehicle?",
          kind: "choice",
          required: true,
          options: [
            "Truck",
            "Tipper",
            "Bus or passenger vehicle",
            "Small commercial vehicle or tempo",
            "Tanker",
            "Transit mixer",
            "Trailer or tractor-trailer",
            "Other",
          ],
        },
        { key: "condition", label: "Is it new or used?", kind: "choice", options: ["New", "Used"] },
        {
          key: "vehicleAge",
          label: "How old is it?",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "5 to 8 years", "More than 8 years"],
          showWhen: { key: "condition", values: ["Used"] },
        },
        {
          key: "price",
          label: "Price of the vehicle",
          kind: "amount",
          placeholder: "e.g. 25,00,000",
        },
        {
          key: "downPayment",
          label: "Down payment or margin money",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 5,00,000, or 0 if none",
        },
        {
          key: "usage",
          label: "How will it earn?",
          kind: "choice",
          options: [
            "Carrying my own goods",
            "Hired out as a transport service",
            "Under a contract with a company",
            "Carrying passengers",
          ],
        },
        {
          key: "permit",
          label: "Do you have the permit or route papers?",
          kind: "choice",
          options: ["Yes", "Applying for them", "Not needed"],
        },
      ],
    },
    {
      title: "About you and your business",
      fields: [
        {
          key: "constitution",
          label: "How are you set up?",
          kind: "choice",
          required: true,
          options: ["An individual transporter", "Proprietorship", "Partnership", "Company"],
        },
        {
          key: "experience",
          label: "Years of experience in transport or this business",
          kind: "choice",
          options: ["Less than 1 year", "1 to 3 years", "3 to 5 years", "More than 5 years"],
        },
        {
          key: "ownedVehicles",
          label: "How many vehicles do you already own?",
          kind: "choice",
          options: ["None", "1 or 2", "3 to 5", "More than 5"],
        },
        {
          key: "ownedLoans",
          label: "Are those vehicles under loan?",
          kind: "choice",
          options: ["Yes, some", "No, they are fully paid for"],
          showWhen: { key: "ownedVehicles", values: ["1 or 2", "3 to 5", "More than 5"] },
        },
      ],
    },
    { title: "Income and banking", fields: moneyFields({ gst: true }) },
    {
      title: "How you would like to repay",
      fields: [
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 2 years", "2 to 4 years", "4 to 5 years", "5 to 7 years", "Not sure"],
        },
        {
          key: "timeline",
          label: "When do you need the vehicle?",
          kind: "choice",
          options: TIMELINE,
        },
      ],
    },
    creditStep("commercial vehicle loan", { business: true }),
  ],
};

const LOAN_AGAINST_SECURITIES: FollowUpForm = {
  ...COMMON,
  slugs: ["loan-against-securities"],
  reason:
    "We ask these extra questions so our experts can see what you hold and shortlist the lenders that accept it, at the funding they allow.",
  steps: [
    {
      title: "What you would pledge",
      help: "The lender lends against the market value of approved holdings, so it starts with what you hold.",
      fields: [
        {
          key: "holding",
          label: "What would you like to pledge?",
          kind: "multi",
          required: true,
          options: ["Shares", "ETFs", "Mutual funds", "Bonds", "A promoter's shares in a company"],
        },
        {
          key: "holdingValue",
          label: "Approximate market value of everything you would pledge",
          kind: "amount",
          placeholder: "e.g. 50,00,000",
        },
        {
          key: "ownName",
          label: "Are they all held in your own name?",
          kind: "choice",
          options: ["Yes", "Some are held jointly", "No"],
        },
        {
          key: "pledged",
          label: "Is any of it already pledged for another loan?",
          kind: "choice",
          options: YES_NO,
        },
        {
          key: "approvedList",
          label: "Have you checked that your holdings are on a lender's approved list?",
          kind: "choice",
          options: ["Yes", "No, please check for me"],
          help: "Lenders accept only the securities on their approved list.",
        },
      ],
    },
    {
      title: "The facility you would like",
      fields: [
        {
          key: "purpose",
          label: "Purpose of the loan",
          kind: "choice",
          options: [
            "A personal need",
            "A business need",
            "Investing",
            "Short-term cash flow",
            "Other",
          ],
        },
        PURPOSE_OTHER,
        {
          key: "usage",
          label: "How will you use the limit?",
          kind: "choice",
          options: ["Draw and repay as needed", "Draw once and repay later", "Not sure"],
          help: "You pay interest only on what you use, for the days you use it.",
        },
        { key: "timeline", label: "When do you need it?", kind: "choice", options: TIMELINE },
      ],
    },
    {
      title: "About you",
      fields: [
        {
          key: "applicantType",
          label: "Type of income (salaried or self-employed)",
          kind: "choice",
          options: ["Salaried", "Self-Employed", "Retired or an investor"],
        },
        {
          key: "monthlyIncome",
          label: "Your monthly income, from all sources",
          kind: "amount",
          placeholder: "e.g. 1,50,000",
        },
      ],
    },
    creditStep("loan against securities"),
  ],
};

/** The general "Car Loan" choice in the enquiry form: it asks first which kind of car loan it is. */
const CAR_LOAN: FollowUpForm = {
  ...COMMON,
  slugs: ["car-loan"],
  reason:
    "We ask these extra questions so our experts can read the car and your profile the way a lender does and shortlist the Banks & NBFCs that may fund it.",
  steps: [
    {
      title: "The car",
      help: "Lenders value the car first, so what you need and the car's age and papers matter.",
      fields: [
        {
          key: "need",
          label: "What do you need?",
          kind: "choice",
          required: true,
          options: [
            "A loan to buy a new car",
            "A loan to buy a used car",
            "A loan against a car I already own",
          ],
        },
        {
          key: "carModel",
          label: "Which car is it?",
          kind: "text",
          placeholder: "Make and model, e.g. Hyundai Creta",
        },
        {
          key: "booked",
          label: "Have you booked it?",
          kind: "choice",
          options: ["Yes, booked", "Finalised, not booked", "Still shortlisting"],
          showWhen: { key: "need", values: ["A loan to buy a new car"] },
        },
        {
          key: "carAge",
          label: "How old is the car?",
          kind: "choice",
          options: ["Less than 3 years", "3 to 5 years", "5 to 8 years", "More than 8 years"],
          help: "Most lenders take cars up to 8 years old when the loan ends.",
          showWhen: {
            key: "need",
            values: ["A loan to buy a used car", "A loan against a car I already own"],
          },
        },
        {
          key: "seller",
          label: "Who are you buying it from?",
          kind: "choice",
          options: ["A dealer", "A private owner"],
          showWhen: { key: "need", values: ["A loan to buy a used car"] },
        },
        {
          key: "papers",
          label: "Are the RC and insurance papers clear?",
          kind: "choice",
          options: ["Yes", "Not sure", "Insurance has lapsed"],
          showWhen: { key: "need", values: ["A loan to buy a used car"] },
        },
        {
          key: "price",
          label: "Price of the car (on-road for a new one)",
          kind: "amount",
          placeholder: "e.g. 8,00,000",
          showWhen: {
            key: "need",
            values: ["A loan to buy a new car", "A loan to buy a used car"],
          },
        },
        {
          key: "downPayment",
          label: "Down payment or margin money",
          kind: "amount",
          allowZero: true,
          placeholder: "e.g. 1,50,000, or 0 if none",
          showWhen: {
            key: "need",
            values: ["A loan to buy a new car", "A loan to buy a used car"],
          },
        },
        {
          key: "ownName",
          label: "Is the car registered in your own name?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "need", values: ["A loan against a car I already own"] },
        },
        {
          key: "carValue",
          label: "What do you think the car is worth today?",
          kind: "amount",
          placeholder: "e.g. 7,00,000",
          showWhen: { key: "need", values: ["A loan against a car I already own"] },
        },
        {
          key: "carLoan",
          label: "Is there a loan on the car now?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "need", values: ["A loan against a car I already own"] },
        },
        {
          key: "carLoanOutstanding",
          label: "Present outstanding amount",
          kind: "amount",
          placeholder: rupee,
          showWhen: { key: "carLoan", values: ["Yes"] },
        },
        {
          key: "carLoanTakeover",
          label: "Do you want this loan taken over as part of the new one?",
          kind: "choice",
          options: YES_NO,
          showWhen: { key: "carLoan", values: ["Yes"] },
        },
        {
          key: "purpose",
          label: "What is the money for?",
          kind: "choice",
          options: [
            "A business need",
            "A personal need",
            "Repaying other loans",
            "Medical need",
            "Other",
          ],
          showWhen: { key: "need", values: ["A loan against a car I already own"] },
        },
        PURPOSE_OTHER_FOR("purpose"),
      ],
    },
    workWithType(),
    {
      title: "Registration and repayment",
      fields: [
        {
          key: "registeredIn",
          label: "In whose name will the car be registered?",
          kind: "choice",
          options: ["My own name", "My spouse", "My company or firm"],
          showWhen: {
            key: "need",
            values: ["A loan to buy a new car", "A loan to buy a used car"],
          },
        },
        {
          key: "tenure",
          label: "Loan tenure required",
          kind: "choice",
          options: ["Up to 2 years", "2 to 3 years", "3 to 5 years", "5 to 7 years", "Not sure"],
        },
        {
          key: "emiComfort",
          label: "The monthly EMI you are comfortable with",
          kind: "amount",
          placeholder: "e.g. 20,000",
        },
        { key: "timeline", label: "When do you need the loan?", kind: "choice", options: TIMELINE },
      ],
    },
    creditStep("car loan"),
  ],
};

export const FOLLOW_UP_FORMS: FollowUpForm[] = [
  HOME_LOAN,
  LOAN_AGAINST_PROPERTY,
  MICRO_LAP,
  LEASE_RENTAL,
  BALANCE_TRANSFER,
  DROP_LINE_OVERDRAFT,
  PROJECT_FUNDING,
  BUSINESS_LOAN,
  MICRO_BUSINESS_LOAN,
  UNSECURED_DOD,
  PROFESSIONAL_LOAN,
  PRIVATE_FUNDING,
  CGTMSE,
  MACHINE_LOAN,
  WORKING_CAPITAL_TERM_LOAN,
  CASH_CREDIT,
  OVERDRAFT_LIMIT,
  BANK_GUARANTEE,
  LETTER_OF_CREDIT,
  BILL_DISCOUNTING,
  PERSONAL_LOAN,
  LOAN_CONSOLIDATION,
  EDUCATION_LOAN,
  EDUCATION_INFRASTRUCTURE_LOAN,
  NEW_CAR_LOAN,
  USED_CAR_LOAN,
  CAR_REFINANCE,
  COMMERCIAL_VEHICLE,
  LOAN_AGAINST_SECURITIES,
  CAR_LOAN,
];

/** Where the customer is, in their own words: asked right after the type of loan, in every second form. */
const LOCATION: QuestionField = {
  key: "location",
  label: "Location",
  kind: "text",
  required: true,
  placeholder: "e.g. Ghatkopar West, Dadar E, Panvel",
  help: "The area or locality you live or work in.",
};

/** Loans that offer a choice of loan types ask for it first in the second form; every form then asks the location. */
const withKind = (form: FollowUpForm): FollowUpForm => {
  const first = form.steps[0];
  if (!first) return form;
  const slug = form.slugs.find((s) => LOAN_KINDS[s]);
  const lead: QuestionField[] = slug
    ? [
        {
          key: "loanKind",
          label: "Type of loan",
          kind: "choice",
          required: true,
          noOther: true,
          options: LOAN_KINDS[slug] ?? [],
        },
        ...(LOAN_EXTRAS[slug] ?? []).map((e) => ({
          ...e,
          kind: "choice" as const,
          required: true,
        })),
      ]
    : // the home loan and balance transfer forms already open with their own type question
      first.fields.slice(0, 1);
  const rest = slug ? first.fields : first.fields.slice(1);
  return {
    ...form,
    ...(slug ? { kindSeeds: (kind: string) => seedsForKind(slug, kind) } : {}),
    steps: [{ ...first, fields: [...lead, LOCATION, ...rest] }, ...form.steps.slice(1)],
  };
};
/** The personal details every bank's form asks for, so the file does not have to be called back for them. */
const personalStep = (): QuestionStep => ({
  title: "Your personal details",
  help: "Banks ask for these on every application form.",
  fields: [
    { key: "maritalStatus", label: "Marital status", kind: "choice", options: ["Single", "Married", "Divorced", "Widowed"] },
    { key: "dependants", label: "Number of people who depend on you financially", kind: "choice", options: ["None", "1", "2", "3", "4 or more"] },
    {
      key: "education",
      label: "Your highest educational qualification",
      kind: "choice",
      options: ["Below SSC", "SSC", "Under-graduate", "Graduate", "Post-graduate", "Professional (doctor, CA, CS, engineer)", "Other"],
    },
    { key: "residenceType", label: "Your present residence is", kind: "choice", options: ["Self-owned", "Owned by family", "Rented", "Company provided", "Other"] },
    { key: "yearsAtResidence", label: "Years at the present address", kind: "choice", options: ["Less than 1 year", "1 to 3 years", "3 to 5 years", "5 to 10 years", "More than 10 years"] },
    { key: "existingCustomer", label: "Do you already have a loan or an account with the lender you prefer?", kind: "text", placeholder: "Name of the bank, or leave blank" },
  ],
});
/** What the customer expects from the loan, as the banks' own forms ask it. */
const requirementStep = (): QuestionStep => ({
  title: "Your loan requirement",
  fields: [
    { key: "expectedRate", label: "The interest rate you expect (%)", kind: "percent", help: "Leave blank if you have no figure in mind." },
    { key: "endUse", label: "A line about what the money is for", kind: "text", placeholder: "e.g. Buying a 2 BHK in Thane, or stock for the shop" },
  ],
});
/** Every second form ends with the same questions about the applicant, other property, rent and a second earner. */
const withProfile = (form: FollowUpForm): FollowUpForm => ({ ...form, steps: [...form.steps.slice(0, 1), personalStep(), requirementStep(), ...form.steps.slice(1), profileStep()] });
/**
 * Questions the assistant plan asks that a product's form did not: each is placed straight after an existing question of
 * the same form, so the order still reads naturally. Kept as data so a missing anchor is a warning, not a broken form.
 */
type Gap = { slug: string; after: string; fields: QuestionField[] };
const ABC = ["Yes", "No", "Not sure"];
const GAPS: Gap[] = [
  { slug: "lease-rental-discounting", after: "propertyArea", fields: [{ key: "lrdPropertyValue", label: "Approximate market value of the property", kind: "amount", placeholder: rupee }] },
  {
    slug: "project-funding",
    after: "projectCost",
    fields: [
      { key: "titleClear", label: "Are the title documents for the land clear?", kind: "choice", options: ["Yes", "Some documents are missing", "Not sure"] },
      { key: "completionBy", label: "When do you expect the project to be complete?", kind: "text", placeholder: "e.g. December 2027" },
    ],
  },
  {
    slug: "private-funding",
    after: "pdc",
    fields: [{ key: "securityOffered", label: "Can you offer any security or a guarantee?", kind: "choice", options: ["Yes, a property", "Yes, a personal or company guarantee", "Both", "No"] }],
  },
  {
    slug: "machine-loan",
    after: "ownContribution",
    fields: [
      { key: "machineOrigin", label: "Will the machine be bought in India or imported?", kind: "choice", options: ["Bought in India", "Imported"] },
      { key: "machineHypothecated", label: "Is the machine already financed or hypothecated to anyone?", kind: "choice", options: ["No", "Yes", "Not sure"] },
    ],
  },
  {
    slug: "bank-guarantee",
    after: "validity",
    fields: [
      { key: "bgTenderValue", label: "Value of the contract or tender", kind: "amount", placeholder: rupee },
      { key: "bgClaimPeriod", label: "Does the guarantee need a claim period after it expires?", kind: "choice", options: ABC },
    ],
  },
  {
    slug: "bill-discounting",
    after: "overdueInvoices",
    fields: [
      { key: "billPO", label: "Are the invoices raised against confirmed purchase orders?", kind: "choice", options: ["Yes, all", "Some", "No"] },
      { key: "billAccepted", label: "Do your buyers formally accept the invoices?", kind: "choice", options: ["Yes, all", "Some", "No"] },
      { key: "billKind", label: "Are the receivables domestic or export?", kind: "choice", options: ["Domestic", "Export", "Both"] },
    ],
  },
  { slug: "education-loan", after: "destination", fields: [{ key: "studentAge", label: "Student's age", kind: "choice", options: ["Below 18", "18 to 22", "23 to 27", "28 and above"] }] },
  { slug: "education-infrastructure-loan", after: "purpose", fields: [{ key: "infraProjectCost", label: "Total cost of the project", kind: "amount", placeholder: rupee }] },
  { slug: "used-car-loan", after: "papers", fields: [{ key: "carHasLoan", label: "Is there a loan running on this car?", kind: "choice", options: ["No", "Yes"] }] },
  {
    slug: "car-refinance",
    after: "carLoanLender",
    fields: [
      { key: "carEmi", label: "Present EMI on the car loan", kind: "amount", placeholder: "e.g. 18,000", showWhen: { key: "carLoan", values: ["Yes"] } },
      { key: "carRate", label: "Interest rate on the car loan", kind: "percent", showWhen: { key: "carLoan", values: ["Yes"] } },
    ],
  },
  {
    slug: "loan-against-securities",
    after: "holding",
    fields: [
      { key: "lasPlatform", label: "Which bank, demat account or fund house holds them?", kind: "text", placeholder: "e.g. HDFC demat, Zerodha, a fund house" },
      { key: "lasStatement", label: "Do you have a recent portfolio statement?", kind: "choice", options: ["Yes", "No"] },
    ],
  },
  { slug: "cgtmse", after: "structure", fields: [{ key: "cgtCollateral", label: "Is any collateral already given to another lender for this business?", kind: "choice", options: ["No", "Yes", "Not sure"] }] },
];

const withGaps = (form: FollowUpForm): FollowUpForm => {
  const mine = GAPS.filter((g) => form.slugs.includes(g.slug));
  if (!mine.length) return form;
  let steps = form.steps;
  for (const g of mine) {
    const at = steps.findIndex((st) => st.fields.some((f) => f.key === g.after));
    if (at < 0) {
      console.warn(`follow-up-forms: no "${g.after}" question in ${g.slug}, so its new questions were not added`);
      continue;
    }
    steps = steps.map((st, i) => {
      if (i !== at) return st;
      const idx = st.fields.findIndex((f) => f.key === g.after);
      const already = new Set(st.fields.map((f) => f.key));
      return { ...st, fields: [...st.fields.slice(0, idx + 1), ...g.fields.filter((f) => !already.has(f.key)), ...st.fields.slice(idx + 1)] };
    });
  }
  return { ...form, steps };
};

/**
 * Three things every adviser wants and no form asked: the applicant's age, who they work for, and when to ring. Last in every
 * form, optional like the rest. A form that already asks its own age keeps it; institutions and projects are not asked an age.
 */
const NO_AGE = ["education-infrastructure-loan", "project-funding"];
const withCommon = (form: FollowUpForm): FollowUpForm => {
  const keys = new Set(form.steps.flatMap((st) => st.fields.map((f) => f.key)));
  const fields: QuestionField[] = [];
  if (!keys.has("age") && !form.slugs.some((sl) => NO_AGE.includes(sl))) {
    fields.push({ key: "age", label: "Your age (years)", kind: "choice", options: ["Below 25", "25 to 40", "41 to 55", "56 to 65", "Above 65"], help: "Lenders set age limits, so it helps us pick the right ones." });
  }
  if (!form.slugs.some((sl) => NO_AGE.includes(sl))) fields.push({ key: "employerName", label: "Name of employer or business", kind: "text", placeholder: "As on your papers" });
  fields.push({ key: "consent", label: "Do you confirm the details and consent to sharing and a credit check?", kind: "choice", options: ["Yes, I confirm and consent", "No"], help: "The details given are true, and may be shared with banks and NBFCs, who may check the credit report." });
  fields.push({ key: "callTime", label: "Best time for our expert to call you", kind: "choice", options: ["Morning (9 am to 12 noon)", "Afternoon (12 noon to 4 pm)", "Evening (4 pm to 8 pm)", "Any time"] });
  return { ...form, steps: [...form.steps, { title: "A few last details", fields }] };
};
/**
 * Nothing is asked twice. Where a form carries its own version of a question the shared steps also ask (entity type, years in
 * business, late payments, rent, a second earner), the duplicate is dropped along with anything that only depended on it; and
 * a form with no co-applicant question gets the shared one, so the form covers what the banks' forms do.
 */
const DROP_IF: Record<string, string[]> = {
  entityType: ["constitution"],
  yearsInBusiness: ["vintage"],
  businessNature: ["nature", "activity"],
  creditConcern: ["latePayments", "chequeReturns", "adverse", "adverseNote", "consolOverdue"],
  monthlyRent: ["hasRentalIncome", "rentalProperty", "rentalMonthly"],
  itrYears: ["audited"],
  bankStatements: ["accountAge"],
  coApplicant: ["extraEarner", "extraEarnerRelation", "extraEarnerAge", "extraEarnerWork", "extraEarnerEmployer", "extraEarnerIncome"],
};
const withoutRepeats = (form: FollowUpForm): FollowUpForm => {
  let steps = form.steps;
  const hasKey = (k: string) => steps.some((st) => st.fields.some((f) => f.key === k));
  if (!hasKey("coApplicant") && !hasKey("coRelation")) {
    const at = steps.findIndex((st) => st.title === "More about your finances");
    steps = [...steps.slice(0, at < 0 ? steps.length : at), coApplicantStep(), ...steps.slice(at < 0 ? steps.length : at)];
  }
  const drop = new Set<string>();
  for (const [kept, dups] of Object.entries(DROP_IF)) if (hasKey(kept)) dups.forEach((d) => drop.add(d));
  // A field that only appears when a dropped one is answered goes with it.
  for (let again = true; again; ) {
    again = false;
    for (const st of steps) for (const f of st.fields) if (!drop.has(f.key) && f.showWhen && drop.has(f.showWhen.key)) { drop.add(f.key); again = true; }
  }
  // Where the rent is asked on the property step, how it is received and whether there is an agreement are asked beside it.
  steps = steps.map((st) => {
    const at = st.fields.findIndex((f) => f.key === "monthlyRent");
    if (at < 0) return st;
    const when = st.fields[at]!.showWhen;
    const rent: QuestionField[] = [
      { key: "rentMode", label: "How is that rent received?", kind: "choice", options: ["Bank transfer", "Cheque", "Cash", "Part in cash"], ...(when ? { showWhen: when } : {}) },
      { key: "rentAgreement", label: "Is there a rent agreement?", kind: "choice", options: YES_NO, ...(when ? { showWhen: when } : {}) },
    ];
    return { ...st, fields: [...st.fields.slice(0, at + 1), ...rent, ...st.fields.slice(at + 1)] };
  });
  // The same key twice on one form: keep the first.
  const seen = new Set<string>();
  steps = steps
    .map((st) => ({
      ...st,
      fields: st.fields.filter((f) => {
        if (drop.has(f.key) || seen.has(f.key)) return false;
        seen.add(f.key);
        return true;
      }),
    }))
    .filter((st) => st.fields.length > 0);
  return { ...form, steps };
};
/**
 * Whatever has an exact answer is typed in, not picked from a range: a lender works from the figure, and the range only
 * loses it. `hint` is the unit shown in the box.
 */
const TYPED: Record<string, string> = {
  age: "In years, e.g. 38",
  yearsAtResidence: "In years, e.g. 6",
  yearsInJob: "In years, e.g. 3",
  totalExperience: "In years, e.g. 8",
  yearsInBusiness: "In years, e.g. 7",
  vintage: "In years, e.g. 5",
  firmYears: "In years, e.g. 5",
  yearsRunning: "In years, e.g. 5",
  yearsAbroad: "In years, e.g. 4",
  experience: "In years, e.g. 6",
  propertyAge: "In years, 0 if under construction",
  leaseRemaining: "In years, e.g. 5",
  remaining: "In years, e.g. 12",
  carAge: "In years, e.g. 2",
  vehicleAge: "In years, e.g. 2",
  studentAge: "In years, e.g. 21",
  dependants: "A number, 0 if none",
  consolLoanCount: "A number, e.g. 3",
  consolCardCount: "A number, e.g. 2",
  consolRemaining: "In years, e.g. 3",
  tenure: "In years, e.g. 15",
  cibilKnown: "Your 3-digit score, or leave blank",
  marks: "Percentage, e.g. 72",
  duration: "In years, e.g. 2",
  auditedYears: "A number, 0 if none",
};
const typedInputs = (form: FollowUpForm): FollowUpForm => ({
  ...form,
  steps: form.steps.map((st) => ({
    ...st,
    fields: st.fields.map((f) => {
      const hint = TYPED[f.key];
      if (!hint || f.kind !== "choice") return f;
      const { options: _options, ...rest } = f as QuestionField & { options?: string[] };
      return { ...rest, kind: "text", placeholder: hint } as QuestionField;
    }),
  })),
});
const FORMS = FOLLOW_UP_FORMS.map(withKind).map(withGaps).map(withProfile).map(withCommon).map(withoutRepeats).map(typedInputs);

export const followUpFor = (slug: string | undefined): FollowUpForm | undefined =>
  slug ? FORMS.find((f) => f.slugs.includes(slug)) : undefined;
