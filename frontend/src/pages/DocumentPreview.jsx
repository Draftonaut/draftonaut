import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import html2pdf from "html2pdf.js";
import axios from "axios";
import { auth } from "../firebase";
import logo from "../assets/logoblue.png";

function DocumentPreview() {
  const navigate = useNavigate();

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
    } catch (e) {
      return [];
    }
  });

  const [selectedDoc, setSelectedDoc] = useState(docs[0] || null);
  const [editorContent, setEditorContent] = useState(docs[0]?.html || "");

  // UI States
  const [pageSize, setPageSize] = useState("a4");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Save Modal States
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [bundleName, setBundleName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // TRACKER: Check if the user saved in the current session
  const [hasSaved, setHasSaved] = useState(false);

  const downloadMenuRef = useRef(null);

  // =========================================================================
  // FOOLPROOF CHECK: Detects if document came from database
  // =========================================================================
  const isDocumentSaved = () => {
    if (hasSaved) return true;

    // Checks a wide variety of DB properties to ensure it catches My Work docs
    return docs.some(
      (doc) =>
        doc._id ||
        doc.id ||
        doc.uid ||
        doc.userId ||
        doc.date ||
        doc.createdAt ||
        doc.status === "Saved Document",
    );
  };

  const documentAlreadySaved = isDocumentSaved();

  // =========================================================================
  // USER CUSTOM GRADIENT STYLE
  // =========================================================================
  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  // Sync editor content whenever a new document is selected
  useEffect(() => {
    if (selectedDoc) {
      setEditorContent(
        selectedDoc.html || selectedDoc.content || selectedDoc.text || "",
      );
    }
  }, [selectedDoc]);

  // Close dropdown on outside click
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

  const handleEditorChange = (newValue) => {
    setEditorContent(newValue);
    setDocs((prevDocs) =>
      prevDocs.map((doc) =>
        doc.title === selectedDoc.title ? { ...doc, html: newValue } : doc,
      ),
    );
  };

  // --- SAVE LOGIC ---
  const handleSaveBundle = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert("Please login to save documents to My Work.");
      return;
    }

    if (!docs || docs.length === 0) return;

    setIsSaving(true);
    setSaveStatus(null);
    setErrorMessage("");

    try {
      const saveRequests = docs.map((doc) => {
        const payload = {
          uid: user.uid,
          userId: user.uid,
          title: bundleName ? `${bundleName} - ${doc.title}` : doc.title,
          status: "Saved Document",
          html: doc.html || "",
          date: new Date().toISOString(),
        };
        return axios.post(
          "https://draftonaut.onrender.com/api/drafts",
          payload,
        );
      });

      await Promise.all(saveRequests);

      // Mark as saved, hide modal, and alert
      setHasSaved(true);
      setIsSaveModalOpen(false);
      setBundleName("");
      alert("Documents successfully saved to My Work!");
    } catch (error) {
      console.error("Failed to save drafts:", error);
      setSaveStatus("error");
      setErrorMessage(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Network error: Failed to save to server.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const openSaveModal = () => {
    const today = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    setBundleName(`Bundle - ${today}`);
    setSaveStatus(null);
    setErrorMessage("");
    setIsSaveModalOpen(true);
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

  // SVGs for UI
  const Icons = {
    doc: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        ></path>
      </svg>
    ),
    checkCircle: (
      <svg
        className="w-4 h-4 text-green-500 shrink-0"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        ></path>
      </svg>
    ),
    undo: (
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
        ></path>
      </svg>
    ),
    redo: (
      <svg
        className="w-4 h-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
        ></path>
      </svg>
    ),
    download: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
        ></path>
      </svg>
    ),
    save: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
        ></path>
      </svg>
    ),
    chevronDown: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M19 9l-7 7-7-7"
        ></path>
      </svg>
    ),
    menu: (
      <svg
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 6h16M4 12h16M4 18h16"
        ></path>
      </svg>
    ),
    close: (
      <svg
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"
        ></path>
      </svg>
    ),
  };

  return (
    <>
      <style>
        {`
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 0px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
          
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}
      </style>

      <div className="h-screen w-screen flex bg-[#f4f5f7] font-futura text-slate-800 overflow-hidden relative">
        {/* ================= MOBILE HEADER ================= */}
        <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-white shadow-sm flex items-center justify-between px-4 border-b border-slate-200 z-30 rounded-none">
          <button
            className="text-slate-600 hover:text-slate-900 focus:outline-none rounded-none"
            onClick={() => setIsSidebarOpen(true)}
          >
            {Icons.menu}
          </button>
          <img
            src={logo}
            alt="Draftonaut"
            className="h-16 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
          <div className="w-6"></div>
        </div>

        {/* ================= MOBILE SIDEBAR OVERLAY ================= */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden rounded-none"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* ================= LEFT SIDEBAR ================= */}
        <div
          className={`
          fixed md:relative inset-y-0 left-0 w-70 md:w-65 bg-white border-r border-slate-200 flex flex-col shrink-0 z-50 transform transition-transform duration-300 ease-in-out rounded-none
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
        `}
        >
          {/* LOGO & MOBILE CLOSE */}
          <div className="px-6 py-5 md:py-6 border-b border-slate-200 flex justify-between md:justify-center items-center rounded-none">
            <img
              src={logo}
              alt="Draftonaut"
              className="h-10 md:h-16 object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />
            <button
              className="md:hidden text-slate-500 hover:text-slate-800 focus:outline-none rounded-none"
              onClick={() => setIsSidebarOpen(false)}
            >
              {Icons.close}
            </button>
          </div>

          {/* NAVIGATION WRAPPER */}
          <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1 custom-scrollbar rounded-none">
            <h3 className="px-3 text-xs font-bold text-slate-400 mb-2 mt-2 tracking-wider">
              DOCUMENTS
            </h3>

            {/* Dynamic Generated Docs */}
            {docs.map((doc) => {
              const isActive = selectedDoc?.title === doc.title;
              return (
                <button
                  key={doc.title}
                  onClick={() => {
                    setSelectedDoc(doc);
                    setIsSidebarOpen(false);
                  }}
                  style={isActive ? gradientStyle : {}}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-none text-sm transition-colors text-left font-medium
                    ${isActive ? "text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}
                  `}
                >
                  {Icons.doc}
                  <span className="truncate">{doc.title}</span>
                </button>
              );
            })}
          </div>

          {/* USER PROFILE STUB */}
          <div className="p-4 border-t border-slate-200 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors rounded-none">
            <div
              className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm shrink-0"
              style={gradientStyle}
            >
              {auth.currentUser?.email
                ? auth.currentUser.email.substring(0, 2).toUpperCase()
                : "OP"}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-bold text-slate-800 truncate">
                {auth.currentUser?.email || "User"}
              </span>
              <span className="text-xs text-slate-500">Free Plan</span>
            </div>
            <svg
              className="w-4 h-4 text-slate-400 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              ></path>
            </svg>
          </div>
        </div>

        {/* ================= MAIN WORKSPACE ================= */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#f9fafc] pt-16 md:pt-0 h-full rounded-none">
          {/* TOP ACTION BAR */}
          <div className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 md:py-0 md:h-18 flex flex-col xl:flex-row items-start xl:items-center justify-between shrink-0 z-10 gap-4 xl:gap-0 rounded-none">
            {/* Left: Title & Status */}
            <div className="flex flex-col w-full xl:w-auto">
              <div className="flex items-start md:items-center gap-2">
                <div className="mt-1 md:mt-0">{Icons.checkCircle}</div>
                <h1 className="text-base md:text-lg font-bold text-slate-800 leading-tight pr-2">
                  {selectedDoc?.title || "Untitled Document"}
                </h1>
              </div>
              <span className="text-[11px] md:text-xs text-slate-400 ml-6">
                All changes saved
              </span>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center flex-wrap gap-2 md:gap-3 w-full xl:w-auto">
              <div className="flex items-center gap-1">
                <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-none transition-colors">
                  {Icons.undo}
                </button>
                <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-none transition-colors">
                  {Icons.redo}
                </button>
              </div>

              <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>

              {/* Page Size Dropdown */}
              <div className="relative shrink-0 grow sm:grow-0">
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className="w-full sm:w-auto appearance-none pl-3 md:pl-4 pr-8 py-2 md:py-2.5 border border-slate-200 rounded-none text-[13px] md:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:border-[#8D81F2] cursor-pointer transition-colors"
                >
                  <option value="a4">A4 Size</option>
                  <option value="legal">Legal Size</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  {Icons.chevronDown}
                </div>
              </div>

              {/* DOWNLOAD DROPDOWN BUTTON - NOW ALWAYS ALLOWS DOWNLOADS */}
              <div
                className="relative shrink-0 grow sm:grow-0"
                ref={downloadMenuRef}
              >
                <button
                  onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 md:px-4 py-2 md:py-2.5 border border-[#8D81F2] text-[#8D81F2] rounded-none text-[13px] md:text-sm font-bold bg-[#f8f7ff] hover:bg-[#efedff] transition-colors"
                >
                  {Icons.download} Download {Icons.chevronDown}
                </button>

                {isDownloadMenuOpen && (
                  <div className="absolute top-full right-0 left-0 sm:left-auto mt-2 w-full sm:w-48 bg-white border border-slate-200 shadow-xl rounded-none py-2 flex flex-col z-50">
                    <button
                      onClick={handleDownloadPDF}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as PDF
                    </button>
                    <button
                      onClick={handleDownloadDOCX}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as Word (.doc)
                    </button>
                  </div>
                )}
              </div>

              {/* SAVE BUTTON - ONLY SHOWS IF NOT SAVED YET */}
              {!documentAlreadySaved && (
                <button
                  onClick={openSaveModal}
                  style={gradientStyle}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 md:px-5 py-2 md:py-2.5 text-white hover:opacity-90 rounded-none text-[13px] md:text-sm font-bold shadow-sm transition-all active:scale-95 shrink-0"
                >
                  {Icons.save} Save Document
                </button>
              )}
            </div>
          </div>

          {/* EDITOR AREA */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center relative bg-[#f3f4f6] custom-scrollbar rounded-none">
            {selectedDoc ? (
              <div
                className="bg-white shadow-lg ring-1 ring-slate-900/5 transition-all duration-300 w-full mb-10 rounded-none"
                style={{ maxWidth: pageSize === "legal" ? "816px" : "794px" }}
              >
                <Editor
                  key={selectedDoc?.title || "editor"}
                  apiKey="xxn6qkavv3x208h2dmjgvoqsu3jb31b114sqz4mk7uq49xag"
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
                      "Lucida Bright='Lucida Bright', Georgia, serif; Andale Mono=andale mono,times; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Symbol=symbol; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva; Webdings=webdings; Wingdings=webdings,zapf dingbats",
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
              <div className="flex flex-col items-center justify-center h-full text-slate-400 rounded-none">
                <p className="text-lg font-medium">
                  Select a document to preview
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ================= SAVE MODAL ================= */}
        {isSaveModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 rounded-none">
            <div className="bg-white w-full max-w-md shadow-2xl rounded-none overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-5 md:p-6">
                <h2 className="text-lg md:text-xl font-bold text-slate-800 mb-2">
                  Save Document Bundle
                </h2>
                <p className="text-xs md:text-sm text-slate-500 mb-6">
                  This will save each document in this bundle as a separate file
                  in "My Work".
                </p>

                <div className="mb-6">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Bundle / Prefix Name
                  </label>
                  <input
                    type="text"
                    value={bundleName}
                    onChange={(e) => setBundleName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-[#8D81F2] focus:border-[#8D81F2] transition-all font-medium text-slate-800 text-sm md:text-base"
                    placeholder="Enter a name prefix for these files..."
                  />
                </div>

                {saveStatus === "error" && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex flex-col gap-1 rounded-none">
                    <span className="font-bold">Failed to save</span>
                    <span className="font-normal">{errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8">
                  <button
                    onClick={() => setIsSaveModalOpen(false)}
                    disabled={isSaving}
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-none transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveBundle}
                    disabled={isSaving || !bundleName.trim()}
                    style={gradientStyle}
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 rounded-none transition-colors shadow-sm disabled:opacity-50 flex justify-center items-center gap-2"
                  >
                    {isSaving ? "Saving..." : "Save to My Work"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default DocumentPreview;
