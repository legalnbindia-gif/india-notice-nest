export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "note"; text: string };

export type BlogFaq = { question: string; answer: string };

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO date
  author: string;
  section?: string;
  /** Simple posts. */
  paragraphs?: string[];
  /** Rich posts (headings, lists, tables, notes). Rendered after paragraphs. */
  blocks?: BlogBlock[];
  faq?: BlogFaq[];
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "what-is-a-legal-public-notice",
    title: "What is a legal public notice?",
    description:
      "A plain-language explanation of legal public notices: what they are, when Indian law requires them, and why newspapers still publish them.",
    date: "2026-12-19",
    author: "Legal Notice Board",
    paragraphs: [
      "A legal public notice is a formal announcement addressed to the public, or to unknown parties, published so that anyone affected by a matter can come forward and object or make a claim. It is a legal instrument, not an advertisement: the law prescribes when it must be given, what it must contain, and how long objections stay open.",
      "Common examples in India include notices inviting claims before a property is bought, bank possession notices under the SARFAESI Act, proclamations by courts when a defendant cannot be served personally (Order 5 Rule 20 of the Code of Civil Procedure), declarations of change of name, notices of lost share certificates or title deeds, and statutory notifications by government departments.",
      "Why publish publicly instead of writing to each person? Because the interested parties are often unknown, unreachable, or too numerous to serve individually. Publishing in a widely circulated newspaper, and increasingly on a public registry, creates a dated public record that anyone can search and rely on later.",
      "A newspaper notice lives for a day. A registry entry stays searchable, keeps the full text, and can be cited by reference number years later. That permanence is what makes a notice useful to banks, courts, companies and individuals who need to prove that they gave the public a fair chance to object.",
    ],
  },
  {
    slug: "how-to-publish-a-legal-notice-in-india",
    title: "How to publish a legal notice in India",
    description:
      "The practical steps for publishing a legal notice in India: drafting, choosing where to publish, objection periods, and what records to keep.",
    date: "2026-12-19",
    author: "Legal Notice Board",
    paragraphs: [
      "Most legal notices follow the same shape. First, the purpose is identified: a name change, a lost document, a property claim, a company filing, or a court direction. An advocate usually drafts the text so that it is legally accurate and includes the identifiers readers need to recognise the matter.",
      "Second, choose where it must be published. A court order may name a specific newspaper or official gazette. Some processes require publication in a regional-language paper. Many matters can also be published on a public registry, which keeps a permanent, searchable copy alongside any newspaper publication.",
      "Third, publish with the required details: the parties' names, the property or document identifiers, the claims being invited, the deadline for objections, and the publisher's contact. Keep proof of publication, the affidavit, and the payment receipt.",
      "Fourth, respect the objection window. Most notices give a set number of days (often 14, 21, 30 or 45) for claims. If an objection arrives, it usually changes the next step: you respond, negotiate, or go back to court.",
      "Costs vary widely. Newspaper classifieds can be expensive and are printed once, while registry publication is usually a small fixed fee and stays online. Many practitioners do both: the newspaper for legal validity, the registry for permanence.",
    ],
  },
  {
    slug: "lost-share-certificates-publish-a-notice",
    title: "Lost share certificates? Publish a notice before applying for duplicates",
    description:
      "What to do when share certificates are lost: the public notice, the objection period, and the indemnity the company will ask for.",
    date: "2026-12-19",
    author: "Legal Notice Board",
    paragraphs: [
      "When share certificates are lost, the company will not simply print new ones. Before issuing duplicates it needs assurance that no third party can present the originals and claim the shares. A public notice is part of that assurance.",
      "The usual process: inform the registrar and the company in writing, file a police complaint or FIR where appropriate, and publish a notice stating the certificate numbers, folio or demat details, the holder's name, and that a duplicate is being applied for. Anyone with a claim is invited to object within a stated period, commonly 15 days.",
      "After the objection window, the company typically asks for an indemnity bond, a surety or affidavit, and KYC documents before issuing duplicates. The notice is the evidence that the request was made public and nobody came forward.",
      "Keep a copy of the publication, the reference number, and the date. It belongs with your application to the registrar. The same pattern applies to lost title deeds, allotment letters, insurance policies and other valuable documents.",
    ],
  },
  {
    slug: "name-change-gazette-notification-india",
    title: "How to change your name in India: the complete Gazette process",
    description:
      "Affidavit, newspaper advertisements, Gazette publication — the full sequence, documents, costs, timelines and the rejection reasons that send people back to the counter.",
    date: "2026-12-18",
    author: "The Notice Desk",
    section: "Name & Identity",
    blocks: [
      {
        type: "p",
        text: "A name change in India is not one form. It is a chain of three acts — a sworn affidavit, publication in newspapers, and notification in the Gazette — that together make every bank, university and passport office accept your new name. Skip a link and the chain breaks at the counter, usually at the worst possible moment: a visa appointment, a property registration, a joining date. This guide walks the whole chain, in order, with the costs and the mistakes that cause rejection.",
      },
      { type: "h", text: "The legal basis, honestly stated" },
      {
        type: "p",
        text: "There is no single statute that governs every adult name change in India. What exists is a well-established evidentiary convention that institutions have hardened into procedure: a sworn declaration of the change, public notice of it, and an official record of it. The Gazette of India — published by the Department of Publication — and the state Gazettes are the official records. For central government employees, Gazette notification is effectively mandatory; for everyone else it is the strongest universally accepted proof, and most passport offices, banks and universities now expect it.",
      },
      { type: "h", text: "The three-step sequence, in detail" },
      {
        type: "ol",
        items: [
          "Swear an affidavit before a notary or first-class magistrate. It must state your old name exactly as it appears in your documents, your new name exactly as you want it to appear, your age, address, the reason for the change, and a declaration that the change is not for any fraudulent purpose. For the central Gazette, two witnesses must sign with their addresses.",
          "Publish the change in two newspapers — one English daily and one in your local language, both circulating in your area. The advertisement states old name, new name, address and usually the affidavit date. Keep the full newspaper pages, not just the cutting: the date masthead and page context are what authorities verify.",
          "Apply for Gazette notification. The central Gazette application runs online through the Department of Publication portal at egazette.gov.in; you submit the affidavit, both newspaper clippings, identity proof, photographs, witness details and the prescribed fee. State Gazettes follow their own state procedures, often through the state press or directorate.",
        ],
      },
      { type: "h", text: "Documents you will need" },
      {
        type: "table",
        head: ["Document", "Notes"],
        rows: [
          ["Identity proof", "Aadhaar, passport or voter ID — name must match the old name"],
          ["Address proof", "Must match the address stated in the affidavit"],
          ["Two passport photographs", "Attested where the form requires it"],
          ["Old-name evidence", "School certificate, PAN, service record — anything anchoring the old name"],
          ["Affidavit", "Original, notarised, with witness signatures for the central Gazette"],
          ["Newspaper pages", "Both full pages, date visible"],
        ],
      },
      { type: "h", text: "Costs and timelines, honestly" },
      {
        type: "p",
        text: "Budget roughly ₹100–₹500 for the affidavit depending on your city and the notary. Newspaper advertisements range from about ₹500 to ₹2,000 or more per paper, driven by city, circulation and word count — a metro English daily costs more than a district vernacular paper. The central Gazette insertion fee is around ₹1,100 for a standard notice, with extra charges for additional copies. End to end, most people finish in three to eight weeks; the Gazette printing schedule is the slowest step and cannot be rushed by paying more.",
      },
      { type: "h", text: "Why applications get rejected" },
      {
        type: "ul",
        items: [
          "The old name in the affidavit does not exactly match the identity documents — initials expanded, spelling variants, missing middle names",
          "Witness details incomplete or signatures missing on the central Gazette form",
          "Clippings submitted without the full page, so the publication date cannot be verified",
          "The newspaper does not actually circulate in the declared area",
          "Photographs unattested where attestation is required",
          "The reason stated is vague to the point of suspicion — \"personal reasons\" is acceptable; contradictions are not",
        ],
      },
      { type: "h", text: "Updating your records afterwards" },
      {
        type: "p",
        text: "The Gazette page is your master key, but institutions want it presented in a sensible order. Update Aadhaar first, because most other agencies verify against it. Then PAN, then passport, then banks, employer, insurance, voter ID and educational records. Carry the Gazette copy plus the affidavit everywhere; some banks and universities additionally ask for the original newspaper pages. Keep at least ten photocopies of the Gazette page — you will use them for years, and reprinting copies later costs time you will not want to spend.",
      },
      { type: "h", text: "Keeping the proof permanent" },
      {
        type: "p",
        text: "The Gazette is permanent by design; your clippings are not. Paper fades, moves house, gets lost in exactly the decade you need it. Keeping a dated, searchable digital record of your publication alongside the physical artefacts means the proof survives — shareable with any institution by link, readable in your language, retrievable decades later. That is the archive the newspaper never gave you, and it costs a fraction of one reprint.",
      },
      {
        type: "note",
        text: "If your name change follows marriage, divorce or adoption, the route is simpler and the documents differ — our dedicated guides cover those cases. The chain above is the general adult route.",
      },
    ],
    faq: [
      {
        question: "Is Gazette notification mandatory for a name change?",
        answer:
          "For most adults it is the strongest accepted proof, and many agencies and government services require it in practice. Some records accept affidavit plus newspaper alone, but when in doubt, publish in the Gazette — it is the document institutions trust most, and the one that settles disputes between records.",
      },
      {
        question: "Can the process be done online?",
        answer:
          "The affidavit and newspaper steps happen offline; the central Gazette application is online via egazette. Keeping a permanent digital record of your notice makes the proof shareable, but the statutory steps remain what they are.",
      },
      {
        question: "Does a Gazette name change expire?",
        answer:
          "No. It is a permanent public record, which is exactly why institutions accept it decades later. Your job is to keep your copy — and a digital record of it — as permanent as the Gazette itself.",
      },
      {
        question: "Can I change my name to anything at all?",
        answer:
          "Broadly yes, but names that impersonate, defraud, or claim titles and honours you do not hold can be refused, and authorities may reject changes that appear designed to evade liabilities. State a genuine reason and keep your documents consistent.",
      },
    ],
  },
  {
    slug: "name-change-after-marriage-india",
    title: "Name change after marriage: documents, Gazette and passport update",
    description:
      "When a marriage certificate is enough, when a Gazette notice helps, and the exact order to update Aadhaar, PAN, passport and bank records without rework.",
    date: "2026-12-10",
    author: "The Notice Desk",
    section: "Name & Identity",
    blocks: [
      {
        type: "p",
        text: "After marriage, changing your surname is usually the easiest name change in Indian law — but \"usually\" hides the traps. Some agencies accept the marriage certificate alone; others want a Gazette notification; a few want both plus an affidavit. Do it in the right order and the whole thing takes a few weeks of part-time effort. Do it out of order and you will find yourself re-updating documents you already updated. This guide is the order, the documents, and the exceptions.",
      },
      { type: "h", text: "What the marriage certificate alone can do" },
      {
        type: "p",
        text: "A registered marriage certificate is primary proof of the relationship and, for Aadhaar and many banks, sufficient to update your surname when accompanied by your spouse's identity proof. PAN updates commonly accept it too, and so do most employers. The certificate must be the certified copy issued by the registrar of marriages — a wedding card, a photograph of the ceremony or a temple receipt is not a legal document, however sentimental. If your marriage was registered under the Special Marriage Act or the Hindu Marriage Act, the certificate works the same way for name updates.",
      },
      { type: "h", text: "When to add a Gazette notification" },
      {
        type: "ul",
        items: [
          "Your passport office or employer insists on Gazette proof — practices vary by office",
          "You are changing your first name as well as your surname, or adopting a completely new name",
          "You want one document that every future institution will accept without argument",
          "Your records already disagree — the Gazette entry settles them",
          "You live or work abroad and need a single universally recognised proof",
        ],
      },
      {
        type: "p",
        text: "The Gazette route is the standard one: an affidavit stating old and new name and the marriage, two newspaper advertisements, then Gazette publication. Our complete Gazette guide walks through it step by step. For a marriage-driven surname change, many people skip the Gazette and never regret it; the people who regret skipping it are the ones whose passport office asked for it after the appointment was booked.",
      },
      { type: "h", text: "The update order that avoids rework" },
      {
        type: "ol",
        items: [
          "Aadhaar — marriage certificate, spouse's ID where asked, and Gazette if the centre insists. Do this first; everything downstream verifies against it.",
          "PAN — updated Aadhaar plus the marriage certificate. The PAN database name must match Aadhaar for e-verification to pass.",
          "Passport — apply for reissue under \"change in existing particulars\". Carry the marriage certificate, the Gazette if available, and your spouse's passport copy. Police verification is usually not required for a surname-only change with clean records.",
          "Bank, employer, insurance, voter ID, driving licence — with the updated core documents. Banks often want a fresh signature specimen if your signature changes with your name.",
        ],
      },
      { type: "h", text: "Passport specifics worth knowing" },
      {
        type: "p",
        text: "The passport application treats a post-marriage name change as a routine reissue, not a fresh passport. Your old passport is surrendered and a new one issued with the same number series continuity. If you hold valid visas in the old passport, they remain usable when carried together with the new passport and the marriage certificate — but check the destination country's rules, because a few require visa transfer. Tatkaal is available for name-change reissues in many cases, at the usual premium.",
      },
      { type: "h", text: "Keeping a professional name" },
      {
        type: "p",
        text: "Indian law does not require any name change after marriage, and nothing stops you from keeping your maiden name professionally while updating legal records — or the reverse. Many women keep the maiden name on publications, licences and professional registrations and change only identity documents. If you split names this way, keep the marriage certificate and, ideally, a Gazette notice handy to explain the difference to any institution that notices the mismatch. A brief affidavit linking the two names resolves almost every query.",
      },
      { type: "h", text: "Living abroad: the extra layer" },
      {
        type: "p",
        text: "If you hold a visa, foreign residency or overseas bank accounts in your old name, update the passport first, then carry both names' evidence — certificate plus Gazette — to each embassy, bank and immigration authority. Many consulates accept a marriage certificate without a Gazette; some require attestation or apostille of the certificate. Order an apostilled copy of the marriage certificate early if you live abroad; it is the single document that smooths every overseas update.",
      },
      {
        type: "note",
        text: "Do not update property registrations last-minute before a sale. If property is held in the maiden name, update the revenue and registration records with the marriage certificate well before any transaction — name mismatches stall registrations at the worst moment.",
      },
    ],
    faq: [
      {
        question: "Is a Gazette notice compulsory after marriage?",
        answer:
          "Not universally. Many updates work with the marriage certificate alone. The Gazette is the safe universal proof — worth it if you deal with many institutions, live abroad, or are changing more than your surname.",
      },
      {
        question: "Can I keep my maiden name professionally?",
        answer:
          "Yes. Indian law does not require any name change after marriage. You may update some records and not others; keep the certificate, and ideally an affidavit linking the names, to explain the difference.",
      },
      {
        question: "How long does the whole update take?",
        answer:
          "Aadhaar and PAN typically update within two to four weeks; passport reissue adds two to six weeks depending on the office and tatkaal choice. Doing them in order, the full set usually completes inside two months.",
      },
    ],
  },
  {
    slug: "name-change-after-divorce-maiden-name",
    title: "Name change after divorce: reverting to your maiden name legally",
    description:
      "The divorce decree, the affidavit, and the Gazette route — plus how to unwind the surname across Aadhaar, passport, bank and property records.",
    date: "2026-11-28",
    author: "The Notice Desk",
    section: "Name & Identity",
    blocks: [
      {
        type: "p",
        text: "Reverting to your maiden name after divorce is a recognised, routine change — and in most cases simpler than the first change, because your old name already exists in school and birth records. You are not creating a new identity; you are returning to a documented one. The decree does the heavy lifting, the affidavit connects the names, and the Gazette makes the reversion universal. Here is the whole route, including the property and children's-record questions people forget until they become urgent.",
      },
      { type: "h", text: "The documents that matter" },
      {
        type: "ul",
        items: [
          "The certified divorce decree — mutual consent or contested, both work. Obtain certified copies from the court; you will need several.",
          "An affidavit stating the married name, the maiden name you are reverting to, the decree number and date, and the court that passed it",
          "Old-name proof: school certificate, birth certificate, pre-marriage passport or PAN — anything showing the maiden name in official records",
          "Two newspaper advertisements and the Gazette notification, where the agency or your circumstances require them",
        ],
      },
      { type: "h", text: "Do you need the Gazette?" },
      {
        type: "p",
        text: "Many agencies accept the decree plus affidavit for reversion, since you are returning to a documented name rather than creating a new one. Passport reissue commonly asks for the decree; some offices additionally want a Gazette entry or newspaper notice, particularly if the decree does not mention the name. If your decree explicitly records the reversion — some mutual-consent decrees do — carry it everywhere; it is your strongest single page. When in doubt, the Gazette removes every argument for a few thousand rupees and a few weeks, and it is the document that will still work when a bank clerk twenty years from now has never seen your decree.",
      },
      { type: "h", text: "The unwinding order" },
      {
        type: "ol",
        items: [
          "Aadhaar — decree plus affidavit, Gazette if asked. The maiden name must match your old-name proof exactly.",
          "PAN — updated Aadhaar plus decree copy.",
          "Passport — reissue with the decree; the old passport in the married name is surrendered. If the decree records the reversion, highlight that clause in your covering letter.",
          "Bank, employer, insurance, voter ID — with the updated core documents.",
          "Property and investment records — do these early, not last. See below.",
        ],
      },
      { type: "h", text: "Property and investments: the step people skip" },
      {
        type: "p",
        text: "If property, mutual funds, demat accounts or insurance policies are registered in the married name, update them with the decree and Gazette copy before any sale, transfer or claim. Registrars and RTAs are strict about name continuity: a sale deed in the married name against an Aadhaar in the maiden name will stall at the sub-registrar's office, and unwinding it mid-transaction costs months. For demat holdings, submit the decree and Gazette to the depository participant; for mutual funds, to each RTA. Keep a single bundle — decree, affidavit, Gazette, updated Aadhaar — and reuse it everywhere.",
      },
      { type: "h", text: "Children's records are separate" },
      {
        type: "p",
        text: "A parent's reversion does not change a child's surname, and it does not need to. School and Aadhaar records for children need their own applications if you want them changed; our guide to changing a child's name covers the three-track process. If the children keep the father's surname, nothing breaks — institutions understand that parent and child surnames may differ, and the birth certificate linking you remains valid regardless of your own name.",
      },
      { type: "h", text: "Timing and practical counsel" },
      {
        type: "p",
        text: "There is no legal deadline for reverting your name, and no penalty for waiting. But the practical advice is to do it before your next major transaction — a job change, a property sale, a passport renewal — because every document issued in the married name after the decree is one more record to unwind later. If the divorce is recent and emotions are raw, at least update Aadhaar and PAN early; they are the anchors everything else verifies against, and they are quick.",
      },
      {
        type: "note",
        text: "If your decree is under appeal, take advice before publishing a name change. The reversion itself is usually safe — it does not depend on the decree's finality for most agencies — but contested cases deserve a lawyer's glance before you print anything.",
      },
    ],
    faq: [
      {
        question: "Can I revert without a Gazette?",
        answer:
          "Often yes — decree plus affidavit suffices for many agencies when returning to a documented maiden name. The Gazette removes all doubt and is worth it for property, overseas records and any agency that asks.",
      },
      {
        question: "Does the decree need to mention the name change?",
        answer:
          "No. A separate affidavit referencing the decree is standard. If the decree does record the reversion, that clause simplifies every later update — highlight it.",
      },
      {
        question: "Will my old marriage-name documents stop working?",
        answer:
          "They remain valid evidence of who you were; the decree and Gazette connect the two names. Keep them — do not destroy old passports or certificates; the chain of identity is exactly what institutions verify.",
      },
    ],
  },
  {
    slug: "name-date-of-birth-correction-gazette",
    title: "Correcting a name or date of birth in official documents",
    description:
      "A misspelt name or wrong DOB follows you for decades. What a Gazette can fix, what it cannot, and the primary-record route that actually works.",
    date: "2026-11-20",
    author: "The Notice Desk",
    section: "Name & Identity",
    blocks: [
      {
        type: "p",
        text: "One wrong letter in a school certificate can block a passport at fifty. One wrong date of birth can shrink your retirement by a year or cost you an age-eligible opportunity. Corrections in Indian records follow a strict hierarchy: the issuing authority fixes its own record, and a Gazette notification supports — but never overrides — that fix. Knowing which route applies to which record saves months of counter-visits and a great deal of money paid to agents who promise what no document can deliver.",
      },
      { type: "h", text: "The hierarchy of proof" },
      {
        type: "table",
        head: ["Record", "Who can correct it", "Primary evidence"],
        rows: [
          ["Birth certificate", "Municipal registrar of the place of birth", "Hospital record, birth register entry, affidavit"],
          ["School certificate", "School and the education board", "Birth certificate, admission register"],
          ["Aadhaar", "UIDAI, through enrolment/update centres", "Birth certificate, passport, PAN"],
          ["Passport", "Passport office", "Birth certificate or school leaving certificate"],
          ["PAN", "Income Tax Department", "Aadhaar, birth certificate, school certificate"],
        ],
      },
      { type: "h", text: "Where the Gazette fits — and where it does not" },
      {
        type: "p",
        text: "A Gazette notification declaring the correct name or date of birth, backed by an affidavit and newspaper publication, is widely accepted as supporting evidence — especially for spelling variants like \"Mohd\" versus \"Mohammed\", or for aligning records that disagree with each other. Some authorities accept it directly for minor corrections. For substantive date-of-birth changes they will insist on the primary document, and rightly so: a Gazette entry is a declaration, not a birth register. Anyone promising that a Gazette alone will change your DOB in a school board record or birth register is selling you a document that will fail verification at the first serious check.",
      },
      { type: "h", text: "The working sequence" },
      {
        type: "ol",
        items: [
          "Identify the earliest wrong record — usually the school certificate or birth certificate. Everything downstream inherited the error from it.",
          "Correct it at source with primary evidence: hospital record or birth register entry for DOB, admission register or birth certificate for name.",
          "Publish an affidavit-backed notice stating the wrong entry exactly as it appears, the correct entry, the reason, and the record being corrected.",
          "Obtain the Gazette notification through the standard route.",
          "Update downstream records — Aadhaar, PAN, passport, bank, employer — citing the corrected source plus the Gazette. Each agency wants the corrected primary document, not just the Gazette.",
        ],
      },
      { type: "h", text: "Spelling variants versus real changes" },
      {
        type: "p",
        text: "For transliteration variants — the same name rendered differently across scripts and decades — an affidavit plus Gazette usually resolves everything, because you are not changing a fact, you are standardising its spelling. For a genuinely different date of birth, courts and boards apply strict limits: many education boards allow DOB corrections only within a window after the certificate is issued, and some require a court declaration for later changes. Government servants face separate service-rule deadlines. Take legal advice before publishing anything that asserts a different DOB rather than a corrected spelling.",
      },
      { type: "h", text: "Costs, timelines and the agent trap" },
      {
        type: "p",
        text: "Source corrections take weeks to months depending on the authority — a municipal birth-register correction can be quick with a hospital record; a board correction can take a full academic cycle. The Gazette adds three to six weeks. Fees are modest at every step; what costs money is delay. The agent trap is the promise of a \"Gazette-only DOB change\" for a large fee. It produces a real Gazette entry that no serious authority will accept as a substitute for the primary record. Spend that money on obtaining the hospital or register evidence instead.",
      },
      { type: "h", text: "Keeping the correction trail permanent" },
      {
        type: "p",
        text: "A correction is only as good as the trail behind it. Keep the corrected primary document, the affidavit, the newspaper pages and the Gazette as one bundle, and keep a dated digital record of the notice so the explanation survives paper. When an institution twenty years from now asks why your school certificate and passport once disagreed, the bundle is the answer — and a permanent, searchable record of the correction notice is the part that will still be findable.",
      },
      {
        type: "note",
        text: "If two records disagree and neither is obviously wrong, do not publish a correction picking one at random. Establish which is primary — birth register over school, school over self-declared — and correct the derivative record to match the primary one.",
      },
    ],
    faq: [
      {
        question: "Can a Gazette fix my DOB everywhere?",
        answer:
          "No. It supports corrections; the issuing authority must correct its own record first, using primary evidence. The Gazette is the public declaration that travels with the corrected record, not a replacement for it.",
      },
      {
        question: "How long do corrections take?",
        answer:
          "Source corrections take weeks to months depending on the authority; the Gazette adds three to six weeks. Start with the earliest record and work downstream.",
      },
      {
        question: "What if the hospital record no longer exists?",
        answer:
          "Registrars may accept alternative primary evidence — baptism records, early school admission registers, affidavits from attending relatives — but standards vary. Where evidence is genuinely lost, a court declaration is the reliable route.",
      },
    ],
  },
  {
    slug: "child-name-change-school-aadhaar",
    title: "Changing your child's name: school, Aadhaar and the Gazette route",
    description:
      "Birth certificate limits, school board rules, and the affidavit-newspaper-Gazette chain for minors — in the order that avoids rejection.",
    date: "2026-11-12",
    author: "The Notice Desk",
    section: "Name & Identity",
    blocks: [
      {
        type: "p",
        text: "Changing a child's name is common — a spelling fix, a surname after adoption or remarriage, a name the child has outgrown, or a name chosen at birth that the family now reconsiders. The process runs on three tracks: the birth register, the school board, and identity documents. Each has its own gatekeeper, its own documents and its own limits. Parents who treat it as one form get bounced between offices; parents who run the three tracks in order finish in a term.",
      },
      { type: "h", text: "Track one: the birth certificate" },
      {
        type: "p",
        text: "Municipal registrars can correct or change a name in the birth register, but many states allow substantive changes only within a window after registration — some within a year, some with broader discretion — and several require a Gazette notification plus affidavit for later changes. Apply to the registrar of the place of birth with the parents' identity proofs, an affidavit stating old and new name and the reason, and, where asked, the Gazette copy. The corrected birth certificate is the anchor document; every other track verifies against it, so do this track first even when it is the slowest.",
      },
      { type: "h", text: "Track two: school records" },
      {
        type: "ul",
        items: [
          "Application by the parent or guardian to the school principal, stating old and new name and the reason",
          "Affidavit before a notary; many boards prescribe a format",
          "Newspaper advertisement in a local daily; several boards additionally require Gazette notification",
          "The school forwards the change to the board — keep the board's confirmation letter, not just the school's acknowledgment. The board controls the certificate; the school only forwards.",
        ],
      },
      {
        type: "p",
        text: "Board rules differ: some allow name corrections freely but treat substantive name changes as requiring Gazette plus a declaration; some set windows tied to the class or the year of passing. If your child is near a board examination, start early — a name change pending during certificate issuance is the classic disaster, because the certificate prints the old record and you are back to a correction process that can take a year.",
      },
      { type: "h", text: "Track three: Aadhaar and passport" },
      {
        type: "p",
        text: "A child's Aadhaar updates with the parent's Aadhaar and the corrected birth certificate or Gazette, at an enrolment centre; biometrics for young children are limited, so the parent's verification carries the application. Minor passports reissue with parental consent — Annexure D where applicable — and the supporting change documents. Do these last: they verify against the first two tracks, and doing them first guarantees a second visit.",
      },
      { type: "h", text: "The order that works" },
      {
        type: "ol",
        items: [
          "Birth register — or Gazette where the correction window has closed",
          "School and board — with the corrected birth certificate in hand",
          "Aadhaar — with the corrected birth certificate and parent's ID",
          "Passport and everything else — insurance, bank minor accounts, ration card",
        ],
      },
      { type: "h", text: "Adoption, remarriage and the child's voice" },
      {
        type: "p",
        text: "Adoption-driven changes follow the adoption deed instead of the ordinary route: the deed is primary proof, and most agencies accept it with an affidavit. After remarriage, a step-parent's surname change for the child typically needs the consent of both biological parents or the legal guardian's authority — schools and registrars ask, and rightly. If the child is above ten, involve them in the decision: some boards ask for the child's consent, institutions increasingly look for it, and a name a child resents becomes a correction case of its own at eighteen.",
      },
      {
        type: "note",
        text: "Keep the whole bundle — affidavit, newspaper pages, Gazette, corrected birth certificate, board confirmation — as one permanent record. The child will need it at passport renewal, at college admission, and at every verification for the rest of their life. A dated digital record of the notice is the part that survives the moves.",
      },
    ],
    faq: [
      {
        question: "Is a Gazette needed for a child's name change?",
        answer:
          "Many school boards and registrars ask for it, especially beyond the early correction window. It is the safest universal support document, and the one that travels with the child's record for life.",
      },
      {
        question: "Can one parent apply alone?",
        answer:
          "Usually both parents sign the affidavit; a sole guardian applies with custody or guardianship proof. After divorce, check the decree's custody terms before applying.",
      },
      {
        question: "What if the school refuses to forward the change?",
        answer:
          "Ask for the refusal in writing and cite the board's circular — most boards have a published procedure. Escalate to the board's regional office with the bundle; schools cannot override board procedure.",
      },
    ],
  },
  {
    slug: "public-notice-before-buying-property",
    title: "Public notice before buying property: why title diligence needs one",
    description:
      "The 14-day objection notice, the 30-year title search, and how a published notice protects a buyer against claims that surface after registration.",
    date: "2026-12-05",
    author: "The Notice Desk",
    section: "Property & Title",
    blocks: [
      {
        type: "p",
        text: "Before a careful property purchase closes, the buyer's advocate publishes a public notice: any person having any claim, objection, lien or encumbrance against this property may state it within fourteen days. It costs a few thousand rupees and flushes out the claims that a title search alone can miss — the unregistered agreement, the family dispute, the heir nobody mentioned. This guide explains what the notice does, how to draft it, when it is mandatory, and what to do when someone actually objects.",
      },
      { type: "h", text: "What the notice does — and does not — do" },
      {
        type: "p",
        text: "Publication invites the world to object: co-owners, heirs, mortgagees, tenants with agreements, anyone with an unregistered claim. Silence after the notice period is not a guarantee of clear title, but it is evidence of your good faith, and it routinely surfaces disputes before your money moves. Courts look favourably on a buyer who published and waited; they look coldly on a buyer who closed in a week against a property with a known family history. The notice is one layer of diligence, never the whole of it.",
      },
      { type: "h", text: "The diligence bundle it belongs to" },
      {
        type: "table",
        head: ["Step", "What it catches"],
        rows: [
          ["30-year title search at the sub-registrar", "Registered transfers, mortgages, court attachments"],
          ["Encumbrance certificate for the full period", "Registered charges, liens, court orders"],
          ["Public notice in two newspapers", "Unregistered claims, family disputes, oral agreements"],
          ["Physical inspection and possession check", "Tenants, encroachment, actual occupation"],
          ["Tax receipts and khata/mutation verification", "Dues, revenue-record ownership, pending mutations"],
        ],
      },
      { type: "h", text: "Drafting the notice properly" },
      {
        type: "ul",
        items: [
          "Full survey number, khata number, extent and boundaries — not just the postal address. Claims attach to the survey number, not the door number.",
          "Names of the seller and the proposed buyer, and the nature of the proposed transaction",
          "A clear objection window — 7, 14 or 15 days is customary; state the last date explicitly",
          "The advocate's full address for replies, and a statement that objections must be in writing with supporting documents",
          "Publication in one English daily and one local-language paper circulating in the property's district",
        ],
      },
      { type: "h", text: "A working template" },
      {
        type: "p",
        text: "\"Notice is hereby given that our client [buyer] proposes to purchase from [seller] the property bearing [survey/khata numbers, extent, boundaries, village/town]. Any person having any claim, right, title, interest, lien, encumbrance or objection of any nature against the said property may communicate the same in writing with documentary proof to the undersigned within 14 days of this publication, failing which it shall be presumed that no such claim exists and the transaction shall proceed.\" Adapt with your advocate; the structure — identification, invitation, window, consequence — is the point.",
      },
      { type: "h", text: "When it is mandatory" },
      {
        type: "p",
        text: "For ordinary sales the notice is prudent practice, not a statutory requirement. It becomes mandatory in specific routes: some court sales and auction proclamations, certain government allotments and regularisation schemes, transactions where a statute or the deed itself demands publication, and sales by guardians or trustees where the court directs notice. Your advocate will know which applies. When it is mandatory, the format and window are prescribed — do not improvise them.",
      },
      { type: "h", text: "When someone objects" },
      {
        type: "p",
        text: "An objection is the notice working, not failing. Read it with your advocate: a registered mortgage is a payoff-and-close item; a family claim may need a release deed or a partition; a frivolous objection may be answered and documented. Do not close over a live objection hoping it disappears — it will reappear as a suit after registration, with you as the defendant. Either resolve it, obtain releases, or walk away. The notice period exists precisely so this happens before your money moves, not after.",
      },
      {
        type: "note",
        text: "Keep the full newspaper pages and a permanent, dated record of the notice. Years later, if a claim appears, the notice is your proof that the claimant stayed silent when publicly invited — evidence that is very hard to reconstruct from memory and very easy to lose with paper.",
      },
    ],
    faq: [
      {
        question: "Does a public notice guarantee clear title?",
        answer:
          "No. It is one layer of diligence and evidence of good faith — it complements the title search and encumbrance certificate, never replaces them.",
      },
      {
        question: "Who publishes it — buyer or seller?",
        answer:
          "Usually the buyer's advocate before closing. Sellers sometimes publish to pre-empt objections and demonstrate clean title; both are valid, and both should keep permanent records.",
      },
      {
        question: "What if the seller refuses to wait for the notice period?",
        answer:
          "Treat the refusal as a red flag. A seller confident of title has no reason to fear a 14-day invitation; pressure to skip diligence is the oldest warning sign in property transactions.",
      },
    ],
  },
  {
    slug: "lost-property-documents-procedure",
    title: "Lost property documents? The FIR, notice and certified-copy sequence",
    description:
      "Sale deed gone? The exact order — police report, public notice, certified copy from the sub-registrar — that reconstructs your proof of ownership.",
    date: "2026-11-06",
    author: "The Notice Desk",
    section: "Property & Title",
    blocks: [
      {
        type: "p",
        text: "Losing property papers feels like losing the property. It isn't. Registered documents live in the government's records too — your job is to reconstruct certified proof and protect against misuse of the lost originals. Three steps, in this order, and a clear understanding of which documents can be reissued and which must be reconstructed. This guide covers both, plus what buyers and banks will ask for when you eventually sell or mortgage with reconstructed papers.",
      },
      { type: "h", text: "Step one: the police record" },
      {
        type: "p",
        text: "File a lost-article report or FIR — many states allow online lost-article reports with instant acknowledgement, which is sufficient for most reissue purposes. You need the acknowledgement number; every later step references it. Describe each document precisely: deed number, registration date, book number, sub-registrar office, property description with survey number. A vague report (\"some property papers lost\") is useless at the registrar's counter; a precise one is a document in itself. If theft is suspected rather than simple loss, file an FIR, not a lost-article report — the distinction matters for insurance and for any later fraud case.",
      },
      { type: "h", text: "Step two: the public notice" },
      {
        type: "p",
        text: "Publish a notice in a local newspaper — and one English daily for high-value property — stating the loss, the document details, and that anyone finding them should return them to the owner or inform the police. The notice protects you: if the originals are later used fraudulently, you have dated public evidence of the loss, published before any misuse. State the police report number in the notice; it ties the public record to the official one. Keep full pages, and keep a permanent dated digital record — the notice is the document you will need in exactly the decade paper fails.",
      },
      { type: "h", text: "Step three: certified copies" },
      {
        type: "ul",
        items: [
          "Sale deed or conveyance: certified copy from the sub-registrar where it was registered. Under the Registration Act, registered documents are copied into the registrar's books permanently; a certified copy carries evidentiary value.",
          "Encumbrance certificate: a fresh EC from the same office, covering the period since registration — it proves no dealing happened after your loss.",
          "Khata, mutation and tax records: duplicates from the municipality or revenue office.",
          "Allotment or lease deeds: duplicate from the issuing authority — development authority, housing board, or lessor.",
        ],
      },
      { type: "h", text: "If the document was never registered" },
      {
        type: "p",
        text: "Unregistered agreements, wills and receipts cannot be reissued by a registrar. Reconstruct them through affidavits, the other party's copies, bank trails, stamp-vendor records and — for disputed cases — a court declaration. The police report and public notice remain your first two steps regardless. For a lost unregistered will, the reconstruction is genuinely harder: copies, witnesses and ultimately probate proceedings may be needed; take advice early rather than discovering the problem at succession.",
      },
      { type: "h", text: "Selling or mortgaging with reconstructed papers" },
      {
        type: "p",
        text: "Buyers' advocates and banks will accept certified copies with the loss properly documented — report, notice, certified copies, fresh EC — and may ask for an indemnity bond protecting against the original resurfacing in a fraudster's hands. That is normal, not an insult. Price the indemnity's stamp duty into your timeline. A clean bundle, presented together, moves through verification faster than a scattered one; the story of the loss should be told once, in order, with every document referenced.",
      },
      {
        type: "note",
        text: "A certified copy of a registered deed is not a lesser document — courts accept it as secondary evidence when the original is accounted for. The police report and notice are exactly that accounting. Do them properly and the certified copy stands in the original's place for every practical purpose.",
      },
    ],
    faq: [
      {
        question: "Can I sell property with certified copies?",
        answer:
          "Yes, with the loss properly documented — report, notice and certified copies. Buyers' advocates may ask for an indemnity; that is normal and manageable.",
      },
      {
        question: "Should I publish the notice before or after the FIR?",
        answer:
          "After. The notice should reference the police report number — it ties the public record to the official one and dates the loss before any possible misuse.",
      },
      {
        question: "How long does the whole reconstruction take?",
        answer:
          "The police report is same-day online in many states; the notice publishes within days; certified copies take days to a few weeks. Most people hold a complete bundle inside a month.",
      },
    ],
  },
  {
    slug: "property-dispute-public-notice",
    title: "Property dispute public notice: what to publish, and when",
    description: "Declaring a claim, inviting objections, warning prospective buyers — what a dispute notice can do, and the defamation line it must not cross.",
    date: "2026-10-28",
    author: "The Notice Desk",
    section: "Property & Title",
    blocks: [
      {
        type: "p",
        text: "When a property is contested — an heir excluded from a sale, a forged deed in circulation, a builder selling disputed land — a public notice puts your claim on the record and warns the world before a transaction closes. It is a shield, and it must be drafted like one: precise, factual, and careful about the defamation line. This guide covers what the notice achieves, what to publish, what never to publish, and how to pair it with the legal step that actually stops a sale."
      },
      {
        type: "h",
        text: "What a dispute notice achieves"
      },
      {
        type: "ul",
        items: [
          "Dates your claim publicly — evidence that you asserted it early, which courts weigh heavily",
          "Warns prospective buyers and lenders, defeating later \"bona fide purchaser without notice\" defences",
          "Invites other claimants to come forward, strengthening a shared case",
          "Creates the paper trail courts expect before granting interim relief",
          "Puts the selling party on notice that the world is watching — which alone sometimes stops a quiet sale"
        ]
      },
      {
        type: "h",
        text: "What to publish"
      },
      {
        type: "ol",
        items: [
          "Your identity and the basis of your claim — heir, agreement holder, co-owner, decree holder",
          "Precise property description: survey numbers, khata, extent, boundaries, registration details of the deed you dispute",
          "The dispute in neutral facts: \"the property is subject to succession proceedings in O.S. number ___\" — not accusations",
          "A caution that any person dealing with the property does so at their own risk, and an address for replies",
          "The case number of any pending suit, injunction or lis pendens — the court's words are safe to publish"
        ]
      },
      {
        type: "h",
        text: "The line you must not cross"
      },
      {
        type: "p",
        text: "State facts and your claim; do not call anyone a forger, a fraud or a criminal in a newspaper. Defamation liability is real, criminal defamation exists, and an aggressive notice can be used against you in the very suit you are supporting. The test is simple: publish what you can prove with documents or what a court has already recorded. \"The sale deed dated ___ is disputed by the plaintiff in O.S. ___\" is safe. \"X forged the deed\" is a suit waiting to happen. If a court has passed an injunction or registered a lis pendens, cite the order — quoting the court is the safest publication there is."
      },
      {
        type: "h",
        text: "Pair it with the legal step"
      },
      {
        type: "p",
        text: "A notice alone does not stop a sale. File the suit or caveat, seek an injunction where warranted, and publish in parallel. The sequence that works: written objection to the seller, suit or caveat filed, notice published referencing the case, injunction application citing the publication as evidence that the dispute is public. For buyers on the other side of such a notice, the mirror-image diligence is in our pre-purchase notice guide — a published dispute is exactly what that notice is designed to surface."
      },
      {
        type: "h",
        text: "Evidence value over the long life of a dispute"
      },
      {
        type: "p",
        text: "Property suits run for years. Witnesses forget, papers move, and the question \"when did you first assert this claim?\" becomes decisive. A dated newspaper notice, with full pages preserved and a permanent searchable digital record, answers that question with certainty. Keep the full pages — the masthead date matters — and keep the digital record alongside. Limitation periods and laches arguments are won and lost on exactly this kind of dated evidence."
      },
      {
        type: "note",
        text: "Publish in the locality's language paper as well as an English daily if the dispute is local — the people most likely to deal with the property read the local paper. A notice nobody in the locality reads warns nobody."
      }
    ],
    faq: [
      {
        question: "Does a public notice stop a sale legally?",
        answer: "No. It warns and evidences. Only a court injunction or attachment stops a transaction; the notice supports that application and defeats later claims of ignorance."
      },
      {
        question: "Can I publish before filing a case?",
        answer: "Yes, and it is often wise — but file promptly. A notice with no follow-through weakens your position and can be characterised as pressure rather than assertion."
      },
      {
        question: "What if the other side publishes a counter-notice?",
        answer: "Answer through the court, not through a newspaper war. Competing advertisements help nobody except the newspapers; the suit is where the dispute belongs."
      }
    ]
  },
  {
    slug: "ancestral-property-public-notice",
    title: "Ancestral property and public notices: protecting your share",
    description: "Coparcenary rights, partition notices and mutation objections — how heirs use publication to keep ancestral property from being quietly sold.",
    date: "2026-10-15",
    author: "The Notice Desk",
    section: "Property & Title",
    blocks: [
      {
        type: "p",
        text: "Ancestral property is sold quietly more often than it is sold openly — one heir signs, the others discover the transfer years later, and the limitation clock has been running the whole time. Publication is how the other heirs stay on the record: a dated claim that no buyer can honestly ignore, and the evidence that starts — or stops — the limitation argument. This guide covers the rights, the notices, and the sequence for a threatened sale."
      },
      {
        type: "h",
        text: "Know your standing first"
      },
      {
        type: "p",
        text: "Under Hindu law, coparceners — including daughters since the 2005 amendment to the Hindu Succession Act — hold a birthright share in ancestral coparcenary property. A karta can alienate it only for legal necessity or benefit of the estate, and even then other coparceners can challenge the alienation. Daughters' coparcenary rights apply regardless of marital status; a notice or sale deed excluding a married daughter from the heir list is defective on its face. If a sale is underway without your consent, your share is the fact you publish — precisely, with the family tree and the deed particulars."
      },
      {
        type: "h",
        text: "The notices that protect"
      },
      {
        type: "ul",
        items: [
          "Claim notice: stating your coparcenary share, the property particulars, and that no consent has been given to any proposed transfer",
          "Objection to mutation: filed with the revenue authority and published, so revenue records cannot silently change in the seller's favour",
          "Partition notice: a formal, unequivocal demand for partition, communicated to the karta and published to date the severance of joint status"
        ]
      },
      {
        type: "h",
        text: "Sequence for a threatened sale"
      },
      {
        type: "ol",
        items: [
          "Obtain the title documents and family-tree evidence — registered deeds, mutation entries, the encumbrance certificate. You cannot publish a precise claim without precise particulars.",
          "Send a written partition or objection notice to the selling coparcener, by registered post with acknowledgment. Keep the receipt.",
          "Publish the claim notice in local newspapers with full property particulars and the basis of your share.",
          "File for injunction and partition; cite the published notice as evidence of early assertion. If a sale completes meanwhile, the notice defeats the buyer's good-faith defence."
        ]
      },
      {
        type: "h",
        text: "Why the partition notice matters legally"
      },
      {
        type: "p",
        text: "A clear, unequivocal demand for partition — communicated and dated — can sever joint Hindu family status even before a decree. The date of that communication can decide shares, limitation and the validity of later alienations. Publication is proof of the date. Families often hesitate to \"formalise\" a partition demand for fear of escalation; the hesitation is exactly what quiet sellers rely on. A partition notice is not a declaration of war — it is a preservation of rights, and it can be followed by a negotiated family settlement on better terms than silence ever produces."
      },
      {
        type: "h",
        text: "For the buyer's side"
      },
      {
        type: "p",
        text: "If you are buying property with ancestral history, insist on a public notice inviting claims from all heirs, and on signatures or registered relinquishment deeds from every coparcener — including married daughters, whose rights are equal. A sale deed signed only by the sons is a lawsuit you are purchasing along with the land. Our pre-purchase notice guide covers the full diligence bundle; the ancestral case is its most important application."
      },
      {
        type: "note",
        text: "Limitation periods for challenging alienations run from knowledge, and courts scrutinise when you knew. A dated published claim is the cleanest answer to \"you waited too long\" — publish early, keep the full pages, and keep a permanent dated digital record alongside."
      }
    ],
    faq: [
      {
        question: "Can one heir sell ancestral property alone?",
        answer: "Only for legal necessity or benefit of the estate, and even then other coparceners can challenge. Publication of your claim makes such a challenge far stronger and defeats the buyer's good-faith defence."
      },
      {
        question: "Does publishing a partition notice end joint status?",
        answer: "A clear, unequivocal demand for partition — communicated and dated — can sever joint status even before a decree. Publication is proof of the date."
      },
      {
        question: "Are daughters' rights really equal?",
        answer: "Yes — since the 2005 amendment, daughters are coparceners by birth with the same rights as sons, regardless of marital status. Any heir list excluding them is defective."
      }
    ]
  },
  {
    slug: "lost-passport-india-reissue",
    title: "Lost passport in India: police report, notice and reissue steps",
    description: "The lost-report acknowledgement, Annexure F, when a newspaper clipping is asked for, and the reissue timeline under normal and tatkaal routes.",
    date: "2026-12-14",
    author: "The Notice Desk",
    section: "Lost Documents",
    blocks: [
      {
        type: "p",
        text: "A lost passport is recoverable in weeks, not months — if you do the steps in order. The passport office wants three things: proof you reported the loss, a sworn account of how it happened, and your identity. Everything else is detail. This guide covers the sequence, the tatkaal option, the newspaper question, losing a passport abroad, and what to do if the old one turns up after the new one is issued."
      },
      {
        type: "h",
        text: "Step one: report the loss"
      },
      {
        type: "p",
        text: "File a lost-passport report with the police — many cities offer online lost-article reports with instant acknowledgement, which is accepted for reissue. If theft is suspected, file an FIR instead. Keep the acknowledgement number; the application references it, and the passport office may verify it. Report promptly: the date of the report is the date your liability for misuse of the booklet effectively ends, and a delayed report invites questions at the interview."
      },
      {
        type: "h",
        text: "Step two: the affidavit"
      },
      {
        type: "p",
        text: "Reissue under the lost/damaged category requires Annexure F — the standard affidavit stating the circumstances of loss, the passport number and date of issue, and that the passport has not been impounded or revoked. Swear it before a notary and carry the original. The form is available on the Passport Seva website; fill it completely, including the police report reference. An incomplete Annexure F is the most common reason applications are held at the counter."
      },
      {
        type: "h",
        text: "Step three: apply for reissue"
      },
      {
        type: "ol",
        items: [
          "Apply on the Passport Seva portal under \"Reissue — Lost/Damaged\", choosing the reason correctly",
          "Pay and book the appointment. Tatkaal is available for lost passports in many cases, at the usual premium, and skips some verification steps",
          "Carry: police acknowledgement, Annexure F original, address and identity proof, old passport copies if you have them, and the appointment printout",
          "Some offices ask for a newspaper clipping reporting the loss — publish a short notice in a local daily beforehand if your office is known to ask; it costs little and removes a return visit"
        ]
      },
      {
        type: "h",
        text: "The newspaper notice, when needed"
      },
      {
        type: "p",
        text: "It is not universally mandatory, but several passport offices ask for it, and it is cheap insurance against misuse of the lost booklet regardless. State the passport number, holder name, date and place of loss, and the police report reference. Keep the full page. If you are applying tatkaal and your office asks for the clipping, having it ready is the difference between one appointment and two."
      },
      {
        type: "h",
        text: "Losing a passport abroad"
      },
      {
        type: "p",
        text: "Report to the local police and the nearest Indian mission immediately. The mission issues an Emergency Certificate for return to India in urgent cases, or processes reissue abroad in normal cases. On return, the regular reissue process applies with the foreign police report and the mission's documentation. Keep copies of everything the mission issues — the Emergency Certificate is surrendered and its record matters later."
      },
      {
        type: "h",
        text: "If the old passport turns up"
      },
      {
        type: "p",
        text: "Once reported lost, the old passport is flagged in the system — if you find it later, do not travel on it. Surrender it to the passport office. Travelling on a flagged passport produces detention at immigration, however innocent the story. The new passport is your only valid document from the moment of reissue."
      },
      {
        type: "note",
        text: "Police verification for a lost-passport reissue depends on your case profile and the office; tatkaal often completes with post-verification. Keep your address proof current before applying — a verification failure over an old address is the slowest failure in the whole process."
      }
    ],
    faq: [
      {
        question: "Is a newspaper notice compulsory for reissue?",
        answer: "Not universally. Requirements vary by office; many accept the police report and Annexure F alone. Publishing anyway protects against misuse and costs little."
      },
      {
        question: "How fast is tatkaal for a lost passport?",
        answer: "Often one to three weeks including verification, versus several weeks under normal. Availability depends on your case profile; the portal shows eligibility at application."
      },
      {
        question: "Will the new passport have the same number?",
        answer: "No — reissue produces a new booklet with a new number. Update visas, airline profiles and any registrations that recorded the old number; valid visas in the old booklet usually remain usable carried with the new one."
      }
    ]
  },
  {
    slug: "lost-degree-certificate-duplicate",
    title: "Lost degree certificate: getting a duplicate from your university",
    description: "The FIR, the newspaper notice, the affidavit and fee — the standard duplicate-degree route, interim proof while you wait, and what to do if the university no longer exists.",
    date: "2026-11-25",
    author: "The Notice Desk",
    section: "Lost Documents",
    blocks: [
      {
        type: "p",
        text: "Every job offer and visa application eventually asks for the degree certificate — and every university has a slow, formal process for replacing it. Start the process the day you notice the loss, use interim proof while it runs, and never buy a \"replacement original\" from anyone. This guide covers the standard route, the timelines, the closed-university problem, and the digital copies that increasingly stand in for paper."
      },
      {
        type: "h",
        text: "The standard route"
      },
      {
        type: "ol",
        items: [
          "File a police lost-article report or FIR; keep the acknowledgement. Describe the degree precisely — university, degree, year, roll or registration number.",
          "Publish a notice in a newspaper stating the loss — degree, university, year, roll number — and that the original is void if found. Most universities require the clipping with the application.",
          "Swear an affidavit of loss before a notary, referencing the police report and the notice.",
          "Apply to the university's examination branch with the report, full clipping, affidavit, identity proof and the prescribed fee. Some universities prescribe their own form; use it.",
          "Collect the duplicate — marked \"DUPLICATE\", issued under the university's seal. The marking is what makes it legitimate; an unmarked \"replacement\" is a forgery."
        ]
      },
      {
        type: "h",
        text: "Timelines and interim proof"
      },
      {
        type: "p",
        text: "Duplicate degrees often need a syndicate or senate cycle — six weeks to six months is the honest range. While you wait, ask for a provisional certificate or a certified transcript; most employers and credential-verification agencies accept these, and they issue in days. A duplicate marksheet is usually faster than the degree itself. If a visa deadline is looming, a certified transcript plus the university's acknowledgment of your duplicate application is usually sufficient — ask the consulate, not the agent."
      },
      {
        type: "h",
        text: "If the university is gone"
      },
      {
        type: "ul",
        items: [
          "Merged or renamed: apply to the successor institution — the records transfer with the merger",
          "Closed: the state higher-education directorate or the affiliating university holds the records; apply there with the same bundle",
          "UGC and the National Academic Depository / DigiLocker serve verified digital copies where your institution deposited them — check DigiLocker first; many graduates find their degree already sitting there, issued and verifiable"
        ]
      },
      {
        type: "h",
        text: "Protect against misuse"
      },
      {
        type: "p",
        text: "A degree certificate is an identity anchor — it supports fraudulent loan, employment and visa applications in your name. The police report plus published notice is your dated defence, published before any misuse. Keep both with the duplicate, and keep a permanent dated digital record of the notice; the misuse, if it comes, comes years later, and the notice is the document that proves you reported the loss before it happened."
      },
      {
        type: "h",
        text: "Costs and the agent trap"
      },
      {
        type: "p",
        text: "University duplicate fees are modest — hundreds to a few thousand rupees. What costs money is delay and the agent economy around it. No agent can issue a degree; only the university can, and it will be marked duplicate. Anyone offering an unmarked original is offering a forgery that will fail verification and can end a career. The legitimate route is slow but certain; the shortcut is fast but fatal."
      },
      {
        type: "note",
        text: "Never laminate or alter the duplicate, and never submit the original affidavit anywhere — keep originals, submit attested copies. The bundle — report, notice, affidavit, duplicate — is the complete story; institutions want the story, not just the certificate."
      }
    ],
    faq: [
      {
        question: "Will employers accept a duplicate degree?",
        answer: "Yes — a university-issued duplicate is legally equivalent. Verification agencies check with the university, not the paper; the DUPLICATE marking is normal and expected."
      },
      {
        question: "Is the newspaper notice mandatory?",
        answer: "Most universities require the clipping with the application. Check your university's duplicate-issue rules; the notice is cheap regardless and protects against misuse."
      },
      {
        question: "Can DigiLocker replace the physical duplicate?",
        answer: "For many checks, yes — DigiLocker-issued academic records are legally recognised. For visas and some employers, still obtain the physical duplicate; it remains the universal artefact."
      }
    ]
  },
  {
    slug: "lost-sale-deed-certified-copy",
    title: "Lost sale deed: reconstructing your proof of ownership",
    description: "Registered deeds are never truly lost — the sub-registrar holds them. The certified-copy application, the notice, and the indemnity buyers may ask for.",
    date: "2026-10-20",
    author: "The Notice Desk",
    section: "Lost Documents",
    blocks: [
      {
        type: "p",
        text: "The sale deed is the spine of ownership proof, and losing it triggers panic before a sale or mortgage. The calm fact: every registered deed is preserved by the state, permanently, in the registrar's books. Your original is gone; the record is not. This guide covers the certified-copy application in detail, what banks and buyers add to the requirement, and the unregistered documents that need a different route."
      },
      {
        type: "h",
        text: "The certified copy is the real document"
      },
      {
        type: "p",
        text: "Under the Registration Act, registered documents are copied into the registrar's books at registration and preserved permanently. A certified copy issued by the sub-registrar is admissible secondary evidence when the original is accounted for — courts, banks and buyers accept it with the loss properly documented. It is not a photocopy; it carries the registrar's certification on every page and the seal of the office. Treat it with the same care as the original, because for every practical purpose it stands in the original's place."
      },
      {
        type: "h",
        text: "The application, step by step"
      },
      {
        type: "ol",
        items: [
          "Identify the registering office, document number, book number and year. Your encumbrance certificate lists them; if you have nothing, the sub-registrar's index can be searched by property particulars and party names for a fee.",
          "Apply for a certified copy at the sub-registrar with the document particulars, your identity proof and the prescribed fee. Some states accept online applications through the registration portal.",
          "File the police lost report and publish the loss notice — these account for the original and are what make the certified copy fully usable in transactions.",
          "Collect the certified copy; check every page carries the registrar's certification and the seal. An uncertified page is a photocopy, not a certified copy."
        ]
      },
      {
        type: "h",
        text: "What buyers and banks add"
      },
      {
        type: "table",
        head: [
          "Request",
          "Why"
        ],
        rows: [
          [
            "Police report plus notice clipping",
            "Accounts for the missing original"
          ],
          [
            "Indemnity bond on stamp paper",
            "Protects against the original resurfacing in a fraudster's hands"
          ],
          [
            "Fresh encumbrance certificate",
            "Confirms no dealing happened since the loss"
          ],
          [
            "Affidavit of loss",
            "Sworn account connecting report, notice and copy"
          ]
        ]
      },
      {
        type: "h",
        text: "Unregistered ancestors of the deed"
      },
      {
        type: "p",
        text: "If the loss includes unregistered agreements, a will or old receipts, those cannot be reissued by the registrar — reconstruct via the other party's copies, affidavits, bank trails and, where contested, a court declaration. For a lost unregistered will the route is genuinely harder: copies, witnesses and ultimately probate proceedings may be needed. Our broader lost-property-documents guide covers that route; the sale deed itself, if registered, is the easy part."
      },
      {
        type: "h",
        text: "Timeline, cost and storage"
      },
      {
        type: "p",
        text: "Certified copies take days to a few weeks — far faster than people expect; the delay is usually in finding the document particulars, not in the office. Fees are modest, per page. Once you hold the bundle — certified copy, report, notice, affidavit, fresh EC — store it as one file, and keep a permanent dated digital record of the notice. Future buyers will ask for the whole story, not just the copy, and the story should be told once, in order."
      },
      {
        type: "note",
        text: "If the deed was registered decades ago and the office's books were damaged — fire, flood, neglect — the registrar can issue a copy from whatever record survives, and a court declaration can reconstruct the rest. Do not accept \"record not available\" as the end of the road; ask what survives and take advice."
      }
    ],
    faq: [
      {
        question: "Is a certified copy as good as the original?",
        answer: "For evidence and transactions, yes, when the loss is documented. It is issued under the registrar's seal and carries legal weight as secondary evidence."
      },
      {
        question: "How long does a certified copy take?",
        answer: "Often days to a few weeks. The delay is usually in finding the document particulars; the encumbrance certificate is the fastest way to them."
      },
      {
        question: "Do I need the indemnity bond every time?",
        answer: "Banks and careful buyers commonly ask for it; private buyers may not. It is a normal, manageable requirement — price the stamp duty into your timeline."
      }
    ]
  },
  {
    slug: "lost-rc-driving-licence-replacement",
    title: "Lost RC, driving licence and insurance papers: the replacement order",
    description: "Parivahan applications, Form LLD, Form 26, when RTOs ask for a newspaper clipping, and the insurer's duplicate-policy route — one sequence for all three.",
    date: "2026-10-08",
    author: "The Notice Desk",
    section: "Lost Documents",
    blocks: [
      {
        type: "p",
        text: "A stolen wallet or a flooded bag can take your RC, licence and insurance papers at once. Each has its own issuer, but the first two steps are shared — and doing them once saves three queues. This guide covers the shared steps, the Sarathi and Vahan applications, the hypothecation NOC that slows everything, and the digital copies that bridge the gap while duplicates arrive."
      },
      {
        type: "h",
        text: "The shared first steps"
      },
      {
        type: "ol",
        items: [
          "File one police lost-article report listing every document with its number — licence number, registration number, policy number. One report serves all three applications.",
          "Publish one newspaper notice covering all of them — numbers, holder name, report reference. Several RTOs ask for the clipping; one notice satisfies the strictest office and protects against misuse of all three documents."
        ]
      },
      {
        type: "h",
        text: "Driving licence: Sarathi and Form LLD"
      },
      {
        type: "p",
        text: "Apply for a duplicate on the Sarathi portal at parivahan.gov.in — Form LLD is the application for a duplicate licence. Upload the police report, affidavit of loss and the clipping where asked; pay the fee and book the slot where your state requires a visit. If your licence was issued by another state, the process routes through that RTO; a verification or no-objection may be needed, and timelines lengthen. A smart-card licence duplicate usually arrives by post; check the portal status rather than visiting."
      },
      {
        type: "h",
        text: "Registration certificate: Vahan and Form 26"
      },
      {
        type: "p",
        text: "Apply for a duplicate RC on the Vahan portal or at the registering RTO with Form 26 — the duplicate RC application — plus the police report, affidavit, valid insurance and PUC. If the vehicle is under hypothecation, the financier's NOC is required, and it is the slowest piece: ask your bank early, in writing, and follow up. Some states additionally require a physical verification of the vehicle's chassis number for duplicate RCs; the portal tells you at application."
      },
      {
        type: "h",
        text: "Insurance papers"
      },
      {
        type: "ul",
        items: [
          "Insurer branch or portal: request a duplicate policy document — usually free or nominal",
          "Carry the police report; the insurer notes the loss against the policy",
          "Download the digital policy — most insurers' app copies and DigiLocker versions are valid at checks, and the digital copy is immediate"
        ]
      },
      {
        type: "h",
        text: "While you wait: digital equivalents"
      },
      {
        type: "p",
        text: "DigiLocker and mParivahan carry legally recognised digital RC and licence equivalents for checks under the IT Act and Motor Vehicles rules. Fetch them immediately after reporting the loss — they bridge the gap until duplicates arrive, and they are what a traffic check accepts. If your documents were never linked, link them now using the numbers from your police report; the fetch usually completes in minutes."
      },
      {
        type: "h",
        text: "State variations and costs"
      },
      {
        type: "p",
        text: "Fees are modest and published on the portals — hundreds of rupees per document, not thousands. What varies by state is the clipping requirement, the physical-verification requirement and the postal timeline. The newspaper notice is the cheap universal answer to the clipping variation: publish once, cover everything, and no RTO can send you back for it. Keep full pages and a permanent dated digital record — a licence and RC in the wrong hands support vehicle theft and impersonation, and the dated notice is your defence."
      },
      {
        type: "note",
        text: "Report the loss the same day. The date of the report is the date your liability for misuse effectively ends; a delayed report is the first question in any misuse investigation. One report, one notice, three applications — in that order."
      }
    ],
    faq: [
      {
        question: "Do RTOs require a newspaper notice?",
        answer: "Some do, especially for duplicate RCs; practices vary by state. One combined notice covers every document and satisfies the strictest office."
      },
      {
        question: "Are digital copies valid at police checks?",
        answer: "DigiLocker and mParivahan documents are recognised under the IT Act and Motor Vehicles rules. Keep them fetched before you need them."
      },
      {
        question: "What if the financier delays the NOC?",
        answer: "Escalate in writing to the bank's nodal officer with the loan account number; NOCs for duplicate RCs are routine and should not take weeks. The RTO cannot proceed without it, so chase it first."
      }
    ]
  },
  {
    slug: "business-name-address-change-notice",
    title: "Changing a business name or address: public notice requirements",
    description: "When a firm must publish its change, what the notice says, and the GST, Shops & Establishments and bank updates that follow.",
    date: "2026-09-30",
    author: "The Notice Desk",
    section: "Business & Compliance",
    blocks: [
      {
        type: "p",
        text: "A proprietorship can rename itself on a letterhead; a firm with creditors, leases and registrations cannot do it quietly. Publication is how the change becomes binding on the world — and how you avoid being liable under two identities while your contracts still name the old one. This guide covers who must publish, what the notice says, and the registration chain that follows for every common constitution."
      },
      {
        type: "h",
        text: "Who needs to publish"
      },
      {
        type: "ul",
        items: [
          "Partnership firms reconstituting or renaming — creditors must be informed, and the Partnership Act's notice logic applies",
          "Businesses shifting registered address where licences, leases and registrations reference it",
          "Proprietorships trading under a new name with bank and GST registrations to align",
          "Any entity whose contracts require notice of change — check your loan covenants, lease clauses and distributor agreements before assuming silence is permitted"
        ]
      },
      {
        type: "h",
        text: "What the notice contains"
      },
      {
        type: "ol",
        items: [
          "Old and new name, or old and new address, with the effective date",
          "The constitution — proprietor, partners, LLP or company — and that the business continues with the same rights and obligations",
          "A statement that debts, contracts and liabilities continue under the new identity unchanged",
          "An address for objections or claims, with a reasonable window — fourteen days is customary",
          "Publication in one English daily and one local-language paper where the business operates"
        ]
      },
      {
        type: "h",
        text: "The registrations that follow"
      },
      {
        type: "table",
        head: [
          "Registration",
          "Action"
        ],
        rows: [
          [
            "GST",
            "Amendment of core or non-core fields within the prescribed window — name and address are core fields"
          ],
          [
            "Shops & Establishments",
            "Amendment application to the local authority with the notice and resolution"
          ],
          [
            "Udyam / MSME",
            "Self-update on the portal"
          ],
          [
            "Bank accounts",
            "Board or partner resolution plus the published notice; fresh signatory lists if signatories changed"
          ],
          [
            "Trade licences, FSSAI, professional tax",
            "Individual amendment applications citing the notice"
          ]
        ]
      },
      {
        type: "h",
        text: "Constitution-specific notes"
      },
      {
        type: "p",
        text: "For a partnership, a rename or reconstitution is governed by the deed and the Partnership Act — inform the Registrar of Firms where registered, and remember that dissolution is a different route with its own decisive notice requirement, covered in our dissolution guide. For an LLP, name changes run through the MCA with LLP Form 5 and the agreement amendment; publication supports but does not replace the filing. For a company, the MCA route and the advertisement requirement are their own subject — our company name-change guide covers them. The proprietorship is the free case: publish, amend GST and bank, and keep the trail."
      },
      {
        type: "h",
        text: "Keep the chain of identity"
      },
      {
        type: "p",
        text: "The notice plus the amendment certificates is your proof that old-name contracts bind the new-name entity. Without it, a debtor can argue they never contracted with you, and a creditor can argue they never agreed to novate. State the continuity explicitly in the notice and in every intimation to counterparties. Keep full newspaper pages and a permanent dated record; the chain of identity is exactly the kind of evidence that is needed years later and lost with paper."
      },
      {
        type: "note",
        text: "Check your loan covenants before renaming. Many facility agreements require lender consent for a name or constitution change, and publishing first does not cure a covenant breach — obtain the consent, then publish, then amend."
      }
    ],
    faq: [
      {
        question: "Is publication mandatory for a proprietorship rename?",
        answer: "Not by statute in most cases, but banks, GST and counterparties effectively require the paper trail. Publication is the cheapest universal proof."
      },
      {
        question: "Does renaming transfer the liabilities?",
        answer: "No — the business continues. The notice states exactly that, which is why creditors must see it; a rename is not a novation and not an escape."
      },
      {
        question: "How long do the registration amendments take?",
        answer: "GST amendments typically complete in days to a couple of weeks; bank and licence updates vary. Publish first, then run the amendments in parallel with the notice as the common reference."
      }
    ]
  },
  {
    slug: "partnership-dissolution-public-notice",
    title: "Partnership dissolution: why public notice decides your liability",
    description: "Section 45 of the Partnership Act keeps partners liable after dissolution until public notice. What to publish, where, and the registrar step people miss.",
    date: "2026-11-02",
    author: "The Notice Desk",
    section: "Business & Compliance",
    blocks: [
      {
        type: "p",
        text: "Dissolving a partnership is easy to do internally and easy to do dangerously. Under Section 45 of the Indian Partnership Act, 1932, partners remain liable to third parties for acts done after dissolution until public notice is given. The deed ends the partnership; the notice ends the liability. This guide covers the liability trap, the mode of notice the Act prescribes, the registrar step people miss, and the retired-partner case that follows the same rule."
      },
      {
        type: "h",
        text: "The liability trap"
      },
      {
        type: "p",
        text: "A former partner can keep binding the firm — orders, loans, guarantees, receipts — and every partner answers for it, until the world is notified. Internal deeds, quiet bank closures and changed letterheads do not stop this. Third parties who dealt with the firm and never saw notice are protected by the Act; their reliance is exactly what Section 45 preserves. Publication is the only act that ends the exposure, and every day between dissolution and notice is a day of open-ended liability."
      },
      {
        type: "h",
        text: "What to publish"
      },
      {
        type: "ol",
        items: [
          "The firm name, constitution and registered address, and the names of the partners",
          "The fact and date of dissolution",
          "That the erstwhile partners no longer act for the firm, and no partner may bind it or receive payments on its behalf",
          "Where claims and debts should be addressed during winding up, with a contact and a window for claims"
        ]
      },
      {
        type: "h",
        text: "Where to publish: the Act's mode"
      },
      {
        type: "p",
        text: "The Act's mode of public notice for dissolution includes publication in the Official Gazette and in at least one vernacular newspaper circulating in the district where the firm carries on business, together with communication to the Registrar of Firms where the firm is registered. Do all three. Skipping the registrar entry is the classic error — the register is where a searching creditor looks, and an unregistered dissolution invites exactly the reliance the Act protects. Where the firm is unregistered, the Gazette and newspaper steps carry the whole weight; do them with extra care."
      },
      {
        type: "h",
        text: "The full sequence"
      },
      {
        type: "table",
        head: [
          "Step",
          "Purpose"
        ],
        rows: [
          [
            "Deed of dissolution",
            "Ends the partnership internally; settles accounts"
          ],
          [
            "Public notice — Gazette plus vernacular newspaper",
            "Ends liability to third parties under Section 45"
          ],
          [
            "Registrar of Firms intimation",
            "Updates the official register where registered"
          ],
          [
            "GST surrender, bank closure, licence cancellations",
            "Completes the statutory winding up"
          ],
          [
            "Asset settlement and final accounts",
            "Closes the partners' internal obligations"
          ]
        ]
      },
      {
        type: "h",
        text: "Retired partners: the same rule"
      },
      {
        type: "p",
        text: "A retiring partner keeps liability for the firm's acts until public notice of the retirement, on the same logic. If you are leaving a firm rather than closing it, publish your retirement with the same care — Gazette, newspaper, registrar — and obtain the continuing partners' acknowledgment. A quiet retirement deed between partners protects nothing against a third party who never heard of it. The notice is the retirement, as far as the world is concerned."
      },
      {
        type: "h",
        text: "Winding up after notice"
      },
      {
        type: "p",
        text: "Notice ends future liability; it does not end existing obligations. Settle debts, collect receivables, distribute surplus per the deed, surrender registrations and close accounts — in that order, with the dissolution deed and notice referenced throughout. Keep the full newspaper pages, the Gazette copy and the registrar acknowledgment as one permanent bundle; dissolution disputes surface years later, and the notice date is the fact every dispute turns on."
      },
      {
        type: "note",
        text: "If dissolution is contested — a partner refuses to sign — the route is a suit for dissolution under the Act's grounds, and the court's decree dissolves. Publish notice of the decree promptly on the same mode; the liability rule does not wait for the partners to agree."
      }
    ],
    faq: [
      {
        question: "Does a dissolution deed alone protect me?",
        answer: "No. Section 45 keeps liability alive for third-party acts until public notice. The deed and the notice are different instruments doing different jobs."
      },
      {
        question: "How soon should we publish?",
        answer: "Immediately on dissolution — liability runs until notice, so every day of delay is exposure. Prepare the notice text before signing the deed."
      },
      {
        question: "Is the Gazette step really necessary?",
        answer: "The Act's mode includes it; skipping it weakens the notice against a creditor who searched the register and Gazette. Do all three steps — the cost is trivial against the liability."
      }
    ]
  },
  {
    slug: "company-name-change-mca-public-notice",
    title: "Company name change: MCA approval versus public notice",
    description: "The RUN/SPICe+ route, when newspaper advertisement inviting objections is required, and the certificate that actually changes the name.",
    date: "2026-09-22",
    author: "The Notice Desk",
    section: "Business & Compliance",
    blocks: [
      {
        type: "p",
        text: "Changing a company's name is a two-track process: the Ministry of Corporate Affairs approves it, and — in many cases — the public is invited to object through newspaper advertisement before approval. Confusing the tracks is why applications get returned and why names get approved and then challenged. This guide covers both tracks, the certificate that actually changes the name, and the updates that follow."
      },
      {
        type: "h",
        text: "The MCA track"
      },
      {
        type: "ol",
        items: [
          "Board resolution proposing the change, followed by a shareholder special resolution — the Companies Act requires member approval for a name change",
          "Name reservation through the MCA portal — RUN or SPICe+ Part B as applicable — checking availability against existing companies and trademarks",
          "File the change application with the resolutions, the altered memorandum and the prescribed forms",
          "Receive the fresh certificate of incorporation — the name changes only on this certificate, not on the resolution date and not on the advertisement date"
        ]
      },
      {
        type: "h",
        text: "The public notice track"
      },
      {
        type: "p",
        text: "Name-change guidelines have required advertisement inviting objections — typically in one English and one vernacular newspaper where the registered office sits — giving a window, commonly 21 to 30 days as directed, for objections to reach the Registrar. Whether it applies to your case depends on the reason for change and current directions; your company secretary confirms before filing. When required, the advertisement precedes approval, and the objections window must actually run — compressing it is a ground for later challenge."
      },
      {
        type: "h",
        text: "Who objects, and why"
      },
      {
        type: "p",
        text: "A trademark holder whose mark the new name approaches, a creditor fearing a phoenix operation, a competitor with a passing-off concern — these are the objectors the advertisement exists for. Answer objections through the Registrar with documents, not through counter-advertisements. If your new name approaches a registered trademark, clear it with the trademark registry first; MCA name availability and trademark rights are separate systems, and an MCA-approved name can still infringe."
      },
      {
        type: "h",
        text: "After the certificate"
      },
      {
        type: "table",
        head: [
          "Update",
          "With"
        ],
        rows: [
          [
            "PAN, TAN, GST",
            "Fresh certificate plus amendment applications"
          ],
          [
            "Bank accounts, licences, registrations",
            "Certificate, board resolution, published notice"
          ],
          [
            "Contracts, seals, signages",
            "Intimation to counterparties; the old name binds via the certificate trail"
          ],
          [
            "Trademark and domain portfolio",
            "Align or record the change; the company's identity continues"
          ]
        ]
      },
      {
        type: "h",
        text: "The company continues"
      },
      {
        type: "p",
        text: "The CIN stays; only the name changes. All rights, obligations, contracts and pending proceedings survive the rename — a name change is not a novation and not an escape from liability. State this in every intimation, and keep the certificate with the published notice as one record. Counterparties who ask \"is this the same company?\" are answered by the certificate, which recites the old name and the new."
      },
      {
        type: "note",
        text: "Do not print new signages, stationery or packaging before the certificate issues. The resolution is authority to apply, not authority to trade under the new name; trading under an unapproved name creates contract and compliance problems that cost more than the wait."
      }
    ],
    faq: [
      {
        question: "Is newspaper advertisement always required?",
        answer: "Not always — it depends on the grounds for change and current MCA directions. Confirm with your company secretary before filing; when required, it must precede approval and the window must run."
      },
      {
        question: "Does the name change create a new company?",
        answer: "No. The CIN stays; only the name changes. All liabilities, contracts and proceedings continue unchanged."
      },
      {
        question: "Can MCA reject a name after reservation?",
        answer: "Yes — reservations can be withdrawn on objection or on discovery of a conflict, including trademark conflicts. Clear trademark availability before investing in the new identity."
      }
    ]
  },
  {
    slug: "lost-share-certificates-duplicate",
    title: "Lost share certificates: the public notice before duplicates",
    description: "The company/RTA intimation, stop-transfer, police report, newspaper notice inviting objections, and the indemnity bond — the sequence companies actually require.",
    date: "2026-09-10",
    author: "The Notice Desk",
    section: "Business & Compliance",
    blocks: [
      {
        type: "p",
        text: "Physical share certificates still exist in millions of folios, and losing them does not lose the shares — the register of members is the truth. But companies will not issue duplicates without a public notice inviting objections, and the process is stricter than most people expect. This guide covers the sequence, the stop-transfer that protects you meanwhile, the indemnity bond, and the demat conversion that ends the problem permanently."
      },
      {
        type: "h",
        text: "The standard sequence"
      },
      {
        type: "ol",
        items: [
          "Intimate the company or its Registrar & Transfer Agent immediately — in writing, with the folio and certificate numbers — and request a stop-transfer on the folio. This is the first call, not the police station.",
          "File a police lost report; keep the acknowledgement.",
          "Publish a newspaper notice stating the certificate numbers, distinctive numbers, folio and holder, inviting objections within the stated window — commonly 14 to 15 days. Keep the full page.",
          "Submit the duplicate application with the report, full clipping, affidavit and the indemnity bond the company prescribes, on the prescribed stamp paper.",
          "Receive the duplicate — marked as such — or, increasingly, a letter of confirmation for demat credit, with the stop-transfer lifted."
        ]
      },
      {
        type: "h",
        text: "The stop-transfer is the real protection"
      },
      {
        type: "p",
        text: "Between loss and duplicate, the stop-transfer is the only thing standing between a found certificate and a fraudulent transfer. It flags the folio so no transfer registers without the RTA contacting you. Keep the acknowledgment; if a transfer attempt arrives, the RTA will hold it and notify you — which is exactly how lost-certificate fraud is caught. Without the stop-transfer, a found certificate with a forged transfer deed can move the shares before you finish the newspaper notice."
      },
      {
        type: "h",
        text: "The indemnity bond"
      },
      {
        type: "p",
        text: "Companies require an indemnity on stamp paper, sometimes with a surety, protecting them if the original resurfaces in someone else's hands and they suffer loss. The value scales with the holding — read it, and ask your bank about surety requirements early, because arranging a surety is the slowest step for large holdings. The stamp duty varies by state; budget it. The bond is normal, not an accusation; every duplicate issue in the country runs on one."
      },
      {
        type: "h",
        text: "Demat is the real fix"
      },
      {
        type: "ul",
        items: [
          "Once the duplicate or letter of confirmation issues, dematerialise the holding — the loss problem ends permanently",
          "Many companies now issue duplicates only in demat form via a letter of confirmation, per SEBI's direction",
          "SEBI's service standards for duplicate issue and transmission give you timelines to cite if the RTA drags — typically weeks, not months"
        ]
      },
      {
        type: "h",
        text: "If the holder has died"
      },
      {
        type: "p",
        text: "Transmission comes first — legal heir evidence, the succession route, the company's transmission form — then the duplicate or demat request by the registered heir. Our legal-heir notice guide covers the claim-publication step that banks and RTAs sometimes ask for alongside transmission. Do not apply for a duplicate in the deceased holder's name; the RTA will return it, and the weeks lost are avoidable."
      },
      {
        type: "note",
        text: "Keep the stop-transfer acknowledgment, the report, the full clipping and the bond as one permanent bundle. If the original ever resurfaces — in an old file, in a fraudster's hands — the bundle is the dated story that resolves it in your favour."
      }
    ],
    faq: [
      {
        question: "Can shares be transferred with a lost certificate?",
        answer: "Not without the duplicate or transmission process — and the stop-transfer blocks it meanwhile. That protection is why you intimate the RTA first."
      },
      {
        question: "How long do duplicates take?",
        answer: "Weeks to a few months depending on the RTA and the objection window; SEBI service standards give you a citable timeline. Demat conversion after issue prevents a repeat."
      },
      {
        question: "Is the surety always required?",
        answer: "Not always — it scales with holding value and company policy. Ask the RTA for the exact bond format and surety requirement before arranging anything."
      }
    ]
  },
  {
    slug: "legal-heir-public-notice-succession",
    title: "Legal heir notices and succession: publishing claims and objections",
    description: "When banks, registrars and courts ask for a published notice, what it says, and how it fits with heirship and succession certificates.",
    date: "2026-10-02",
    author: "The Notice Desk",
    section: "Family & Estates",
    blocks: [
      {
        type: "p",
        text: "After a death, institutions want two things: who the heirs are, and proof that nobody else objects. Certificates answer the first; a published notice answers the second. Knowing when each is asked — and drafting the notice so it actually protects the release — saves months of counter-visits at the worst time of a family's life. This guide covers the certificate landscape, the notice, and the sequence."
      },
      {
        type: "h",
        text: "The certificate landscape"
      },
      {
        type: "table",
        head: [
          "Document",
          "Issued by",
          "Typical use"
        ],
        rows: [
          [
            "Legal heir certificate",
            "Tehsildar or revenue authority",
            "Utilities, mutation, small claims, family pension"
          ],
          [
            "Succession certificate",
            "Civil court, under the Indian Succession Act",
            "Debts, securities, larger bank balances"
          ],
          [
            "Surviving member certificate",
            "Revenue authority",
            "Family pension, some state schemes"
          ],
          [
            "Registered will plus probate where required",
            "Testator; court for probate",
            "Assets passing by will rather than intestacy"
          ]
        ]
      },
      {
        type: "h",
        text: "When publication is asked"
      },
      {
        type: "ul",
        items: [
          "Banks releasing balances without a nominee, above their internal threshold — publication plus indemnity is the common package",
          "Mutations where the heir list is contested or incomplete, and the revenue authority directs notice",
          "Employers and insurers settling claims with competing claimants",
          "Courts directing notice before granting succession — objections must be invited publicly, and the citation is served by publication as well as on named parties"
        ]
      },
      {
        type: "h",
        text: "What the notice says"
      },
      {
        type: "ol",
        items: [
          "The deceased's name, date of death and last address, exactly as in the death certificate",
          "The claimed heirs and their relationship, matching the heirship application",
          "The asset or claim concerned — folio, account number, property particulars — without disclosing more than needed",
          "An invitation for objections within a stated window, commonly 15 to 30 days, with an address for replies",
          "The application reference — succession case number or heirship application number — so objections route to the right forum"
        ]
      },
      {
        type: "h",
        text: "The sequence that works"
      },
      {
        type: "p",
        text: "Apply for the heirship or succession route first; publish when the institution or court asks, referencing the application. Keep full newspaper pages with the date visible, and a permanent dated record — succession disputes surface years later, and the notice is your timeline anchor. Where a bank asks for publication plus indemnity, negotiate the package as one: the notice window, the bond format and the release should be agreed together, not sequentially, or you will run the window twice."
      },
      {
        type: "h",
        text: "When someone objects"
      },
      {
        type: "p",
        text: "An objection pauses the release and routes the parties to the civil court — that is the notice working as designed. Better a pause now than a fraud claim later, and better for the institution too, which is why they ask. Answer objections with documents — the heirship evidence, the will, the family tree — through the forum the notice names. Do not negotiate around an objector privately while the notice window runs; the record should show the objection and its resolution."
      },
      {
        type: "note",
        text: "A notice does not create heirship — personal law and the certificates do. Publication invites objections and evidences good faith; it never substitutes for the legal route. And a nominee is not an heir: nomination routes the payment, but the heirs' rights under personal law survive it."
      }
    ],
    faq: [
      {
        question: "Do banks always require a newspaper notice?",
        answer: "Not always — nominee registrations and small balances usually skip it. Without a nominee, above thresholds, many banks ask for publication plus indemnity; ask for their exact package early."
      },
      {
        question: "What if someone objects to the notice?",
        answer: "The institution pauses and the parties go to the civil court. That is the notice working as designed — better a pause than a later fraud claim."
      },
      {
        question: "Is a succession certificate needed for property?",
        answer: "Usually not — property passes by heirship, will or mutation routes; the succession certificate is for debts and securities. Take advice on which route your asset mix needs."
      }
    ]
  },
  {
    slug: "disownment-notice-what-it-can-do",
    title: "Disownment notices: what they can and cannot do under Indian law",
    description: "The newspaper disownment ad is everywhere — and widely misunderstood. Its real evidentiary value, and the obligations it can never cancel.",
    date: "2026-12-08",
    author: "The Notice Desk",
    section: "Family & Estates",
    blocks: [
      {
        type: "p",
        text: "\"I disown my son X from all my properties and debts.\" The advertisement runs in every Indian daily — and almost everything people believe about it is wrong. A disownment notice is a statement, not a severance. It cannot cut birthrights, cancel maintenance or rewrite succession. What it can do is narrower, real, and worth understanding before you pay for it — or rely on it. This guide separates the two."
      },
      {
        type: "h",
        text: "What it cannot do"
      },
      {
        type: "ul",
        items: [
          "It cannot cut a coparcener's birthright in ancestral property — that share exists by law, not by your consent, and no advertisement touches it",
          "It cannot cancel maintenance obligations owed under law to a spouse, children or parents",
          "It cannot override intestate succession — if you die without a will, personal law distributes your estate regardless of the ad",
          "It cannot dissolve a marriage, an adoption or any legal relationship",
          "It cannot, by itself, disinherit anyone from self-acquired property — that takes a will"
        ]
      },
      {
        type: "h",
        text: "What it can do"
      },
      {
        type: "p",
        text: "It publicly records that you are severing dealings: that the named person no longer acts for you or your business, that you will not honour debts they incur, and that third parties should not rely on their apparent authority. As dated evidence of intent and of warning to the world, it has real value — a creditor who lent to your adult son after your published notice cannot honestly claim they believed he acted for you. It also dates the estrangement, which matters in later disputes about authority, reliance and family arrangements."
      },
      {
        type: "h",
        text: "The instruments that actually work"
      },
      {
        type: "table",
        head: [
          "Goal",
          "Real instrument"
        ],
        rows: [
          [
            "Exclude from self-acquired property",
            "A registered will — the notice only announces it"
          ],
          [
            "End business authority",
            "Dissolution or retirement notice plus revocation of authority"
          ],
          [
            "Protect against their debts",
            "The published notice — this is its true use"
          ],
          [
            "End a marriage",
            "Divorce through the court"
          ],
          [
            "Record a family settlement",
            "A registered settlement deed, not an advertisement"
          ]
        ]
      },
      {
        type: "h",
        text: "If you publish one"
      },
      {
        type: "ol",
        items: [
          "State facts: the relationship, that dealings are severed, that you are not liable for their future debts, and the effective date",
          "Avoid accusations — defamation liability applies to newspaper ads too, and \"he is a criminal\" is a suit, not a notice",
          "Pair it with the instrument that does the work: the will, the dissolution deed, the revocation of power of attorney",
          "Keep full pages and a permanent dated record — the notice's value is its date, and the date must survive"
        ]
      },
      {
        type: "h",
        text: "The maintenance direction people forget"
      },
      {
        type: "p",
        text: "Parents cannot contract out of their own right to maintenance from children under the Maintenance and Welfare of Parents and Senior Citizens Act, 2007 — the law protects both directions. A disownment notice does not extinguish a parent's claim to maintenance, and it does not extinguish a child's or spouse's claim against the parent either. Tribunals under the Act have repeatedly looked past newspaper advertisements to the statutory duty. If maintenance is the real question, the tribunal is the forum, not the classifieds."
      },
      {
        type: "h",
        text: "The will is the missing half"
      },
      {
        type: "p",
        text: "Most disownment ads are really about property, and property is governed by the will — or its absence. If you intend to exclude a child from self-acquired property, execute a registered will saying so; the notice then announces an accomplished legal fact instead of pretending to create one. Ancestral property remains beyond both the will and the notice for the coparcenary share. A lawyer's hour spent on the will is worth more than a decade of advertisements."
      },
      {
        type: "note",
        text: "If the estrangement involves an adult child's debts or business conduct, the notice is genuinely useful — publish it, revoke any authority in writing, and inform your bank and business counterparties directly. Publication plus direct intimation is the complete protection; publication alone is half of it."
      }
    ],
    faq: [
      {
        question: "Can I disinherit a son from ancestral property with a notice?",
        answer: "No. Coparcenary rights in ancestral property cannot be cancelled by advertisement. Self-acquired property is excluded by will, not by notice."
      },
      {
        question: "Is a disownment notice legally required for anything?",
        answer: "No statute requires it. Its value is evidentiary — warning third parties and dating your intent. The underlying legal acts do the real work."
      },
      {
        question: "Does it end my maintenance obligations?",
        answer: "No. Statutory maintenance duties survive the advertisement in both directions; tribunals look past the notice to the duty."
      },
      {
        question: "Should I publish before or after making the will?",
        answer: "After. The notice should announce an accomplished legal fact — the will — not pretend to create one. Register the will, then publish if publication serves a purpose."
      }
    ]
  },
  {
    slug: "newspaper-notice-vs-digital-public-notice",
    title: "Newspaper notice vs digital public notice: what is legally valid in 2026",
    description: "Where statutes still require print, what a permanent digital record adds, and how to use both without fooling yourself about either.",
    date: "2026-12-20",
    author: "The Notice Desk",
    section: "The Registry",
    blocks: [
      {
        type: "p",
        text: "Search \"public notice online\" and you will find services implying a web posting replaces the newspaper. It does not — not today. But the digital record is not useless either; it is the archive the newspaper never gave you. The honest position is a division of labour, and knowing it protects you from both overpaying for print you do not need and under-proving with a link where a clipping is required. This guide draws the line precisely."
      },
      {
        type: "h",
        text: "Where print is still the law"
      },
      {
        type: "ul",
        items: [
          "Statutes and rules that specify \"newspaper\" or \"Official Gazette\" — name-change Gazette rules, the Partnership Act's notice mode, many court-directed notices",
          "Court orders and sale proclamations that name the edition, language or circulation",
          "Authorities whose checklists demand full-page clippings — passport offices, registrars, banks, universities",
          "Any route where the prescribing instrument says print; the instrument governs, not the convenience"
        ]
      },
      {
        type: "p",
        text: "In these cases the newspaper publication is the legal act. A digital copy of it is evidence of the act — not a substitute for it. Anyone selling you an online-only notice for a statutory route is selling you a document that will fail at the counter, and the failure will cost more than the print would have."
      },
      {
        type: "h",
        text: "What the digital record adds"
      },
      {
        type: "table",
        head: [
          "Newspaper alone",
          "With a permanent digital record"
        ],
        rows: [
          [
            "One edition, one day",
            "A stable link that outlives the edition"
          ],
          [
            "Clippings fade, tear, move house",
            "Readable copy, dated, retrievable for decades"
          ],
          [
            "One language",
            "Readable in ten Indian languages"
          ],
          [
            "Found by luck or archive visit",
            "Found by search, by anyone with the link"
          ],
          [
            "Correction means re-booking and re-paying",
            "Correction appended to the same record"
          ],
          [
            "Proof depends on your filing cabinet",
            "Proof depends on a permalink"
          ]
        ]
      },
      {
        type: "h",
        text: "The evidence-law layer"
      },
      {
        type: "p",
        text: "Electronic records are admissible under the Information Technology Act and the evidence law, with the certification requirements for computer-generated records. A permanent digital record of a notice — with its date, original text and any corrections preserved — is a clean electronic record; the newspaper clipping remains the artefact of the statutory act where print was required. The two together are stronger than either: the clipping proves the act, the digital record proves the act survives and is findable. Courts increasingly accept links to permanent records as supporting evidence; none accepts a link instead of a required clipping."
      },
      {
        type: "h",
        text: "The working combination"
      },
      {
        type: "ol",
        items: [
          "Publish in print wherever the statute, court or checklist requires it — the legal act",
          "Keep the full-page clipping, masthead date visible — the artefact",
          "Record the same notice permanently online with its date, so the proof is shareable and searchable — the archive",
          "Cite both: the clipping for the authority, the link for everyone else, forever"
        ]
      },
      {
        type: "h",
        text: "Where no route is prescribed"
      },
      {
        type: "p",
        text: "Some notices have no statutory route at all — a private claim caution, a business intimation, a family statement. There, a dated permanent record is strong evidence on its own, and print is optional belt-and-braces. The mistake is assuming the optional case is the general case. Check the prescribing instrument first; when it is silent, the permanent digital record carries real weight, and when it speaks, it governs."
      },
      {
        type: "h",
        text: "Where this is going"
      },
      {
        type: "p",
        text: "Public records are moving online across Indian government services — Gazette itself is digital, registries are digital, DigiLocker is the default proof for a generation. Digital publication is the direction of travel, and when statutes catch up, the permanent digital record becomes the primary one. Until then, treat it as the archive that makes your print publication findable — which is exactly what Legal Notice Board is built to be: permanent, searchable, readable in ten languages, with corrections on the same record."
      },
      {
        type: "note",
        text: "This is our own legal position, stated plainly: Legal Notice Board does not replace a statutory newspaper requirement today. It keeps the record permanent, searchable and readable — alongside print, and ready for what comes next. Any service telling you otherwise is selling you a failure at the counter."
      }
    ],
    faq: [
      {
        question: "Is an online-only public notice valid in India?",
        answer: "Where a statute or order specifies newspaper or Gazette, no — the print publication is the legal act. Where no route is specified, a dated permanent record is strong evidence; take advice for contested matters."
      },
      {
        question: "Why keep a digital record of a print notice?",
        answer: "Because the clipping is the proof you will need in ten years, and paper fails. A permanent, dated, searchable record with the original text preserved is the archive the newspaper never gave you."
      },
      {
        question: "Will courts accept a permalink?",
        answer: "As supporting evidence, increasingly yes — with the certification requirements for electronic records. Instead of a required clipping, no. Carry both."
      }
    ]
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
