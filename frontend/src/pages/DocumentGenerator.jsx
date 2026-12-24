import { useMemo, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

import { declarationTemplate } from "../templates/DeclarationTemplate";
import { indemnityBondTemplate } from "../templates/IndemnityBondTemplate";
import { commonFormTemplate } from "../templates/CommonFormTemplate";
import { affidavitTemplate } from "../templates/Affidavittemplate";

import { annexureATemplate } from "../templates/annexureATemplate";
import { consentLetterTemplate } from "../templates/consentLetterTemplate";
import { affidavitLoanTemplate } from "../templates/affidavitLoanTemplate";
import { nocTemplate } from "../templates/nocTemplate";

import { generateRameshDamaleHTML } from "../templates/RameshDamaleTemplate";

// --- Date Formatting Helpers ---
const formatDDMMYYYY = (d) => {
  if (!d || isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
};

const formatDateForInput = (val) => {
  if (
    !val ||
    typeof val !== "string" ||
    val.toLowerCase().includes("not") ||
    val.includes("_")
  )
    return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  const parts = val.match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
  if (parts)
    return `${parts[3]}-${parts[2].padStart(2, "0")}-${parts[1].padStart(2, "0")}`;
  const d = new Date(val);
  if (!isNaN(d.getTime())) return d.toISOString().split("T")[0];
  return "";
};

const getOrdinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const getAgreementParts = (dateStr) => {
  if (!dateStr) return { day: "", month: "", year: "" };
  const d = new Date(dateStr);
  if (isNaN(d)) return { day: "", month: "", year: "" };
  return {
    day: getOrdinal(d.getDate()),
    month: d.toLocaleString("default", { month: "long" }),
    year: d.getFullYear(),
  };
};

// --- AI Extraction Normalization Helpers ---
const cleanNumber = (val) => {
  if (val === undefined || val === null) return "";
  return String(val).replace(/[^0-9]/g, "");
};

const normalizeTitle = (rawTitle) => {
  const t = String(rawTitle || "")
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");
  if (t === "shri") return "Shri";
  if (t === "smt") return "Smt.";
  if (t === "mrs") return "Mrs.";
  if (t === "ms" || t === "miss") return "Ms.";
  return "Mr.";
};

const normalizePartyList = (list) => {
  if (!Array.isArray(list) || list.length === 0) return null;
  return list.map((p) => {
    if (typeof p === "string") {
      return { title: "Mr.", name: p.trim(), age: "", pan: "" };
    }
    return {
      title: normalizeTitle(p?.title),
      name: String(
        p?.name || p?.fullName || p?.sellerName || p?.purchaserName || "",
      ).trim(),
      age: cleanNumber(p?.age),
      pan: String(p?.pan || p?.panNo || p?.panCard || "")
        .trim()
        .toUpperCase(),
    };
  });
};

// --- Reusable Form Primitives (Matching NewAgreement Inspo) ---
const SectionHeader = ({ id, number, title }) => (
  <div id={id} className="scroll-mt-4 flex items-center gap-2.5 mb-2.5">
    <span className="w-5 h-5 rounded-full bg-[#0B1221] text-white text-[11px] flex items-center justify-center shrink-0">
      {number}
    </span>
    <h2 className="text-[16px] text-[#0F172A] tracking-tight">{title}</h2>
  </div>
);

const Label = ({ children }) => (
  <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
    {children}
  </label>
);

const Input = ({ className = "", ...props }) => (
  <input
    className={`font-questrial w-full bg-white border border-slate-200/90 px-3 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none placeholder:text-slate-400 focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all ${className}`}
    {...props}
  />
);

const Select = ({ className = "", children, ...props }) => (
  <select
    className={`font-questrial w-full bg-white border border-slate-200/90 pl-3 pr-8 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all cursor-pointer appearance-none ${className}`}
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.8' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
      backgroundRepeat: "no-repeat",
      backgroundPosition: "right 0.65rem center",
      backgroundSize: "1em 1em",
    }}
    {...props}
  >
    {children}
  </select>
);

