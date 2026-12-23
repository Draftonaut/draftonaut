import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import whiteLogo from "../assets/wlogo.png";
import mobileLogo from "../assets/logoblue.png";
import pcbgImage from "../assets/pcbg.png";
import mobileBgImage from "../assets/mobilebg.jpg";

// --- SEO CONFIGURATION ---
const SITE_URL = "https://draftonaut.com"; // Replace with your live domain

const SEO_STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Draftonaut Legal Drafting AI",
      applicationCategory: "LegalApplication",
      operatingSystem: "Web",
      url: SITE_URL,
      description:
        "AI-powered legal drafting platform for Indian lawyers, advocates, and property consultants. Generate CIDCO transfer affidavits, sale deeds, indemnity bonds, NOCs, and agreements in 30 seconds.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
      featureList: [
        "AI Legal Document Drafting for India",
        "CIDCO Transfer Affidavits & 12.5% Scheme Marathi Bundles",
        "Sale Deed, Agreement for Sale, Gift Deed & MOU Templates",
        "Print-Ready A4 Export to Microsoft Word (.doc) and PDF",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is Draftonaut Legal Drafting AI?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Draftonaut is an Indian legal drafting AI that generates court-ready legal documents, CIDCO transfer forms, affidavits, indemnity bonds, and property agreements in 30 seconds.",
          },
        },
        {
          "@type": "Question",
          name: "Can I export AI legal drafts to Word and PDF?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes, every legal document drafted on Draftonaut can be exported directly to print-ready A4 Microsoft Word (.doc) and PDF formats.",
          },
        },
      ],
    },
  ],
};

// --- QUICK-START SUGGESTION CHIPS ---
const QUICK_PROMPTS = [
  "CIDCO Transfer Affidavit",
  "Indemnity Bond for Flat Transfer",
  "Society NOC for Sale",
  "Leave & License Agreement",
];

const shuffleArray = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// --- EXPORT HELPERS (Print-Ready Legal Formatting for Word & PDF) ---

