export const LANGUAGE_OPTIONS = {
  original: "Original",
  en: "English",
  hi: "हिन्दी",
  kn: "ಕನ್ನಡ",
} as const;
export type NoticeLanguage = keyof typeof LANGUAGE_OPTIONS;
export type TextLanguage = Exclude<NoticeLanguage, "original">;
export const SOURCE_DISCLAIMER =
  "Sample classified notices displayed on this website have been sourced from various newspapers and are reproduced for reference and informational purposes.";
export type NoticeCopy = { title: string; text: string };
type DemoBase = {
  category: string;
  state: string;
  city: string;
  source: "newspaper" | "user";
  originalLanguage: TextLanguage;
  copy: Record<TextLanguage, NoticeCopy>;
};
const BASES: DemoBase[] = [
  {
    category: "Property Title Investigation",
    state: "Karnataka",
    city: "Bengaluru",
    source: "user",
    originalLanguage: "kn",
    copy: {
      en: {
        title: "Property Title Investigation",
        text: "My client proposes to buy Survey No. 42/3 in Varthur, Bengaluru East. Anyone claiming ownership, a mortgage, lease or other interest must send written objections and supporting documents to the undersigned advocate within 14 days. This is a fictional sample notice for reference only.",
      },
      hi: {
        title: "संपत्ति के स्वामित्व की जाँच",
        text: "मेरे मुवक्किल बेंगलुरु पूर्व के वर्तुर में सर्वे संख्या 42/3 की संपत्ति खरीदना चाहते हैं। स्वामित्व, बंधक, पट्टे या अन्य अधिकार का दावा करने वाले व्यक्ति 14 दिनों के भीतर अधोहस्ताक्षरी अधिवक्ता को लिखित आपत्ति और संबंधित दस्तावेज भेजें। यह केवल संदर्भ के लिए काल्पनिक नमूना सूचना है।",
      },
      kn: {
        title: "ಆಸ್ತಿ ಹಕ್ಕಿನ ಪರಿಶೀಲನೆ",
        text: "ನನ್ನ ಕಕ್ಷಿದಾರರು ಬೆಂಗಳೂರು ಪೂರ್ವದ ವರ್ತೂರಿನ ಸರ್ವೆ ಸಂಖ್ಯೆ 42/3 ಆಸ್ತಿಯನ್ನು ಖರೀದಿಸಲು ಉದ್ದೇಶಿಸಿದ್ದಾರೆ. ಮಾಲೀಕತ್ವ, ಅಡಮಾನ, ಗುತ್ತಿಗೆ ಅಥವಾ ಇತರ ಹಕ್ಕು ಹೊಂದಿರುವವರು 14 ದಿನಗಳೊಳಗೆ ಕೆಳಗೆ ಸಹಿ ಮಾಡಿದ ವಕೀಲರಿಗೆ ಲಿಖಿತ ಆಕ್ಷೇಪಣೆ ಮತ್ತು ದಾಖಲೆಗಳನ್ನು ಸಲ್ಲಿಸಬೇಕು. ಇದು ಕೇವಲ ಉಲ್ಲೇಖಕ್ಕಾಗಿ ನೀಡಿದ ಕಾಲ್ಪನಿಕ ಮಾದರಿ ಸೂಚನೆ.",
      },
    },
  },
  {
    category: "Bank Auctions & SARFAESI",
    state: "Maharashtra",
    city: "Mumbai",
    source: "newspaper",
    originalLanguage: "en",
    copy: {
      en: {
        title: "Bank Possession Notice",
        text: "The bank has taken symbolic possession of Flat 402, Andheri East, after expiry of the repayment period stated in its demand notice. The public is cautioned against dealing with this property. This fictional sample does not announce an actual bank sale or possession.",
      },
      hi: {
        title: "बैंक का कब्ज़ा नोटिस",
        text: "माँग नोटिस में दी गई भुगतान अवधि समाप्त होने के बाद बैंक ने अंधेरी पूर्व के फ्लैट 402 का सांकेतिक कब्ज़ा लिया है। जनता को इस संपत्ति का लेन-देन न करने की चेतावनी दी जाती है। यह काल्पनिक नमूना किसी वास्तविक बैंक बिक्री या कब्ज़े की घोषणा नहीं है।",
      },
      kn: {
        title: "ಬ್ಯಾಂಕ್ ಸ್ವಾಧೀನ ಸೂಚನೆ",
        text: "ಬೇಡಿಕೆ ಸೂಚನೆಯಲ್ಲಿ ನೀಡಿದ ಮರುಪಾವತಿ ಅವಧಿ ಮುಗಿದ ನಂತರ ಬ್ಯಾಂಕ್ ಅಂಧೇರಿ ಪೂರ್ವದ ಫ್ಲಾಟ್ 402 ಅನ್ನು ಸಾಂಕೇತಿಕವಾಗಿ ಸ್ವಾಧೀನಪಡಿಸಿಕೊಂಡಿದೆ. ಸಾರ್ವಜನಿಕರು ಈ ಆಸ್ತಿಯ ವ್ಯವಹಾರ ಮಾಡದಂತೆ ಎಚ್ಚರಿಸಲಾಗಿದೆ. ಈ ಕಾಲ್ಪನಿಕ ಮಾದರಿಯು ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಮಾರಾಟ ಅಥವಾ ಸ್ವಾಧೀನದ ಪ್ರಕಟಣೆಯಲ್ಲ.",
      },
    },
  },
  {
    category: "Court & Dispute Notices",
    state: "Delhi",
    city: "New Delhi",
    source: "newspaper",
    originalLanguage: "hi",
    copy: {
      en: {
        title: "Court Summons",
        text: "A civil recovery suit is pending before the Civil Judge at Saket. The respondent must appear personally or through an advocate on the hearing date; otherwise the case may proceed in their absence. Copies may be obtained from the court registry. This is a fictional sample.",
      },
      hi: {
        title: "न्यायालय का समन",
        text: "साकेत के सिविल न्यायाधीश के समक्ष वसूली का दीवानी मुकदमा लंबित है। प्रतिवादी सुनवाई की तारीख पर स्वयं या अधिवक्ता के माध्यम से उपस्थित हों, अन्यथा उनकी अनुपस्थिति में कार्यवाही हो सकती है। प्रतियाँ न्यायालय की रजिस्ट्री से प्राप्त की जा सकती हैं। यह काल्पनिक नमूना है।",
      },
      kn: {
        title: "ನ್ಯಾಯಾಲಯದ ಸಮನ್ಸ್",
        text: "ಸಾಕೇತ್ ಸಿವಿಲ್ ನ್ಯಾಯಾಧೀಶರ ಮುಂದೆ ವಸೂಲಾತಿಯ ದಾವೆ ಬಾಕಿ ಇದೆ. ಪ್ರತಿವಾದಿಯು ವಿಚಾರಣೆಯ ದಿನ ಸ್ವತಃ ಅಥವಾ ವಕೀಲರ ಮೂಲಕ ಹಾಜರಾಗಬೇಕು; ಇಲ್ಲದಿದ್ದರೆ ಅವರ ಅನುಪಸ್ಥಿತಿಯಲ್ಲಿ ವಿಚಾರಣೆ ಮುಂದುವರಿಯಬಹುದು. ಪ್ರತಿಗಳನ್ನು ನ್ಯಾಯಾಲಯದ ಕಚೇರಿಯಿಂದ ಪಡೆಯಬಹುದು. ಇದು ಕಾಲ್ಪನಿಕ ಮಾದರಿ.",
      },
    },
  },
  {
    category: "Lost Documents",
    state: "Tamil Nadu",
    city: "Chennai",
    source: "user",
    originalLanguage: "en",
    copy: {
      en: {
        title: "Lost Share Certificate",
        text: "Share certificates numbered 5521–5530 under folio A-10482 are reported lost. An application for duplicates has been made to the company. Any claim should be submitted within 15 days. This is a fictional sample notice.",
      },
      hi: {
        title: "खोया शेयर प्रमाणपत्र",
        text: "फोलियो A-10482 के अंतर्गत शेयर प्रमाणपत्र संख्या 5521–5530 खो गए हैं। कंपनी को नए प्रमाणपत्र जारी करने के लिए आवेदन दिया गया है। कोई भी दावा 15 दिनों के भीतर प्रस्तुत करें। यह काल्पनिक नमूना सूचना है।",
      },
      kn: {
        title: "ಕಳೆದುಹೋದ ಷೇರು ಪ್ರಮಾಣಪತ್ರ",
        text: "ಫೋಲಿಯೋ A-10482 ಅಡಿಯಲ್ಲಿ ಷೇರು ಪ್ರಮಾಣಪತ್ರ ಸಂಖ್ಯೆ 5521–5530 ಕಳೆದುಹೋಗಿವೆ. ನಕಲು ಪ್ರಮಾಣಪತ್ರಗಳಿಗಾಗಿ ಕಂಪನಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಲಾಗಿದೆ. ಯಾವುದೇ ಹಕ್ಕು ಇದ್ದಲ್ಲಿ 15 ದಿನಗಳೊಳಗೆ ಸಲ್ಲಿಸಬೇಕು. ಇದು ಕಾಲ್ಪನಿಕ ಮಾದರಿ ಸೂಚನೆ.",
      },
    },
  },
];