const SECTIONS = [
  { id: "sec-property", number: "1", label: "Property Details" },
  { id: "sec-transaction", number: "2", label: "Transaction Details" },
  { id: "sec-sellers", number: "3", label: "Seller Details" },
  { id: "sec-purchasers", number: "4", label: "Purchaser Details" },
  { id: "sec-execution", number: "5", label: "Registration & Execution" },
];

function DocumentGenerator() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  const selectedDocs = useMemo(() => {
    return JSON.parse(localStorage.getItem("selectedDocuments") || "[]");
  }, []);

  const [isExtracting, setIsExtracting] = useState(false);
  const [propertyType, setPropertyType] = useState("Flat");

  const [formData, setFormData] = useState({
    societyName: "",
    flatNo: "",
    floorNo: "",
    buildingAddress: "",
    propertyAddress: "",
    shareCertificateNumber: "",
    shareDistinctiveFrom: "",
    shareDistinctiveTo: "",
    totalConsideration: "",
    bankName: "",
    sellerAddress: "",
    purchaserAddress: "",

    placeOfExecution: "",
    executionDefaultDate: new Date().toISOString().split("T")[0],
    agreementDateDay: "",
    agreementDateMonth: "",
    agreementDateYear: "",
    applicationNo: "",
    applicationDate: "",
    cidcoLetterNo: "",
    cidcoLetterDate: "",
  });

  const [sellers, setSellers] = useState([
    { title: "Mr.", name: "", age: "", pan: "" },
  ]);

  const [purchasers, setPurchasers] = useState([
    { title: "Mr.", name: "", age: "", pan: "" },
  ]);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    const data = new FormData();
    data.append("document", file);

    try {
      const response = await fetch(
        "https://draftonaut.onrender.com/api/extract",
        {
          method: "POST",
          body: data,
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Server returned an error");
      }

      const rawResponse = await response.json();
      console.log("RAW AI DATA RECEIVED:", rawResponse);

      const extracted =
        rawResponse?.data ||
        rawResponse?.extracted ||
        rawResponse?.result ||
        rawResponse ||
        {};

      let parsedDay = extracted.agreementDateDay || "";
      let parsedMonth = extracted.agreementDateMonth || "";
      let parsedYear = extracted.agreementDateYear || "";

      if (!parsedDay && extracted.agreementDate) {
        const parts = getAgreementParts(extracted.agreementDate);
        parsedDay = parts.day;
        parsedMonth = parts.month;
        parsedYear = parts.year;
      }

      const cleanedConsideration = cleanNumber(
        extracted.totalConsideration ?? extracted.considerationRs,
      );

      if (extracted.propertyType) {
        const validTypes = ["Flat", "Shop", "Apartment", "Row House", "Unit"];
        const matched = validTypes.find(
          (t) =>
            t.toLowerCase() === String(extracted.propertyType).toLowerCase(),
        );
        if (matched) setPropertyType(matched);
      }

      setFormData((prev) => ({
        ...prev,
        societyName: extracted.societyName || prev.societyName,
        flatNo: extracted.flatNo || extracted.flatNumber || prev.flatNo,
        floorNo: extracted.floorNo || extracted.floor || prev.floorNo,
        buildingAddress: extracted.buildingAddress || prev.buildingAddress,
        propertyAddress: extracted.propertyAddress || prev.propertyAddress,
        shareCertificateNumber:
          extracted.shareCertificateNumber ||
          extracted.shareCertNo ||
          prev.shareCertificateNumber,
        shareDistinctiveFrom:
          cleanNumber(
            extracted.shareDistinctiveFrom ?? extracted.distinctiveFrom,
          ) || prev.shareDistinctiveFrom,
        shareDistinctiveTo:
          cleanNumber(
            extracted.shareDistinctiveTo ?? extracted.distinctiveTo,
          ) || prev.shareDistinctiveTo,
        totalConsideration: cleanedConsideration || prev.totalConsideration,
        bankName: extracted.bankName || prev.bankName,
        sellerAddress: extracted.sellerAddress || prev.sellerAddress,
        purchaserAddress: extracted.purchaserAddress || prev.purchaserAddress,

        placeOfExecution: extracted.placeOfExecution || prev.placeOfExecution,
        agreementDateDay: parsedDay || prev.agreementDateDay,
        agreementDateMonth: parsedMonth || prev.agreementDateMonth,
        agreementDateYear: parsedYear || prev.agreementDateYear,

        applicationDate:
          formatDateForInput(extracted.applicationDate) || prev.applicationDate,
        cidcoLetterDate:
          formatDateForInput(extracted.cidcoLetterDate) || prev.cidcoLetterDate,
        applicationNo: extracted.applicationNo || prev.applicationNo,
        cidcoLetterNo: extracted.cidcoLetterNo || prev.cidcoLetterNo,
      }));

      const normalizedSellers = normalizePartyList(extracted.sellers);
      if (normalizedSellers) {
        setSellers(normalizedSellers);
      }

      const normalizedPurchasers = normalizePartyList(extracted.purchasers);
      if (normalizedPurchasers) {
        setPurchasers(normalizedPurchasers);
      }
    } catch (error) {
      console.error("Error auto-filling document:", error.message);
      alert(`Failed to extract data: ${error.message}`);
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const updateSeller = (index, field, value) => {
    const updated = [...sellers];
    updated[index][field] = value;
    setSellers(updated);
  };

  const updatePurchaser = (index, field, value) => {
    const updated = [...purchasers];
    updated[index][field] = value;
    setPurchasers(updated);
  };

  const addSeller = () =>
    setSellers([...sellers, { title: "Mr.", name: "", age: "", pan: "" }]);

  const removeSeller = (index) =>
    sellers.length > 1 && setSellers(sellers.filter((_, i) => i !== index));

  const addPurchaser = () =>
    setPurchasers([
      ...purchasers,
      { title: "Mr.", name: "", age: "", pan: "" },
    ]);

  const removePurchaser = (index) =>
    purchasers.length > 1 &&
    setPurchasers(purchasers.filter((_, i) => i !== index));

  const formatNamesAdvanced = (
    people,
    includePan = false,
    useInlineAnd = false,
  ) => {
    const validPeople = people.filter((p) => p.name.trim());
    if (validPeople.length === 0) return "";
    const mappedNames = validPeople.map((p) => {
      let text = `${p.title} ${p.name.trim()}`.trim();
      if (includePan && p.pan.trim()) {
        text += ` (PAN: ${p.pan.trim()})`;
      }
      return text;
    });
    const separator = useInlineAnd ? " and " : " & ";
    if (mappedNames.length === 1) return mappedNames[0];
    if (mappedNames.length === 2)
      return `${mappedNames[0]}${separator}${mappedNames[1]}`;
    return (
      mappedNames.slice(0, -1).join(", ") +
      separator +
      mappedNames[mappedNames.length - 1]
    );
  };

  const handleGenerate = () => {
    if (selectedDocs.length === 0) {
      alert("No document selected.");
      navigate("/all-documents");
      return;
    }

    const selectedExecutionDate = new Date(formData.executionDefaultDate);

    const finalData = {
      ...formData,
      propertyType: propertyType.toLowerCase(),
      propertyTypeTitle: propertyType,

      agreementDateFormatted:
        `${formData.agreementDateDay} day ${formData.agreementDateMonth} ${formData.agreementDateYear}`.trim(),

      executionDateFormatted: formatDDMMYYYY(selectedExecutionDate),
      datedFieldFormatted: formatDDMMYYYY(selectedExecutionDate),
      footerDate: formatDDMMYYYY(selectedExecutionDate),

      applicationDateFormatted: formData.applicationDate
        ? formatDDMMYYYY(new Date(formData.applicationDate))
        : "",
      cidcoLetterDateFormatted: formData.cidcoLetterDate
        ? formatDDMMYYYY(new Date(formData.cidcoLetterDate))
        : "",

      sellers,
      purchasers,
      sellerNames: formatNamesAdvanced(sellers, false, false),
      purchaserNames: formatNamesAdvanced(purchasers, false, false),
      sellerNamesNumbered: formatNamesAdvanced(sellers, false, false),
      purchaserNamesNumbered: formatNamesAdvanced(purchasers, false, false),
      sellerNamesInline: formatNamesAdvanced(sellers, false, true),
      purchaserNamesInline: formatNamesAdvanced(purchasers, false, true),
      sellerNamesWithPan: formatNamesAdvanced(sellers, true, false),
      purchaserNamesWithPan: formatNamesAdvanced(purchasers, true, false),
      sellerNamesInlineWithPan: formatNamesAdvanced(sellers, true, true),
      purchaserNamesInlineWithPan: formatNamesAdvanced(purchasers, true, true),
    };

    if (selectedDocs.includes("Ramesh Damale Format")) {
      const rameshHTML = generateRameshDamaleHTML(finalData);
      const documents = [
        {
          title: "Document (Ramesh Damale)",
          html: rameshHTML,
        },
      ];
      localStorage.setItem("generatedDocuments", JSON.stringify(documents));
      localStorage.setItem("documentForm", JSON.stringify(finalData));
      navigate("/document-preview");
      return;
    }

    const documents = [];

    if (selectedDocs.includes("Declaration"))
      documents.push({
        title: "Declaration",
        html: declarationTemplate(finalData),
      });
    if (selectedDocs.includes("Indemnity Bond"))
      documents.push({
        title: "Indemnity Bond",
        html: indemnityBondTemplate(finalData),
      });
    if (selectedDocs.includes("Common Form"))
      documents.push({
        title: "Common Form",
        html: commonFormTemplate(finalData),
      });
    if (selectedDocs.includes("Affidavit"))
      documents.push({
        title: "Affidavit",
        html: affidavitTemplate(finalData),
      });
    if (selectedDocs.includes("Annexure A"))
      documents.push({
        title: "Annexure A",
        html: annexureATemplate(finalData),
      });
    if (selectedDocs.includes("Consent Letter CIDCO"))
      documents.push({
        title: "Consent Letter (CIDCO Transfer)",
        html: consentLetterTemplate(finalData),
      });
    if (selectedDocs.includes("Affidavit Cum Undertaking Loan"))
      documents.push({
        title: "Affidavit Cum Undertaking (Loan)",
        html: affidavitLoanTemplate(finalData),
      });
    if (selectedDocs.includes("NOC"))
      documents.push({
        title: "No Objection Certificate (NOC)",
        html: nocTemplate(finalData),
      });

    localStorage.setItem("generatedDocuments", JSON.stringify(documents));
    localStorage.setItem("documentForm", JSON.stringify(finalData));
    navigate("/document-preview");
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
          .custom-slim-scroll::-webkit-scrollbar { width: 5px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(148, 163, 184, 0.45); border-radius: 9999px; }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(100, 116, 139, 0.7); }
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
        {/* LEFT NAVIGATION & CONTEXT RAIL (DESKTOP)                  */}
        {/* ========================================================= */}
        <aside className="hidden lg:flex relative z-10 w-[30%] xl:w-[28%] h-full flex-col px-8 xl:px-10 py-6">
          {/* Top Logo */}
          <div className="shrink-0 mb-6 animate-enter">
            <button
              type="button"
              onClick={() => navigate("/")}
              title="Back to Dashboard"
              className="cursor-pointer hover:opacity-85 transition-opacity"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-11 xl:h-12 w-auto max-w-50 object-contain object-left select-none"
              />
            </button>
          </div>

          {/* Scrollable Middle Area */}
          <div
            className="flex-1 overflow-y-auto hide-scrollbar space-y-6 pr-1 animate-enter"
            style={{ animationDelay: "0.06s" }}
          >
            <div>
              <h1 className="text-white text-2xl xl:text-[28px] leading-snug tracking-tight">
                Document Details
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Upload an agreement to auto-fill or complete the five sections
                below.
              </p>
            </div>

            {/* Section Stepper */}
            <nav className="space-y-1">
              {SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-[13.5px] text-white/85 hover:text-white hover:bg-white/8 transition-colors cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full border border-white/30 text-white/90 text-[11px] flex items-center justify-center shrink-0">
                    {sec.number}
                  </span>
                  <span>{sec.label}</span>
                </button>
              ))}
            </nav>

            {/* Selected Docs Summary */}
            {selectedDocs.length > 0 && (
              <div className="pt-4 border-t border-white/15">
                <p className="text-[10.5px] uppercase tracking-widest text-white/55 mb-2">
                  Selected ({selectedDocs.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDocs.map((doc) => (
                    <span
                      key={doc}
                      className="text-[11px] text-white/90 bg-white/10 border border-white/[0.14] px-2.5 py-0.5 rounded-lg"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Back Button */}
          <div className="shrink-0 pt-4 mt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => navigate("/all-documents")}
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
              <span>Change Templates</span>
            </button>
          </div>
        </aside>

        {/* ========================================================= */}
        {/* RIGHT FORM WORKSPACE                                      */}
        {/* ========================================================= */}
        <div className="relative z-20 w-full lg:w-[70%] xl:w-[72%] h-full flex flex-col bg-white lg:rounded-l-2xl shadow-2xl overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden w-full bg-[#061229] px-4 py-3 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="cursor-pointer"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-8 w-auto object-contain object-left"
              />
            </button>
            <button
              type="button"
              onClick={() => navigate("/all-documents")}
              className="text-xs text-white/90 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Templates
            </button>
          </div>

          {/* Scrollable Form Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto custom-slim-scroll px-4 sm:px-6 lg:px-8 py-5"
          >
            <div className="w-full space-y-5 pb-4">
              {/* Top Heading + Compact Upload Trigger */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 animate-enter">
                <div>
                  <h1 className="text-xl sm:text-2xl text-[#0F172A] tracking-tight">
                    Generate New Agreement
                  </h1>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                    Auto-fill from an existing PDF/DOCX or enter details below.
                  </p>
                </div>

                <div className="shrink-0">
                  <input
                    type="file"
                    accept=".pdf, .png, .jpg, .jpeg, .doc, .docx"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    disabled={isExtracting}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isExtracting}
                    className={`inline-flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-[#0B1221] border border-slate-200/90 hover:border-slate-300 rounded-xl text-xs sm:text-[13px] cursor-pointer transition-all ${
                      isExtracting ? "opacity-60 cursor-not-allowed" : ""
                    }`}
                  >
                    {isExtracting ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-[#0B1221] border-t-transparent rounded-full animate-spin" />
                        <span>Extracting...</span>
                      </>
                    ) : (
                      <>
                        <svg
                          className="w-4 h-4 text-slate-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="1.8"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                          />
                        </svg>
                        <span>Upload to Auto-Fill</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Mobile Selected Docs */}
              {selectedDocs.length > 0 && (
                <div className="lg:hidden flex flex-wrap gap-1.5">
                  {selectedDocs.map((doc) => (
                    <span
                      key={doc}
                      className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 rounded-md"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              )}

              {/* ================= SECTION 1: PROPERTY ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.05s" }}
              >
                <SectionHeader
                  id="sec-property"
                  number="1"
                  title="Property Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-600 uppercase tracking-wider">
                      Property Type
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {["Flat", "Shop", "Apartment", "Row House", "Unit"].map(
                        (type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setPropertyType(type)}
                            className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                              propertyType === type
                                ? "bg-[#0B1221] text-white border-[#0B1221]"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                            }`}
                          >
                            {type}
                          </button>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <Label>{propertyType} No.</Label>
                      <Input
                        name="flatNo"
                        placeholder={`e.g. ${propertyType === "Shop" ? "10" : "402"}`}
                        value={formData.flatNo}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Floor No.</Label>
                      <Input
                        name="floorNo"
                        placeholder="e.g. 4th"
                        value={formData.floorNo}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Society Name</Label>
                      <Input
                        name="societyName"
                        placeholder="e.g. Sunrise CHS Ltd."
                        value={formData.societyName}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Building / Wing</Label>
                      <Input
                        name="buildingAddress"
                        placeholder="e.g. Wing A"
                        value={formData.buildingAddress}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <Label>Property Full Address</Label>
                      <textarea
                        name="propertyAddress"
                        placeholder="Enter the complete property address..."
                        value={formData.propertyAddress}
                        onChange={handleChange}
                        className="font-questrial w-full bg-white border border-slate-200/90 px-3 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none placeholder:text-slate-400 focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all h-16 resize-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label>Share Certificate No.</Label>
                      <Input
                        name="shareCertificateNumber"
                        placeholder="e.g. 1502"
                        value={formData.shareCertificateNumber}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Distinctive From</Label>
                      <Input
                        type="number"
                        name="shareDistinctiveFrom"
                        placeholder="From"
                        value={formData.shareDistinctiveFrom}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Distinctive To</Label>
                      <Input
                        type="number"
                        name="shareDistinctiveTo"
                        placeholder="To"
                        value={formData.shareDistinctiveTo}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* ================= SECTION 2: TRANSACTION ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.1s" }}
              >
                <SectionHeader
                  id="sec-transaction"
                  number="2"
                  title="Transaction Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label>Total Consideration (Rs.)</Label>
                      <Input
                        type="number"
                        name="totalConsideration"
                        placeholder="e.g. 7500000"
                        value={formData.totalConsideration}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Bank Name (If Financed)</Label>
                      <Input
                        name="bankName"
                        placeholder="e.g. HDFC Bank"
                        value={formData.bankName}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* ================= SECTION 3: SELLERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.15s" }}
              >
                <SectionHeader
                  id="sec-sellers"
                  number="3"
                  title="Seller Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <div>
                    <Label>Common Address For All Sellers</Label>
                    <Input
                      name="sellerAddress"
                      placeholder="Enter shared residential address..."
                      value={formData.sellerAddress}
                      onChange={handleChange}
                    />
                  </div>

                  {sellers.map((seller, index) => (
                    <div
                      key={`seller-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Seller #{index + 1}
                        </span>
                        {sellers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSeller(index)}
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <div className="sm:col-span-2">
                          <Label>Title</Label>
                          <Select
                            value={seller.title}
                            onChange={(e) =>
                              updateSeller(index, "title", e.target.value)
                            }
                          >
                            <option value="Shri">Shri</option>
                            <option value="Smt.">Smt.</option>
                            <option value="Mr.">Mr.</option>
                            <option value="Mrs.">Mrs.</option>
                            <option value="Ms.">Ms.</option>
                          </Select>
                        </div>
                        <div className="sm:col-span-5">
                          <Label>Full Legal Name</Label>
                          <Input
                            placeholder="e.g. Rajesh Sharma"
                            value={seller.name}
                            onChange={(e) =>
                              updateSeller(index, "name", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Age</Label>
                          <Input
                            type="number"
                            placeholder="Years"
                            value={seller.age}
                            onChange={(e) =>
                              updateSeller(index, "age", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <Label>PAN Card No.</Label>
                          <Input
                            placeholder="ABCDE1234F"
                            value={seller.pan}
                            onChange={(e) =>
                              updateSeller(index, "pan", e.target.value)
                            }
                            className="uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addSeller}
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Seller</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 4: PURCHASERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-purchasers"
                  number="4"
                  title="Purchaser Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <div>
                    <Label>Common Address For All Purchasers</Label>
                    <Input
                      name="purchaserAddress"
                      placeholder="Enter shared residential address..."
                      value={formData.purchaserAddress}
                      onChange={handleChange}
                    />
                  </div>

                  {purchasers.map((purchaser, index) => (
                    <div
                      key={`purchaser-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Purchaser #{index + 1}
                        </span>
                        {purchasers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePurchaser(index)}
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <div className="sm:col-span-2">
                          <Label>Title</Label>
                          <Select
                            value={purchaser.title}
                            onChange={(e) =>
                              updatePurchaser(index, "title", e.target.value)
                            }
                          >
                            <option value="Shri">Shri</option>
                            <option value="Smt.">Smt.</option>
                            <option value="Mr.">Mr.</option>
                            <option value="Mrs.">Mrs.</option>
                            <option value="Ms.">Ms.</option>
                          </Select>
                        </div>
                        <div className="sm:col-span-5">
                          <Label>Full Legal Name</Label>
                          <Input
                            placeholder="e.g. Amit Patil"
                            value={purchaser.name}
                            onChange={(e) =>
                              updatePurchaser(index, "name", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>Age</Label>
                          <Input
                            type="number"
                            placeholder="Years"
                            value={purchaser.age}
                            onChange={(e) =>
                              updatePurchaser(index, "age", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <Label>PAN Card No.</Label>
                          <Input
                            placeholder="ABCDE1234F"
                            value={purchaser.pan}
                            onChange={(e) =>
                              updatePurchaser(index, "pan", e.target.value)
                            }
                            className="uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addPurchaser}
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Purchaser</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 5: EXECUTION ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.25s" }}
              >
                <SectionHeader
                  id="sec-execution"
                  number="5"
                  title="Registration & Execution Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3.5">
                  <div>
                    <Label>Agreement for Sale Date</Label>
                    <div className="grid grid-cols-3 gap-2.5">
                      <Input
                        name="agreementDateDay"
                        placeholder="Day (e.g. 15th)"
                        value={formData.agreementDateDay}
                        onChange={handleChange}
                      />
                      <Input
                        name="agreementDateMonth"
                        placeholder="Month (e.g. October)"
                        value={formData.agreementDateMonth}
                        onChange={handleChange}
                      />
                      <Input
                        name="agreementDateYear"
                        placeholder="Year (e.g. 2026)"
                        value={formData.agreementDateYear}
                        onChange={handleChange}
                      />
                    </div>
                    {(formData.agreementDateDay ||
                      formData.agreementDateMonth ||
                      formData.agreementDateYear) && (
                      <p className="text-[11.5px] text-emerald-600 mt-1.5">
                        Will print as:{" "}
                        {`${formData.agreementDateDay} day ${formData.agreementDateMonth} ${formData.agreementDateYear}`}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200/70">
                    <div>
                      <Label>Place of Execution</Label>
                      <Input
                        name="placeOfExecution"
                        placeholder="e.g. Navi Mumbai"
                        value={formData.placeOfExecution}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Execution / Default Date</Label>
                      <Input
                        type="date"
                        name="executionDefaultDate"
                        value={formData.executionDefaultDate}
                        onChange={handleChange}
                        className="cursor-pointer"
                      />
                      {formData.executionDefaultDate && (
                        <p className="text-[11.5px] text-emerald-600 mt-1">
                          Will print as:{" "}
                          {formatDDMMYYYY(
                            new Date(formData.executionDefaultDate),
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200/70">
                    <div>
                      <Label>Application No.</Label>
                      <Input
                        name="applicationNo"
                        placeholder="e.g. APP12345"
                        value={formData.applicationNo}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Application Date (dt.)</Label>
                      <Input
                        type="date"
                        name="applicationDate"
                        value={formData.applicationDate}
                        onChange={handleChange}
                        className="cursor-pointer"
                      />
                    </div>
                    <div>
                      <Label>Sale Permission Letter (CIDCO/AEO/)</Label>
                      <Input
                        name="cidcoLetterNo"
                        placeholder="e.g. 98765"
                        value={formData.cidcoLetterNo}
                        onChange={handleChange}
                      />
                    </div>
                    <div>
                      <Label>Sale Permission Date</Label>
                      <Input
                        type="date"
                        name="cidcoLetterDate"
                        value={formData.cidcoLetterDate}
                        onChange={handleChange}
                        className="cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Compact Sticky Bottom Action Bar */}
          <div className="px-4 sm:px-6 lg:px-8 py-3 border-t border-slate-200/80 bg-white shrink-0">
            <div className="w-full flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate("/all-documents")}
                className="px-5 py-2.5 rounded-xl text-[13.5px] text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                className="btn-premium group px-6 py-2.5 rounded-xl border border-slate-800/80 text-[13.5px] text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none"
              >
                <span className="relative z-10">Generate Documents</span>
                <svg
                  className="relative z-10 w-4 h-4 text-white/80 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.9"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 12h14M13 6l6 6-6 6"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default DocumentGenerator;