const exportToWord = (title, htmlContent) => {
  const safeTitle = (title || "Draftonaut_Document").replace(
    /[^a-z0-9]/gi,
    "_",
  );
  const wordHTML = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office'
          xmlns:w='urn:schemas-microsoft-com:office:word'
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${title}</title>
      <style>
        @page { size: A4; margin: 1in; }
        body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; color: #111111; }
        h1, h2, h3 { color: #000000; text-transform: uppercase; margin-top: 16pt; margin-bottom: 8pt; }
        h1 { text-align: center; font-size: 16pt; border-bottom: 1.5pt solid #000; padding-bottom: 6pt; }
        h2 { font-size: 13pt; border-bottom: 0.5pt solid #ccc; padding-bottom: 3pt; }
        p { margin-bottom: 10pt; text-align: justify; }
        ul, ol { margin-left: 20pt; margin-bottom: 10pt; }
        li { margin-bottom: 6pt; text-align: justify; }
        table { width: 100%; border-collapse: collapse; margin: 14pt 0; }
        td, th { border: 1pt solid #333; padding: 8pt; text-align: left; }
      </style>
    </head>
    <body>${htmlContent}</body>
    </html>
  `;

  const blob = new Blob(["\ufeff", wordHTML], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeTitle}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const exportToPDF = (title, htmlContent) => {
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title || "Draftonaut Document"}</title>
      <style>
        @page { size: A4; margin: 20mm; }
        body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; color: #111; margin: 0; padding: 0; }
        h1 { text-align: center; font-size: 16pt; text-transform: uppercase; border-bottom: 1.5pt solid #111; padding-bottom: 6pt; margin-bottom: 16pt; }
        h2 { font-size: 13pt; margin-top: 14pt; margin-bottom: 6pt; text-transform: uppercase; border-bottom: 0.5pt solid #ccc; padding-bottom: 3pt; }
        p { text-align: justify; margin-bottom: 8pt; }
        ul, ol { padding-left: 18pt; margin-bottom: 10pt; }
        li { margin-bottom: 5pt; text-align: justify; }
        table { width: 100%; border-collapse: collapse; margin: 12pt 0; }
        td, th { border: 1pt solid #333; padding: 6pt; }
      </style>
    </head>
    <body>${htmlContent}</body>
    </html>
  `);
  doc.close();

  iframe.contentWindow.focus();
  setTimeout(() => {
    iframe.contentWindow.print();
    setTimeout(() => document.body.removeChild(iframe), 1000);
  }, 300);
};

const stripHtml = (html) => {
  const temp = document.createElement("div");
  temp.innerHTML = html || "";
  return temp.innerText || temp.textContent || "";
};

const normalizeResponseHtml = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();

  if (/<(p|h1|h2|h3|ul|ol|table|div)\b/i.test(trimmed)) {
    return trimmed;
  }

  const escapeHtml = (str) =>
    str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const formatInline = (text) =>
    escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");

  const lines = trimmed.split("\n");
  let html = "";
  let inUl = false;
  let inOl = false;
  let tableRows = [];

  const flushTable = () => {
    if (tableRows.length === 0) return;
    html += "<table>";
    tableRows.forEach((row, idx) => {
      const cells = row
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((c) => c.trim());
      if (idx === 1 && cells.every((c) => /^[-:\s]+$/.test(c))) return;
      const tag = idx === 0 ? "th" : "td";
      html += `<tr>${cells.map((c) => `<${tag}>${formatInline(c)}</${tag}>`).join("")}</tr>`;
    });
    html += "</table>";
    tableRows = [];
  };

  const closeLists = () => {
    flushTable();
    if (inUl) {
      html += "</ul>";
      inUl = false;
    }
    if (inOl) {
      html += "</ol>";
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeLists();
      continue;
    }
    if (line.startsWith("|") && line.endsWith("|")) {
      if (inUl) {
        html += "</ul>";
        inUl = false;
      }
      if (inOl) {
        html += "</ol>";
        inOl = false;
      }
      tableRows.push(line);
      continue;
    } else {
      flushTable();
    }

    if (/^---+$/.test(line)) {
      closeLists();
      html += "<hr />";
    } else if (line.startsWith("### ")) {
      closeLists();
      html += `<h3>${formatInline(line.slice(4))}</h3>`;
    } else if (line.startsWith("## ")) {
      closeLists();
      html += `<h2>${formatInline(line.slice(3))}</h2>`;
    } else if (line.startsWith("# ")) {
      closeLists();
      html += `<h1>${formatInline(line.slice(2))}</h1>`;
    } else if (/^[-*•]\s+/.test(line)) {
      if (inOl) {
        html += "</ol>";
        inOl = false;
      }
      if (!inUl) {
        html += "<ul>";
        inUl = true;
      }
      html += `<li>${formatInline(line.replace(/^[-*•]\s+/, ""))}</li>`;
    } else if (/^\d+\.\s+/.test(line)) {
      if (inUl) {
        html += "</ul>";
        inUl = false;
      }
      if (!inOl) {
        html += "<ol>";
        inOl = true;
      }
      html += `<li>${formatInline(line.replace(/^\d+\.\s+/, ""))}</li>`;
    } else if (line.startsWith("> ")) {
      closeLists();
      html += `<blockquote>${formatInline(line.slice(2))}</blockquote>`;
    } else {
      closeLists();
      html += `<p>${formatInline(line)}</p>`;
    }
  }
  closeLists();
  return html;
};

const buildFallbackDocument = (prompt) => {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `
    <h1>Legal Document Draft</h1>
    <p><strong>Date:</strong> ${today}</p>
    <p><strong>Subject / Reference:</strong> ${prompt}</p>
    <hr />
    <h2>1. Parties &amp; Recitals</h2>
    <p>This document is executed on ${today} pursuant to the instructions provided: <em>"${prompt}"</em>. Both parties agree to the terms, covenants, and obligations set forth herein.</p>
    <h2>2. Terms &amp; Conditions</h2>
    <ol>
      <li><strong>Scope:</strong> All rights, duties, and deliverables referenced in the user instructions shall be binding upon execution.</li>
      <li><strong>Compliance:</strong> Both parties shall adhere to applicable Indian laws and statutory documentation standards.</li>
      <li><strong>Dispute Resolution:</strong> Any dispute arising out of this document shall be resolved amicably, failing which it shall be subject to local jurisdiction.</li>
    </ol>
    <h2>3. Execution &amp; Signatures</h2>
    <table>
      <tr>
        <th>First Party / Authorized Signatory</th>
        <th>Second Party / Recipient</th>
      </tr>
      <tr>
        <td style="height: 55pt; vertical-align: bottom;">Signature &amp; Date</td>
        <td style="height: 55pt; vertical-align: bottom;">Signature &amp; Date</td>
      </tr>
    </table>
  `;
};

// --- NAVBAR ---
function Navbar({ currentUser, onMyWorkClick, sidebarOpen, onOpenSidebar }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setOpen(false);
      navigate("/login");
    } catch (error) {
      console.log(error);
    }
  };

  const userEmail = currentUser?.email || "";
  const firstLetter = userEmail ? userEmail.charAt(0).toUpperCase() : "";

  return (
    <header className="w-full z-30 px-4 sm:px-8 md:px-12 lg:px-16 bg-transparent shrink-0 font-questrial">
      <nav
        aria-label="Primary Navigation"
        className="w-full h-18 sm:h-20 md:h-24 flex items-center justify-between max-w-360 mx-auto gap-3"
      >
        {/* Left Side White Logo Image: Click to open Sidebar */}
        <button
          type="button"
          onClick={onOpenSidebar}
          title="Open Sidebar"
          aria-label="Open Draftonaut Sidebar"
          className={`shrink-0 flex items-center gap-2.5 justify-start cursor-pointer group transition-all duration-300 ease-in-out bg-transparent border-0 p-0 ${
            sidebarOpen
              ? "md:opacity-0 md:pointer-events-none md:-translate-x-4"
              : "opacity-100 translate-x-0"
          }`}
        >
          <img
            src={whiteLogo}
            alt="Draftonaut Legal Drafting AI Logo"
            width="160"
            height="56"
            className="block shrink-0 h-11 sm:h-12 md:h-14 w-auto max-w-44 sm:max-w-52 md:max-w-60 object-contain object-left group-hover:opacity-90 transition-opacity select-none"
          />
        </button>

        {/* Desktop Navigation (Crawlable <Link> tags for SEO) */}
        <div className="hidden md:flex items-center justify-end gap-3 ml-auto shrink-0">
          <div className="flex items-center gap-1 bg-white/6 backdrop-blur-md border border-white/10 rounded-full px-2 py-1.5 text-[13px] lg:text-[13.5px] font-normal shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
            <Link
              to="/all-documents"
              className="whitespace-nowrap shrink-0 text-white/85 hover:text-white hover:bg-white/10 px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer"
            >
              Templates
            </Link>
            <button
              type="button"
              onClick={onMyWorkClick}
              className="whitespace-nowrap shrink-0 text-white/85 hover:text-white hover:bg-white/10 px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer"
            >
              My Work
            </button>
            <Link
              to="/client-payments"
              className="whitespace-nowrap shrink-0 text-white/85 hover:text-white hover:bg-white/10 px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer"
            >
              Client Payments
            </Link>
            <Link
              to="/pricing"
              className="whitespace-nowrap shrink-0 text-white/85 hover:text-white hover:bg-white/10 px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer"
            >
              Pricing
            </Link>
            <Link
              to="/contact-us"
              className="whitespace-nowrap shrink-0 text-white/85 hover:text-white hover:bg-white/10 px-3.5 py-1.5 rounded-full transition-all duration-200 cursor-pointer"
            >
              Contact Us
            </Link>
          </div>

          {/* Desktop Auth Circle */}
          <div className="relative ml-1 shrink-0">
            {userEmail ? (
              <>
                <button
                  type="button"
                  onClick={() => setOpen(!open)}
                  aria-label="Account Menu"
                  className="w-10 h-10 bg-linear-to-br from-[#2B82FF] to-[#0153CB] text-white font-normal text-sm hover:brightness-110 transition-all rounded-full flex items-center justify-center ring-2 ring-white/25 shadow-lg cursor-pointer"
                >
                  {firstLetter}
                </button>
                {open && (
                  <div className="absolute right-0 top-13 w-64 bg-white/95 backdrop-blur-2xl shadow-2xl border border-white/60 rounded-2xl overflow-hidden z-50 animate-fade-in-up">
                    <div className="p-4 border-b border-slate-100 bg-slate-50/70">
                      <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-0.5">
                        Signed in as
                      </p>
                      <p className="text-sm font-normal text-[#111111] truncate">
                        {userEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-sm text-red-600 font-normal hover:bg-red-50/70 transition-colors cursor-pointer"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                className="inline-block px-5 py-2.5 bg-white text-[#0A0F1C] hover:bg-white/90 text-[13px] rounded-full transition-all shadow-lg cursor-pointer"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Right Menu Icon */}
        <div className="flex items-center md:hidden shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
            className="w-10 h-10 flex items-center justify-center text-white bg-white/10 backdrop-blur-md border border-white/15 focus:outline-none hover:bg-white/20 transition-all rounded-full"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.7"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-18 sm:top-20 left-4 right-4 bg-white/98 backdrop-blur-2xl shadow-2xl border border-white/70 flex flex-col rounded-2xl overflow-hidden z-50 animate-fade-in-up">
          {userEmail && (
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/80 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#0169FE] text-white text-xs flex items-center justify-center shrink-0">
                {firstLetter}
              </div>
              <p className="text-xs text-slate-700 truncate">{userEmail}</p>
            </div>
          )}
          <Link
            to="/all-documents"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3.5 border-b border-slate-100 text-left font-normal text-sm text-[#111111] hover:bg-slate-50 transition-colors"
          >
            Templates
          </Link>
          <button
            type="button"
            onClick={() => {
              onMyWorkClick();
              setMobileMenuOpen(false);
            }}
            className="p-3.5 border-b border-slate-100 text-left font-normal text-sm text-[#111111] hover:bg-slate-50 transition-colors"
          >
            My Work
          </button>
          <Link
            to="/client-payments"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3.5 border-b border-slate-100 text-left font-normal text-sm text-[#111111] hover:bg-slate-50 transition-colors"
          >
            Client Payments
          </Link>
          <Link
            to="/pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3.5 border-b border-slate-100 text-left font-normal text-sm text-[#111111] hover:bg-slate-50 transition-colors"
          >
            Pricing
          </Link>
          <Link
            to="/contact-us"
            onClick={() => setMobileMenuOpen(false)}
            className="p-3.5 border-b border-slate-100 text-left font-normal text-sm text-[#111111] hover:bg-slate-50 transition-colors"
          >
            Contact Us
          </Link>
          {userEmail ? (
            <button
              type="button"
              onClick={() => {
                handleLogout();
                setMobileMenuOpen(false);
              }}
              className="p-3.5 text-left font-normal text-sm text-red-600 hover:bg-red-50 transition-colors"
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="p-3.5 text-left font-normal text-sm text-[#0169FE] hover:bg-blue-50 transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      )}
    </header>
  );
}

// --- MAIN DASHBOARD ---
function Dashboard() {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);
  const contentEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const searchInputRef = useRef(null);
  const heroInputRef = useRef(null);

  // Reactive Firebase Auth State
  const [currentUser, setCurrentUser] = useState(null);

  // Modals & Responsive State
  const [drafts, setDrafts] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [loginPromptReason, setLoginPromptReason] = useState(
    "Please log in to your account to use Draftonaut AI and start drafting documents.",
  );
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  // Sidebar State (Collapsed by default; click logo to open)
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSidebarSearch, setShowSidebarSearch] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [sortOldestFirst, setSortOldestFirst] = useState(false);

  // Need Help? Contact Popover State
  const [showHelpContact, setShowHelpContact] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Multi-turn Chat Sessions State
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("draftonaut_ai_sessions") || "[]",
      );
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [activeSessionId, setActiveSessionId] = useState(null);

  // Live Typing State
  const [typingMsgId, setTypingMsgId] = useState(null);
  const [typedHtml, setTypedHtml] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  // Hero Typewriter Effect State
  const [typewriterText, setTypewriterText] = useState("");
  const fullText = "Draft Legal Documents in 30 Secs.";

  // Randomized Quick Chips for Mobile
  const [mobileChips, setMobileChips] = useState(() =>
    shuffleArray(QUICK_PROMPTS).slice(0, 6),
  );

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  // Filtered & Sorted Sessions for Sidebar
  const visibleSessions = sessions
    .filter((item) =>
      (item.promptTitle || "")
        .toLowerCase()
        .includes(sidebarSearch.trim().toLowerCase()),
    )
    .slice();
  if (sortOldestFirst) visibleSessions.reverse();

  // --- SEO META & JSON-LD INJECTION ---
  useEffect(() => {
    document.title =
      "Draftonaut — Legal Drafting AI for India & CIDCO Documents";

    const setMetaTag = (attr, key, content) => {
      let tag = document.querySelector(`meta[${attr}="${key}"]`);
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute("content", content);
    };

    setMetaTag(
      "name",
      "description",
      "Draft court-ready Indian legal documents, CIDCO transfer affidavits, indemnity bonds, sale deeds, and agreements in 30 seconds with Draftonaut Legal Drafting AI.",
    );
    setMetaTag(
      "name",
      "keywords",
      "legal drafting ai, ai legal document generator india, cidco transfer affidavit, legal draft ai, sale deed format, agreement for sale ai, indemnity bond generator",
    );
    setMetaTag(
      "property",
      "og:title",
      "Draftonaut — Legal Drafting AI for India & CIDCO Documents",
    );
    setMetaTag(
      "property",
      "og:description",
      "Generate accurate Indian legal drafts, CIDCO bundles, affidavits, and property agreements in 30 seconds. Export directly to Word & PDF.",
    );
    setMetaTag("property", "og:type", "website");
    setMetaTag("property", "og:url", `${SITE_URL}/`);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `${SITE_URL}/`);

    let ldScript = document.getElementById("draftonaut-seo-jsonld");
    if (!ldScript) {
      ldScript = document.createElement("script");
      ldScript.id = "draftonaut-seo-jsonld";
      ldScript.type = "application/ld+json";
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(SEO_STRUCTURED_DATA);

    return () => {
      const existingScript = document.getElementById("draftonaut-seo-jsonld");
      if (existingScript) existingScript.remove();
    };
  }, []);

  // --- ACCOUNT SYNC HELPERS ---
  const fetchAccountSessions = async (uid) => {
    try {
      const res = await axios.get(
        `https://draftonaut.onrender.com/api/ai/chats/${uid}`,
      );
      if (res.data?.success && Array.isArray(res.data.sessions)) {
        setSessions(res.data.sessions);
      }
    } catch (error) {
      console.warn("Could not load account AI chats:", error.message);
    }
  };

  const saveSessionToAccount = async (sessionObj) => {
    const uid = auth.currentUser?.uid;
    if (!uid || !sessionObj) return;
    try {
      await axios.post("https://draftonaut.onrender.com/api/ai/chats", {
        uid,
        session: sessionObj,
      });
    } catch (error) {
      console.warn("Could not save AI chat to account:", error.message);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
      if (user) {
        getDrafts(user.uid);
        fetchAccountSessions(user.uid);
      } else {
        setDrafts([]);
      }
    });

    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowLoginPrompt(false);
        setShowPopup(false);
        setShowHelpContact(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    let index = 0;
    const timer = setInterval(() => {
      setTypewriterText(fullText.substring(0, index + 1));
      index++;
      if (index === fullText.length) clearInterval(timer);
    }, 60);

    return () => {
      unsubscribe();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
      clearInterval(timer);
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("draftonaut_ai_sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (showSidebarSearch) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [showSidebarSearch]);

  const getDrafts = async (uid) => {
    try {
      const response = await axios.get(
        `https://draftonaut.onrender.com/api/drafts/${uid}`,
      );
      setDrafts(response.data.drafts || []);
    } catch (error) {
      console.log(error);
    }
  };

  const openLoginModal = (reason) => {
    if (reason) setLoginPromptReason(reason);
    setShowLoginPrompt(true);
  };

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 120);
  };

  const scrollToBottom = (behavior = "smooth") => {
    contentEndRef.current?.scrollIntoView({ behavior, block: "end" });
  };

  const handleCopySupportPhone = () => {
    navigator.clipboard.writeText("8976501705");
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const startTypingEffect = (msgId, fullHtml) => {
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);

    const tokens = fullHtml.match(/(<[^>]+>|[^<\s]+\s*)/g) || [];
    let currentIndex = 0;
    let builtHtml = "";

    setTypingMsgId(msgId);
    setTypedHtml("");

    typingTimerRef.current = setInterval(() => {
      for (let i = 0; i < 4 && currentIndex < tokens.length; i++) {
        builtHtml += tokens[currentIndex];
        currentIndex++;
      }

      setTypedHtml(builtHtml);
      scrollToBottom("smooth");

      if (currentIndex >= tokens.length) {
        clearInterval(typingTimerRef.current);
        setTypingMsgId(null);
        setTypedHtml("");
      }
    }, 18);
  };

  const handleGenerate = async (e) => {
    e?.preventDefault();

    if (!currentUser && !auth.currentUser) {
      openLoginModal(
        "Please log in to use Draftonaut AI, generate legal documents, and save your chat history.",
      );
      return;
    }

    if (!prompt.trim() || isGenerating) return;

    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    setTypingMsgId(null);
    setTypedHtml("");

    const currentPrompt = prompt.trim();
    setPrompt("");
    setIsGenerating(true);

    const existingMessages = activeSession ? activeSession.messages : [];
    const conversationHistory = existingMessages.map((m) => ({
      role: m.role,
      content: m.role === "assistant" ? stripHtml(m.html) : m.content,
    }));

    const userMsg = {
      id: `user_${Date.now()}`,
      role: "user",
      content: currentPrompt,
    };

    let targetSessionId = activeSessionId;
    let updatedSessionObj = null;

    if (!targetSessionId) {
      targetSessionId = `session_${Date.now()}`;
      updatedSessionObj = {
        id: targetSessionId,
        promptTitle: currentPrompt,
        createdAt: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        messages: [userMsg],
      };
      setSessions((prev) => [updatedSessionObj, ...prev]);
      setActiveSessionId(targetSessionId);
    } else {
      updatedSessionObj = {
        ...activeSession,
        messages: [...existingMessages, userMsg],
      };
      setSessions((prev) =>
        prev.map((s) => (s.id === targetSessionId ? updatedSessionObj : s)),
      );
    }

    setTimeout(() => scrollToBottom("smooth"), 60);

    try {
      let generatedHtml = "";
      let generatedTitle = `${currentPrompt.slice(0, 50)}${
        currentPrompt.length > 50 ? "..." : ""
      }`;

      try {
        const res = await axios.post(
          "https://draftonaut.onrender.com/api/ai/generate",
          {
            prompt: currentPrompt,
            conversationHistory,
            uid: auth.currentUser?.uid || null,
          },
        );
        const rawOutput = res.data.html || res.data.content || "";
        generatedHtml = normalizeResponseHtml(rawOutput);
        if (res.data.title) generatedTitle = res.data.title;
      } catch (apiError) {
        console.warn(
          "AI endpoint unreachable, using structured fallback:",
          apiError.message,
        );
        await new Promise((r) => setTimeout(r, 700));
        generatedHtml = buildFallbackDocument(currentPrompt);
      }

      const aiMsgId = `ai_${Date.now()}`;
      const aiMsg = {
        id: aiMsgId,
        role: "assistant",
        title: generatedTitle,
        html: generatedHtml,
      };

      const finalSessionObj = {
        ...updatedSessionObj,
        messages: [...updatedSessionObj.messages, aiMsg],
      };

      setSessions((prev) =>
        prev.map((s) => (s.id === targetSessionId ? finalSessionObj : s)),
      );

      saveSessionToAccount(finalSessionObj);
      startTypingEffect(aiMsgId, generatedHtml);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickPrompt = (text) => {
    setPrompt(`Draft a ${text}`);
    setMobileChips(shuffleArray(QUICK_PROMPTS).slice(0, 6));
    heroInputRef.current?.focus();
  };

  const handleNewDocument = () => {
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    setTypingMsgId(null);
    setTypedHtml("");
    setActiveSessionId(null);
    setPrompt("");
    setMobileChips(shuffleArray(QUICK_PROMPTS).slice(0, 6));
    if (isMobile) setSidebarOpen(false);
  };

  const handleSelectSession = (sessionId) => {
    if (!currentUser && !auth.currentUser) {
      openLoginModal("Please log in to view your saved chat history.");
      return;
    }
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    setTypingMsgId(null);
    setTypedHtml("");
    setActiveSessionId(sessionId);
    if (isMobile) setSidebarOpen(false);
    setTimeout(() => scrollToBottom("auto"), 50);
  };

  const handleDeleteSession = async (id, e) => {
    e.stopPropagation();
    setSessions((prev) => prev.filter((item) => item.id !== id));
    if (activeSessionId === id) {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
      setActiveSessionId(null);
      setTypingMsgId(null);
      setTypedHtml("");
    }

    const uid = auth.currentUser?.uid;
    if (uid) {
      try {
        await axios.delete(
          `https://draftonaut.onrender.com/api/ai/chats/${uid}/${id}`,
        );
      } catch (error) {
        console.warn("Could not delete AI chat from account:", error.message);
      }
    }
  };

  const handleCopyText = (msgId, html) => {
    navigator.clipboard.writeText(stripHtml(html));
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleEditDraft = (draft) => {
    const documentHtml =
      draft.html || draft.content || draft.text || draft.agreementHtml || "";
    if (
      draft.status === "Saved Bundle" ||
      (draft.title && draft.title.includes("Bundle")) ||
      documentHtml
    ) {
      localStorage.setItem(
        "generatedDocuments",
        JSON.stringify([
          { title: draft.title || "Saved Document Bundle", html: documentHtml },
        ]),
      );
      navigate("/document-preview");
    } else {
      navigate(`/draft/${draft._id}`);
    }
  };

  const handleProtectedAction = (actionCallback) => {
    if (!currentUser && !auth.currentUser) {
      openLoginModal(
        "Please log in to your account to view your work and start drafting documents.",
      );
    } else {
      actionCallback();
    }
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Questrial&display=swap');

          body { overflow: hidden; margin: 0; padding: 0; }
          .font-questrial {
            font-family: "Questrial", system-ui, -apple-system, sans-serif;
            font-weight: 400;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

          .chat-scrollbar::-webkit-scrollbar { width: 0.35rem; }
          .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .chat-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.22); border-radius: 0.5rem; }
          .chat-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.42); }

          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(0.85rem); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up { animation: fadeInUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both; }

          @keyframes backdropIn {
            0% { opacity: 0; }
            100% { opacity: 1; }
          }
          .animate-backdrop-in { animation: backdropIn 0.25s ease-out forwards; }

          @keyframes modalPopIn {
            0% { opacity: 0; transform: translateY(1rem) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          .animate-modal-pop { animation: modalPopIn 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
          .animate-blink { animation: blink 0.9s step-end infinite; }

          @keyframes skeletonWave {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
          .skeleton-bar {
            background: linear-gradient(90deg, #eff2f6 25%, #e2e8f0 50%, #eff2f6 75%);
            background-size: 200% 100%;
            animation: skeletonWave 1.5s infinite linear;
          }

          .ai-response-body {
            font-family: "Questrial", system-ui, -apple-system, sans-serif;
            color: #111111;
            font-size: 0.95rem;
            font-weight: 400;
            line-height: 1.7;
            letter-spacing: 0.01em;
            word-wrap: break-word;
            text-shadow: none;
          }
          .ai-response-body h1 {
            font-size: 1.3rem;
            font-weight: 600;
            color: #000000;
            line-height: 1.35;
            margin-top: 0.25rem;
            margin-bottom: 0.85rem;
            padding-bottom: 0.4rem;
            border-bottom: 0.0625rem solid rgba(0, 0, 0, 0.1);
          }
          .ai-response-body h2 {
            font-size: 1.12rem;
            font-weight: 600;
            color: #000000;
            line-height: 1.4;
            margin-top: 1.25rem;
            margin-bottom: 0.5rem;
          }
          .ai-response-body h3 {
            font-size: 1.02rem;
            font-weight: 600;
            color: #000000;
            line-height: 1.45;
            margin-top: 1rem;
            margin-bottom: 0.35rem;
          }
          .ai-response-body p {
            color: #1e293b;
            margin-top: 0;
            margin-bottom: 0.8rem;
          }
          .ai-response-body p:last-child {
            margin-bottom: 0;
          }
          .ai-response-body strong,
          .ai-response-body b {
            font-weight: 600;
            color: #0f172a;
          }
          .ai-response-body em,
          .ai-response-body i {
            color: #334155;
            font-style: italic;
          }
          .ai-response-body ul,
          .ai-response-body ol {
            padding-left: 1.35rem;
            margin-top: 0.25rem;
            margin-bottom: 0.85rem;
            color: #1e293b;
          }
          .ai-response-body ul { list-style-type: disc; }
          .ai-response-body ol { list-style-type: decimal; }
          .ai-response-body li {
            color: #1e293b;
            margin-bottom: 0.4rem;
          }
          .ai-response-body hr {
            border: none;
            border-top: 0.0625rem solid rgba(0, 0, 0, 0.08);
            margin: 1.15rem 0;
          }
          .ai-response-body blockquote {
            border-left: 0.2rem solid #0169FE;
            padding: 0.45rem 0.9rem;
            margin: 0.85rem 0;
            color: #1e293b;
            background: #f8fafc;
            border-radius: 0 0.5rem 0.5rem 0;
          }
          .ai-response-body table {
            width: 100%;
            border-collapse: collapse;
            margin: 1rem 0;
            font-size: 0.88rem;
          }
          .ai-response-body th,
          .ai-response-body td {
            border: 0.0625rem solid rgba(15, 23, 42, 0.14);
            padding: 0.55rem 0.75rem;
            text-align: left;
            vertical-align: top;
            color: #1e293b;
          }
          .ai-response-body th {
            background: #f8fafc;
            font-weight: 600;
            color: #0f172a;
          }
        `}
      </style>

      {/* Main Split Screen Container */}
      <div className="h-dvh w-full flex relative font-questrial overflow-hidden bg-black">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0"
          role="presentation"
          style={{
            backgroundImage: `url(${isMobile ? mobileBgImage : pcbgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        {/* Subtle Ambient Vignette for Crisp Contrast */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.22) 100%)",
          }}
        />

        {/* Mobile Sidebar Backdrop */}
        <div
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ease-in-out ${
            sidebarOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        />

        {/* ========================================================= */}
        {/* ELEVATED WHITE SIDEBAR                                    */}
        {/* ========================================================= */}
        <aside
          aria-label="Workspace Sidebar"
          className={`fixed md:relative z-50 md:z-20 top-0 left-0 h-full shrink-0 bg-white/98 backdrop-blur-xl border-r border-slate-200/80 flex flex-col overflow-hidden transition-all duration-300 ease-in-out font-questrial shadow-2xl md:shadow-sm ${
            sidebarOpen
              ? "w-4/5 sm:w-72 md:w-72 translate-x-0 opacity-100"
              : "w-4/5 sm:w-72 md:w-0 -translate-x-full md:translate-x-0 opacity-0 border-r-0 pointer-events-none"
          }`}
        >
          <div className="w-72 max-w-full h-full flex flex-col bg-white">
            {/* Top Header Row */}
            <div className="h-18 md:h-24 px-5 flex items-center justify-between shrink-0 border-b border-slate-100">
              <Link
                to="/"
                className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
              >
                <img
                  src={mobileLogo}
                  alt="Draftonaut Legal Drafting AI"
                  width="130"
                  height="44"
                  className="h-9 md:h-11 object-contain object-left"
                />
              </Link>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowSidebarSearch((prev) => !prev);
                    if (showSidebarSearch) setSidebarSearch("");
                  }}
                  title="Search chats"
                  aria-label="Search chat history"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    showSidebarSearch
                      ? "bg-[#0169FE]/10 text-[#0169FE]"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <svg
                    className="w-4.5 h-4.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 20l-3.5-3.5"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  title="Close sidebar"
                  aria-label="Close sidebar"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4.5 h-4.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2.5" />
                    <path strokeLinecap="round" d="M9 4v16" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Expandable Search Bar */}
            {showSidebarSearch && (
              <div className="px-3.5 pt-3 pb-1 shrink-0 animate-fade-in-up">
                <div className="flex items-center bg-slate-50 rounded-xl px-3 py-2 border border-slate-200 focus-within:border-[#0169FE]/60 focus-within:bg-white transition-all">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={sidebarSearch}
                    onChange={(e) => setSidebarSearch(e.target.value)}
                    placeholder="Search history..."
                    className="flex-1 bg-transparent text-sm text-[#111111] placeholder:text-slate-400 outline-none font-normal"
                  />
                  {sidebarSearch && (
                    <button
                      type="button"
                      onClick={() => setSidebarSearch("")}
                      className="text-slate-400 hover:text-black text-xs pl-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Primary Action + Nav Items */}
            <div className="px-3.5 pt-3.5 pb-2 space-y-1 shrink-0">
              <button
                type="button"
                onClick={handleNewDocument}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm text-white bg-linear-to-r from-[#0169FE] to-[#0055D4] hover:brightness-105 shadow-sm transition-all cursor-pointer text-left mb-2"
              >
                <span className="flex items-center gap-2.5">
                  <svg
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 5v14M5 12h14"
                    />
                  </svg>
                  <span>New Draft Chat</span>
                </span>
              </button>

              <Link
                to="/all-documents"
                onClick={() => {
                  if (isMobile) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-normal text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors cursor-pointer text-left"
              >
                <svg
                  className="w-4 h-4 text-slate-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.75"
                >
                  <rect x="4" y="4" width="6" height="6" rx="1" />
                  <rect x="14" y="4" width="6" height="6" rx="1" />
                  <rect x="4" y="14" width="6" height="6" rx="1" />
                  <rect x="14" y="14" width="6" height="6" rx="1" />
                </svg>
                <span>Templates</span>
              </Link>

              <Link
                to="/client-payments"
                onClick={() => {
                  if (isMobile) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-normal text-slate-700 hover:bg-slate-100 hover:text-slate-950 transition-colors cursor-pointer text-left"
              >
                <svg
                  className="w-4 h-4 text-slate-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.75"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 7v5l3 2"
                  />
                </svg>
                <span>Client Payments</span>
              </Link>
            </div>

            <div className="mx-4 my-1.5 border-t border-slate-100 shrink-0" />

            {/* Chat History Header */}
            <div className="px-4 pt-2 pb-1.5 flex items-center justify-between shrink-0">
              <span className="text-[11px] uppercase tracking-widest text-slate-400">
                Recent Chats
              </span>
              <button
                type="button"
                onClick={() => setSortOldestFirst((prev) => !prev)}
                title={
                  sortOldestFirst
                    ? "Showing oldest first"
                    : "Showing newest first"
                }
                aria-label="Sort chat history"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  sortOldestFirst
                    ? "bg-[#0169FE]/10 text-[#0169FE]"
                    : "text-slate-400 hover:bg-slate-100 hover:text-slate-800"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 5h18l-7 8v5l-4 2v-7L3 5z"
                  />
                </svg>
              </button>
            </div>

            {/* Chat History List */}
            <div className="flex-1 overflow-y-auto px-3.5 pb-3 space-y-1.5 chat-scrollbar">
              {visibleSessions.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs bg-slate-50 rounded-xl text-slate-500 border border-slate-100">
                  {sidebarSearch
                    ? "No matching chats found."
                    : "Your recent chats will appear here."}
                </div>
              ) : (
                visibleSessions.map((item) => {
                  const isSelected = activeSessionId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectSession(item.id)}
                      className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? "bg-[#0169FE]/8 text-[#0169FE] border border-[#0169FE]/25"
                          : "bg-slate-50/70 hover:bg-slate-100 text-[#111111] border border-transparent"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-xs truncate"
                          title={item.promptTitle}
                        >
                          {item.promptTitle}
                        </p>
                        {item.createdAt && (
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {item.createdAt}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSession(item.id, e)}
                        title="Delete chat"
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 text-xs px-1 transition-opacity duration-150 cursor-pointer shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* BOTTOM PINNED: NEED HELP? */}
            <div className="p-3.5 border-t border-slate-100 bg-white shrink-0">
              {showHelpContact && (
                <div className="mb-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 animate-fade-in-up">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] uppercase tracking-wider text-[#0169FE]">
                      Contact Us
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowHelpContact(false)}
                      className="text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href="tel:+918976501705"
                      className="text-sm text-slate-900 hover:text-[#0169FE] transition-colors flex items-center gap-1.5"
                    >
                      <svg
                        className="w-3.5 h-3.5 text-[#0169FE]"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                        />
                      </svg>
                      8976501705
                    </a>
                    <button
                      type="button"
                      onClick={handleCopySupportPhone}
                      className="text-[10px] uppercase tracking-wider px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-600 hover:border-[#0169FE] hover:text-[#0169FE] transition-colors cursor-pointer"
                    >
                      {copiedPhone ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <Link
                    to="/contact-us"
                    onClick={() => {
                      setShowHelpContact(false);
                      if (isMobile) setSidebarOpen(false);
                    }}
                    className="mt-2.5 block text-center w-full py-1.5 rounded-lg bg-[#0169FE] text-white text-xs uppercase tracking-wider hover:bg-[#0153CB] transition-colors cursor-pointer"
                  >
                    Open Contact Page
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowHelpContact((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                  showHelpContact
                    ? "bg-[#0169FE]/10 text-[#0169FE]"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <svg
                    className="w-4 h-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3m.08 4h.01"
                    />
                  </svg>
                  <span>Need Help?</span>
                </span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    showHelpContact ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 15l7-7 7 7"
                  />
                </svg>
              </button>
            </div>
          </div>
        </aside>

        {/* --- RIGHT MAIN WORKSPACE --- */}
        <div className="flex-1 h-full flex flex-col relative z-10 overflow-hidden transition-all duration-300 ease-in-out font-questrial">
          <Navbar
            currentUser={currentUser}
            onMyWorkClick={() =>
              handleProtectedAction(() => setShowPopup(true))
            }
            sidebarOpen={sidebarOpen}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

          {/* CENTERED CONTENT AREA */}
          <main className="flex-1 flex flex-col w-full overflow-hidden px-4 sm:px-8 md:px-12">
            <div
              className={`w-full max-w-225 mx-auto h-full flex flex-col transition-all duration-300 ease-in-out ${
                activeSession ? "overflow-hidden" : "overflow-visible"
              }`}
            >
              {!activeSession ? (
                <div className="flex-1 flex flex-col justify-center pb-8 sm:pb-14 md:pb-20">
                  {/* Hero Heading: Static SEO H1 for Crawlers + Visual Typewriter */}
                  <div className="w-full mb-4 sm:mb-6 px-0.5 sm:px-1.5">
                    <h1 className="text-[1.75rem] sm:whitespace-nowrap sm:text-[clamp(1.6rem,4.1vw,3.55rem)] text-white font-normal tracking-tight leading-[1.15] sm:leading-tight min-h-[2.3em] sm:min-h-[1.25em] drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
                      <span className="sr-only">
                        Legal Drafting AI — Draft CIDCO &amp; Indian Legal
                        Documents in 30 Seconds
                      </span>
                      <span aria-hidden="true">
                        {typewriterText}
                        <span className="inline-block w-0.5 h-[0.82em] bg-white/90 ml-1 align-middle animate-blink"></span>
                      </span>
                    </h1>
                  </div>

                  {/* Command Bar */}
                  <form
                    onSubmit={handleGenerate}
                    className="w-full px-0.5 sm:px-1.5 relative animate-fade-in-up"
                    style={{ animationDelay: "0.12s" }}
                  >
                    <div className="group bg-white/98 backdrop-blur-xl rounded-full h-12 sm:h-14 md:h-15 pl-2.5 sm:pl-5 pr-1.5 sm:pr-2.5 flex items-center gap-2 sm:gap-3 border border-white/80 shadow-[0_20px_50px_rgba(0,0,0,0.28)] focus-within:ring-4 focus-within:ring-white/25 transition-all duration-300">
                      <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#0169FE]/10 text-[#0169FE] flex items-center justify-center shrink-0">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="1.8"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
                          />
                        </svg>
                      </div>

                      <input
                        ref={heroInputRef}
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Ask Draftonaut AI to draft..."
                        aria-label="Ask Draftonaut Legal Drafting AI to draft any document"
                        className="flex-1 min-w-0 bg-transparent border-none text-[#0F172A] py-2 pr-1 text-[14px] sm:text-base md:text-[17px] outline-none placeholder:text-slate-400 font-normal w-full font-questrial"
                      />

                      {!prompt.trim() && (
                        <span className="hidden sm:inline-flex items-center px-2 py-0.5 text-[11px] text-slate-400 bg-slate-100 rounded-md border border-slate-200/80 select-none shrink-0">
                          Enter ↵
                        </span>
                      )}

                      <button
                        type="submit"
                        disabled={!prompt.trim()}
                        title="Generate Document"
                        aria-label="Generate Legal Document"
                        className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                          prompt.trim()
                            ? "bg-[#0169FE] text-white hover:bg-[#0153CB] shadow-md scale-100 cursor-pointer"
                            : "bg-slate-100 text-slate-400 cursor-not-allowed"
                        }`}
                      >
                        <svg
                          className="w-4.5 h-4.5 sm:w-5 sm:h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 12h14M13 6l6 6-6 6"
                          />
                        </svg>
                      </button>
                    </div>
                  </form>

                  {/* Subtext */}
                  <p
                    className="w-full text-left px-1 sm:px-3 text-white/80 text-xs sm:text-[13.5px] mt-3 sm:mt-4 font-normal leading-relaxed animate-fade-in-up"
                    style={{ animationDelay: "0.2s" }}
                  >
                    India&apos;s Legal Drafting AI — generating precise legal
                    clauses for advocates, Legal documentation, property deeds
                    &amp; agreements.
                  </p>

                  {/* Mobile: Randomly Shuffled Pill Chips */}
                  <div
                    className="flex md:hidden flex-wrap items-center gap-2 mt-4 px-0.5 animate-fade-in-up"
                    style={{ animationDelay: "0.28s" }}
                  >
                    {mobileChips.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleQuickPrompt(item)}
                        className="px-3.5 py-2 rounded-full text-xs text-white bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/25 transition-all duration-200 cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>

                  {/* Desktop: Quick-Start Suggestion Chips */}
                  <div
                    className="hidden md:flex flex-wrap items-center gap-2 mt-6 px-1.5 animate-fade-in-up"
                    style={{ animationDelay: "0.28s" }}
                  >
                    {QUICK_PROMPTS.slice(0, 4).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleQuickPrompt(item)}
                        className="px-3.5 py-1.5 rounded-full text-[13px] text-white/90 bg-white/8 hover:bg-white/16 backdrop-blur-md border border-white/[0.14] hover:border-white/30 transition-all duration-200 cursor-pointer flex items-center gap-1.5"
                      >
                        <span className="opacity-70">+</span>
                        <span>{item}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex-1 relative overflow-hidden">
                    <div
                      ref={scrollContainerRef}
                      onScroll={handleScroll}
                      className="h-full overflow-y-auto scroll-smooth chat-scrollbar px-1 sm:px-2 space-y-4 sm:space-y-5 pt-2 pb-6 font-questrial"
                    >
                      {activeSession.messages.map((msg) => {
                        if (msg.role === "user") {
                          return (
                            <div
                              key={msg.id}
                              className="flex justify-end animate-fade-in-up"
                            >
                              <div className="max-w-[88%] sm:max-w-3/4 bg-white/95 backdrop-blur-md text-[#0F172A] px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl rounded-tr-sm border border-white/60 text-sm sm:text-base leading-relaxed font-normal whitespace-pre-wrap shadow-lg">
                                {msg.content}
                              </div>
                            </div>
                          );
                        }

                        const isCurrentlyTyping = typingMsgId === msg.id;
                        const htmlToRender = isCurrentlyTyping
                          ? typedHtml
                          : normalizeResponseHtml(msg.html);

                        return (
                          <article
                            key={msg.id}
                            className="bg-white/98 backdrop-blur-xl rounded-2xl border border-white/70 shadow-xl overflow-hidden animate-fade-in-up"
                          >
                            <div className="px-4 sm:px-7 py-2.5 sm:py-3 bg-slate-50/90 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="w-2 h-2 rounded-full bg-[#0169FE] shrink-0" />
                                <span className="text-xs sm:text-sm text-slate-600 truncate">
                                  {msg.title || "Legal Draft"}
                                </span>
                              </div>

                              {!isCurrentlyTyping && (
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyText(msg.id, msg.html)
                                    }
                                    title="Copy response"
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
                                  >
                                    {copiedId === msg.id ? "Copied" : "Copy"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      exportToWord(msg.title, msg.html)
                                    }
                                    title="Download Word (.doc)"
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-[#0169FE] bg-[#0169FE]/8 hover:bg-[#0169FE]/15 transition-colors cursor-pointer"
                                  >
                                    Word
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      exportToPDF(msg.title, msg.html)
                                    }
                                    title="Print / Save PDF"
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-slate-700 bg-slate-200/60 hover:bg-slate-200 transition-colors cursor-pointer"
                                  >
                                    PDF
                                  </button>
                                </div>
                              )}
                            </div>

                            <div className="p-4 sm:p-7 overflow-x-auto">
                              <div className="ai-response-body">
                                <div
                                  dangerouslySetInnerHTML={{
                                    __html: htmlToRender,
                                  }}
                                />
                                {isCurrentlyTyping && (
                                  <span className="inline-block w-1.5 h-4 bg-[#0169FE] ml-1 align-middle animate-blink"></span>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}

                      {isGenerating && (
                        <div
                          aria-label="Loading"
                          className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-white/70 shadow-xl space-y-3 animate-fade-in-up"
                        >
                          <div className="h-3.5 w-2/5 rounded-md skeleton-bar"></div>
                          <div className="h-3 w-full rounded-md skeleton-bar"></div>
                          <div className="h-3 w-11/12 rounded-md skeleton-bar"></div>
                          <div className="h-3 w-3/4 rounded-md skeleton-bar"></div>
                        </div>
                      )}

                      <div ref={contentEndRef} />
                    </div>

                    {showScrollBtn && (
                      <button
                        type="button"
                        onClick={() => scrollToBottom("smooth")}
                        title="Scroll to latest"
                        aria-label="Scroll to latest message"
                        className="absolute bottom-4 right-4 z-30 w-9 h-9 rounded-full bg-white shadow-lg border border-slate-200 text-[#111111] flex items-center justify-center hover:bg-slate-50 transition-all duration-200 cursor-pointer"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2.2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 14l-7 7m0 0l-7-7m7 7V3"
                          />
                        </svg>
                      </button>
                    )}
                  </div>

                  {/* Active Chat Bottom Command Bar */}
                  <div className="shrink-0 pt-2 pb-4 sm:pb-6 px-0.5 sm:px-1.5 z-20">
                    <form onSubmit={handleGenerate} className="w-full">
                      <div className="bg-white/98 backdrop-blur-xl rounded-full h-12 sm:h-13 pl-2 pr-1.5 sm:pr-2.5 flex items-center gap-2 border border-white/80 shadow-[0_16px_40px_rgba(0,0,0,0.25)] focus-within:ring-4 focus-within:ring-white/25 transition-all duration-300">
                        <button
                          type="button"
                          onClick={handleNewDocument}
                          title="New Chat"
                          aria-label="Start new chat"
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer text-xl font-light"
                        >
                          +
                        </button>
                        <input
                          type="text"
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="Reply to continue..."
                          className="flex-1 min-w-0 bg-transparent border-none text-[#0F172A] py-2 pr-1 text-sm sm:text-base outline-none placeholder:text-slate-400 font-normal w-full font-questrial"
                        />
                        <button
                          type="submit"
                          disabled={!prompt.trim() || isGenerating}
                          title="Send"
                          aria-label="Send message"
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                            prompt.trim() && !isGenerating
                              ? "bg-[#0169FE] text-white hover:bg-[#0153CB] shadow-sm cursor-pointer"
                              : "bg-slate-100 text-slate-400 cursor-not-allowed"
                          }`}
                        >
                          <svg
                            className="w-4.5 h-4.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 12h14M13 6l6 6-6 6"
                            />
                          </svg>
                        </button>
                      </div>
                    </form>
                  </div>
                </>
              )}
            </div>
          </main>
        </div>

        {/* --- MY WORK MODAL --- */}
        {showPopup && (
          <div
            onClick={() => setShowPopup(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-backdrop-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white/95 backdrop-blur-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl border border-white/80 rounded-2xl overflow-hidden animate-modal-pop font-questrial"
            >
              <div className="p-5 sm:p-6 md:p-7 border-b border-slate-100 flex justify-between items-center bg-slate-50/70 shrink-0">
                <div>
                  <h2 className="text-xl sm:text-2xl font-normal text-[#0F172A] tracking-tight">
                    My Work
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Manage and edit your saved drafts
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPopup(false)}
                  aria-label="Close My Work modal"
                  className="p-2 rounded-full text-slate-500 hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.7"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto grow space-y-3 hide-scrollbar bg-white">
                {drafts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 sm:h-48 text-center">
                    <p className="text-slate-500 font-normal text-base sm:text-lg">
                      No documents saved yet.
                    </p>
                  </div>
                ) : (
                  drafts.map((draft) => (
                    <div
                      key={draft._id}
                      className="group flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50/60 border border-slate-200/70 p-4 sm:p-5 rounded-xl hover:border-[#0169FE]/40 hover:bg-white transition-all gap-3"
                    >
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <h4 className="font-normal text-[#0F172A] truncate text-base sm:text-lg">
                          {draft.title || "Untitled Document"}
                        </h4>
                        <span className="inline-block mt-1.5 px-2.5 py-0.5 text-xs font-normal bg-[#0169FE]/8 text-[#0169FE] rounded-full">
                          {draft.status || "Draft"}
                        </span>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setShowPopup(false);
                            handleEditDraft(draft);
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 bg-[#0169FE] text-white text-xs sm:text-sm font-normal hover:bg-[#0153CB] transition-all rounded-full cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 bg-transparent border border-slate-200 text-slate-600 text-xs sm:text-sm font-normal hover:bg-slate-100 transition-all rounded-full cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- SMOOTH LOGIN REQUIRED POPUP --- */}
        {showLoginPrompt && (
          <div
            onClick={() => setShowLoginPrompt(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-backdrop-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white/95 backdrop-blur-2xl border border-white/80 w-full max-w-sm shadow-2xl p-7 sm:p-8 text-center rounded-2xl animate-modal-pop font-questrial relative"
            >
              <button
                type="button"
                onClick={() => setShowLoginPrompt(false)}
                aria-label="Close"
                className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              <div className="mx-auto flex items-center justify-center h-13 w-13 bg-[#0169FE]/10 mb-5 rounded-2xl">
                <svg
                  className="h-6 w-6 text-[#0169FE]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>

              <h2 className="text-xl sm:text-2xl font-normal text-[#0F172A] mb-2">
                Sign in to continue
              </h2>
              <p className="text-slate-500 mb-7 text-sm sm:text-base leading-relaxed">
                {loginPromptReason}
              </p>

              <div className="flex flex-col gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setShowLoginPrompt(false)}
                  className="w-full px-5 py-3 text-sm font-normal text-white bg-[#0169FE] hover:bg-[#0153CB] rounded-full shadow-md transition-all duration-200 cursor-pointer"
                >
                  Sign in
                </Link>
                <button
                  type="button"
                  onClick={() => setShowLoginPrompt(false)}
                  className="w-full px-5 py-2.5 text-sm font-normal text-slate-600 bg-transparent hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Dashboard;
