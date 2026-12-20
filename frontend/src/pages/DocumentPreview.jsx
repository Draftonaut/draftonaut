import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import html2pdf from "html2pdf.js";
import axios from "axios";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import blueLogo from "../assets/logoblue.png";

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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Editor ref for wired Undo / Redo
  const editorRef = useRef(null);

  // Auto-Save Status: "idle" | "saving" | "saved" | "error" | "logged_out"
  const [autoSaveState, setAutoSaveState] = useState("idle");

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

  // --- DOWNLOAD HANDLERS ---
  const handleDownloadPDF = () => {
    setIsDownloadMenuOpen(false);
    if (!selectedDoc) return;

    const element = document.createElement("div");
    element.innerHTML = editorContent;

    element.style.fontFamily = "'Lucida Bright', Georgia, serif";
    element.style.fontSize = "12pt";
    element.style.lineHeight = "1.6";
    element.style.color = "#1e293b";
    element.style.background = "#fff";
    element.style.padding = "48px 64px";
    element.style.width = pageSize === "legal" ? "8.5in" : "8.27in";

    element.style.position = "absolute";
    element.style.left = "-9999px";
    element.style.top = "-9999px";
    document.body.appendChild(element);

    const options = {
      margin: 0.5,
      filename: `${selectedDoc.title || "document"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "in", format: pageSize, orientation: "portrait" },
    };

    html2pdf()
      .set(options)
      .from(element)
      .save()
      .then(() => {
        setTimeout(() => {
          if (document.body.contains(element)) {
            document.body.removeChild(element);
          }
        }, 100);
      })
      .catch((err) => {
        console.error("PDF generation failed:", err);
        if (document.body.contains(element)) {
          document.body.removeChild(element);
        }
      });
  };

  const handleDownloadDOCX = () => {
    setIsDownloadMenuOpen(false);
    if (!selectedDoc) return;
    const isA4 = pageSize === "a4";
    const sizeStr = isA4 ? "8.27in 11.69in" : "8.5in 14.0in";

    const header = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>${selectedDoc.title || "Export Document"}</title>
        <style>
          @page WordSection1 { size: ${sizeStr}; margin: 1.0in; mso-header-margin: 0.5in; mso-footer-margin: 0.5in; mso-paper-source: 0; }
          div.WordSection1 { page: WordSection1; }
          body { font-family: 'Lucida Bright', Georgia, serif; font-size: 12pt; line-height: 1.5; color: #000000; }
          p { margin-top: 0; margin-bottom: 10pt; }
          table { width: 100%; border-collapse: collapse; }
          td, th { border: 1px solid black; padding: 5px; }
        </style>
      </head>
      <body>
        <div class="WordSection1">
    `;
    const footer = "</div></body></html>";
    const sourceHTML = header + editorContent + footer;

    const blob = new Blob(["\ufeff", sourceHTML], {
      type: "application/msword",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${selectedDoc.title || "document"}.doc`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusText = () => {
    if (autoSaveState === "saving") return "Saving to My Work...";
    if (autoSaveState === "saved") return "Saved to My Work";
    if (autoSaveState === "error") return "Auto-save failed";
    if (autoSaveState === "logged_out") return "Sign in to auto-save";
    return "All changes saved";
  };

  const Icons = {
    doc: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="1.7"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        />
      </svg>
    ),
    statusDot: (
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
    ),
    undo: (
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
    ),
    redo: (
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
    ),
    download: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="1.8"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
        />
      </svg>
    ),
    chevronDown: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        strokeWidth="1.8"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    ),
    menu: (
      <svg
        className="w-5 h-5 shrink-0"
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
    ),
    close: (
      <svg
        className="w-5 h-5 shrink-0"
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
    ),
  };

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
          .custom-scrollbar::-webkit-scrollbar { width: 5px; height: 5px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.45); border-radius: 9999px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(100, 116, 139, 0.7); }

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
          .btn-premium:hover {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover::after {
            transform: translateX(120%);
          }
          .btn-premium:active {
            transform: translateY(0) scale(0.98);
          }
        `}
      </style>

      <div className="h-dvh w-screen flex bg-[#EEF1F6] font-questrial text-[#0F172A] overflow-hidden relative">
        {/* ================= MOBILE HEADER ================= */}
        <div className="md:hidden absolute top-0 left-0 right-0 h-14 bg-white border-b border-slate-200/80 flex items-center justify-between px-4 z-30">
          <button
            type="button"
            aria-label="Open documents"
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-[#0B1221] transition-colors cursor-pointer"
            onClick={() => setIsSidebarOpen(true)}
          >
            {Icons.menu}
          </button>
          <img
            src={blueLogo}
            alt="Draftonaut"
            className="h-8 w-auto object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
          <button
            type="button"
            onClick={() => navigate("/")}
            className="text-xs text-slate-600 hover:text-[#0B1221] px-2.5 py-1 rounded-lg bg-slate-100 cursor-pointer"
          >
            Exit
          </button>
        </div>

        {/* ================= MOBILE SIDEBAR OVERLAY ================= */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 md:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* ================= LEFT SIDEBAR ================= */}
        <aside
          className={`fixed md:relative inset-y-0 left-0 w-72 md:w-64 bg-white border-r border-slate-200/80 flex flex-col shrink-0 z-50 transform transition-transform duration-300 ease-in-out ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0`}
        >
          {/* LOGO & MOBILE CLOSE */}
          <div className="h-16 px-5 border-b border-slate-100 flex justify-between items-center shrink-0">
            <img
              src={blueLogo}
              alt="Draftonaut"
              className="h-9 w-auto object-contain cursor-pointer hover:opacity-85 transition-opacity"
              onClick={() => navigate("/")}
            />
            <button
              type="button"
              aria-label="Close sidebar"
              className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              onClick={() => setIsSidebarOpen(false)}
            >
              {Icons.close}
            </button>
          </div>

          {/* NAVIGATION WRAPPER */}
          <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1 custom-scrollbar">
            <div className="flex items-center justify-between px-3 mb-2">
              <span className="text-[10.5px] uppercase tracking-widest text-slate-400">
                Documents ({docs.length})
              </span>
            </div>

            {docs.map((doc) => {
              const isActive = selectedDoc?.title === doc.title;
              return (
                <button
                  key={doc.title}
                  type="button"
                  onClick={() => {
                    setSelectedDoc(doc);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] transition-all text-left cursor-pointer ${
                    isActive
                      ? "bg-[#0B1221] text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]"
                  }`}
                >
                  {Icons.doc}
                  <span className="truncate">{doc.title}</span>
                </button>
              );
            })}
          </div>

          {/* BACK TO WORKSPACE + USER PROFILE */}
          <div className="p-3 border-t border-slate-100 space-y-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="w-full py-2 px-3 rounded-xl text-xs text-slate-600 hover:text-[#0B1221] bg-slate-50 hover:bg-slate-100 border border-slate-200/70 transition-colors cursor-pointer text-left"
            >
              ← Back to Dashboard
            </button>

            <div className="p-2.5 rounded-xl flex items-center gap-3 hover:bg-slate-50 transition-colors">
              <div className="w-9 h-9 rounded-full bg-[#0B1221] text-white flex items-center justify-center text-xs shrink-0">
                {currentUser?.email
                  ? currentUser.email.substring(0, 2).toUpperCase()
                  : "OP"}
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-xs text-[#0F172A] truncate">
                  {currentUser?.email || "Guest User"}
                </span>
                <span className="text-[11px] text-slate-400">
                  {currentUser ? "Cloud Sync Active" : "Local Preview"}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* ================= MAIN WORKSPACE ================= */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#EEF1F6] pt-14 md:pt-0 h-full">
          {/* TOP ACTION BAR */}
          <header className="bg-white border-b border-slate-200/80 px-4 md:px-6 py-3 md:py-0 md:h-16 flex flex-col lg:flex-row items-start lg:items-center justify-between shrink-0 z-10 gap-3 lg:gap-0">
            {/* Left: Title & Live Auto-Save Status */}
            <div className="flex flex-col w-full lg:w-auto min-w-0">
              <div className="flex items-center gap-2">
                {Icons.statusDot}
                <h1 className="text-sm md:text-base text-[#0F172A] truncate pr-2">
                  {selectedDoc?.title || "Untitled Document"}
                </h1>
              </div>
              <span
                className={`text-[11px] ml-4 ${
                  autoSaveState === "error"
                    ? "text-red-500"
                    : autoSaveState === "saving"
                      ? "text-amber-600"
                      : "text-slate-400"
                }`}
              >
                {getStatusText()}
              </span>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center flex-wrap gap-2 w-full lg:w-auto">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Undo"
                  onClick={() => editorRef.current?.execCommand("Undo")}
                  className="p-2 text-slate-500 hover:text-[#0B1221] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  {Icons.undo}
                </button>
                <button
                  type="button"
                  title="Redo"
                  onClick={() => editorRef.current?.execCommand("Redo")}
                  className="p-2 text-slate-500 hover:text-[#0B1221] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  {Icons.redo}
                </button>
              </div>

              <div className="w-px h-5 bg-slate-200 mx-0.5 hidden sm:block" />

              {/* Page Size Dropdown */}
              <div className="relative shrink-0 grow sm:grow-0">
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className="w-full sm:w-auto appearance-none pl-3.5 pr-8 py-2 border border-slate-200/90 rounded-xl text-xs sm:text-[13px] text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:border-[#0B1221] cursor-pointer transition-colors"
                >
                  <option value="a4">A4 Size</option>
                  <option value="legal">Legal Size</option>
                </select>
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  {Icons.chevronDown}
                </div>
              </div>

              {/* DOWNLOAD DROPDOWN BUTTON */}
              <div
                className="relative shrink-0 grow sm:grow-0"
                ref={downloadMenuRef}
              >
                <button
                  type="button"
                  onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
                  className="btn-premium w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-slate-800/80 text-white rounded-xl text-xs sm:text-[13px] cursor-pointer select-none"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {Icons.download}
                    <span>Download</span>
                    {Icons.chevronDown}
                  </span>
                </button>

                {isDownloadMenuOpen && (
                  <div className="absolute top-full right-0 left-0 sm:left-auto mt-2 w-full sm:w-52 bg-white border border-slate-200/90 shadow-xl rounded-xl py-1.5 flex flex-col z-50">
                    <button
                      type="button"
                      onClick={handleDownloadPDF}
                      className="text-left px-4 py-2.5 text-xs sm:text-[13px] text-slate-700 hover:bg-slate-50 hover:text-[#0B1221] transition-colors cursor-pointer"
                    >
                      Download as PDF
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadDOCX}
                      className="text-left px-4 py-2.5 text-xs sm:text-[13px] text-slate-700 hover:bg-slate-50 hover:text-[#0B1221] transition-colors cursor-pointer"
                    >
                      Download as Word (.doc)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* EDITOR AREA */}
          <div className="flex-1 overflow-y-auto p-4 md:p-7 flex justify-center relative bg-[#EEF1F6] custom-scrollbar">
            {selectedDoc ? (
              <div
                className="bg-white shadow-xl border border-slate-200/80 rounded-2xl overflow-hidden transition-all duration-300 w-full mb-8"
                style={{ maxWidth: pageSize === "legal" ? "816px" : "794px" }}
              >
                <Editor
                  key={selectedDoc?.title || "editor"}
                  apiKey="xxn6qkavv3x208h2dmjgvoqsu3jb31b114sqz4mk7uq49xag"
                  onInit={(_evt, editor) => {
                    editorRef.current = editor;
                  }}
                  value={editorContent}
                  onEditorChange={handleEditorChange}
                  init={{
                    license_key: "gpl",
                    height: pageSize === "legal" ? 1200 : 1056,
                    menubar: false,
                    statusbar: false,
                    plugins: [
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
                      "Lucida Bright='Lucida Bright', Georgia, serif; Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=wingdings,zapf dingbats",
                    content_style: `
                      body { 
                        font-family: 'Lucida Bright', Georgia, serif; 
                        font-size: 12pt; 
                        line-height: 1.6;
                        padding: 48px 64px; 
                        color: #1e293b;
                        background: #fff;
                      }
                      table { width: 100%; border-collapse: collapse; }
                      td, th { border: 1px solid black; padding: 5px; }
                      
                      @media (max-width: 600px) { 
                        body { padding: 24px 16px; } 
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
          </div>
        </div>
      </div>
    </>
  );
}

export default DocumentPreview;