function rand(seed: number) {
  let t = (seed + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function clip(text: string, limit: number) {
  if (text.length <= limit) return text;
  return text.slice(0, limit - 1).trimEnd() + "…";
}
export function makeDemoNotice(index: number) {
  const base = BASES[index % BASES.length];
  if (!base) throw new Error("Missing reference notice");
  const titleLength = 5 + Math.floor(rand(index * 7 + 1) * 26);
  const bodyLength = 50 + Math.floor(rand(index * 13 + 3) * 251);
  const copy = Object.fromEntries(
    Object.entries(base.copy).map(([language, value]) => [
      language,
      { title: clip(value.title, titleLength), text: clip(value.text, bodyLength) },
    ]),
  ) as Record<TextLanguage, NoticeCopy>;
  return {
    ...base,
    copy,
    index,
    id: `LNB-2026-${String(4800 + index).padStart(6, "0")}`,
    daysAgo: Math.floor(index / 3),
  };
}
export type DemoNotice = ReturnType<typeof makeDemoNotice>;
export function noticeDisplay(notice: DemoNotice, language: NoticeLanguage) {
  const target = language === "original" ? notice.originalLanguage : language;
  return {
    ...notice.copy[target],
    language: target,
    translated: target !== notice.originalLanguage,
  };
}
export function istDateKey(now: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}
export function publicationKey(today: string, daysAgo: number) {
  const anchor = new Date(`${today}T12:00:00Z`);
  anchor.setUTCDate(anchor.getUTCDate() - daysAgo);
  return anchor.toISOString().slice(0, 10);
}
export type DemoFilters = {
  query: string;
  state: string;
  category: string;
  from: string;
  to: string;
  period: string;
};
export function matchesDemoNotice(notice: DemoNotice, filters: DemoFilters, today: string) {
  if (filters.state && notice.state !== filters.state) return false;
  if (filters.category && notice.category !== filters.category) return false;
  if ((filters.from || filters.to) && today) {
    const date = publicationKey(today, notice.daysAgo);
    if (filters.from && date < filters.from) return false;
    if (filters.to && date > filters.to) return false;
  }
  if (filters.period && notice.daysAgo > Number(filters.period)) return false;
  const q = filters.query.trim().toLocaleLowerCase();
  const text = [
    notice.id,
    notice.city,
    notice.state,
    notice.category,
    ...Object.values(notice.copy).flatMap((c) => [c.title, c.text]),
  ]
    .join(" ")
    .toLocaleLowerCase();
  return !q || text.includes(q);
}
