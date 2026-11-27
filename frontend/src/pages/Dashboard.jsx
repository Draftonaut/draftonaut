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
        h1 { text-align: center; font-size: 16pt; border-bottom: 1.5px solid #000; padding-bottom: 6pt; }
        h2 { font-size: 13pt; border-bottom: 0.5px solid #ccc; padding-bottom: 3pt; }
        p { margin-bottom: 10pt; text-align: justify; }
        ul, ol { margin-left: 20pt; margin-bottom: 10pt; }
        li { margin-bottom: 6pt; text-align: justify; }
        table { width: 100%; border-collapse: collapse; margin: 14pt 0; }
        td, th { border: 1px solid #333; padding: 8pt; text-align: left; }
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
        h1 { text-align: center; font-size: 16pt; text-transform: uppercase; border-bottom: 1.5px solid #111; padding-bottom: 8px; margin-bottom: 20px; }
        h2 { font-size: 13pt; margin-top: 18px; margin-bottom: 8px; text-transform: uppercase; border-bottom: 0.5px solid #ccc; padding-bottom: 4px; }
        p { text-align: justify; margin-bottom: 10px; }
        ul, ol { padding-left: 22px; margin-bottom: 12px; }
        li { margin-bottom: 6px; text-align: justify; }
        table { width: 100%; border-collapse: collapse; margin: 14px 0; }
        td, th { border: 1px solid #333; padding: 8px; }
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

const buildFallbackDocument = (prompt) => {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `
    <h1>LEGAL DOCUMENT DRAFT</h1>
    <p><strong>Date:</strong> ${today}</p>
    <p><strong>Subject / Reference:</strong> ${prompt}</p>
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
        <td style="height:70px; vertical-align:bottom;">Signature &amp; Date</td>
        <td style="height:70px; vertical-align:bottom;">Signature &amp; Date</td>
      </tr>
    </table>
  `;
};

// --- NAVBAR ---
function Navbar({ onMyWorkClick, sidebarOpen, onOpenSidebar }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogin = () => navigate("/login");
  const userEmail = auth.currentUser?.email || "";
  const firstLetter = userEmail ? userEmail.charAt(0).toUpperCase() : "";

  return (
    <div className="w-full z-30 px-4 md:px-6 bg-transparent shrink-0">
      <nav className="w-full h-20 md:h-24 flex items-center justify-between max-w-350 mx-auto gap-4">
        {/* Left Side Logo: Click to open Sidebar smoothly (Exact Landing Page Size) */}
        <div
          onClick={onOpenSidebar}
          title="Open History"
          className={`shrink-0 flex items-center justify-start cursor-pointer transition-all duration-300 ease-in-out ${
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

        {/* Desktop Navigation (Single Line - No Wrap) */}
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
                  className="w-10 h-10 lg:w-11 lg:h-11 bg-[#0169FE] text-white font-normal text-sm hover:bg-[#0153CB] transition-colors rounded-full flex items-center justify-center ring-2 ring-[#0169FE]/20 ring-offset-2 ring-offset-transparent cursor-pointer"
                >
                  {firstLetter}
                </button>
                {open && (
                  <div className="absolute right-0 top-14 w-64 bg-white/95 backdrop-blur-xl shadow-2xl border border-[#0169FE]/10 rounded-none z-50 animate-fade-in-up">
                    <div className="p-4 border-b border-[#0169FE]/10 bg-[#0169FE]/5">
                      <p className="text-sm font-normal text-[#0169FE] truncate">
                        {userEmail}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-[#0169FE] font-normal hover:bg-[#0169FE]/5 transition-colors cursor-pointer"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="whitespace-nowrap text-[#0169FE] border border-[#0169FE]/40 px-5 py-2 lg:px-6 lg:py-2.5 rounded-none hover:bg-[#0169FE] hover:text-white font-normal tracking-widest uppercase transition-all cursor-pointer"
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
            className="p-1 sm:p-2 text-white focus:outline-none hover:opacity-80 transition-opacity rounded-none"
          >
            <svg
              className="w-7 h-7 sm:w-8 sm:h-8 font-light"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-20 sm:top-24 left-4 right-4 bg-white/98 backdrop-blur-2xl shadow-2xl border border-[#0169FE]/10 flex flex-col rounded-none z-50 animate-fade-in-up">
          <button
            onClick={() => {
              navigate("/all-documents");
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            Templates
          </button>
          <button
            onClick={() => {
              onMyWorkClick();
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-medium text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            My Work
          </button>
          <button
            onClick={() => {
              navigate("/client-payments");
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            Client Payments
          </button>
          <button
            onClick={() => {
              navigate("/pricing");
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            Pricing
          </button>
          {userEmail ? (
            <button
              onClick={handleLogout}
              className="p-4 sm:p-5 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => {
                handleLogin();
                setMobileMenuOpen(false);
              }}
              className="p-4 sm:p-5 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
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

  // Existing States (My Work kept untouched)
  const [drafts, setDrafts] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Sidebar CLOSED by default on all screens (click logo to open)
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Multi-turn Chat Sessions State (Synced with MongoDB when logged in)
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
  const fullText = "Start create drafting using Draftonaut AI...";

  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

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
    // Listen for Firebase Auth state so drafts & AI chats load reliably on refresh
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        getDrafts(user.uid);
        fetchAccountSessions(user.uid);
      }
    });

    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);

    let index = 0;
    const timer = setInterval(() => {
      setTypewriterText(fullText.substring(0, index + 1));
      index++;
      if (index === fullText.length) clearInterval(timer);
    }, 80);

    return () => {
      unsubscribe();
      window.removeEventListener("resize", handleResize);
      clearInterval(timer);
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("draftonaut_ai_sessions", JSON.stringify(sessions));
  }, [sessions]);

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

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distanceFromBottom > 120);
  };

  const scrollToBottom = (behavior = "smooth") => {
    contentEndRef.current?.scrollIntoView({ behavior, block: "end" });
  };

  // HTML-safe typing animation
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
      let generatedTitle = `${currentPrompt.slice(0, 50)}${currentPrompt.length > 50 ? "..." : ""}`;

      try {
        // Use http://localhost:5000/api/ai/generate if testing backend locally
        const res = await axios.post(
          "https://draftonaut.onrender.com/api/ai/generate",
          {
            prompt: currentPrompt,
            conversationHistory,
            uid: auth.currentUser?.uid || null,
          },
        );
        generatedHtml = res.data.html || res.data.content || "";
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

      // Save full session to MongoDB account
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

    // Also delete from MongoDB account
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
    if (!auth.currentUser) setShowLoginPrompt(true);
    else actionCallback();
  };

  return (
    <>
      <style>
        {`
          body { overflow: hidden; margin: 0; padding: 0; }
          .font-futura {
            font-family: "Futura PT", "Futura", "Poppins", system-ui, -apple-system, sans-serif;
            font-weight: 300;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

          .chat-scrollbar::-webkit-scrollbar { width: 5px; }
          .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .chat-scrollbar::-webkit-scrollbar-thumb { background: rgba(1, 105, 254, 0.22); border-radius: 10px; }
          .chat-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(1, 105, 254, 0.45); }

          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(14px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up { animation: fadeInUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
          .animate-blink { animation: blink 0.9s step-end infinite; }

          /* Clean Default Font + Suiting Color Palette */
          .legal-doc-preview {
            font-family: inherit;
            color: #1e293b;
            font-size: 1rem;
            font-weight: 400;
            line-height: 1.85;
            letter-spacing: 0.01em;
          }
          .legal-doc-preview h1 {
            font-size: 1.45rem;
            font-weight: 500;
            color: #0169FE;
            text-align: center;
            text-transform: uppercase;
            letter-spacing: 0.07em;
            border-bottom: 1.5px solid rgba(1, 105, 254, 0.35);
            padding-bottom: 0.75rem;
            margin-top: 0.5rem;
            margin-bottom: 1.75rem;
          }
          .legal-doc-preview h2 {
            font-size: 1.08rem;
            font-weight: 500;
            color: #0169FE;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-top: 2rem;
            margin-bottom: 0.85rem;
            padding-bottom: 0.3rem;
            border-bottom: 1px solid rgba(1, 105, 254, 0.16);
          }
          .legal-doc-preview h3 {
            font-size: 1rem;
            font-weight: 500;
            color: #0153CB;
            margin-top: 1.35rem;
            margin-bottom: 0.5rem;
          }
          .legal-doc-preview p {
            margin-bottom: 1.15rem;
            text-align: justify;
          }
          .legal-doc-preview strong {
            font-weight: 600;
            color: #0f172a;
          }
          .legal-doc-preview ol {
            padding-left: 1.65rem;
            margin-bottom: 1.25rem;
            list-style-type: decimal;
          }
          .legal-doc-preview ul {
            padding-left: 1.65rem;
            margin-bottom: 1.25rem;
            list-style-type: disc;
          }
          .legal-doc-preview li {
            margin-bottom: 0.7rem;
            text-align: justify;
          }
          .legal-doc-preview table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 1.75rem;
            margin-bottom: 1.25rem;
          }
          .legal-doc-preview th, .legal-doc-preview td {
            border: 1px solid rgba(1, 105, 254, 0.25);
            padding: 0.75rem 1rem;
            text-align: left;
            vertical-align: top;
          }
          .legal-doc-preview th {
            font-weight: 500;
            color: #0169FE;
            text-transform: uppercase;
            font-size: 0.82rem;
            letter-spacing: 0.05em;
          }
        `}
      </style>

      {/* Main Split Screen Container */}
      <div className="h-screen w-full flex relative font-futura overflow-hidden bg-white">
        {/* Background Image */}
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
          className={`fixed inset-0 bg-black/20 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300 ease-in-out ${
            sidebarOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        />

        {/* --- TRANSPARENT LEFT SIDEBAR (18% WIDTH, CLOSED BY DEFAULT) --- */}
        <aside
          className={`fixed md:relative z-50 md:z-20 top-0 left-0 h-full shrink-0 bg-transparent backdrop-blur-md flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
            sidebarOpen
              ? "w-[78%] sm:w-65 md:w-[18%] translate-x-0 opacity-100 border-r border-white/30"
              : "w-[78%] sm:w-65 md:w-0 -translate-x-full md:translate-x-0 opacity-0 border-r-0 pointer-events-none"
          }`}
        >
          <div className="w-full min-w-45 h-full flex flex-col">
            {/* Sidebar Header + Landing-Page-Size Logo + WHITE Close X Button */}
            <div className="h-20 md:h-24 px-4 flex items-center justify-between border-b border-white/25 shrink-0">
              <img
                src={mobileLogo}
                alt="Draftonaut"
                onClick={() => navigate("/")}
                className="h-10 md:h-16 object-contain object-left cursor-pointer hover:opacity-85 transition-opacity"
              />
              <button
                onClick={() => setSidebarOpen(false)}
                title="Close Sidebar"
                className="p-1.5 text-white hover:bg-white/20 border border-transparent hover:border-white/30 transition-all duration-200 cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* + New Document Button (BG White, Text Blue) */}
            <div className="p-3 shrink-0">
              <button
                onClick={handleNewDocument}
                className="w-full py-2.5 px-3 bg-white hover:bg-white/90 text-[#0169FE] text-xs font-slim tracking-widest uppercase flex items-center justify-center gap-1.5 transition-all duration-200 shadow-sm border border-[#0169FE]/15 rounded-none cursor-pointer"
              >
                <span className="text-base leading-none">+</span> New Document
              </button>
            </div>

            {/* Search Prompt History ONLY (BG White, Text Blue) */}
            <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-2 hide-scrollbar">
              <p className="px-1 pt-1 pb-1 text-[10px] uppercase tracking-widest text-white font-medium drop-shadow-xs">
                Search History
              </p>

              {sessions.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs bg-white text-[#0169FE]/80 border border-[#0169FE]/15 shadow-xs">
                  Your searched prompts will appear here.
                </div>
              ) : (
                sessions.map((item) => {
                  const isSelected = activeSessionId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectSession(item.id)}
                      className={`group flex items-start justify-between gap-1.5 p-2.5 cursor-pointer bg-white text-[#0169FE] shadow-xs transition-all duration-200 border ${
                        isSelected
                          ? "border-[#0169FE] font-light"
                          : "border-[#0169FE]/15 hover:border-[#0169FE]/45"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-xs truncate"
                          title={item.promptTitle}
                        >
                          {item.promptTitle}
                        </p>
                        <span className="text-[9px] text-[#0169FE]/60">
                          {item.createdAt}
                        </span>
                      </div>
                      <button
                        onClick={(e) => handleDeleteSession(item.id, e)}
                        title="Delete"
                        className="opacity-0 group-hover:opacity-100 text-[#0169FE]/60 hover:text-red-500 text-xs px-1 transition-opacity duration-200 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </aside>

        {/* --- RIGHT MAIN WORKSPACE --- */}
        <div className="flex-1 h-full flex flex-col relative z-10 overflow-hidden transition-all duration-300 ease-in-out">
          <Navbar
            onMyWorkClick={() =>
              handleProtectedAction(() => setShowPopup(true))
            }
            sidebarOpen={sidebarOpen}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

          {/* CENTERED SLIM CONTENT AREA (Matches Landing Page max-w-4xl) */}
          <main className="flex-1 flex flex-col w-full overflow-hidden px-4 md:px-6">
            <div className="w-full max-w-4xl mx-auto h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out">
              {!activeSession ? (
                /* INITIAL HERO STATE (Exact Landing Page Slim Input) */
                <div className="flex-1 flex flex-col justify-center -mt-6 md:-mt-10">
                  <div className="w-full mb-5 md:mb-7 pl-1 md:pl-2">
                    <h1 className="text-4xl sm:text-5xl md:text-[3.5rem] text-[#0169FE] font-light tracking-tight min-h-12 sm:min-h-16 md:min-h-20 leading-tight">
                      {typewriterText}
                      <span className="inline-block w-0.5 md:w-0.75 h-8 sm:h-10 md:h-14 bg-[#0169FE] ml-1 align-middle animate-blink"></span>
                    </h1>
                  </div>

                  {/* Slim Solid White Input Box (Exact Same Size as Landing Page) */}
                  <form
                    onSubmit={handleGenerate}
                    className="w-full relative animate-fade-in-up"
                    style={{ animationDelay: "0.15s" }}
                  >
                    <div className="bg-white rounded-none p-1.5 sm:p-2.5 pl-4 sm:pl-6 flex items-center shadow-[0_8px_30px_rgba(0,0,0,0.05)] border border-[#0169FE]/15 focus-within:border-[#0169FE]/50 transition-all duration-300">
                      <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Ask Draftonaut AI to draft any document..."
                        className="flex-1 bg-transparent border-none text-[#0169FE] py-2 sm:py-3 pr-2 sm:pr-4 text-base sm:text-lg md:text-xl outline-none placeholder:text-[#0169FE]/55 font-light w-full"
                      />
                      <button
                        type="submit"
                        disabled={!prompt.trim()}
                        title="Generate Document"
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white shrink-0 sm:mr-1 shadow-sm transition-all duration-200 ${
                          prompt.trim()
                            ? "bg-[#0169FE] hover:bg-[#0153CB] cursor-pointer"
                            : "bg-[#0169FE]/50 cursor-not-allowed"
                        }`}
                      >
                        <svg
                          className="w-4 h-4 sm:w-5 sm:h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2"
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
                    className="w-full text-left pl-1 md:pl-2 text-[#0169FE]/80 text-xs sm:text-sm mt-4 md:mt-6 font-normal tracking-wide animate-fade-in-up"
                    style={{ animationDelay: "0.25s" }}
                  >
                    Generating millions of precise legal clauses for
                    professionals CIDCO Documentations &amp; all.
                  </p>
                </div>
              ) : (
                /* CONTINUOUS SCROLLABLE CONVERSATION THREAD */
                <>
                  {/* Scrollable Messages Area */}
                  <div className="flex-1 relative overflow-hidden">
                    <div
                      ref={scrollContainerRef}
                      onScroll={handleScroll}
                      className="h-full overflow-y-auto scroll-smooth chat-scrollbar px-1 sm:px-2 space-y-10 pt-4 pb-8"
                    >
                      {activeSession.messages.map((msg) => {
                        if (msg.role === "user") {
                          return (
                            <div
                              key={msg.id}
                              className="flex justify-end animate-fade-in-up"
                            >
                              <div className="max-w-[82%] text-right">
                                <p className="text-base sm:text-lg text-[#0169FE] font-normal leading-relaxed">
                                  {msg.content}
                                </p>
                              </div>
                            </div>
                          );
                        }

                        const isCurrentlyTyping = typingMsgId === msg.id;
                        const htmlToRender = isCurrentlyTyping
                          ? typedHtml
                          : msg.html;

                        return (
                          <div
                            key={msg.id}
                            className="animate-fade-in-up pb-6 border-b border-[#0169FE]/12 last:border-b-0"
                          >
                            {/* Clean Action Row */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-[#0169FE]/15">
                              <div className="min-w-0">
                                <h3 className="text-sm sm:text-base text-[#0169FE] font-medium tracking-wide uppercase truncate">
                                  {msg.title}
                                </h3>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  onClick={() =>
                                    handleCopyText(msg.id, msg.html)
                                  }
                                  className="px-3.5 py-1.5 text-xs uppercase tracking-wider bg-white border border-[#0169FE]/30 text-[#0169FE] hover:bg-[#0169FE]/10 transition-colors cursor-pointer"
                                >
                                  {copiedId === msg.id ? "Copied!" : "Copy"}
                                </button>
                                <button
                                  onClick={() =>
                                    exportToWord(msg.title, msg.html)
                                  }
                                  className="px-3.5 py-1.5 text-xs uppercase tracking-wider bg-[#0169FE] text-white hover:bg-[#0153CB] transition-colors cursor-pointer"
                                >
                                  Word (.doc)
                                </button>
                                <button
                                  onClick={() =>
                                    exportToPDF(msg.title, msg.html)
                                  }
                                  className="px-3.5 py-1.5 text-xs uppercase tracking-wider bg-[#1e293b] text-white hover:bg-black transition-colors cursor-pointer"
                                >
                                  PDF
                                </button>
                              </div>
                            </div>

                            {/* Clean Default Font Document Body */}
                            <div className="legal-doc-preview">
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: htmlToRender,
                                }}
                              />
                              {isCurrentlyTyping && (
                                <span className="inline-block w-2 h-5 bg-[#0169FE] ml-1 align-middle animate-blink"></span>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Loading Indicator */}
                      {isGenerating && (
                        <div className="py-4 animate-pulse flex items-center gap-3">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#0169FE] animate-ping"></span>
                          <p className="text-[#0169FE] text-sm tracking-widest uppercase">
                            Drafting response...
                          </p>
                        </div>
                      )}

                      <div ref={contentEndRef} />
                    </div>

                    {/* Floating Scroll-to-Bottom Button */}
                    {showScrollBtn && (
                      <button
                        onClick={() => scrollToBottom("smooth")}
                        title="Scroll to latest"
                        className="absolute bottom-4 right-4 z-30 w-9 h-9 rounded-full bg-white border border-[#0169FE]/25 text-[#0169FE] shadow-md flex items-center justify-center hover:bg-[#0169FE] hover:text-white transition-all duration-200 cursor-pointer"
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

                  {/* --- SLIM SOLID WHITE BOTTOM INPUT BOX (Exact Same Size as Landing Page) --- */}
                  <div className="shrink-0 pt-3 pb-6 z-20">
                    <form onSubmit={handleGenerate} className="w-full">
                      <div className="bg-white rounded-none p-1.5 sm:p-2.5 pl-3 sm:pl-4 flex items-center gap-2 shadow-[0_8px_30px_rgba(0,0,0,0.06)] border border-[#0169FE]/15 focus-within:border-[#0169FE]/50 transition-all duration-300">
                        <button
                          type="button"
                          onClick={handleNewDocument}
                          title="New Document"
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[#0169FE] hover:bg-[#0169FE]/10 transition-colors shrink-0 cursor-pointer text-xl font-light"
                        >
                          +
                        </button>
                        <input
                          type="text"
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          placeholder="Reply to continue this document or ask for changes..."
                          className="flex-1 bg-transparent border-none text-[#0169FE] py-2 sm:py-3 pr-2 sm:pr-4 text-base sm:text-lg md:text-xl outline-none placeholder:text-[#0169FE]/55 font-light w-full"
                        />
                        <button
                          type="submit"
                          disabled={!prompt.trim() || isGenerating}
                          title="Send"
                          className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center text-white shrink-0 sm:mr-1 shadow-sm transition-all duration-200 ${
                            prompt.trim() && !isGenerating
                              ? "bg-[#0169FE] hover:bg-[#0153CB] cursor-pointer"
                              : "bg-[#0169FE]/50 cursor-not-allowed"
                          }`}
                        >
                          <svg
                            className="w-4 h-4 sm:w-5 sm:h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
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

        {/* --- MY WORK MODAL (Unchanged) --- */}
        {showPopup && (
          <div className="fixed inset-0 bg-[#0169FE]/10 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
            <div className="bg-white/95 backdrop-blur-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl border border-white rounded-none animate-fade-in-up">
              <div className="p-5 sm:p-6 md:p-8 border-b border-[#0169FE]/10 flex justify-between items-center bg-[#0169FE]/5 shrink-0">
                <div>
                  <h2 className="text-xl sm:text-2xl font-normal text-[#0169FE] tracking-wide uppercase">
                    My Work
                  </h2>
                  <p className="text-xs sm:text-sm text-[#0169FE] mt-1 font-light tracking-wide">
                    Manage and edit your saved drafts
                  </p>
                </div>
                <button
                  onClick={() => setShowPopup(false)}
                  className="p-2 text-[#0169FE] hover:bg-[#0169FE]/10 transition-colors border border-transparent rounded-none bg-white/50"
                >
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 font-light"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1"
                  >
                    <path
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="p-4 sm:p-6 md:p-8 overflow-y-auto grow space-y-3 sm:space-y-4 hide-scrollbar bg-[#0169FE]/2">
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
                      className="group flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-[#0169FE]/10 p-4 sm:p-5 md:p-6 rounded-none hover:border-[#0169FE]/40 hover:shadow-lg transition-all gap-3 sm:gap-4"
                    >
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <h4 className="font-normal text-[#0169FE] truncate text-base sm:text-lg tracking-wide">
                          {draft.title || "Untitled Document"}
                        </h4>
                        <span className="inline-block mt-1 sm:mt-2 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-normal bg-[#0169FE]/5 border border-[#0169FE]/20 text-[#0169FE] rounded-none uppercase tracking-widest">
                          {draft.status || "Draft"}
                        </span>
                      </div>
                      <div className="flex gap-2 sm:gap-3 w-full sm:w-auto shrink-0 mt-2 sm:mt-0">
                        <button
                          onClick={() => {
                            setShowPopup(false);
                            handleEditDraft(draft);
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 sm:px-6 sm:py-2.5 bg-transparent border border-[#0169FE]/30 text-[#0169FE] text-xs sm:text-sm font-normal hover:bg-[#0169FE] hover:text-white hover:border-[#0169FE] transition-all rounded-none uppercase tracking-wider"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 sm:px-6 sm:py-2.5 bg-transparent border border-[#0169FE]/30 text-[#0169FE] text-xs sm:text-sm font-normal hover:bg-[#0169FE] hover:text-white hover:border-[#0169FE] transition-all rounded-none uppercase tracking-wider"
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

        {/* --- LOGIN MODAL (Unchanged) --- */}
        {showLoginPrompt && (
          <div className="fixed inset-0 bg-[#0169FE]/10 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-[#0169FE]/20 w-full max-w-sm shadow-2xl p-6 sm:p-10 text-center rounded-none animate-fade-in-up">
              <div className="mx-auto flex items-center justify-center h-12 w-12 sm:h-16 sm:w-16 bg-[#0169FE]/10 mb-6 sm:mb-8 rounded-none border border-[#0169FE]/20">
                <svg
                  className="h-6 w-6 sm:h-8 sm:w-8 text-[#0169FE] font-light"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1"
                >
                  <path
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl font-normal text-[#0169FE] mb-2 sm:mb-3 tracking-wide">
                Login Required
              </h2>
              <p className="text-[#0169FE] mb-8 sm:mb-10 text-sm sm:text-base font-light leading-relaxed">
                Please log in to your account to view your work and start
                drafting documents.
              </p>
              <div className="flex flex-col gap-3 sm:gap-4">
                <button
                  onClick={() => navigate("/login")}
                  className="w-full px-4 py-3 sm:px-6 sm:py-4 text-sm sm:text-base font-normal tracking-widest uppercase text-white bg-[#0169FE] hover:bg-[#0153CB] rounded-none transition-colors"
                >
                  Go to Login
                </button>
                <button
                  onClick={() => setShowLoginPrompt(false)}
                  className="w-full px-4 py-3 sm:px-6 sm:py-4 text-sm sm:text-base font-normal tracking-widest uppercase text-[#0169FE] bg-transparent border border-[#0169FE]/20 hover:bg-[#0169FE]/5 rounded-none transition-colors"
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
