export type JournalCategoryKey = "identity" | "property" | "lost" | "business" | "family" | "registry";

export const JOURNAL_CATEGORIES: Record<JournalCategoryKey, { name: string; colorVar: string }> = {
  identity: { name: "Name & Identity", colorVar: "var(--c-identity)" },
  property: { name: "Property & Title", colorVar: "var(--c-property)" },
  lost: { name: "Lost Documents", colorVar: "var(--c-lost)" },
  business: { name: "Business & Compliance", colorVar: "var(--c-business)" },
  family: { name: "Family & Estates", colorVar: "var(--c-family)" },
  registry: { name: "The Registry", colorVar: "var(--c-registry)" },
};

export type JournalMeta = {
  number: number;
  category: JournalCategoryKey;
  keywords: string;
  illustrationAlt: string;
};

export const JOURNAL_META: Record<string, JournalMeta> = {
  "name-change-gazette-notification-india": {
    number: 1,
    category: "identity",
    keywords: "name change gazette notification India",
    illustrationAlt: "An open gazette, a signing pen and a red approval stamp beside an identity card.",
  },
  "name-change-after-marriage-india": {
    number: 2,
    category: "identity",
    keywords: "name change after marriage India",
    illustrationAlt: "Two interlocked rings on a passport booklet with an approval stamp and marigold.",
  },
  "name-change-after-divorce-maiden-name": {
    number: 3,
    category: "identity",
    keywords: "name change after divorce India",
    illustrationAlt: "A faded identity card and a crisp new one joined by red thread, a ring set aside.",
  },
  "name-date-of-birth-correction-gazette": {
    number: 4,
    category: "identity",
    keywords: "name correction gazette date of birth correction",
    illustrationAlt: "A typed record with one line struck through in red and rewritten above, a correction stamp.",
  },
  "child-name-change-school-aadhaar": {
    number: 5,
    category: "identity",
    keywords: "child name change India school records",
    illustrationAlt: "A school notebook with a red handprint, a fresh identity card, crayon beside a stamp.",
  },
  "public-notice-before-buying-property": {
    number: 6,
    category: "property",
    keywords: "public notice property purchase India",
    illustrationAlt: "A house blueprint under a magnifying glass beside a newspaper with a red seal.",
  },
  "lost-property-documents-procedure": {
    number: 7,
    category: "property",
    keywords: "lost property papers procedure India",
    illustrationAlt: "An empty folder, a house key, a dashed outline of a missing deed, a magnifier over a newspaper.",
  },
  "property-dispute-public-notice": {
    number: 8,
    category: "property",
    keywords: "property dispute public notice India",
    illustrationAlt: "Two figures reaching toward a house model with a balance scale and a red boundary line.",
  },
  "ancestral-property-public-notice": {
    number: 9,
    category: "property",
    keywords: "ancestral property notice coparcenary rights",
    illustrationAlt: "A family tree above a house with one branch traced in red and an approval stamp.",
  },
  "lost-passport-india-reissue": {
    number: 10,
    category: "lost",
    keywords: "lost passport public notice reissue India",
    illustrationAlt: "A passport with a dashed missing page, a boarding pass and a red report stamp.",
  },
  "lost-degree-certificate-duplicate": {
    number: 11,
    category: "lost",
    keywords: "lost degree certificate duplicate university",
    illustrationAlt: "A graduation cap beside a dashed diploma scroll, a university silhouette and a red seal.",
  },
  "lost-sale-deed-certified-copy": {
    number: 12,
    category: "lost",
    keywords: "lost sale deed certified copy India",
    illustrationAlt: "A folded deed with a torn corner, a house key, a surveyor's chain and red reconstruction arrows.",
  },
  "lost-rc-driving-licence-replacement": {
    number: 13,
    category: "lost",
    keywords: "lost RC book duplicate driving licence",
    illustrationAlt: "A car silhouette, a dashed licence card, a steering wheel and red replacement arrows.",
  },
  "business-name-address-change-notice": {
    number: 14,
    category: "business",
    keywords: "business name change public notice India",
    illustrationAlt: "A storefront with its signboard being swapped by a figure on a ladder, a red stamp beside.",
  },
  "partnership-dissolution-public-notice": {
    number: 15,
    category: "business",
    keywords: "partnership dissolution public notice section 45",
    illustrationAlt: "Two figures parting over an open ledger with a small red megaphone announcing.",
  },
  "company-name-change-mca-public-notice": {
    number: 16,
    category: "business",
    keywords: "company name change public notice MCA",
    illustrationAlt: "An office building with a blank nameplate being replaced, blue approval and red notice arrows.",
  },
  "lost-share-certificates-duplicate": {
    number: 17,
    category: "business",
    keywords: "lost share certificate public notice duplicate",
    illustrationAlt: "Share certificate sheets with one dashed missing sheet, a divided coin and a red seal.",
  },
  "legal-heir-public-notice-succession": {
    number: 18,
    category: "family",
    keywords: "legal heir public notice succession India",
    illustrationAlt: "A family tree with one heir path highlighted in red leading to a sealed document, newspaper below.",
  },
  "disownment-notice-what-it-can-do": {
    number: 19,
    category: "family",
    keywords: "disownment notice newspaper India legal effect",
    illustrationAlt: "An open newspaper with a bold red rule down the middle, two distant silhouettes, a small gavel.",
  },
  "newspaper-notice-vs-digital-public-notice": {
    number: 20,
    category: "registry",
    keywords: "digital public notice valid India newspaper",
    illustrationAlt: "A folded newspaper and a tablet joined by red thread above a balance scale.",
  },
};

