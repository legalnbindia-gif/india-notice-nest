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
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
