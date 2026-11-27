import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "sw" | "so";

const dict = {
  en: {
    home: "Talent", tasks: "Tasks", payouts: "Earnings", admin: "Vetting", account: "Account", signIn: "Sign in", signOut: "Sign out",
    offline: "You are offline — drafts are saved locally on your device.",
    heroTitle: "Hire verified Kakuma talent. No KYC hurdles.",
    heroBody: "Every freelancer is vetted by their training hub (SIR, JRS). We handle verification and pay them locally via M-Pesa.",
    all: "All", data_annotation: "Data Annotation", transcription: "Transcription", coding: "Web & Coding", graphic_design: "Graphic Design",
    verifiedVia: "Verified via", available: "Available", busy: "Busy", viewProfile: "View Profile", perTask: "/hr",
    noTalent: "No verified talent in this track yet.", loadError: "Could not load. Check your connection.", retry: "Retry", loading: "Loading…",
    cached: "Showing saved copy from your device.",
    bio: "About", skills: "Skills", completed: "Tasks completed", portfolio: "Portfolio", audioIntro: "Audio introduction", hire: "Hire / Invite to Task",
    trainingHub: "Training hub", postTask: "+ Post New Task", openTask: "Open Task", deadline: "Deadline", lowBw: "Low-bandwidth friendly",
    noTasks: "No open tasks right now.", brief: "Task brief", criteria: "Acceptance criteria", listenTask: "Listen to task instructions",
    apply: "Apply for Task", applied: "You applied. Waiting for assignment.", submitDeliverable: "Submit Deliverable", response: "Text response",
    link: "Link (GitHub, Google Drive…)", notes: "Notes", submit: "Submit", savedOffline: "Saved offline — tap Retry when signal returns",
    draftSaved: "Draft saved on device", review: "Review submission", approve: "Approve Deliverable", requestRevision: "Request Revision",
    feedback: "Feedback notes", applicants: "Applicants", assign: "Assign", noApplicants: "No applicants yet.",
    status_open: "Open", status_in_progress: "In progress", status_under_review: "Under review", status_completed: "Completed",
    rs_submitted: "Submitted", rs_revision_requested: "Revision requested", rs_approved: "Approved",
    pendingReview: "Pending Review", processing: "Processing M-Pesa", paid: "Paid", pendingEscrow: "Pending escrow", totalPaid: "Total paid",
    mpesaPhone: "M-Pesa phone number", save: "Save", saved: "Saved", howPayouts: "How M-Pesa payouts work", noPayouts: "No payouts yet.",
    payoutQueue: "Awaiting M-Pesa disbursement", mpesaRef: "M-Pesa transaction code", markPaid: "Mark as Paid",
    awaitingVerification: "Freelancers awaiting verification", approveVerification: "Approve Verification", requestInfo: "Request Info",
    hubId: "Hub student / cohort ID", sample: "Sample work", nonePending: "No one is waiting for verification.",
    setupGuide: "Listen to setup guide", myProfile: "My profile", createProfile: "Set up your freelancer profile", headline: "Headline",
    rate: "Rate (USD)", skillCategory: "Skill track", skillsList: "Skills (comma separated)", portfolioUrl: "Portfolio link", audioUrl: "Audio intro link",
    isAvailable: "Available for work", verification: "Verification", v_pending: "Pending hub check", v_verified: "Hub Verified", v_rejected: "More info needed",
    fullName: "Full name", email: "Email", password: "Password", iAm: "I am a", freelancer: "Freelancer", client: "Client",
    createAccount: "Create account", haveAccount: "Have an account? Sign in", noAccount: "New here? Create account", checkEmail: "Check your email to confirm your account.",
    orContinue: "or", title: "Title", description: "Description", category: "Category", budget: "Budget (USD)", audioGuide: "Audio guide link (optional)",
    publish: "Publish task", signInToAct: "Sign in to take action", mustBeVerified: "Your profile must be hub verified before applying.",
    yourTasks: "My tasks", resubmit: "Resubmit",
  },
  sw: {
    home: "Vipaji", tasks: "Kazi", payouts: "Mapato", admin: "Uhakiki", account: "Akaunti", signIn: "Ingia", signOut: "Toka",
    offline: "Uko nje ya mtandao — rasimu zimehifadhiwa kwenye kifaa chako.",
    heroTitle: "Ajiri vipaji vya Kakuma vilivyothibitishwa. Bila vikwazo vya KYC.",
    heroBody: "Kila mfanyakazi huru amehakikiwa na kituo chake cha mafunzo (SIR, JRS). Tunalipa kupitia M-Pesa.",
    all: "Zote", data_annotation: "Uwekaji Lebo Data", transcription: "Unukuzi", coding: "Wavuti na Programu", graphic_design: "Usanifu wa Picha",
    verifiedVia: "Imethibitishwa na", available: "Anapatikana", busy: "Ana kazi", viewProfile: "Angalia Wasifu", perTask: "/saa",
    noTalent: "Hakuna vipaji vilivyothibitishwa bado.", loadError: "Imeshindwa kupakia. Angalia mtandao.", retry: "Jaribu tena", loading: "Inapakia…",
    cached: "Inaonyesha nakala iliyohifadhiwa.",
    bio: "Kuhusu", skills: "Ujuzi", completed: "Kazi zilizokamilika", portfolio: "Kazi za awali", audioIntro: "Utangulizi wa sauti", hire: "Ajiri / Alika kwenye Kazi",
    trainingHub: "Kituo cha mafunzo", postTask: "+ Weka Kazi Mpya", openTask: "Fungua Kazi", deadline: "Mwisho", lowBw: "Inafaa mtandao hafifu",
    noTasks: "Hakuna kazi wazi sasa.", brief: "Maelezo ya kazi", criteria: "Vigezo vya kukubalika", listenTask: "Sikiliza maelekezo ya kazi",
    apply: "Omba Kazi", applied: "Umeomba. Subiri kupangiwa.", submitDeliverable: "Wasilisha Kazi", response: "Jibu la maandishi",
    link: "Kiungo (GitHub, Google Drive…)", notes: "Maelezo", submit: "Wasilisha", savedOffline: "Imehifadhiwa nje ya mtandao — gusa Jaribu tena mtandao ukirudi",
    draftSaved: "Rasimu imehifadhiwa", review: "Kagua kazi", approve: "Idhinisha Kazi", requestRevision: "Omba Marekebisho",
    feedback: "Maoni", applicants: "Waombaji", assign: "Pangia", noApplicants: "Hakuna waombaji bado.",
    status_open: "Wazi", status_in_progress: "Inaendelea", status_under_review: "Inakaguliwa", status_completed: "Imekamilika",
    rs_submitted: "Imewasilishwa", rs_revision_requested: "Marekebisho yanahitajika", rs_approved: "Imeidhinishwa",
    pendingReview: "Inasubiri ukaguzi", processing: "M-Pesa inashughulikiwa", paid: "Imelipwa", pendingEscrow: "Inasubiri malipo", totalPaid: "Jumla iliyolipwa",
    mpesaPhone: "Namba ya M-Pesa", save: "Hifadhi", saved: "Imehifadhiwa", howPayouts: "Jinsi malipo ya M-Pesa yanavyofanya kazi", noPayouts: "Hakuna malipo bado.",
    payoutQueue: "Zinasubiri malipo ya M-Pesa", mpesaRef: "Namba ya muamala wa M-Pesa", markPaid: "Weka kama Imelipwa",
    awaitingVerification: "Wanaosubiri uthibitisho", approveVerification: "Thibitisha", requestInfo: "Omba Taarifa",
    hubId: "Namba ya mwanafunzi wa kituo", sample: "Mfano wa kazi", nonePending: "Hakuna anayesubiri uthibitisho.",
    setupGuide: "Sikiliza mwongozo wa usajili", myProfile: "Wasifu wangu", createProfile: "Tengeneza wasifu wako", headline: "Kichwa",
    rate: "Kiwango (USD)", skillCategory: "Fani", skillsList: "Ujuzi (tenganisha kwa koma)", portfolioUrl: "Kiungo cha kazi", audioUrl: "Kiungo cha sauti",
    isAvailable: "Napatikana kwa kazi", verification: "Uthibitisho", v_pending: "Inasubiri kituo", v_verified: "Imethibitishwa", v_rejected: "Taarifa zaidi zinahitajika",
    fullName: "Jina kamili", email: "Barua pepe", password: "Nenosiri", iAm: "Mimi ni", freelancer: "Mfanyakazi huru", client: "Mteja",
    createAccount: "Fungua akaunti", haveAccount: "Una akaunti? Ingia", noAccount: "Mgeni? Fungua akaunti", checkEmail: "Angalia barua pepe yako kuthibitisha.",
    orContinue: "au", title: "Kichwa", description: "Maelezo", category: "Aina", budget: "Bajeti (USD)", audioGuide: "Kiungo cha sauti (hiari)",
    publish: "Chapisha kazi", signInToAct: "Ingia kuchukua hatua", mustBeVerified: "Wasifu wako lazima uthibitishwe kwanza.",
    yourTasks: "Kazi zangu", resubmit: "Wasilisha tena",
  },
  so: {
    home: "Hibo", tasks: "Hawlo", payouts: "Dakhli", admin: "Hubin", account: "Akoon", signIn: "Gal", signOut: "Ka bax",
    offline: "Internetka kuma xirnid — qabyo-qoraallada waxaa lagu kaydiyay qalabkaaga.",
    heroTitle: "Shaqaalee hibo Kakuma ah oo la xaqiijiyay. KYC la'aan.",
    heroBody: "Shaqaale kasta waxaa xaqiijiyay xaruntiisa tababarka (SIR, JRS). Waxaan ku bixinaa M-Pesa.",
    all: "Dhammaan", data_annotation: "Calaamadeynta Xogta", transcription: "Qoraal-u-beddel", coding: "Web & Koodh", graphic_design: "Naqshad Garaafik",
    verifiedVia: "Waxaa xaqiijiyay", available: "Diyaar", busy: "Mashquul", viewProfile: "Eeg Muuqaalka", perTask: "/saac",
    noTalent: "Weli ma jiraan hibo la xaqiijiyay.", loadError: "Lama soo dejin karo. Hubi internetka.", retry: "Isku day mar kale", loading: "Soo dejinaya…",
    cached: "Waxaa la tusayaa nuqul kaydsan.",
    bio: "Ku saabsan", skills: "Xirfado", completed: "Hawlo la dhammeeyay", portfolio: "Shaqooyin", audioIntro: "Hordhac cod ah", hire: "Shaqaalee / Ku casuun Hawl",
    trainingHub: "Xarunta tababarka", postTask: "+ Dhig Hawl Cusub", openTask: "Fur Hawsha", deadline: "Wakhtiga", lowBw: "Ku habboon internet daciif ah",
    noTasks: "Hadda hawlo furan ma jiraan.", brief: "Faahfaahinta hawsha", criteria: "Shuruudaha aqbalaadda", listenTask: "Dhageyso tilmaamaha hawsha",
    apply: "Codso Hawsha", applied: "Waad codsatay. Sug in laguu xilsaaro.", submitDeliverable: "Gudbi Shaqada", response: "Jawaab qoraal ah",
    link: "Link (GitHub, Google Drive…)", notes: "Qoraal", submit: "Gudbi", savedOffline: "Waa la kaydiyay — taabo Isku day markuu internetku soo laabto",
    draftSaved: "Qabyo waa la kaydiyay", review: "Dib u eeg shaqada", approve: "Ansixi Shaqada", requestRevision: "Codso Wax-ka-beddel",
    feedback: "Faallo", applicants: "Codsadayaal", assign: "Xilsaar", noApplicants: "Weli codsadayaal ma jiraan.",
    status_open: "Furan", status_in_progress: "Socda", status_under_review: "Dib-u-eegis", status_completed: "Dhammaaday",
    rs_submitted: "La gudbiyay", rs_revision_requested: "Wax-ka-beddel ayaa loo baahan yahay", rs_approved: "La ansixiyay",
    pendingReview: "Sugaya dib-u-eegis", processing: "M-Pesa waa socotaa", paid: "La bixiyay", pendingEscrow: "Sugaya lacag", totalPaid: "Wadarta la bixiyay",
    mpesaPhone: "Lambarka M-Pesa", save: "Kaydi", saved: "La kaydiyay", howPayouts: "Sida lacag-bixinta M-Pesa u shaqeyso", noPayouts: "Weli lacag-bixin ma jirto.",
    payoutQueue: "Sugaya bixinta M-Pesa", mpesaRef: "Koodhka M-Pesa", markPaid: "Calaamadee La bixiyay",
    awaitingVerification: "Kuwa sugaya xaqiijin", approveVerification: "Ansixi Xaqiijinta", requestInfo: "Codso Macluumaad",
    hubId: "Aqoonsiga ardayga xarunta", sample: "Tusaale shaqo", nonePending: "Qofna ma sugayo xaqiijin.",
    setupGuide: "Dhageyso hagaha diiwaangelinta", myProfile: "Muuqaalkayga", createProfile: "Samee muuqaalkaaga", headline: "Cinwaan",
    rate: "Qiimaha (USD)", skillCategory: "Xirfadda", skillsList: "Xirfado (kala qaybi hakad)", portfolioUrl: "Link shaqooyin", audioUrl: "Link cod",
    isAvailable: "Diyaar u ah shaqo", verification: "Xaqiijin", v_pending: "Sugaya xarunta", v_verified: "Xarunta ayaa xaqiijisay", v_rejected: "Macluumaad dheeri ah ayaa loo baahan yahay",
    fullName: "Magaca oo dhan", email: "Iimayl", password: "Furaha sirta", iAm: "Waxaan ahay", freelancer: "Shaqaale madax-bannaan", client: "Macmiil",
    createAccount: "Samee akoon", haveAccount: "Akoon ma leedahay? Gal", noAccount: "Cusub? Samee akoon", checkEmail: "Hubi iimaylkaaga si aad u xaqiijiso.",
    orContinue: "ama", title: "Cinwaan", description: "Sharaxaad", category: "Nooca", budget: "Miisaaniyad (USD)", audioGuide: "Link cod (ikhtiyaari)",
    publish: "Daabac hawsha", signInToAct: "Gal si aad wax u qabato", mustBeVerified: "Muuqaalkaaga waa in la xaqiijiyaa marka hore.",
    yourTasks: "Hawlahayga", resubmit: "Dib u gudbi",
  },
} as const;

export type TKey = keyof (typeof dict)["en"];

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: TKey) => string }>({
  lang: "en", setLang: () => {}, t: (k) => dict.en[k],
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const s = localStorage.getItem("kdb-lang");
    if (s === "en" || s === "sw" || s === "so") setLangState(s);
  }, []);
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("kdb-lang", l); document.documentElement.lang = l; };
  const t = (k: TKey) => dict[lang][k] ?? dict.en[k];
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}
export const useT = () => useContext(Ctx);
