// src/pages/DocumentPreview.jsx
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import html2pdf from "html2pdf.js";
import axios from "axios";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

function DocumentPreview() {
  const navigate = useNavigate();
  const BACKEND_URL = "https://draftonaut.onrender.com";

  // Reactive Firebase Auth User
  const [currentUser, setCurrentUser] = useState(auth.currentUser);

  // Load documents from localStorage
  const [docs, setDocs] = useState(() => {
    const saved = localStorage.getItem("generatedDocuments");
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((doc) => ({
        ...doc,
        html: doc.html || doc.content || doc.text || doc.agreementHtml || "",
      }));
    } catch {
      return [];
    }
  });

  const [selectedDoc, setSelectedDoc] = useState(docs[0] || null);
  const [editorContent, setEditorContent] = useState(docs[0]?.html || "");

  // UI States
  const [pageSize, setPageSize] = useState("a4");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auto-Save Status: "idle" | "saving" | "saved" | "error" | "logged_out"
  const [autoSaveState, setAutoSaveState] = useState("idle");

  // Refs
  const editorRef = useRef(null);
  const downloadMenuRef = useRef(null);
  const initialSaveRanRef = useRef(false);
  const editSaveTimerRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
      if (!user) {
        setAutoSaveState("logged_out");
      }
    });
    return () => unsubscribe();
  }, []);

  // =========================================================================
  // 1. AUTO-SAVE NEW DOCUMENTS TO "MY WORK" ON LOAD
  // =========================================================================
  useEffect(() => {
    if (!currentUser || !docs || docs.length === 0) return;
    if (initialSaveRanRef.current) return;

    const unsavedDocs = docs.filter((doc) => !doc._id && !doc.id);
    if (unsavedDocs.length === 0) {
      setAutoSaveState("saved");
      return;
    }

    initialSaveRanRef.current = true;

    const autoSaveInitialDocs = async () => {
      setAutoSaveState("saving");
      try {
        const updatedDocs = await Promise.all(
          docs.map(async (doc) => {
            if (doc._id || doc.id) return doc;

            const payload = {
              uid: currentUser.uid,
              userId: currentUser.uid,
              title: doc.title || "Untitled Document",
              status: "Saved Document",
              html: doc.html || "",
              date: new Date().toISOString(),
            };

            const res = await axios.post(`${BACKEND_URL}/api/drafts`, payload);
            const savedId = res.data?.agreement?._id;

            return {
              ...doc,
              _id: savedId || doc._id,
              userId: currentUser.uid,
              status: "Saved Document",
              date: payload.date,
            };
          }),
        );

        setDocs(updatedDocs);
        localStorage.setItem("generatedDocuments", JSON.stringify(updatedDocs));

        setSelectedDoc((prev) => {
          if (!prev) return updatedDocs[0] || null;
          return (
            updatedDocs.find((d) => d.title === prev.title) || updatedDocs[0]
          );
        });

        setAutoSaveState("saved");
      } catch (error) {
        console.error("Auto-save failed:", error);
        initialSaveRanRef.current = false;
        setAutoSaveState("error");
      }
    };

    autoSaveInitialDocs();
  }, [currentUser, docs]);

  useEffect(() => {
    return () => {
      if (editSaveTimerRef.current) clearTimeout(editSaveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (selectedDoc) {
      setEditorContent(
        selectedDoc.html || selectedDoc.content || selectedDoc.text || "",
      );
    }
  }, [selectedDoc?.title]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(event.target)
      ) {
        setIsDownloadMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // =========================================================================
  // 2. AUTO-SAVE EDITS TO "MY WORK" (DEBOUNCED 1.5s)
  // =========================================================================
  const handleEditorChange = (newValue) => {
    setEditorContent(newValue);

    const updatedDocs = docs.map((doc) =>
      doc.title === selectedDoc?.title ? { ...doc, html: newValue } : doc,
    );
    setDocs(updatedDocs);
    localStorage.setItem("generatedDocuments", JSON.stringify(updatedDocs));

    const targetId = selectedDoc?._id || selectedDoc?.id;
    if (!currentUser || !targetId) return;

    setAutoSaveState("saving");

    if (editSaveTimerRef.current) clearTimeout(editSaveTimerRef.current);
    editSaveTimerRef.current = setTimeout(async () => {
      try {
        await axios.put(`${BACKEND_URL}/api/draft/${targetId}`, {
          html: newValue,
          content: newValue,
          title: selectedDoc.title,
        });
        setAutoSaveState("saved");
      } catch (error) {
        console.error("Auto-save edit failed:", error);
        setAutoSaveState("error");
      }
    }, 1500);
  };

  // Helper: Always pull latest HTML directly from TinyMCE
  const getLatestHtml = () => {
    if (editorRef.current) {
      return editorRef.current.getContent();
    }
    return editorContent || "";
  };

  const getSafeFileName = () => {
    const raw = selectedDoc?.title || "document";
    return raw.replace(/[^a-zA-Z0-9 _-]/g, "").trim() || "document";
  };

  // =========================================================================
  // 3. DOWNLOAD PDF (RELIABLE PAGINATION & RENDER)
  // =========================================================================
  const handleDownloadPDF = async () => {
    setIsDownloadMenuOpen(false);
    if (!selectedDoc || isExporting) return;

    setIsExporting(true);
    const latestHtml = getLatestHtml();

    const wrapper = document.createElement("div");
    wrapper.style.position = "fixed";
    wrapper.style.top = "0";
    wrapper.style.left = "0";
    wrapper.style.width = pageSize === "legal" ? "8.5in" : "8.27in";
    wrapper.style.background = "#ffffff";
    wrapper.style.color = "#000000";
    wrapper.style.fontFamily = "'Times New Roman', Georgia, serif";
    wrapper.style.fontSize = "12pt";
    wrapper.style.lineHeight = "1.6";
    wrapper.style.padding = "0.2in 0.3in";
    wrapper.style.boxSizing = "border-box";
    wrapper.style.zIndex = "-1";
    wrapper.style.pointerEvents = "none";
    wrapper.innerHTML = latestHtml;

    document.body.appendChild(wrapper);

    const options = {
      margin: [0.6, 0.6, 0.6, 0.6],
      filename: `${getSafeFileName()}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        letterRendering: true,
      },
      jsPDF: {
        unit: "in",
        format: pageSize,
        orientation: "portrait",
      },
      pagebreak: { mode: ["css", "legacy"] },
    };

    try {
      await html2pdf().set(options).from(wrapper).save();
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("Could not generate PDF. Please try again.");
    } finally {
      if (document.body.contains(wrapper)) {
        document.body.removeChild(wrapper);
      }
      setIsExporting(false);
    }
  };

  // =========================================================================
  // 4. DOWNLOAD WORD (.DOC) (CLEAN SIGNATURE TABLES & MARGINS)
  // =========================================================================
  const handleDownloadDOCX = () => {
    setIsDownloadMenuOpen(false);
    if (!selectedDoc || isExporting) return;

    const latestHtml = getLatestHtml();
    const isA4 = pageSize === "a4";
    const sizeStr = isA4 ? "8.27in 11.69in" : "8.5in 14.0in";

    const sourceHTML = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${getSafeFileName()}</title>
        <style>
          @page WordSection1 {
            size: ${sizeStr};
            margin: 1.0in 1.0in 1.0in 1.0in;
            mso-header-margin: 0.5in;
            mso-footer-margin: 0.5in;
            mso-paper-source: 0;
          }
          div.WordSection1 { page: WordSection1; }
          body {
            font-family: 'Times New Roman', Georgia, serif;
            font-size: 12pt;
            line-height: 1.5;
            color: #000000;
          }
          p { margin-top: 0; margin-bottom: 10pt; text-align: justify; }
          ol, ul { margin-top: 0; margin-bottom: 10pt; }
          li { margin-bottom: 6pt; text-align: justify; }
          table { width: 100%; border-collapse: collapse; }
          table[border="1"] td, table[border="1"] th {
            border: 1px solid #000000;
            padding: 6px;
          }
        </style>
      </head>
      <body>
        <div class="WordSection1">
          ${latestHtml}
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(["\ufeff", sourceHTML], {
      type: "application/msword;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${getSafeFileName()}.doc`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const getStatusText = () => {
    if (autoSaveState === "saving") return "Saving to My Work...";
    if (autoSaveState === "saved") return "Saved to My Work";
    if (autoSaveState === "error") return "Auto-save failed";
    if (autoSaveState === "logged_out") return "Sign in to auto-save";
    return "All changes saved";
  };

  const statusDotClass =
    autoSaveState === "saving"
      ? "bg-amber-400 animate-pulse"
      : autoSaveState === "error"
        ? "bg-red-400"
        : autoSaveState === "logged_out"
          ? "bg-slate-400"
          : "bg-emerald-400";

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Questrial&display=swap');

          .font-questrial {
            font-family: "Questrial", system-ui, -apple-system, sans-serif;
            font-weight: 400;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          .custom-slim-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(148, 163, 184, 0.5); border-radius: 9999px; }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(100, 116, 139, 0.75); }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-enter {
            animation: fadeSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
          }

          .btn-premium {
            position: relative;
            overflow: hidden;
            background: linear-gradient(180deg, #162238 0%, #0b1221 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.14),
              0 1px 2px rgba(0, 0, 0, 0.18),
              0 6px 16px -4px rgba(11, 18, 33, 0.28);
            transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                        box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                        background 0.25s ease;
          }
          .btn-premium::after {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(
              110deg,
              transparent 25%,
              rgba(255, 255, 255, 0.12) 50%,
              transparent 75%
            );
            transform: translateX(-120%);
            transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .btn-premium:hover:not(:disabled) {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover:not(:disabled)::after {
            transform: translateX(120%);
          }
          .btn-premium:active:not(:disabled) {
            transform: translateY(0) scale(0.98);
          }

          /* Blend TinyMCE seamlessly into the paper container */
          .tox-tinymce {
            border: none !important;
            border-radius: 0 !important;
          }
          .tox .tox-toolbar-overlord,
          .tox .tox-toolbar__primary {
            background: #f8fafc !important;
            border-bottom: 1px solid #e2e8f0 !important;
          }
          .tox .tox-edit-area__iframe {
            background: #ffffff !important;
          }
        `}
      </style>

      <div className="fixed inset-0 w-full h-dvh overflow-hidden font-questrial flex bg-black">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 25% 40%, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.32) 100%)",
          }}
        />

        {/* ========================================================= */}
        {/* MOBILE DRAWER OVERLAY                                     */}
        {/* ========================================================= */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* ========================================================= */}
        {/* LEFT NAVIGATION & DOCUMENT RAIL (MATCHING NEWAGREEMENT)   */}
        {/* ========================================================= */}
        <aside
          className={`fixed lg:relative inset-y-0 left-0 z-50 lg:z-10 w-72 lg:w-[27%] xl:w-[25%] h-full flex flex-col px-7 xl:px-9 py-6 bg-[#061229] lg:bg-transparent transition-transform duration-300 ease-out ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0`}
        >
          {/* Top Logo */}
          <div className="shrink-0 mb-6 flex items-center justify-between animate-enter">
            <button
              type="button"
              onClick={() => navigate("/")}
              title="Back to Dashboard"
              className="cursor-pointer hover:opacity-85 transition-opacity"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-10 xl:h-12 w-auto max-w-48 object-contain object-left select-none"
              />
            </button>
            <button
              type="button"
              aria-label="Close documents menu"
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Scrollable Middle Area */}
          <div
            className="flex-1 overflow-y-auto hide-scrollbar space-y-6 pr-1 animate-enter"
            style={{ animationDelay: "0.06s" }}
          >
            <div>
              <h1 className="text-white text-2xl xl:text-[27px] leading-snug tracking-tight">
                Document Preview
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Review, edit directly on the sheet, and export as print-ready
                PDF or Word.
              </p>
            </div>

            {/* Documents List */}
            <div className="space-y-1.5">
              <p className="text-[10.5px] uppercase tracking-widest text-white/55 px-1">
                Generated Files ({docs.length})
              </p>
              <nav className="space-y-1">
                {docs.map((doc, idx) => {
                  const isActive = selectedDoc?.title === doc.title;
                  return (
                    <button
                      key={`${doc.title}-${idx}`}
                      type="button"
                      onClick={() => {
                        setSelectedDoc(doc);
                        setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[13.5px] transition-all cursor-pointer border ${
                        isActive
                          ? "bg-white/15 border-white/25 text-white shadow-sm"
                          : "border-transparent text-white/75 hover:text-white hover:bg-white/8"
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center shrink-0 border ${
                          isActive
                            ? "bg-white text-[#0B1221] border-white"
                            : "border-white/30 text-white/85"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="truncate">{doc.title}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Live Sync & Page Summary Card */}
            <div className="pt-4 border-t border-white/15 space-y-2">
              <p className="text-[10.5px] uppercase tracking-widest text-white/55">
                Workspace Status
              </p>
              <div className="bg-white/[0.07] border border-white/12 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between text-white/80">
                  <span>Cloud Sync</span>
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <span
                      className={`w-2 h-2 rounded-full ${statusDotClass}`}
                    />
                    <span>{getStatusText()}</span>
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Paper Size</span>
                  <span className="text-sky-300 uppercase">{pageSize}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center text-[11px] shrink-0">
                    {currentUser?.email
                      ? currentUser.email.substring(0, 2).toUpperCase()
                      : "GU"}
                  </div>
                  <span className="text-white/85 truncate text-[12px]">
                    {currentUser?.email || "Guest User"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Back Button */}
          <div className="shrink-0 pt-4 mt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group inline-flex items-center gap-2 text-xs text-white/85 hover:text-white bg-white/8 hover:bg-white/16 border border-white/15 px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 12H5M11 6l-6 6 6 6"
                />
              </svg>
              <span>Back to Dashboard</span>
            </button>
          </div>
        </aside>

        {/* ========================================================= */}
        {/* RIGHT EDITOR WORKSPACE                                    */}
        {/* ========================================================= */}
        <div className="relative z-20 w-full lg:w-[73%] xl:w-[75%] h-full flex flex-col bg-[#EEF1F6] lg:rounded-l-2xl shadow-2xl overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden w-full bg-[#061229] px-4 py-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Open documents"
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 rounded-lg text-white/85 hover:bg-white/10 cursor-pointer"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-7 w-auto object-contain cursor-pointer"
                onClick={() => navigate("/")}
              />
            </div>
            <button
              type="button"
              onClick={() => navigate("/all-documents")}
              className="text-xs text-white/90 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Templates
            </button>
          </div>

          {/* Sticky Top Action Bar */}
          <header className="bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 z-20">
            {/* Left: Document Title & Live Auto-Save Status */}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    autoSaveState === "saving"
                      ? "bg-amber-500 animate-pulse"
                      : autoSaveState === "error"
                        ? "bg-red-500"
                        : autoSaveState === "logged_out"
                          ? "bg-slate-400"
                          : "bg-emerald-500"
                  }`}
                />
                <h2 className="text-base sm:text-lg text-[#0F172A] tracking-tight truncate">
                  {selectedDoc?.title || "Untitled Document"}
                </h2>
              </div>
              <p className="text-[11.5px] text-slate-500 ml-4">
                {getStatusText()}
              </p>
            </div>

            {/* Right: Undo/Redo, Page Size & Premium Download Button */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden sm:flex items-center gap-1">
                <button
                  type="button"
                  title="Undo"
                  onClick={() => editorRef.current?.execCommand("Undo")}
                  className="p-2 text-slate-500 hover:text-[#0B1221] bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl transition-colors cursor-pointer"
                >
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
                      d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  title="Redo"
                  onClick={() => editorRef.current?.execCommand("Redo")}
                  className="p-2 text-slate-500 hover:text-[#0B1221] bg-slate-50 hover:bg-slate-100 border border-slate-200/90 rounded-xl transition-colors cursor-pointer"
                >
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
                      d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
                    />
                  </svg>
                </button>
              </div>

              {/* Page Size Select */}
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
                aria-label="Page Size"
                className="font-questrial bg-white border border-slate-200/90 pl-3 pr-8 py-2 rounded-xl text-xs sm:text-[13px] text-[#0F172A] outline-none focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all cursor-pointer appearance-none"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.8' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 0.65rem center",
                  backgroundSize: "1em 1em",
                }}
              >
                <option value="a4">A4 Size</option>
                <option value="legal">Legal Size</option>
              </select>

              {/* Premium Download Dropdown */}
              <div className="relative" ref={downloadMenuRef}>
                <button
                  type="button"
                  disabled={!selectedDoc || isExporting}
                  onClick={() => setIsDownloadMenuOpen((prev) => !prev)}
                  className="btn-premium group px-4 sm:px-5 py-2 rounded-xl border border-slate-800/80 text-xs sm:text-[13.5px] text-white tracking-wide flex items-center gap-2 cursor-pointer select-none disabled:opacity-50"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {isExporting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/80 border-t-transparent rounded-full animate-spin" />
                        <span>Exporting...</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-4 h-4 text-white/85"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="1.9"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                          />
                        </svg>
                        <span>Download</span>
                        <svg
                          className="w-3.5 h-3.5 text-white/75"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="2"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </>
                    )}
                  </span>
                </button>

                {isDownloadMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200/90 shadow-xl rounded-xl py-1.5 z-50 animate-enter">
                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      className="w-full text-left px-4 py-2.5 text-xs sm:text-[13px] text-slate-700 hover:bg-slate-50 hover:text-[#0B1221] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>Download as PDF</span>
                      <span className="text-[10.5px] text-slate-400 uppercase">
                        .pdf
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadDOCX}
                      className="w-full text-left px-4 py-2.5 text-xs sm:text-[13px] text-slate-700 hover:bg-slate-50 hover:text-[#0B1221] flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>Download as Word</span>
                      <span className="text-[10.5px] text-slate-400 uppercase">
                        .doc
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Smooth Single-Scroll Document Canvas */}
          <main className="flex-1 overflow-y-auto custom-slim-scroll px-3 sm:px-6 lg:px-10 py-6 sm:py-8">
            {selectedDoc ? (
              <div
                className="mx-auto bg-white border border-slate-200/90 shadow-lg rounded-xl overflow-hidden transition-all duration-200 mb-12 animate-enter"
                style={{
                  maxWidth: pageSize === "legal" ? "816px" : "794px",
                }}
              >
                <Editor
                  key={`${selectedDoc?.title || "editor"}-${pageSize}`}
                  apiKey="xxn6qkavv3x208h2dmjgvoqsu3jb31b114sqz4mk7uq49xag"
                  onInit={(_evt, editor) => {
                    editorRef.current = editor;
                  }}
                  value={editorContent}
                  onEditorChange={handleEditorChange}
                  init={{
                    license_key: "gpl",
                    menubar: false,
                    statusbar: false,
                    min_height: pageSize === "legal" ? 1150 : 1056,
                    autoresize_bottom_margin: 48,
                    plugins: [
                      "autoresize",
                      "advlist",
                      "autolink",
                      "lists",
                      "link",
                      "image",
                      "charmap",
                      "preview",
                      "anchor",
                      "searchreplace",
                      "visualblocks",
                      "code",
                      "fullscreen",
                      "insertdatetime",
                      "media",
                      "table",
                      "wordcount",
                    ],
                    toolbar:
                      "fontfamily fontsize | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist | table | removeformat",
                    font_family_formats:
                      "Times New Roman='Times New Roman',times,serif; Lucida Bright='Lucida Bright', Georgia, serif; Arial=arial,helvetica,sans-serif; Book Antiqua='book antiqua',palatino,serif; Courier New='courier new',courier,monospace; Georgia=georgia,palatino,serif; Helvetica=helvetica,sans-serif; Tahoma=tahoma,arial,sans-serif; Verdana=verdana,geneva,sans-serif",
                    content_style: `
                      body {
                        font-family: 'Times New Roman', Georgia, serif;
                        font-size: 12pt;
                        line-height: 1.6;
                        padding: 56px 68px;
                        color: #111827;
                        background: #ffffff;
                        margin: 0;
                      }
                      p { margin: 0 0 10pt 0; }
                      table { width: 100%; border-collapse: collapse; }
                      table[border="1"] td, table[border="1"] th {
                        border: 1px solid #000000;
                        padding: 6px;
                      }
                      @media (max-width: 640px) {
                        body { padding: 24px 18px; }
                      }
                    `,
                  }}
                />
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p className="text-base">Select a document to preview</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
}

export default DocumentPreview;
