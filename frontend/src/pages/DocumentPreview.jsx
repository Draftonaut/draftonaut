import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import html2pdf from "html2pdf.js";
import axios from "axios";
import { auth } from "../firebase";
import logo from "../assets/logoblue.png";

function DocumentPreview() {
  const navigate = useNavigate();

  // Load documents from localStorage and put them into state with fallbacks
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

  // Save Modal States
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [bundleName, setBundleName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Sync editor content whenever a new document is selected
  useEffect(() => {
    if (selectedDoc) {
      setEditorContent(
        selectedDoc.html || selectedDoc.content || selectedDoc.text || "",
      );
    }
  }, [selectedDoc]);

  // Update the specific document's HTML in the main docs array when editing
  const handleEditorChange = (newValue) => {
    setEditorContent(newValue);
    setDocs((prevDocs) =>
      prevDocs.map((doc) =>
        doc.title === selectedDoc.title ? { ...doc, html: newValue } : doc,
      ),
    );
  };

  // --- SAVE EACH DOCUMENT SEPARATELY TO MY WORK ---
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
      // Loop through each document in the left sidebar and save it as its own distinct file
      for (const doc of docs) {
        const payload = {
          uid: user.uid,
          userId: user.uid,
          // Prefixes or uses the document's own title so they are separate in My Work
          title: bundleName ? `${bundleName} - ${doc.title}` : doc.title,
          status: "Saved Document",
          html: doc.html || "",
          date: new Date().toISOString(),
        };

        await axios.post(
          "https://draftonaut.onrender.com/api/extract",
          payload,
        );
      }

      setSaveStatus("success");

      setTimeout(() => {
        setIsSaveModalOpen(false);
        setSaveStatus(null);
      }, 1500);
    } catch (error) {
      console.error("Failed to save drafts:", error);
      setSaveStatus("error");

      if (error.response) {
        setErrorMessage(
          error.response.data?.message ||
            error.response.data?.error ||
            `Server Error: ${error.response.status}`,
        );
      } else if (error.request) {
        setErrorMessage(
          "Network error: Server might be offline or sleeping. Please wait a moment and try again.",
        );
      } else {
        setErrorMessage(error.message);
      }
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
    setBundleName(`Document Bundle - ${today}`);
    setIsSaveModalOpen(true);
  };

  // --- DOWNLOAD HANDLERS ---
  const handleDownloadPDF = () => {
    if (!selectedDoc) return;
    const element = document.createElement("div");
    element.innerHTML = editorContent;

    const options = {
      margin: 0.5,
      filename: `${selectedDoc.title || "document"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "in", format: pageSize, orientation: "portrait" },
    };

    html2pdf().set(options).from(element).save();
  };

  const handleDownloadDOCX = () => {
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
          @page WordSection1 {
            size: ${sizeStr};
            margin: 1.0in 1.0in 1.0in 1.0in;
            mso-header-margin: 0.5in;
            mso-footer-margin: 0.5in;
            mso-paper-source: 0;
          }
          div.WordSection1 { page: WordSection1; }
          body { font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.5; color: #000000; }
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

  return (
    <>
      <style>
        {`
          .smart-scrollbar::-webkit-scrollbar {
            width: 6px;
            height: 6px;
          }
          .smart-scrollbar::-webkit-scrollbar-track {
            background: #f1f5f9;
          }
          .smart-scrollbar::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 0px;
          }
          .smart-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
        `}
      </style>

      <div className="h-screen flex flex-col md:flex-row bg-slate-100 overflow-hidden relative">
        {/* MOBILE HEADER */}
        <div className="md:hidden w-full bg-white shadow-sm flex items-center justify-between py-3 px-4 border-b border-slate-200 shrink-0 z-20 rounded-none">
          <img
            src={logo}
            alt="Logo"
            className="h-8 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
        </div>

        {/* LEFT SIDEBAR (Documents List) */}
        <div className="w-full md:w-65 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 md:p-6 flex flex-col shrink-0 z-10 shadow-sm md:shadow-none overflow-y-auto max-h-48 md:max-h-full rounded-none smart-scrollbar">
          <div className="hidden md:block mb-8">
            <img
              src={logo}
              alt="Logo"
              className="h-15 object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />
          </div>

          <h2 className="text-sm md:text-lg font-bold mb-3 md:mb-6 text-slate-400 uppercase tracking-wider">
            Documents
          </h2>

          <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0 smart-scrollbar">
            {docs.map((doc) => (
              <button
                key={doc.title}
                onClick={() => setSelectedDoc(doc)}
                className={`
                  whitespace-nowrap md:whitespace-normal
                  text-left p-3 border transition-colors text-sm rounded-none
                  ${
                    selectedDoc?.title === doc.title
                      ? "bg-[#0055ff] border-[#0055ff] text-white font-bold shadow-md"
                      : "bg-white border-slate-200 hover:border-[#0055ff] hover:text-[#0055ff] text-slate-700 font-medium"
                  }
                `}
              >
                {doc.title}
              </button>
            ))}
          </div>
        </div>

        {/* CENTER WORKSPACE (Editor) */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col items-center bg-[#f3f4f6] smart-scrollbar">
          {selectedDoc ? (
            <div className="w-full max-w-204 flex flex-col">
              {/* ACTION BAR */}
              <div className="flex flex-col xl:flex-row justify-between items-center mb-6 bg-white p-4 shadow-sm border border-slate-200 gap-4 rounded-none">
                <div className="flex items-center gap-3">
                  <span className="w-2 h-2 bg-green-500 animate-pulse rounded-none"></span>
                  <h3 className="text-base md:text-lg font-bold text-slate-800">
                    {selectedDoc.title}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2 w-full xl:w-auto items-center justify-end">
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value)}
                    className="px-3 py-2 bg-slate-50 border border-slate-300 text-sm font-bold text-slate-700 outline-none focus:border-[#0055ff] transition-colors rounded-none"
                  >
                    <option value="a4">A4 Size</option>
                    <option value="legal">Legal Size</option>
                  </select>

                  <button
                    onClick={handleDownloadPDF}
                    className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 font-bold text-xs md:text-sm transition-colors shadow-sm rounded-none"
                  >
                    PDF
                  </button>
                  <button
                    onClick={handleDownloadDOCX}
                    className="px-4 py-2 bg-[#0055ff] text-white hover:bg-blue-700 font-bold text-xs md:text-sm transition-colors shadow-sm rounded-none"
                  >
                    Word
                  </button>

                  {/* SAVE BUTTON */}
                  <button
                    onClick={openSaveModal}
                    className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-700 font-bold text-xs md:text-sm transition-colors shadow-sm flex items-center gap-2 rounded-none"
                  >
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
                        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                      />
                    </svg>
                    Save Bundle
                  </button>
                </div>
              </div>

              {/* EDITOR */}
              <div
                className="w-full bg-white shadow-2xl ring-1 ring-slate-900/5 sm:mx-auto transition-all duration-300 rounded-none"
                style={{ maxWidth: pageSize === "legal" ? "816px" : "794px" }}
              >
                <Editor
                  key={selectedDoc?.title || "editor"}
                  apiKey="xxn6qkavv3x208h2dmjgvoqsu3jb31b114sqz4mk7uq49xag"
                  value={editorContent}
                  onEditorChange={handleEditorChange}
                  init={{
                    license_key: "gpl",
                    height: pageSize === "legal" ? 1000 : 900,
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
                      "undo redo | formatselect | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist | table | removeformat",
                    content_style: `
                      body { 
                        font-family: 'Times New Roman', Times, serif; 
                        font-size: 12pt; 
                        line-height: 1.6;
                        padding: 48px; 
                        color: #000;
                        background: #fff;
                      }
                      table { width: 100%; border-collapse: collapse; }
                      td, th { border: 1px solid black; padding: 5px; }
                      @media (max-width: 600px) { body { padding: 20px; } }
                    `,
                  }}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <p className="text-lg font-medium">
                Select a document to preview
              </p>
            </div>
          )}
        </div>

        {/* SAVE MODAL */}
        {isSaveModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 rounded-none">
              <div className="p-6">
                <h2 className="text-xl font-bold text-slate-800 mb-2">
                  Save Document Bundle
                </h2>
                <p className="text-sm text-slate-500 mb-6">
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
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-medium text-slate-800 rounded-none"
                    placeholder="Enter a name prefix for these files..."
                  />
                </div>

                {saveStatus === "success" && (
                  <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 text-sm font-medium flex items-center gap-2 rounded-none">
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
                        d="M5 13l4 4L19 7"
                      ></path>
                    </svg>
                    All documents saved separately!
                  </div>
                )}
                {saveStatus === "error" && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex flex-col gap-1 rounded-none">
                    <div className="flex items-center gap-2 font-bold">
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
                          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        ></path>
                      </svg>
                      Failed to save
                    </div>
                    <span className="text-red-600 font-normal">
                      {errorMessage}
                    </span>
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsSaveModalOpen(false)}
                    disabled={isSaving}
                    className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50 rounded-none"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveBundle}
                    disabled={isSaving || !bundleName.trim()}
                    className="px-5 py-2.5 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2 rounded-none"
                  >
                    {isSaving ? (
                      <>
                        <svg
                          className="animate-spin h-4 w-4 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Saving Separate Files...
                      </>
                    ) : (
                      "Save to My Work"
                    )}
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
