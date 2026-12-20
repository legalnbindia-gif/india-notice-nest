export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO date
  author: string;
  paragraphs: string[];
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
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
