// Category and sub-category structure supplied by the Legal Notice Board team.
export const NOTICE_TAXONOMY = [
  {
    "name": "Property & Real Estate Notices",
    "subcategories": [
      "Sale / purchase of property – public notice",
      "Title verification / title investigation notice",
      "Objection or claim invitation relating to property",
      "Lost property documents (sale deed, title deed, agreement, etc.)",
      "Property ownership / possession-related public notice",
      "Mortgage, charge or encumbrance-related notice",
      "Development, redevelopment or society property notice",
      "Land acquisition / land use-related public notice",
      "Other property-related notice"
    ]
  },
  {
    "name": "Name, Identity & Personal Particulars",
    "subcategories": [
      "Change of name",
      "Change of surname",
      "Correction of name or spelling",
      "Change / correction of date of birth",
      "Change of address",
      "Change of religion or other personal particulars, where legally permitted",
      "Other personal-details notice"
    ]
  },
  {
    "name": "Lost, Misplaced & Duplicate Documents",
    "subcategories": [
      "Lost educational certificates / mark sheets",
      "Lost passport / identity documents",
      "Lost share certificates",
      "Lost bank documents / passbook / cheque book",
      "Lost insurance policy documents",
      "Lost vehicle registration certificate",
      "Lost property documents",
      "Lost other important documents",
      "Request for duplicate document / certificate"
    ]
  },
  {
    "name": "Family, Matrimonial & Succession Notices",
    "subcategories": [
      "Matrimonial public notice",
      "Divorce / dissolution-related public notice, where appropriate",
      "Inheritance / succession claim invitation",
      "Legal heir / surviving member notice",
      "Estate administration / claims against estate",
      "Partition / family property claim notice",
      "Adoption-related notice, where publication is legally appropriate",
      "Other family or succession-related notice"
    ]
  },
  {
    "name": "Business, Company & Partnership Notices",
    "subcategories": [
      "Company name change",
      "Change in registered office",
      "Change in constitution of partnership",
      "Retirement or admission of partner",
      "Dissolution of partnership",
      "Company / LLP closure or winding-up related notice",
      "Creditor claim invitation",
      "Share certificate loss / duplicate share certificate",
      "Transfer of business / ownership-related public notice",
      "Other business or corporate notice"
    ]
  },
  {
    "name": "Banking, Finance & Investment Notices",
    "subcategories": [
      "Lost financial instruments or documents",
      "Public notice inviting claims or objections",
      "Loan / security interest-related notice",
      "Recovery or repayment-related public notice",
      "Investor / shareholder claim notice",
      "Insurance policy-related notice",
      "Other banking or financial notice"
    ]
  },
  {
    "name": "Court, Tribunal & Legal Proceedings Notices",
    "subcategories": [
      "Court-directed publication",
      "Tribunal-directed publication",
      "Notice to defendants / respondents, where publication is ordered",
      "Claims and objections pursuant to court or tribunal direction",
      "Execution / insolvency proceeding-related publication",
      "Other court- or tribunal-related notice"
    ]
  },
  {
    "name": "Government, Public Authority & Statutory Notices",
    "subcategories": [
      "Government department notice",
      "Municipal / local authority notice",
      "Land or revenue authority notice",
      "Public objection / hearing notice",
      "Statutory notice inviting claims or objections",
      "Public consultation notice",
      "Other government or statutory notice"
    ]
  },
  {
    "name": "Education & Institutional Notices",
    "subcategories": [
      "Lost certificate / academic record",
      "Institutional public notice",
      "Trust / society / association-related notice",
      "Student or membership claim notice",
      "Other education or institutional notice"
    ]
  },
  {
    "name": "Employment & Professional Notices",
    "subcategories": [
      "Public notice relating to employee separation or claims",
      "Professional practice / firm constitution change",
      "Retirement or change of office-bearer",
      "Membership or credential-related public notice",
      "Other employment or professional notice"
    ]
  },
  {
    "name": "Public Claims, Objections & General Notices",
    "subcategories": [
      "Notice inviting claims",
      "Notice inviting objections",
      "Public caution notice",
      "Notice of intended transaction",
      "Notice of change in ownership or control",
      "Notice to unknown claimants",
      "General public announcement with legal relevance",
      "Other legal notice"
    ]
  },
  {
    "name": "Insolvency, Liquidation & Creditor Notices",
    "subcategories": [
      "Invitation of claims from creditors",
      "Liquidation-related notice",
      "Insolvency proceeding-related publication",
      "Notice of appointment of liquidator / resolution professional",
      "Other insolvency or creditor notice"
    ]
  }
] as const;
export const TAXONOMY_GROUPS = NOTICE_TAXONOMY.map((g) => g.name);

const CATEGORY_GROUP: Record<string, string> = {
  "property-title": "Property & Real Estate Notices",
  "lost-documents": "Lost, Misplaced & Duplicate Documents",
  "court-dispute": "Court, Tribunal & Legal Proceedings Notices",
  "corporate-filings": "Business, Company & Partnership Notices",
  "change-of-name": "Name, Identity & Personal Particulars",
  "bank-auctions": "Banking, Finance & Investment Notices",
  "insolvency": "Insolvency, Liquidation & Creditor Notices",
  "succession-probate": "Family, Matrimonial & Succession Notices",
  "power-of-attorney": "Public Claims, Objections & General Notices",
};

export function subcategoriesForCategory(category: string): readonly string[] {
  const group = CATEGORY_GROUP[category];
  return NOTICE_TAXONOMY.find((g) => g.name === group)?.subcategories ?? [];
}
