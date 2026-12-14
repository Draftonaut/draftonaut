import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import mobileLogo from "../assets/logoblue.png";
import pcbgImage from "../assets/pcbg.png";
import mobileBgImage from "../assets/mobilebg.jpg";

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

// Converts Markdown or preserves structured HTML for clean response formatting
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

  const handleLogin = () => navigate("/login");
  const userEmail = currentUser?.email || "";
  const firstLetter = userEmail ? userEmail.charAt(0).toUpperCase() : "";

  return (
    <div className="w-full z-30 px-4 md:px-6 bg-transparent shrink-0 font-futura">
      <nav className="w-full h-20 md:h-24 flex items-center justify-between max-w-350 mx-auto gap-4">
        {/* Left Side Logo: Click to open Sidebar when collapsed */}
        <div
          onClick={onOpenSidebar}
          title="Open Sidebar"
          className={`shrink-0 flex items-center gap-2.5 justify-start cursor-pointer transition-all duration-300 ease-in-out ${
            sidebarOpen
              ? "md:opacity-0 md:pointer-events-none md:-translate-x-4"
              : "opacity-100 translate-x-0"
          }`}
        >
          <img
            src={mobileLogo}
            alt="Draftonaut"
            className="hidden md:block h-12 md:h-16 object-contain object-left hover:opacity-85 transition-opacity"
          />
          <img
            src={mobileLogo}
            alt="Draftonaut"
            className="md:hidden h-12 sm:h-16 object-contain object-left hover:opacity-85 transition-opacity"
          />
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center justify-end gap-5 lg:gap-8 ml-auto shrink-0">
          <div className="flex items-center gap-5 lg:gap-8 text-xs lg:text-sm font-normal">
            <button
              onClick={() => navigate("/all-documents")}
              className="whitespace-nowrap shrink-0 text-[#0169FE] hover:text-[#0153CB] transition-colors tracking-widest uppercase cursor-pointer"
            >
              Templates
            </button>
            <button
              onClick={onMyWorkClick}
              className="whitespace-nowrap shrink-0 text-[#0169FE] font-medium hover:text-[#0153CB] transition-colors tracking-widest uppercase cursor-pointer"
            >
              My Work
            </button>
            <button
              onClick={() => navigate("/client-payments")}
              className="whitespace-nowrap shrink-0 text-[#0169FE] hover:text-[#0153CB] transition-colors tracking-widest uppercase cursor-pointer"
            >
              Client Payments
            </button>
            <button
              onClick={() => navigate("/pricing")}
              className="whitespace-nowrap shrink-0 text-[#0169FE] hover:text-[#0153CB] transition-colors tracking-widest uppercase cursor-pointer"
            >
              Pricing
            </button>
          </div>

          {/* Desktop Auth */}
          <div className="relative ml-2 shrink-0">
            {userEmail ? (
              <>
                <button
                  onClick={() => setOpen(!open)}
                  className="w-10 h-10 bg-[#0169FE] text-white font-normal text-sm hover:bg-[#0153CB] transition-colors rounded-lg flex items-center justify-center ring-2 ring-[#0169FE]/20 ring-offset-2 ring-offset-transparent cursor-pointer"
                >
                  {firstLetter}
                </button>
                {open && (
                  <div className="absolute right-0 top-13 w-64 bg-white/95 backdrop-blur-xl shadow-2xl border border-white/60 rounded-xl overflow-hidden z-50 animate-fade-in-up">
                    <div className="p-4 border-b border-[#0169FE]/10 bg-[#0169FE]/5">
                      <p className="text-sm font-normal text-[#111111] truncate">
                        {userEmail}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-sm text-[#111111] font-normal hover:bg-[#0169FE]/5 transition-colors cursor-pointer"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="whitespace-nowrap text-[#0169FE] border border-[#0169FE]/40 px-5 py-2 rounded-lg hover:bg-[#0169FE] hover:text-white font-normal text-xs lg:text-sm tracking-widest uppercase transition-all cursor-pointer"
              >
                Login
              </button>
            )}
          </div>
        </div>

        {/* Mobile Right Menu Icon */}
        <div className="flex-1 flex justify-end md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 text-white focus:outline-none hover:opacity-80 transition-opacity rounded-lg"
          >
            <svg
              className="w-7 h-7 sm:w-8 sm:h-8 font-light"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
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
        <div className="md:hidden absolute top-20 sm:top-24 left-4 right-4 bg-white/95 backdrop-blur-2xl shadow-2xl border border-white/60 flex flex-col rounded-xl overflow-hidden z-50 animate-fade-in-up">
          <button
            onClick={() => {
              navigate("/all-documents");
              setMobileMenuOpen(false);
            }}
            className="p-4 border-b border-[#0169FE]/10 text-left font-normal text-sm tracking-wider text-[#111111] hover:bg-[#0169FE]/5 transition-colors"
          >
            Templates
          </button>
          <button
            onClick={() => {
              onMyWorkClick();
              setMobileMenuOpen(false);
            }}
            className="p-4 border-b border-[#0169FE]/10 text-left font-medium text-sm tracking-wider text-[#111111] hover:bg-[#0169FE]/5 transition-colors"
          >
            My Work
          </button>
          <button
            onClick={() => {
              navigate("/client-payments");
              setMobileMenuOpen(false);
            }}
            className="p-4 border-b border-[#0169FE]/10 text-left font-normal text-sm tracking-wider text-[#111111] hover:bg-[#0169FE]/5 transition-colors"
          >
            Client Payments
          </button>
          <button
            onClick={() => {
              navigate("/pricing");
              setMobileMenuOpen(false);
            }}
            className="p-4 border-b border-[#0169FE]/10 text-left font-normal text-sm tracking-wider text-[#111111] hover:bg-[#0169FE]/5 transition-colors"
          >
            Pricing
          </button>
          {userEmail ? (
            <button
              onClick={handleLogout}
              className="p-4 text-left font-normal text-sm tracking-wider text-[#111111] hover:bg-[#0169FE]/5 transition-colors"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => {
                handleLogin();
                setMobileMenuOpen(false);
              }}
              className="p-4 text-left font-medium text-sm tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
            >
              Login
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// --- MAIN DASHBOARD ---
function Dashboard() {
  const navigate = useNavigate();
  const scrollContainerRef = useRef(null);
  const contentEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const searchInputRef = useRef(null);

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

  // Sidebar State
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.innerWidth >= 768,
  );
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
  const fullText = "Draft CIDCO Docs with AI + Automation.";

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
    }, 80);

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

  // HTML-safe smooth streaming animation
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

  const handleNewDocument = () => {
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    setTypingMsgId(null);
    setTypedHtml("");
    setActiveSessionId(null);
    setPrompt("");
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
          @import url('https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap');

          body { overflow: hidden; margin: 0; padding: 0; }
          .font-futura {
            font-family: "Futura PT", "Futura", "Poppins", system-ui, -apple-system, sans-serif;
            font-weight: 300;
          }
          .font-sidebar {
            font-family: "Nunito", system-ui, -apple-system, sans-serif;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

          .chat-scrollbar::-webkit-scrollbar { width: 0.35rem; }
          .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .chat-scrollbar::-webkit-scrollbar-thumb { background: rgba(1, 105, 254, 0.22); border-radius: 0.5rem; }
          .chat-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(1, 105, 254, 0.45); }

          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(0.75rem); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up { animation: fadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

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
            font-family: "Futura PT", "Futura", "Poppins", system-ui, -apple-system, sans-serif;
            color: #111111;
            font-size: 1rem;
            font-weight: 400;
            line-height: 1.75;
            letter-spacing: 0.01em;
            word-wrap: break-word;
            text-shadow: none;
          }
          .ai-response-body h1 {
            font-size: 1.4rem;
            font-weight: 600;
            color: #000000;
            line-height: 1.35;
            margin-top: 0.25rem;
            margin-bottom: 1rem;
            padding-bottom: 0.45rem;
            border-bottom: 0.0625rem solid rgba(0, 0, 0, 0.12);
          }
          .ai-response-body h2 {
            font-size: 1.15rem;
            font-weight: 600;
            color: #000000;
            line-height: 1.4;
            margin-top: 1.4rem;
            margin-bottom: 0.55rem;
          }
          .ai-response-body h3 {
            font-size: 1.03rem;
            font-weight: 600;
            color: #000000;
            line-height: 1.45;
            margin-top: 1.15rem;
            margin-bottom: 0.4rem;
          }
          .ai-response-body p {
            color: #111111;
            margin-top: 0;
            margin-bottom: 0.9rem;
          }
          .ai-response-body p:last-child {
            margin-bottom: 0;
          }
          .ai-response-body strong,
          .ai-response-body b {
            font-weight: 600;
            color: #000000;
          }
          .ai-response-body em,
          .ai-response-body i {
            color: #111111;
            font-style: italic;
          }
          .ai-response-body ul {
            list-style-type: disc;
            padding-left: 1.45rem;
            margin-top: 0.25rem;
            margin-bottom: 0.95rem;
            color: #111111;
          }
          .ai-response-body ol {
            list-style-type: decimal;
            padding-left: 1.45rem;
            margin-top: 0.25rem;
            margin-bottom: 0.95rem;
            color: #111111;
          }
          .ai-response-body li {
            color: #111111;
            margin-bottom: 0.45rem;
            padding-left: 0.2rem;
          }
          .ai-response-body li::marker {
            color: #000000;
            font-weight: 500;
          }
          .ai-response-body hr {
            border: none;
            border-top: 0.0625rem solid rgba(0, 0, 0, 0.1);
            margin: 1.25rem 0;
          }
          .ai-response-body blockquote {
            border-left: 0.2rem solid #111111;
            padding: 0.45rem 0.95rem;
            margin: 0.95rem 0;
            color: #111111;
            background: #f8f9fa;
            border-radius: 0 0.4rem 0.4rem 0;
          }
          .ai-response-body code {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            font-size: 0.87em;
            color: #000000;
            background: #f3f4f6;
            padding: 0.12rem 0.38rem;
            border-radius: 0.25rem;
          }
          .ai-response-body pre {
            background: #f8f9fa;
            border: 0.0625rem solid rgba(0, 0, 0, 0.1);
            border-radius: 0.5rem;
            padding: 0.9rem 1.1rem;
            overflow-x: auto;
            margin: 0.95rem 0;
            color: #000000;
          }
          .ai-response-body pre code {
            background: transparent;
            padding: 0;
          }
          .ai-response-body table {
            width: 100%;
            border-collapse: collapse;
            margin: 1.15rem 0;
            font-size: 0.94rem;
          }
          .ai-response-body th,
          .ai-response-body td {
            border: 0.0625rem solid rgba(0, 0, 0, 0.16);
            padding: 0.65rem 0.9rem;
            text-align: left;
            vertical-align: top;
            color: #111111;
          }
          .ai-response-body th {
            background: #f8f9fa;
            font-weight: 600;
            color: #000000;
          }
        `}
      </style>

      {/* Main Split Screen Container */}
      <div className="h-screen w-full flex relative font-futura overflow-hidden bg-white">
        {/* Background Image — ALWAYS VISIBLE */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${isMobile ? mobileBgImage : pcbgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        {/* Mobile Sidebar Backdrop */}
        <div
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 bg-[#0169FE]/10 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300 ease-in-out ${
            sidebarOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        />

        {/* ========================================================= */}
        {/* SOLID WHITE SIDEBAR (NUNITO FONT)                         */}
        {/* ========================================================= */}
        <aside
          className={`fixed md:relative z-50 md:z-20 top-0 left-0 h-full shrink-0 bg-white border-r border-slate-200 flex flex-col overflow-hidden transition-all duration-300 ease-in-out font-sidebar shadow-sm ${
            sidebarOpen
              ? "w-4/5 sm:w-68 md:w-68 translate-x-0 opacity-100"
              : "w-4/5 sm:w-68 md:w-0 -translate-x-full md:translate-x-0 opacity-0 border-r-0 pointer-events-none"
          }`}
        >
          <div className="w-68 max-w-full h-full flex flex-col bg-white">
            {/* Top Header Row: Logo Left + Search & Collapse Icons Right */}
            <div className="h-20 md:h-24 px-4 flex items-center justify-between shrink-0 border-b border-slate-100">
              <div
                onClick={() => navigate("/")}
                className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
              >
                <img
                  src={mobileLogo}
                  alt="Draftonaut"
                  className="h-10 md:h-12 object-contain object-left"
                />
              </div>

              <div className="flex items-center gap-1">
                {/* Search Toggle Icon */}
                <button
                  onClick={() => {
                    setShowSidebarSearch((prev) => !prev);
                    if (showSidebarSearch) setSidebarSearch("");
                  }}
                  title="Search chats"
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

                {/* Sidebar Collapse Icon */}
                <button
                  onClick={() => setSidebarOpen(false)}
                  title="Close sidebar"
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

            {/* Expandable Inline Search Bar */}
            {showSidebarSearch && (
              <div className="px-3 pt-3 pb-1 shrink-0 animate-fade-in-up">
                <div className="flex items-center bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200 focus-within:border-[#0169FE]/60 focus-within:bg-white transition-all">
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
                      onClick={() => setSidebarSearch("")}
                      className="text-slate-400 hover:text-black text-xs pl-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Simple Uniform Navigation Items */}
            <div className="px-3 pt-3 pb-2 space-y-0.5 shrink-0">
              <button
                onClick={handleNewDocument}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-[#111111] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <svg
                  className="w-4 h-4 text-slate-600 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.75"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M11 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                  />
                </svg>
                <span>New Draft Chat</span>
              </button>

              <button
                onClick={() => {
                  navigate("/all-documents");
                  if (isMobile) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-[#111111] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <svg
                  className="w-4 h-4 text-slate-600 shrink-0"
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
              </button>

              <button
                onClick={() => {
                  if (isMobile) setSidebarOpen(false);
                  handleProtectedAction(() => setShowPopup(true));
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-[#111111] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <svg
                  className="w-4 h-4 text-slate-600 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.75"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
                  />
                </svg>
                <span>My Work</span>
              </button>

              <button
                onClick={() => {
                  navigate("/client-payments");
                  if (isMobile) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-[#111111] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <svg
                  className="w-4 h-4 text-slate-600 shrink-0"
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
              </button>

              <button
                onClick={() => {
                  navigate("/pricing");
                  if (isMobile) setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-normal text-[#111111] hover:bg-slate-100 transition-colors cursor-pointer text-left"
              >
                <svg
                  className="w-4 h-4 text-slate-600 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.75"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3l8 4v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V7l8-4z"
                  />
                </svg>
                <span>Pricing</span>
              </button>
            </div>

            {/* Subtle Section Divider */}
            <div className="mx-4 my-1.5 border-t border-slate-100 shrink-0" />

            {/* Chat History Header */}
            <div className="px-4 pt-2 pb-1.5 flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                Recent Chats
              </span>
              <button
                onClick={() => setSortOldestFirst((prev) => !prev)}
                title={
                  sortOldestFirst
                    ? "Showing oldest first"
                    : "Showing newest first"
                }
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
            <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5 chat-scrollbar">
              {visibleSessions.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs bg-slate-50 rounded-lg text-slate-500 border border-slate-100">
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
                      className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? "bg-[#0169FE]/8 text-[#0169FE] font-semibold border border-[#0169FE]/30"
                          : "bg-slate-50 hover:bg-slate-100 text-[#111111] font-normal border border-slate-100"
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
                          <span className="text-xs text-slate-400 block">
                            {item.createdAt}
                          </span>
                        )}
                      </div>
                      <button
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

            {/* BOTTOM PINNED: NEED HELP? & CONTACT US */}
            <div className="p-3 border-t border-slate-100 bg-white shrink-0">
              {showHelpContact && (
                <div className="mb-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 animate-fade-in-up">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0169FE]">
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
                      className="text-sm font-semibold text-slate-900 hover:text-[#0169FE] transition-colors flex items-center gap-1.5"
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
                      className="text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-600 hover:border-[#0169FE] hover:text-[#0169FE] transition-colors cursor-pointer"
                    >
                      {copiedPhone ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowHelpContact((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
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
        <div className="flex-1 h-full flex flex-col relative z-10 overflow-hidden transition-all duration-300 ease-in-out font-futura">
          <Navbar
            currentUser={currentUser}
            onMyWorkClick={() =>
              handleProtectedAction(() => setShowPopup(true))
            }
            sidebarOpen={sidebarOpen}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

          {/* CENTERED CONTENT AREA */}
          <main className="flex-1 flex flex-col w-full overflow-hidden px-4 md:px-6">
            <div className="w-full max-w-4xl mx-auto h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out">
              {!activeSession ? (
                <div className="flex-1 flex flex-col justify-center -mt-6 md:-mt-10">
                  <div className="w-full mb-5 md:mb-7 pl-1 md:pl-2">
                    <h1 className="text-4xl sm:text-5xl md:text-[3.5rem] text-[#0169FE] font-light tracking-tight min-h-12 sm:min-h-16 md:min-h-20 leading-tight">
                      {typewriterText}
                      <span className="inline-block w-0.5 md:w-0.75 h-8 sm:h-10 md:h-14 bg-[#0169FE] ml-1 align-middle animate-blink"></span>
                    </h1>
                  </div>

                  <form
                    onSubmit={handleGenerate}
                    className="w-full relative animate-fade-in-up"
                    style={{ animationDelay: "0.15s" }}
                  >
                    <div className="bg-white/95 backdrop-blur-md rounded-xl py-3 pl-5 pr-3 flex items-center gap-3 border border-black/10 focus-within:border-[#0169FE]/50 transition-all duration-300">
                      <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Ask Draftonaut AI to draft any document..."
                        className="flex-1 bg-transparent border-none text-[#111111] py-2 pr-2 text-base sm:text-lg outline-none placeholder:text-[#111111]/45 font-normal w-full font-futura"
                      />
                      <button
                        type="submit"
                        disabled={!prompt.trim()}
                        title="Generate Document"
                        className={`w-11 h-11 rounded-lg flex items-center justify-center text-white shrink-0 transition-all duration-200 ${
                          prompt.trim()
                            ? "bg-[#0169FE] hover:bg-[#0153CB] cursor-pointer"
                            : "bg-[#0169FE]/45 cursor-not-allowed"
                        }`}
                      >
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2.2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 12h14M12 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </div>
                  </form>

                  <p
                    className="w-full text-left pl-1 md:pl-2 text-[#0169FE]/85 text-xs sm:text-sm mt-4 md:mt-5 font-normal tracking-wide animate-fade-in-up"
                    style={{ animationDelay: "0.25s" }}
                  >
                    Generating millions of precise legal clauses for
                    professionals, CIDCO Documentations &amp; all.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex-1 relative overflow-hidden">
                    <div
                      ref={scrollContainerRef}
                      onScroll={handleScroll}
                      className="h-full overflow-y-auto scroll-smooth chat-scrollbar px-1 sm:px-2 space-y-5 pt-2 pb-8 font-futura"
                    >
                      {activeSession.messages.map((msg) => {
                        if (msg.role === "user") {
                          return (
                            <div
                              key={msg.id}
                              className="flex justify-end animate-fade-in-up"
                            >
                              <div className="max-w-4/5 sm:max-w-3/4 bg-white text-[#111111] px-5 py-3.5 rounded-xl rounded-tr-sm border border-black/10 text-base leading-relaxed font-normal whitespace-pre-wrap shadow-none">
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
                          <div
                            key={msg.id}
                            className="bg-white rounded-xl p-5 sm:p-7 border border-black/10 shadow-none animate-fade-in-up"
                          >
                            <div className="ai-response-body">
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: htmlToRender,
                                }}
                              />
                              {isCurrentlyTyping && (
                                <span className="inline-block w-1.5 h-4 bg-[#111111] ml-1 align-middle animate-blink"></span>
                              )}
                            </div>

                            {!isCurrentlyTyping && (
                              <div className="flex flex-wrap items-center gap-2 mt-5 pt-3 border-t border-black/8">
                                <button
                                  onClick={() =>
                                    handleCopyText(msg.id, msg.html)
                                  }
                                  title="Copy response"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#111111] hover:bg-black/6 transition-colors cursor-pointer"
                                >
                                  {copiedId === msg.id ? (
                                    <>
                                      <svg
                                        className="w-3.5 h-3.5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        strokeWidth="2"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                      Copied
                                    </>
                                  ) : (
                                    <>
                                      <svg
                                        className="w-3.5 h-3.5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        strokeWidth="1.8"
                                      >
                                        <rect
                                          x="9"
                                          y="9"
                                          width="13"
                                          height="13"
                                          rx="2"
                                        />
                                        <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                                      </svg>
                                      Copy
                                    </>
                                  )}
                                </button>

                                <button
                                  onClick={() =>
                                    exportToWord(msg.title, msg.html)
                                  }
                                  title="Download Word (.doc)"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#111111] hover:bg-black/6 transition-colors cursor-pointer"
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
                                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                  </svg>
                                  Word (.doc)
                                </button>

                                <button
                                  onClick={() =>
                                    exportToPDF(msg.title, msg.html)
                                  }
                                  title="Print / Save PDF"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-[#111111] hover:bg-black/6 transition-colors cursor-pointer"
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
                                      d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                    />
                                  </svg>
                                  PDF
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {isGenerating && (
                        <div
                          aria-label="Loading"
                          className="bg-white rounded-xl p-5 sm:p-6 border border-black/10 shadow-none space-y-3 animate-fade-in-up"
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
                        onClick={() => scrollToBottom("smooth")}
                        title="Scroll to latest"
                        className="absolute bottom-4 right-4 z-30 w-9 h-9 rounded-lg bg-white border border-black/12 text-[#111111] flex items-center justify-center hover:bg-[#f0f4f9] transition-all duration-200 cursor-pointer"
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

                  <div className="shrink-0 pt-2 pb-5 z-20">
                    <form onSubmit={handleGenerate} className="w-full">
                      <div className="bg-white/95 backdrop-blur-md rounded-xl py-2.5 pl-3 pr-2.5 flex items-center gap-2.5 border border-black/10 focus-within:border-[#0169FE]/50 transition-all duration-300">
                        <button
                          type="button"
                          onClick={handleNewDocument}
                          title="New Chat"
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#111111] hover:bg-black/6 transition-colors shrink-0 cursor-pointer text-xl font-light"
                        >
                          +
                        </button>
                        <input
                          type="text"
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="Reply to continue or ask for changes..."
                          className="flex-1 bg-transparent border-none text-[#111111] py-2 pr-2 text-base outline-none placeholder:text-[#111111]/45 font-normal w-full font-futura"
                        />
                        <button
                          type="submit"
                          disabled={!prompt.trim() || isGenerating}
                          title="Send"
                          className={`w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0 transition-all duration-200 ${
                            prompt.trim() && !isGenerating
                              ? "bg-[#0169FE] hover:bg-[#0153CB] cursor-pointer"
                              : "bg-[#0169FE]/45 cursor-not-allowed"
                          }`}
                        >
                          <svg
                            className="w-4.5 h-4.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2.2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 12h14M12 5l7 7-7 7"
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
            className="fixed inset-0 bg-[#0169FE]/10 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-backdrop-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white/95 backdrop-blur-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl border border-white/80 rounded-xl overflow-hidden animate-modal-pop font-futura"
            >
              <div className="p-5 sm:p-6 md:p-7 border-b border-[#0169FE]/10 flex justify-between items-center bg-[#0169FE]/5 shrink-0">
                <div>
                  <h2 className="text-xl sm:text-2xl font-normal text-[#0169FE] tracking-wide uppercase">
                    My Work
                  </h2>
                  <p className="text-xs sm:text-sm text-[#0169FE]/80 mt-1 font-light tracking-wide">
                    Manage and edit your saved drafts
                  </p>
                </div>
                <button
                  onClick={() => setShowPopup(false)}
                  className="p-2 rounded-lg text-[#0169FE] hover:bg-[#0169FE]/10 transition-colors bg-white/60 cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto grow space-y-3 hide-scrollbar bg-[#0169FE]/2">
                {drafts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 sm:h-48 text-center opacity-80">
                    <p className="text-[#0169FE] font-normal tracking-wide text-base sm:text-lg">
                      No documents saved yet.
                    </p>
                  </div>
                ) : (
                  drafts.map((draft) => (
                    <div
                      key={draft._id}
                      className="group flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white/95 border border-[#0169FE]/12 p-4 sm:p-5 rounded-lg hover:border-[#0169FE]/40 transition-all gap-3"
                    >
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <h4 className="font-normal text-[#111111] truncate text-base sm:text-lg tracking-wide">
                          {draft.title || "Untitled Document"}
                        </h4>
                        <span className="inline-block mt-1.5 px-2.5 py-0.5 text-xs font-normal bg-[#0169FE]/6 border border-[#0169FE]/15 text-[#0169FE] rounded-md uppercase tracking-wider">
                          {draft.status || "Draft"}
                        </span>
                      </div>
                      <div className="flex gap-2 w-full sm:w-auto shrink-0">
                        <button
                          onClick={() => {
                            setShowPopup(false);
                            handleEditDraft(draft);
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 bg-[#0169FE] text-white text-xs sm:text-sm font-normal hover:bg-[#0153CB] transition-all rounded-lg cursor-pointer tracking-wider uppercase"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 bg-transparent border border-[#0169FE]/25 text-[#0169FE] text-xs sm:text-sm font-normal hover:bg-[#0169FE]/8 transition-all rounded-lg cursor-pointer tracking-wider uppercase"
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
            className="fixed inset-0 bg-[#0169FE]/12 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-backdrop-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white/95 backdrop-blur-2xl border border-white/80 w-full max-w-sm shadow-2xl p-7 sm:p-8 text-center rounded-xl animate-modal-pop font-futura relative"
            >
              <button
                onClick={() => setShowLoginPrompt(false)}
                aria-label="Close"
                className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-[#0169FE]/65 hover:bg-[#0169FE]/10 hover:text-[#0169FE] transition-colors cursor-pointer"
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

              <div className="mx-auto flex items-center justify-center h-13 w-13 bg-[#0169FE]/10 mb-5 rounded-xl border border-[#0169FE]/15">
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

              <h2 className="text-xl sm:text-2xl font-normal text-[#0169FE] mb-2 tracking-wide uppercase">
                Login Required
              </h2>
              <p className="text-[#111111]/75 mb-7 text-sm sm:text-base font-light leading-relaxed">
                {loginPromptReason}
              </p>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={() => {
                    setShowLoginPrompt(false);
                    navigate("/login");
                  }}
                  className="w-full px-5 py-3 text-sm font-normal tracking-widest uppercase text-white bg-[#0169FE] hover:bg-[#0153CB] rounded-lg transition-all duration-200 cursor-pointer"
                >
                  Login
                </button>
                <button
                  onClick={() => setShowLoginPrompt(false)}
                  className="w-full px-5 py-2.5 text-sm font-normal tracking-widest uppercase text-[#0169FE] bg-transparent border border-[#0169FE]/20 hover:bg-[#0169FE]/5 rounded-lg transition-colors cursor-pointer"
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
