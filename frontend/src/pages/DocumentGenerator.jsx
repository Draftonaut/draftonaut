import { useMemo, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// Updated to match your inspo code background and logo
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

import { declarationTemplate } from "../templates/DeclarationTemplate";
import { indemnityBondTemplate } from "../templates/IndemnityBondTemplate";
import { commonFormTemplate } from "../templates/CommonFormTemplate";
import { affidavitTemplate } from "../templates/Affidavittemplate";

import { annexureATemplate } from "../templates/annexureATemplate";
import { consentLetterTemplate } from "../templates/consentLetterTemplate";
import { affidavitLoanTemplate } from "../templates/affidavitLoanTemplate";
import { nocTemplate } from "../templates/nocTemplate";

// IMPORT RAMESH DAMALE TEMPLATE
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
// -------------------------------------------

const SectionHeader = ({ number, title }) => (
  <div className="flex items-center mt-8 mb-4 animate-on-scroll">
    <div className="w-7 h-7 bg-[#8D81F2] text-white flex items-center justify-center font-medium rounded-none mr-3 text-base">
      {number}
    </div>
    <h2 className="text-xl sm:text-2xl font-pp-agrandir font-medium text-slate-900 tracking-tight">
      {title}
    </h2>
  </div>
);

const Label = ({ children }) => (
  <label className="block text-xs font-poppins font-medium text-slate-500 uppercase tracking-wider mb-1.5">
    {children}
  </label>
);

const Input = ({ className = "", ...props }) => (
  <input
    className={`font-poppins w-full bg-white border-[0.5px] border-slate-200 p-3 outline-none focus:border-[#8D81F2] transition-all text-slate-700 rounded-none text-sm placeholder:text-slate-400 shadow-sm ${className}`}
    {...props}
  />
);

function DocumentGenerator() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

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

    // --- Bottom Fields ---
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

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  useEffect(() => {
    const observerOptions = {
      root: scrollRef.current,
      rootMargin: "50px",
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll(
      ".animate-on-scroll:not(.is-visible)",
    );
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [sellers.length, purchasers.length]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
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
        const errorData = await response.json();
        throw new Error(errorData.message || "Server returned an error");
      }

      const rawResponse = await response.json();
      console.log("RAW AI DATA RECEIVED:", rawResponse);

      // 1. Unwrap nested payload if backend returns { data: {...} } or { extracted: {...} }
      const extracted =
        rawResponse?.data ||
        rawResponse?.extracted ||
        rawResponse?.result ||
        rawResponse ||
        {};

      // 2. Parse agreement date safely
      let parsedDay = extracted.agreementDateDay || "";
      let parsedMonth = extracted.agreementDateMonth || "";
      let parsedYear = extracted.agreementDateYear || "";

      if (!parsedDay && extracted.agreementDate) {
        const parts = getAgreementParts(extracted.agreementDate);
        parsedDay = parts.day;
        parsedMonth = parts.month;
        parsedYear = parts.year;
      }

      // 3. Clean numeric fields safely (prevents .replace() crash & number input blanks)
      const cleanedConsideration = cleanNumber(
        extracted.totalConsideration ?? extracted.considerationRs,
      );

      // 4. Update propertyType radio if extracted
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

        // --- Bottom Section Fields ---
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

      // 5. Normalize sellers & purchasers so age/pan/title/name always populate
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
      event.target.value = "";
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

      // Format the split agreement date
      agreementDateFormatted:
        `${formData.agreementDateDay} day ${formData.agreementDateMonth} ${formData.agreementDateYear}`.trim(),

      // Auto-assigning the user-editable Default Date for Execution fields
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

    // ===============================================
    // INTERCEPT: If they chose Ramesh Damale
    // ===============================================
    if (selectedDocs.includes("Ramesh Damale Format")) {
      const rameshHTML = generateRameshDamaleHTML(finalData);

      // STORE AS AN ARRAY TO MATCH DOCUMENT PREVIEW LOGIC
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

    // ===============================================
    // STANDARD LOGIC FOR ALL OTHER DOCUMENTS
    // ===============================================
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
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');

          .font-futura { font-family: "Futura PT", system-ui, -apple-system, sans-serif; }
          .font-poppins { font-family: 'Poppins', sans-serif; }
          .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; }
          
          .custom-slim-scroll::-webkit-scrollbar { width: 6px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(203, 213, 225, 0.8); border-radius: 0px; }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(148, 163, 184, 0.9); }

          .animate-on-scroll {
            opacity: 0;
            transform: translateY(40px);
            transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
          }
          .animate-on-scroll.is-visible { opacity: 1; transform: translateY(0); }

          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type { display: block; clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); white-space: normal; }
          .type-1 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards; }
        `}
      </style>

      <div className="fixed inset-0 w-full overflow-hidden font-futura flex">
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* ================= LEFT SIDE ================= */}
        <div className="hidden lg:flex absolute left-0 top-0 h-full w-1/2 z-10 flex-col justify-center px-16 xl:px-24">
          <img
            src={logo}
            alt="Logo"
            className="absolute top-12 left-22 h-14 object-contain"
          />
          <div className="flex flex-col items-start text-[#0169fe] text-[3rem] sm:text-[3.5rem] md:text-[6rem] lg:text-[7.5rem] xl:text-[7.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">DRAFT</span>
            <span className="clip-type type-2">IN</span>
            <span className="clip-type type-3">SECONDS</span>
          </div>
          <p className="font-poppins text-[0.75rem] md:text-[1.1rem] lg:text-[1.1rem] leading-snug font-light mt-4 md:mt-5 clip-type type-4 text-[#0169fe] opacity-90 tracking-wide max-w-sm md:max-w-md lg:max-w-lg whitespace-normal drop-shadow-sm">
            Say goodbye to manual paperwork. Generate flawless & Accurate,
            customized agreements instantly.
          </p>
        </div>

        {/* ================= RIGHT SIDE: FORM ================= */}
        <div
          ref={scrollRef}
          className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-white/95 backdrop-blur-md shadow-2xl overflow-y-auto custom-slim-scroll border-l border-slate-200/50"
        >
          <div
            className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
            style={gradientStyle}
          >
            <img
              src={logo}
              alt="Logo"
              className="h-14 object-contain brightness-0 invert"
            />
          </div>

          <div className="w-full flex flex-col px-5 sm:px-10 lg:px-12 max-w-5xl mx-auto lg:pt-10 pb-12">
            <div
              className="mb-6 animate-on-scroll"
              style={{ transitionDelay: "0.1s" }}
            >
              <div className="inline-block font-poppins bg-[#f8f7ff] text-[#8D81F2] font-medium text-[10px] px-3 py-1.5 mb-3 rounded-none tracking-widest uppercase border-[0.5px] border-[#efedff]">
                AI Powered Agreement
              </div>
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Generate New Agreement
              </h1>
              <p className="font-poppins text-slate-500 text-sm font-light">
                Fill in the details below to draft your legal document
                instantly.
              </p>
            </div>

            <hr
              className="border-slate-100 mb-6 animate-on-scroll"
              style={{ transitionDelay: "0.1s" }}
            />

            {/* UPLOAD SECTION */}
            <div
              className="mb-6 relative animate-on-scroll"
              style={{ transitionDelay: "0.2s" }}
            >
              <input
                type="file"
                accept=".pdf, .png, .jpg, .jpeg, .doc, .docx"
                onChange={handleFileUpload}
                className="hidden"
                id="ai-autofill-upload"
                disabled={isExtracting}
              />
              <label
                htmlFor="ai-autofill-upload"
                className={`flex items-center justify-center w-full py-5 bg-[#f8fafc] border-[0.5px] border-slate-300 hover:border-[#8D81F2] transition-all rounded-none cursor-pointer group shadow-sm ${isExtracting ? "opacity-60 cursor-not-allowed" : ""}`}
              >
                <svg
                  className="w-5 h-5 mr-3 text-slate-400 group-hover:text-[#8D81F2] transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <span className="font-poppins text-xs font-medium text-slate-600 group-hover:text-[#8D81F2] transition-colors tracking-widest uppercase">
                  UPLOAD DOCUMENT TO AUTO-FILL
                </span>
              </label>

              {isExtracting && (
                <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm rounded-none">
                  <div className="w-6 h-6 border-[2.5px] border-[#8D81F2] border-t-transparent rounded-full animate-spin mb-2"></div>
                  <span className="font-poppins text-xs font-medium text-[#8D81F2] tracking-wide uppercase">
                    Extracting Data...
                  </span>
                </div>
              )}
            </div>

            {selectedDocs.length > 0 && (
              <div
                className="mb-6 bg-[#f8fafc] border-[0.5px] border-slate-200 p-4 rounded-none animate-on-scroll shadow-sm"
                style={{ transitionDelay: "0.2s" }}
              >
                <Label>Selected Documents</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {selectedDocs.map((doc) => (
                    <span
                      key={doc}
                      className="font-poppins bg-white border-[0.5px] border-slate-300 text-slate-700 px-3 py-1.5 text-[10px] uppercase tracking-wider rounded-none font-medium"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* ================= SECTION 1 ================= */}
            <div
              className="animate-on-scroll"
              style={{ transitionDelay: "0.3s" }}
            >
              <SectionHeader number="1" title="Property Details" />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <div className="mb-6">
                  <Label>Select Property Type</Label>
                  <div className="flex flex-wrap gap-3 mt-2">
                    {["Flat", "Shop", "Apartment", "Row House", "Unit"].map(
                      (type) => (
                        <label
                          key={type}
                          className={`font-poppins flex items-center gap-2 px-4 py-2 border-[0.5px] rounded-none cursor-pointer transition-all ${propertyType === type ? "border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2]" : "border-slate-200 hover:border-slate-300 bg-white"}`}
                        >
                          <input
                            type="radio"
                            name="propertyType"
                            value={type}
                            checked={propertyType === type}
                            onChange={(e) => setPropertyType(e.target.value)}
                            className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none"
                          />
                          <span className="font-medium text-xs tracking-wide uppercase">
                            {type}
                          </span>
                        </label>
                      ),
                    )}
                  </div>
                </div>

                <hr className="border-slate-100 mb-5" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      placeholder="e.g. Sunrise CHS"
                      value={formData.societyName}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label>Building Address</Label>
                    <Input
                      name="buildingAddress"
                      placeholder="e.g. Wing A"
                      value={formData.buildingAddress}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Property Full Address</Label>
                    <textarea
                      name="propertyAddress"
                      placeholder="Enter the complete address here..."
                      value={formData.propertyAddress}
                      onChange={handleChange}
                      className="font-poppins w-full bg-white border-[0.5px] border-slate-200 p-3 outline-none focus:border-[#8D81F2] transition-colors text-slate-700 text-sm rounded-none placeholder:text-slate-400 h-20 resize-none shadow-sm"
                    />
                  </div>
                  <div>
                    <Label>Share Certificate Number</Label>
                    <Input
                      name="shareCertificateNumber"
                      placeholder="e.g. 1502"
                      value={formData.shareCertificateNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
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
              </div>
            </div>

            {/* ================= SECTION 2 ================= */}
            <div
              className="animate-on-scroll"
              style={{ transitionDelay: "0.4s" }}
            >
              <SectionHeader number="2" title="Transaction Details" />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Total Consideration Amount</Label>
                    <Input
                      type="number"
                      name="totalConsideration"
                      placeholder="Amount in Rs."
                      value={formData.totalConsideration}
                      onChange={handleChange}
                    />
                  </div>
                  <div>
                    <Label>Bank Name</Label>
                    <Input
                      name="bankName"
                      placeholder="e.g. HDFC Bank"
                      value={formData.bankName}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-100 my-6 animate-on-scroll" />

            {/* ================= SECTION 3 ================= */}
            <div className="animate-on-scroll">
              <SectionHeader number="3" title="Seller Details" />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <Label>Common Address For All Sellers</Label>
                <Input
                  name="sellerAddress"
                  placeholder="Enter the shared residential address here..."
                  value={formData.sellerAddress}
                  onChange={handleChange}
                />
              </div>
            </div>

            {sellers.map((seller, index) => (
              <div
                key={`seller-${index}`}
                className="bg-white border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm relative animate-on-scroll"
                style={{ transitionDelay: `${index * 0.1}s` }}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                    Seller #{index + 1}
                  </h3>
                  {sellers.length > 1 && (
                    <button
                      onClick={() => removeSeller(index)}
                      className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-2">
                    <Label>Title</Label>
                    <select
                      value={seller.title}
                      onChange={(e) =>
                        updateSeller(index, "title", e.target.value)
                      }
                      className="font-poppins w-full bg-white border-[0.5px] border-slate-200 p-3 outline-none focus:border-[#8D81F2] text-slate-700 text-sm rounded-none appearance-none cursor-pointer shadow-sm"
                    >
                      <option value="Shri">Shri</option>
                      <option value="Smt.">Smt.</option>
                      <option value="Mr.">Mr.</option>
                      <option value="Mrs.">Mrs.</option>
                      <option value="Ms.">Ms.</option>
                    </select>
                  </div>
                  <div className="md:col-span-5">
                    <Label>Full Legal Name</Label>
                    <Input
                      placeholder="e.g. John Doe"
                      value={seller.name}
                      onChange={(e) =>
                        updateSeller(index, "name", e.target.value)
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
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
                  <div className="md:col-span-3">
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
              onClick={addSeller}
              className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mb-6 animate-on-scroll w-full sm:w-auto"
            >
              <span className="text-lg leading-none font-light">+</span> ADD
              ANOTHER SELLER
            </button>

            <hr className="border-slate-100 my-6 animate-on-scroll" />

            {/* ================= SECTION 4 ================= */}
            <div className="animate-on-scroll">
              <SectionHeader number="4" title="Purchaser Details" />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <Label>Common Address For All Purchasers</Label>
                <Input
                  name="purchaserAddress"
                  placeholder="Enter the shared residential address here..."
                  value={formData.purchaserAddress}
                  onChange={handleChange}
                />
              </div>
            </div>

            {purchasers.map((purchaser, index) => (
              <div
                key={`purchaser-${index}`}
                className="bg-white border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm relative animate-on-scroll"
                style={{ transitionDelay: `${index * 0.1}s` }}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                    Purchaser #{index + 1}
                  </h3>
                  {purchasers.length > 1 && (
                    <button
                      onClick={() => removePurchaser(index)}
                      className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-2">
                    <Label>Title</Label>
                    <select
                      value={purchaser.title}
                      onChange={(e) =>
                        updatePurchaser(index, "title", e.target.value)
                      }
                      className="font-poppins w-full bg-white border-[0.5px] border-slate-200 p-3 outline-none focus:border-[#8D81F2] text-slate-700 text-sm rounded-none appearance-none cursor-pointer shadow-sm"
                    >
                      <option value="Shri">Shri</option>
                      <option value="Smt.">Smt.</option>
                      <option value="Mr.">Mr.</option>
                      <option value="Mrs.">Mrs.</option>
                      <option value="Ms.">Ms.</option>
                    </select>
                  </div>
                  <div className="md:col-span-5">
                    <Label>Full Legal Name</Label>
                    <Input
                      placeholder="e.g. John Doe"
                      value={purchaser.name}
                      onChange={(e) =>
                        updatePurchaser(index, "name", e.target.value)
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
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
                  <div className="md:col-span-3">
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
              onClick={addPurchaser}
              className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mb-8 animate-on-scroll w-full sm:w-auto"
            >
              <span className="text-lg leading-none font-light">+</span> ADD
              ANOTHER PURCHASER
            </button>

            <hr className="border-slate-100 my-6 animate-on-scroll" />

            {/* ================= SECTION 5 ================= */}
            <div
              className="animate-on-scroll"
              style={{ transitionDelay: "0.2s" }}
            >
              <SectionHeader
                number="5"
                title="Registration & Execution Details"
              />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <div className="mb-6">
                  <Label>Agreement for Sale Date</Label>
                  <div className="grid grid-cols-3 gap-3 mt-1">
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
                    <span className="text-[10px] text-emerald-600 font-poppins mt-2 block uppercase tracking-wider font-medium">
                      Will print as:{" "}
                      {`${formData.agreementDateDay} day ${formData.agreementDateMonth} ${formData.agreementDateYear}`}
                    </span>
                  )}
                </div>

                <hr className="border-slate-100 mb-5" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label>Place of Execution</Label>
                    <Input
                      name="placeOfExecution"
                      placeholder="e.g. Mumbai"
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
                      <span className="text-[10px] text-emerald-600 font-poppins mt-1.5 block uppercase tracking-wider font-medium">
                        Will print as:{" "}
                        {formatDDMMYYYY(
                          new Date(formData.executionDefaultDate),
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <hr className="border-slate-100 mb-5" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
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
            </div>

            <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 pt-6 border-t border-slate-200 animate-on-scroll">
              <button
                onClick={() => navigate("/all-documents")}
                className="font-pp-agrandir bg-white border-[0.5px] border-slate-300 text-slate-600 px-8 py-3 md:py-4 text-sm font-medium hover:bg-slate-50 transition-colors rounded-none uppercase tracking-wide shadow-sm"
              >
                Back
              </button>
              <button
                onClick={handleGenerate}
                style={gradientStyle}
                className="font-pp-agrandir text-white px-8 py-3 md:py-4 text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] transition-all rounded-none uppercase tracking-wide flex justify-center items-center gap-2"
              >
                GENERATE DOCUMENTS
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
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  ></path>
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
