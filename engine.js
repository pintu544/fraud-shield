// Fraud Shield — deterministic scam-risk engine. No network, no LLM:
// every flag quotes the exact words from the user's input that triggered it.

const RULES = [
  { id: "urgency", weight: 18,
    re: /\b(urgent|immediately|right now|within \d+ (minutes|hours)|last chance|act now|hurry|today itself|abhi|turant|jaldi)\b/i,
    en: ["Pressure to act immediately", "Scammers rush you so you don't stop to verify. Real banks and companies give you time."],
    hi: ["तुरंत कार्रवाई का दबाव", "ठग आपको जल्दबाज़ी में डालते हैं ताकि आप जांच न करें। असली बैंक समय देते हैं।"] },
  { id: "secrecy", weight: 16,
    re: /\b(don'?t tell|do not tell|keep (this|it) secret|between us|kisi ko mat|chup)\b/i,
    en: ["Asked to keep it secret", "Secrecy cuts you off from the one person who could spot the scam."],
    hi: ["बात छिपाने को कहा गया", "गोपनीयता आपको उस व्यक्ति से काट देती है जो ठगी पकड़ सकता था।"] },
  { id: "otp", weight: 30,
    re: /\b(otp|one[- ]time password|pin|cvv|password)\b/i,
    en: ["Asks for OTP / PIN / password", "No bank, company or official ever needs your OTP or PIN. Sharing it hands over your account."],
    hi: ["OTP / PIN / पासवर्ड मांगा गया", "कोई बैंक या अधिकारी आपका OTP नहीं मांगता। इसे देना मतलब खाता सौंप देना।"] },
  { id: "upi-collect", weight: 26,
    re: /\b(scan|qr|collect request|approve.*(upi|payment)|enter.*pin.*(receive|refund)|refund.*(scan|qr|pin))\b/i,
    en: ["QR / UPI trick to 'receive' money", "You never enter a PIN or scan a QR to receive money — that only sends money out."],
    hi: ["पैसे 'पाने' के लिए QR / UPI चाल", "पैसे पाने के लिए PIN या QR स्कैन कभी नहीं होता — इससे पैसे जाते हैं।"] },
  { id: "money-now", weight: 20,
    re: /\b(send|transfer|pay|deposit|bhej|paisa).{0,40}(₹|rs\.?|inr|rupees|\d{3,})/i,
    en: ["Money demanded right away", "A sudden demand to send money, before any verification, is the core of most scams."],
    hi: ["तुरंत पैसे भेजने की मांग", "बिना जांच पैसे भेजने की मांग अधिकांश ठगी की जड़ है।"] },
  { id: "impersonation", weight: 20,
    re: /\b(bank|police|cbi|customs|income tax|rbi|trai|customer care|support team|officer|inspector)\b/i,
    en: ["Claims to be an authority", "Names of banks, police or officials are easy to fake on a call or message. Verify on the official number yourself."],
    hi: ["अधिकारी होने का दावा", "बैंक या पुलिस का नाम लेना आसान है। आधिकारिक नंबर पर खुद जांच करें।"] },
  { id: "family-emergency", weight: 22,
    re: /\b(mummy|mama|papa|beta|beti|son|daughter|accident|hospital|kidnap|arrested|jail|emergency)\b/i,
    en: ["Family emergency story", "AI voice cloning can copy a loved one's voice from seconds of audio. Hang up and call them on their known number."],
    hi: ["परिवार की आपात स्थिति की कहानी", "AI आवाज़ की नकल कर सकता है। फोन काटकर उनके जाने-पहचाने नंबर पर कॉल करें।"] },
  { id: "too-good", weight: 18,
    re: /\b(won|winner|prize|lottery|lucky draw|free money|guaranteed (return|profit|income)|double your money|work from home.{0,30}(₹|rs|earn)|part[- ]time job.{0,30}(₹|rs|earn))\b/i,
    en: ["Too-good-to-be-true offer", "Prizes you never entered and guaranteed returns do not exist. The 'fee' to claim them is the scam."],
    hi: ["अविश्वसनीय रूप से अच्छा ऑफ़र", "बिना भाग लिए इनाम और गारंटीड मुनाफ़ा नहीं होता। 'फीस' ही ठगी है।"] },
  { id: "link", weight: 16,
    re: /(https?:\/\/|www\.)[^\s]+|\b(bit\.ly|tinyurl|t\.me|wa\.me)\b/i,
    en: ["Link in the message", "Links can lead to fake bank or payment pages that steal details. Open the official app or site yourself instead."],
    hi: ["संदेश में लिंक", "लिंक नकली बैंक पेज पर ले जा सकता है। आधिकारिक ऐप खुद खोलें।"] },
  { id: "threat", weight: 20,
    re: /\b(account (will be )?(blocked|frozen|suspended|closed)|legal action|arrest warrant|sim (will be )?blocked|disconnected)\b/i,
    en: ["Threat of blocking / arrest", "Threats are used to panic you into paying. Real processes come in writing, with time to respond."],
    hi: ["खाता बंद / गिरफ्तारी की धमकी", "धमकी से घबराकर पैसे दिलवाए जाते हैं। असली प्रक्रिया लिखित होती है।"] },
  { id: "new-number", weight: 14,
    re: /\b(new number|changed my number|this is my new|naya number)\b/i,
    en: ["'New number' claim", "A familiar person on a new number asking for money is a classic impersonation setup."],
    hi: ["'नया नंबर' का दावा", "नए नंबर से पैसे मांगने वाला परिचित, ठगी की जानी-पहचानी चाल है।"] },
  { id: "gift-card", weight: 18,
    re: /\b(gift card|voucher code|recharge|top[- ]?up)\b/i,
    en: ["Payment via gift cards / recharge", "Untraceable payment methods are chosen so the money cannot be recovered."],
    hi: ["गिफ्ट कार्ड / रिचार्ज से भुगतान", "ऐसे तरीके चुने जाते हैं ताकि पैसे वापस न मिल सकें।"] },
];

export function analyze(text) {
  const input = String(text || "").trim();
  const flags = [];
  for (const rule of RULES) {
    const m = input.match(rule.re);
    if (m) {
      const start = Math.max(0, m.index - 28);
      const quote = input.slice(start, m.index + m[0].length + 28).trim();
      flags.push({ id: rule.id, weight: rule.weight, quote, en: rule.en, hi: rule.hi });
    }
  }
  const score = Math.min(100, flags.reduce((s, f) => s + f.weight, 0));
  const level = score >= 70 ? "critical" : score >= 45 ? "high" : score >= 20 ? "medium" : "low";
  return { score, level, flags };
}

export const SAMPLES = [
  { id: "deepfake", en: "Deepfake family emergency", hi: "डीपफेक पारिवारिक आपातकाल",
    text: "Mummy, it's me, this is my new number. I met with an accident and I am in hospital. Please send Rs 50000 immediately for treatment and don't tell papa. It is urgent, within 30 minutes." },
  { id: "job", en: "Fake job offer", hi: "नकली नौकरी का ऑफ़र",
    text: "Congratulations! You are selected for a part-time job, earn Rs 3000 daily work from home. Pay a refundable registration fee of Rs 999 right now via UPI to confirm your seat. Limited seats, act now!" },
  { id: "qr", en: "QR refund scam", hi: "QR रिफंड ठगी",
    text: "Dear customer, your refund of Rs 4500 is ready. Scan this QR code and enter your UPI PIN to receive the refund amount immediately." },
  { id: "bank", en: "Bank impersonation", hi: "बैंक अधिकारी बनकर ठगी",
    text: "This is bank customer care. Your account will be blocked today due to incomplete KYC. Share the OTP sent to your phone immediately to verify, or click http://bank-kyc-verify.example.com" },
];
