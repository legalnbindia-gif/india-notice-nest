/**
 * Terms & Conditions and Privacy Policy for Raghavy Foundation.
 * Structured so the pages can render headings and lists properly.
 */
export type LegalBlock = { p?: string; ul?: string[] };

export type LegalSection = { heading: string; blocks: LegalBlock[] };

export type LegalDocument = {
  title: string;
  lastUpdated: string;
  intro: LegalBlock[];
  sections: LegalSection[];
  contact: { heading: string; lines: string[] };
};

const COVERED_SITES = [
  "Artsum India – www.artsum.in",
  "Libraryin – www.libraryin.com",
  "Legal Notice Board – www.legalnoticeboard.com",
  "Any related websites, online programmes, applications, activities or services operated by Raghavy Foundation.",
];

export const TERMS: LegalDocument = {
  title: "Terms & Conditions",
  lastUpdated: "20th Dec 2026",
  intro: [
    { p: "Welcome to Raghavy Foundation." },
    {
      p: "Raghavy Foundation is a Section 8 non-profit organisation working in education, creativity, arts, performing arts, culture and community development.",
    },
    {
      p: "These Terms & Conditions apply to the websites, platforms and services operated by Raghavy Foundation, including:",
      ul: COVERED_SITES,
    },
    {
      p: "By using our websites or services, you agree to these Terms & Conditions. If you do not agree with these terms, please do not use the relevant website or service.",
    },
  ],
  sections: [
    {
      heading: "1. About Our Services",
      blocks: [
        {
          p: "Raghavy Foundation provides educational, creative, artistic, cultural and community-focused content and services.",
        },
        {
          p: "Our platforms may include articles, books, learning materials, artwork, performing arts resources, educational resources, images, videos, activities, events, programmes and other content.",
        },
        { p: "The content may be intended for children, young people, parents, teachers, educators and adults." },
      ],
    },
    {
      heading: "2. Children and Young Users",
      blocks: [
        { p: "Our services may be used by children and young people." },
        {
          p: "Where a child provides personal information or where personal information of a child is collected, we will handle that information in accordance with applicable laws and appropriate child-safety and privacy requirements.",
        },
        {
          p: "Parents and legal guardians are encouraged to guide and supervise children’s use of online services.",
        },
        {
          p: "If a parent or guardian believes that a child has provided personal information to us without appropriate permission, they may contact us using the details provided below.",
        },
      ],
    },
    {
      heading: "3. Using Our Websites",
      blocks: [
        {
          p: "When using our websites and services, you must not:",
          ul: [
            "use our websites for unlawful purposes;",
            "attempt to damage, disrupt or interfere with our websites;",
            "misuse another person’s account or information;",
            "upload harmful, offensive, illegal or inappropriate material;",
            "copy or use our content commercially without permission;",
            "attempt to gain unauthorised access to our systems;",
            "use our services in a way that could harm children, young people or other users.",
          ],
        },
        {
          p: "We may restrict or suspend access where we reasonably believe that these Terms have been violated.",
        },
      ],
    },
    {
      heading: "4. Our Content",
      blocks: [
        {
          p: "Unless otherwise stated, the content published on our websites belongs to Raghavy Foundation or is used with permission from the relevant creator, author, artist, organisation or rights holder.",
        },
        {
          p: "Our content includes, among other things:",
          ul: [
            "text;",
            "books and educational material;",
            "photographs;",
            "artwork;",
            "illustrations;",
            "videos;",
            "performing arts content;",
            "graphics;",
            "logos;",
            "designs;",
            "audio;",
            "educational resources;",
            "other digital content.",
          ],
        },
        {
          p: "You may view and use our content for personal, educational and non-commercial purposes, where permitted.",
        },
        {
          p: "You must not reproduce, sell, distribute, modify or commercially use our content without our written permission or the permission of the relevant copyright owner.",
        },
      ],
    },
    {
      heading: "5. Content Submitted by Users",
      blocks: [
        {
          p: "If you submit photographs, artwork, videos, writing, comments, stories, notices or other material to us, you confirm that you have the right to submit that material.",
        },
        {
          p: "Where content is submitted by a child, parent, guardian, school, teacher or other authorised person, we may use it only for the purpose for which it was submitted and in accordance with our Privacy Policy and any permission provided.",
        },
        { p: "If you want us to remove content that you have submitted, please contact us." },
      ],
    },
    {
      heading: "6. Educational Information",
      blocks: [
        { p: "Our websites may provide educational and informational content." },
        {
          p: "We make reasonable efforts to keep our content useful and accurate. However, we cannot guarantee that every piece of information will always be complete, current or free from errors.",
        },
        {
          p: "Our content should not be treated as professional medical, legal, financial or other specialist advice unless specifically stated.",
        },
      ],
    },
    {
      heading: "7. Links to Other Websites",
      blocks: [
        { p: "Our websites may contain links to other websites or online services." },
        {
          p: "These websites are operated by third parties. Raghavy Foundation is not responsible for their content, security, privacy practices or services.",
        },
        {
          p: "We recommend that you read the terms and privacy policies of third-party websites before using them.",
        },
      ],
    },
    {
      heading: "8. Website Availability",
      blocks: [
        { p: "We try to keep our websites available and working properly." },
        {
          p: "However, websites may occasionally be unavailable because of maintenance, technical problems, internet issues, security concerns or other circumstances.",
        },
        {
          p: "We may change, update, suspend or discontinue any part of our websites or services when necessary.",
        },
      ],
    },
    {
      heading: "9. Payments",
      blocks: [
        {
          p: "Where our websites offer paid services, programmes, products or other activities, payment information may be processed through third-party payment providers.",
        },
        {
          p: "We do not ask users to share payment passwords, PINs, OTPs or other confidential banking information with us through email, messages or social media.",
        },
        {
          p: "Any applicable payment, refund or cancellation terms will be communicated at the relevant time.",
        },
      ],
    },
    {
      heading: "10. Publishing Notices",
      blocks: [
        {
          p: "Legal Notice Board allows you to submit legal public notices for review and publication in a permanent, searchable public record.",
        },
        {
          p: "Submitted notices are reviewed before publication. We may approve a notice, ask you to revise it, or reject it. Unpaid notices are not published.",
        },
        {
          p: "By submitting a notice you confirm that the information in it is true and accurate, that you are authorised to publish it, and that you have the right to use any text or image you attach. You remain responsible for the content of your notice.",
        },
        {
          p: "We may refuse or remove a notice that is unlawful, misleading, abusive or that infringes the rights of another person.",
        },
        {
          p: "Where a notice invites objections or claims, the objection period is stated in the notice and fixed when the notice is published.",
        },
      ],
    },
    {
      heading: "11. Fees, Payments and Refunds for Notices",
      blocks: [
        {
          p: "Fees for publishing a notice are shown in the posting process before you pay. They depend on the service you choose (for example, whether you attach a supporting image). Saving a draft is free.",
        },
        {
          p: "Payments are processed by third-party payment providers. We do not receive or store your card number, banking password, PIN or OTP.",
        },
        {
          p: "If a notice you paid for is rejected, the fee paid for that notice is refunded through the original payment provider. Refunds may take some days to appear depending on your bank.",
        },
        {
          p: "You can edit or delete a notice while it is a draft or until it has been paid for. Published notices cannot be edited or deleted.",
        },
      ],
    },
    {
      heading: "12. Public Nature of Published Notices",
      blocks: [
        {
          p: "Once a notice is published it forms part of a permanent public record and cannot be edited or deleted. Corrections and retractions must be submitted as separate notices linked to the original.",
        },
        {
          p: "The email address of your account is displayed publicly as the contact on notices you publish, together with any postal address you choose to provide. Your mobile number is used for verification and is not shown publicly.",
        },
        {
          p: "Please do not include information in a notice that you are not prepared to make public.",
        },
      ],
    },
    {
      heading: "13. Privacy",
      blocks: [
        { p: "Your privacy is important to us." },
        {
          p: "Please read our Raghavy Foundation Privacy Policy to understand how we collect, use, protect and manage personal information.",
        },
      ],
    },
    {
      heading: "14. Changes to These Terms",
      blocks: [
        { p: "We may update these Terms & Conditions from time to time." },
        { p: "When we make changes, we will update the “Last Updated” date on this page." },
        {
          p: "Your continued use of our websites after an update means that you accept the updated Terms, to the extent permitted by applicable law.",
        },
      ],
    },
    {
      heading: "15. Limitation of Liability",
      blocks: [
        {
          p: "To the extent permitted by law, we are not responsible for any loss arising from:",
          ul: [
            "temporary unavailability of our websites;",
            "technical problems outside our reasonable control;",
            "third-party websites or services;",
            "misuse of our websites by users; or",
            "reliance on information provided on our websites where such reliance is not appropriate.",
          ],
        },
        {
          p: "Nothing in these Terms limits any rights or protections that cannot legally be excluded.",
        },
      ],
    },
    {
      heading: "16. Intellectual Property Complaints",
      blocks: [
        {
          p: "If you believe that material published on our websites infringes your copyright or other intellectual property rights, please contact us.",
        },
        {
          p: "We will review genuine complaints and take appropriate action where necessary.",
        },
      ],
    },
    {
      heading: "17. Governing Law",
      blocks: [
        { p: "These Terms are governed by the laws of India." },
        {
          p: "Any legal matters relating to these Terms will be subject to the applicable courts and laws of India.",
        },
      ],
    },
  ],
  contact: {
    heading: "18. Contact Us",
    lines: [
      "If you have questions about these Terms & Conditions, our websites or our services, please contact:",
      "Raghavy Foundation",
      "Section 8 Company / Non-Profit Organisation",
      "Email: contact@raghavy.com",
      "Website: raghavy.com",
      "Address: Rajeshwar Gold, Harni Road, Vadodara-390022, India",
      "Artsum: www.artsum.in",
      "Libraryin: www.libraryin.com",
      "Legal Notice Board: www.legalnoticeboard.com",
    ],
  },
};

export const PRIVACY: LegalDocument = {
  title: "Privacy Policy",
  lastUpdated: "20th Dec 2026",
  intro: [
    { p: "Raghavy Foundation respects your privacy." },
    {
      p: "This Privacy Policy explains in simple language how we collect, use, store and protect information when you use our websites and services, including:",
      ul: COVERED_SITES,
    },
    {
      p: "Raghavy Foundation is a Section 8 non-profit organisation working in education, creativity, arts, performing arts, culture and community development.",
    },
    { p: "By using our websites or services, you acknowledge this Privacy Policy." },
  ],
  sections: [
    {
      heading: "1. Information We May Collect",
      blocks: [
        {
          ul: [
            "name;",
            "email address;",
            "phone number;",
            "username;",
            "age or date of birth where necessary;",
            "school, organisation or educational information where relevant;",
            "information you provide when registering for a programme or activity;",
            "photographs, artwork, videos, writing or other content that you choose to submit;",
            "messages or enquiries you send to us;",
            "payment or transaction information where applicable; and",
            "basic technical information about your device and use of our websites.",
          ],
        },
        { p: "We only seek information that is reasonably necessary for the relevant purpose." },
      ],
    },
    {
      heading: "2. Information We Store for Accounts and Notices",
      blocks: [
        {
          p: "When you create an account on Legal Notice Board we store your name, email address and a securely hashed version of your password. We never store your password in plain text.",
        },
        {
          p: "When you submit a notice we store its content (including any attached image), its status and review history, and translations generated for it.",
        },
        {
          p: "We also store session records that keep you signed in, payment records (amount, status and the gateway reference, never your card details) and the activity records needed to review and administer notices.",
        },
        {
          p: "Your mobile number is used for verification and is never shown publicly. Your email address is shown as the contact on notices you publish, together with any postal address you choose to provide.",
        },
        {
          p: "Basic visit statistics use a short one-way hash of technical request data (such as IP address and browser type). We do not keep the raw addresses, and the statistics cannot be used to identify you.",
        },
      ],
    },
    {
      heading: "3. Information About Children",
      blocks: [
        { p: "Artsum and Libraryin may be used by children and young people." },
        { p: "We take children’s privacy seriously." },
        {
          p: "Where we process personal information relating to a child, we will follow applicable Indian privacy and data protection requirements, including requirements relating to parental or lawful guardian consent where applicable.",
        },
        { p: "We do not intend to collect unnecessary personal information from children." },
        {
          p: "We do not ask children to provide sensitive personal information unless it is necessary for a specific and lawful purpose.",
        },
        {
          p: "Parents or legal guardians can contact us if they have questions about information relating to their child.",
        },
      ],
    },
    {
      heading: "4. How We Use Information",
      blocks: [
        {
          ul: [
            "provide our websites and services;",
            "create and manage user accounts;",
            "publish and review legal notices;",
            "provide educational, artistic and creative programmes;",
            "respond to questions and requests;",
            "register users for events or activities;",
            "communicate with parents, guardians, teachers, schools or users where appropriate;",
            "process payments;",
            "improve our websites and services;",
            "maintain website security;",
            "prevent misuse or fraud;",
            "meet legal and regulatory requirements; and",
            "carry out the educational, artistic, cultural and charitable activities of Raghavy Foundation.",
          ],
        },
        {
          p: "We will not use personal information for purposes that are unrelated to the reason it was collected unless permitted or required by law.",
        },
      ],
    },
    {
      heading: "5. Information We Receive From Parents, Guardians and Schools",
      blocks: [
        {
          p: "In some cases, a parent, guardian, teacher, school or organisation may provide information about a child or young person.",
        },
        {
          p: "We may use that information for the specific educational, creative, artistic, cultural or organisational purpose for which it was provided.",
        },
        {
          p: "Where required by applicable law, we will obtain the necessary consent or authorisation before processing a child’s personal information.",
        },
      ],
    },
    {
      heading: "6. Photographs, Artwork, Videos and Creative Work",
      blocks: [
        {
          p: "Artsum and Libraryin may involve children’s and adults’ photographs, artwork, videos, writing, performances or other creative work.",
        },
        {
          p: "We will seek appropriate permission before publicly using identifiable photographs, videos, performances or personal information of children where required.",
        },
        {
          p: "If you submit artwork, writing, photographs, videos, performances or other creative material to us, please make sure you have the necessary permission to submit it.",
        },
        {
          p: "If you want us to remove material that you have submitted or that relates to you or your child, please contact us.",
        },
      ],
    },
    {
      heading: "7. Cookies and Technical Information",
      blocks: [
        {
          p: "Our websites may use cookies or similar technologies to help the websites work properly and understand how visitors use them.",
        },
        { ul: ["browser type;", "device information;", "pages visited;", "approximate usage information; and", "website preferences."] },
        {
          p: "On Legal Notice Board we use one strictly necessary session cookie to keep you signed in. Your chosen reading language may be stored in your browser’s local storage. We do not use advertising cookies.",
        },
        {
          p: "We may use this information to improve website performance, security and user experience.",
        },
        {
          p: "Where required by law, we will provide appropriate choices or notices regarding cookies and similar technologies.",
        },
      ],
    },
    {
      heading: "8. Third-Party Services",
      blocks: [
        {
          p: "We rely on service providers for things such as:",
          ul: [
            "website hosting;",
            "email;",
            "database and cache services (for example MongoDB Atlas and Upstash);",
            "image hosting (for example Cloudinary);",
            "payment processing (for example Cashfree);",
            "website security;",
            "analytics;",
            "registration systems; and",
            "other technical services.",
          ],
        },
        {
          p: "These providers may process information on our behalf to provide their services.",
        },
        {
          p: "We expect service providers handling personal information for us to use appropriate security and confidentiality measures.",
        },
      ],
    },
    {
      heading: "9. Payments",
      blocks: [
        {
          p: "If you make a payment through our website, payment information may be processed by a third-party payment provider.",
        },
        {
          p: "We generally do not need to receive or store your full card number, banking password, PIN or OTP.",
        },
        {
          p: "Please do not send your banking password, OTP, PIN or similar confidential information to Raghavy Foundation by email, WhatsApp, social media or other messages.",
        },
      ],
    },
    {
      heading: "10. Sharing Personal Information",
      blocks: [
        { p: "We do not sell personal information." },
        {
          ul: [
            "with service providers who help us operate our websites and programmes;",
            "with parents or lawful guardians where appropriate;",
            "with schools or organisations where necessary for a programme or activity;",
            "where required by law or a lawful government authority;",
            "to protect the safety, security or rights of users, children or our organisation; or",
            "with professional advisers where necessary and permitted by law.",
          ],
        },
        { p: "We only seek to share information for legitimate and appropriate purposes." },
      ],
    },
    {
      heading: "11. Children’s Advertising and Tracking",
      blocks: [
        { p: "We are committed to protecting children online." },
        {
          p: "We do not intend to use children’s personal information for behavioural tracking or targeted advertising directed at children where prohibited by applicable law.",
        },
        { p: "We will take appropriate steps to protect children’s information and wellbeing." },
      ],
    },
    {
      heading: "12. Data Security",
      blocks: [
        {
          p: "We take reasonable steps to protect personal information against unauthorised access, loss, misuse, alteration or disclosure.",
        },
        { p: "However, no internet-based system can be guaranteed to be completely secure." },
        {
          p: "If we become aware of a personal data breach that requires notification under applicable law, we will take the steps required by law.",
        },
      ],
    },
    {
      heading: "13. How Long We Keep Information",
      blocks: [
        {
          p: "We keep personal information only for as long as reasonably necessary for the purpose for which it was collected, or for as long as required by law.",
        },
        {
          p: "When information is no longer required, we may delete it or securely dispose of it, subject to legal or legitimate record-keeping requirements.",
        },
        {
          p: "Published notices are part of a permanent public record and are kept accordingly.",
        },
      ],
    },
    {
      heading: "14. Your Rights",
      blocks: [
        {
          ul: [
            "ask what personal information we hold about you;",
            "request correction of inaccurate information;",
            "request deletion of information where applicable;",
            "withdraw consent where consent is the basis for processing;",
            "raise questions or complaints about our use of personal information; and",
            "exercise other rights available under applicable data protection law.",
          ],
        },
        {
          p: "For children’s information, parents or lawful guardians may exercise applicable rights on behalf of the child.",
        },
      ],
    },
    {
      heading: "15. Parents and Guardians",
      blocks: [
        {
          p: "If you are a parent or lawful guardian and have a question about your child’s information, or believe that we have collected information about your child incorrectly or without appropriate permission, please contact us.",
        },
        {
          p: "We will review the request and take appropriate action in accordance with applicable law.",
        },
      ],
    },
    {
      heading: "16. Changes to This Privacy Policy",
      blocks: [
        { p: "We may update this Privacy Policy from time to time." },
        {
          p: "The latest version will always be published on our website with the updated date.",
        },
        {
          p: "We encourage parents, guardians and users to review this page occasionally.",
        },
      ],
    },
  ],
  contact: {
    heading: "17. Contact Us",
    lines: [
      "If you have any questions, concerns, requests or complaints about privacy or personal information, please contact:",
      "Raghavy Foundation",
      "Section 8 Company / Non-Profit Organisation",
      "Email: contact@raghavy.com",
      "Website: raghavy.com",
      "Address: Rajeshwar Gold, Harni Road, Vadodara-390022, India",
      "For questions concerning:",
      "Artsum: www.artsum.in",
      "Libraryin: www.libraryin.com",
      "Legal Notice Board: www.legalnoticeboard.com",
      "Please include enough information for us to understand your request and respond appropriately.",
    ],
  },
};

export const ORG_TAGLINE =
  "Raghavy Foundation — for education, creativity, arts, performing arts, culture and community.";
