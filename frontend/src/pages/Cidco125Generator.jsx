import { useMemo, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

import {
  cidcoFormATemplate,
  cidcoFormBTemplate,
  cidcoFormCTemplate,
  cidcoFormDTemplate,
  cidcoFormETemplate,
  cidcoFormFTemplate,
  cidcoFormPTemplate,
} from "../templates/Cidco125Templates";

const API_BASE =
  import.meta.env?.VITE_API_URL || "https://draftonaut.onrender.com";

// ============================================================================
// MARATHI NORMALIZATION & TRANSLATION HELPERS
// ============================================================================
const MARATHI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

const toMarathiDigits = (val) => {
  if (val === undefined || val === null) return "";
  return String(val).replace(/\d/g, (d) => MARATHI_DIGITS[Number(d)]);
};

const normalizeMarathiPrefix = (rawTitle) => {
  const t = String(rawTitle || "")
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");
  if (t === "smt" || t === "mrs" || t === "श्रीमती") return "श्रीमती";
  if (t === "ms" || t === "miss" || t === "कु") return "कु.";
  return "श्री.";
};

const MARATHI_MONTHS = {
  january: "जानेवारी",
  february: "फेब्रुवारी",
  march: "मार्च",
  april: "एप्रिल",
  may: "मे",
  june: "जून",
  july: "जुलै",
  august: "ऑगस्ट",
  september: "सप्टेंबर",
  october: "ऑक्टोबर",
  november: "नोव्हेंबर",
  december: "डिसेंबर",
};

const toMarathiText = async (text) => {
  if (!text || typeof text !== "string") return "";
  const cleaned = text.trim();
  if (!cleaned) return "";

  if (/[\u0900-\u097F]/.test(cleaned) && !/[a-zA-Z]/.test(cleaned)) {
    return toMarathiDigits(cleaned);
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=mr&dt=t&q=${encodeURIComponent(
      cleaned,
    )}`;
    const res = await fetch(url);
    if (!res.ok) return toMarathiDigits(cleaned);
    const data = await res.json();
    const translated =
      data?.[0]?.map((item) => item?.[0] || "").join("") || cleaned;
    return toMarathiDigits(translated.trim());
  } catch {
    return toMarathiDigits(cleaned);
  }
};

const parseMarathiDate = (rawDate) => {
  if (!rawDate || typeof rawDate !== "string") return "";
  const match = rawDate.match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
  if (match) {
    return toMarathiDigits(
      `${match[1].padStart(2, "0")}/${match[2].padStart(2, "0")}/${match[3]}`,
    );
  }
  const d = new Date(rawDate);
  if (!isNaN(d.getTime())) {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return toMarathiDigits(`${dd}/${mm}/${yyyy}`);
  }
  return toMarathiDigits(rawDate);
};

// ============================================================================
// DEFAULT EMPTY OBJECTS & REUSABLE FORM PRIMITIVES
// ============================================================================
const emptyTransferor = () => ({
  prefix: "श्री.",
  name: "",
  age: "",
  pan: "",
});

const emptyTransferee = () => ({
  prefix: "श्री.",
  name: "",
  age: "",
  pan: "",
  phoneCurrent: "",
  correspondenceAddress: "सध्याचा",
  dobDay: "",
  dobMonth: "",
  dobYear: "",
});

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

// ============================================================================
// MAIN COMPONENT
// ============================================================================
function Cidco125Generator() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  // Form UI Language Toggle: "mr" (Marathi) | "en" (English)
  const [lang, setLang] = useState("mr");
  const t = (mr, en) => (lang === "mr" ? mr : en);

  const [isExtracting, setIsExtracting] = useState(false);

  const selectedDocs = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("selectedDocuments") || "[]");
    } catch {
      return [];
    }
  }, []);

  const [formData, setFormData] = useState({
    applicationNo: "",
    executionDate: "",
    executionDay: "",
    executionMonth: "",
    executionYear: "२०२६",
    executionPlace: "नवी मुंबई",

    schemeType: "साडेबारा टक्के योजना",
    nodeOrVillage: "",
    sector: "",
    plotNo: "",
    plotArea: "",
    propertyAddress: "",
    deedType: "भाडेपट्टाखत (लिज डीड)",
    leaseDate: "",
    constructionStatus: "बांधकाम केलेले नाही",

    transferCategory: "plot",
    propertyUnitType: "भूखंड",
    bloodRelation: "",
    unitNo: "",
    carpetArea: "",

    sellerAddress: "",
    purchaserAddress: "",

    transfereeEntityType: "individual",
    entityName: "",
    entityAddress: "",
    chiefPromoterName: "",

    areaExceeds500: false,
    ulcExemptionSubmitted: "सादर केला आहे",
    stampPaperTopMargin: true,
  });

  const [transferors, setTransferors] = useState([emptyTransferor()]);
  const [transferees, setTransferees] = useState([emptyTransferee()]);
  const [societyMembers] = useState([{ name: "", address: "" }]);
  const [otherPlots] = useState([{ village: "", plotNo: "", area: "" }]);

  const sections = [
    {
      id: "sec-plot",
      number: "1",
      label: t("भूखंड व योजना", "Plot & Scheme"),
    },
    {
      id: "sec-category",
      number: "2",
      label: t("हस्तांतरण प्रकार", "Transfer Category"),
    },
    {
      id: "sec-sellers",
      number: "3",
      label: t("भूधारक (विक्रेता)", "Seller Details"),
    },
    {
      id: "sec-purchasers",
      number: "4",
      label: t("खरेदीदार", "Purchaser Details"),
    },
    {
      id: "sec-society",
      number: "5",
      label: t("संस्था व दिनांक", "Society & Dates"),
    },
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    if (
      formData.transferCategory === "plot" ||
      formData.transferCategory === "bloodRelative"
    ) {
      setFormData((prev) => ({ ...prev, propertyUnitType: "भूखंड" }));
    } else if (formData.propertyUnitType === "भूखंड") {
      setFormData((prev) => ({ ...prev, propertyUnitType: "सदनिका" }));
    }
  }, [formData.transferCategory]);

  // ============================================================================
  // AI UPLOAD & MARATHI AUTO-FILL HANDLER (WITH AUTOMATIC FALLBACK)
  // ============================================================================
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsExtracting(true);

    try {
      const buildPayload = () => {
        const fd = new FormData();
        fd.append("document", file);
        return fd;
      };

      let response = await fetch(`${API_BASE}/api/extract-cidco125`, {
        method: "POST",
        body: buildPayload(),
      });

      if (response.status === 404) {
        response = await fetch(`${API_BASE}/api/extract`, {
          method: "POST",
          body: buildPayload(),
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Server error (HTTP ${response.status})`,
        );
      }

      const rawResponse = await response.json();
      const extracted = rawResponse?.data || rawResponse || {};

      const combinedAddr = `${extracted.propertyAddress || ""} ${extracted.buildingAddress || ""}`;
      const sectorMatch = combinedAddr.match(/sector[\s\-:]*([a-z0-9\-]+)/i);
      const plotMatch = combinedAddr.match(
        /plot\s*(?:no\.?|number)?[\s\-:]*([a-z0-9\/\-]+)/i,
      );

      const rawNode =
        extracted.nodeOrVillage ||
        extracted.placeOfExecution ||
        extracted.buildingAddress ||
        "";
      const rawSector = extracted.sector || sectorMatch?.[1] || "";
      const rawPlotNo = extracted.plotNo || plotMatch?.[1] || "";
      const rawUnitNo = extracted.unitNo || extracted.flatNo || "";
      const rawSociety = extracted.entityName || extracted.societyName || "";

      const rawSellerAddr =
        extracted.sellerAddress ||
        extracted.sellers?.[0]?.residence ||
        extracted.sellers?.[0]?.address ||
        "";
      const rawPurchaserAddr =
        extracted.purchaserAddress ||
        extracted.purchasers?.[0]?.currentAddress ||
        extracted.purchasers?.[0]?.address ||
        "";

      const [
        mrNode,
        mrPropertyAddr,
        mrSociety,
        mrSocietyAddr,
        mrSellerAddr,
        mrPurchaserAddr,
        mrPlace,
      ] = await Promise.all([
        toMarathiText(rawNode),
        toMarathiText(extracted.propertyAddress || ""),
        toMarathiText(rawSociety),
        toMarathiText(
          extracted.entityAddress || extracted.propertyAddress || "",
        ),
        toMarathiText(rawSellerAddr),
        toMarathiText(rawPurchaserAddr),
        toMarathiText(
          extracted.executionPlace || extracted.placeOfExecution || "नवी मुंबई",
        ),
      ]);

      const rawMonth = String(
        extracted.executionMonth || extracted.agreementDateMonth || "",
      ).trim();
      const mrMonth =
        MARATHI_MONTHS[rawMonth.toLowerCase()] ||
        (rawMonth ? await toMarathiText(rawMonth) : "");

      const mrDay = toMarathiDigits(
        String(
          extracted.executionDay || extracted.agreementDateDay || "",
        ).replace(/\D/g, ""),
      );
      const mrYear = toMarathiDigits(
        extracted.executionYear || extracted.agreementDateYear || "२०२६",
      );

      setFormData((prev) => ({
        ...prev,
        applicationNo: extracted.applicationNo
          ? toMarathiDigits(extracted.applicationNo)
          : prev.applicationNo,
        executionDate: extracted.executionDate
          ? parseMarathiDate(extracted.executionDate)
          : extracted.applicationDate
            ? parseMarathiDate(extracted.applicationDate)
            : prev.executionDate,
        executionDay: mrDay || prev.executionDay,
        executionMonth: mrMonth || prev.executionMonth,
        executionYear: mrYear || prev.executionYear,
        executionPlace: mrPlace || prev.executionPlace,

        schemeType:
          extracted.schemeType === "गावठण विस्तार योजना"
            ? "गावठण विस्तार योजना"
            : extracted.schemeType === "साडेबारा टक्के योजना"
              ? "साडेबारा टक्के योजना"
              : prev.schemeType,
        nodeOrVillage: mrNode || prev.nodeOrVillage,
        sector: rawSector ? toMarathiDigits(rawSector) : prev.sector,
        plotNo: rawPlotNo ? toMarathiDigits(rawPlotNo) : prev.plotNo,
        plotArea: extracted.plotArea
          ? toMarathiDigits(extracted.plotArea)
          : prev.plotArea,
        propertyAddress: mrPropertyAddr || prev.propertyAddress,
        deedType:
          extracted.deedType === "करारनामा"
            ? "करारनामा"
            : extracted.deedType === "भाडेपट्टाखत (लिज डीड)"
              ? "भाडेपट्टाखत (लिज डीड)"
              : prev.deedType,
        leaseDate: extracted.leaseDate
          ? parseMarathiDate(extracted.leaseDate)
          : extracted.cidcoLetterDate
            ? parseMarathiDate(extracted.cidcoLetterDate)
            : prev.leaseDate,
        constructionStatus:
          extracted.constructionStatus === "बांधकाम केलेले आहे"
            ? "बांधकाम केलेले आहे"
            : extracted.constructionStatus === "बांधकाम केलेले नाही"
              ? "बांधकाम केलेले नाही"
              : prev.constructionStatus,

        transferCategory: ["plot", "bloodRelative", "flatOrShop"].includes(
          extracted.transferCategory,
        )
          ? extracted.transferCategory
          : rawUnitNo
            ? "flatOrShop"
            : prev.transferCategory,
        propertyUnitType: ["भूखंड", "सदनिका", "दुकान"].includes(
          extracted.propertyUnitType,
        )
          ? extracted.propertyUnitType
          : rawUnitNo
            ? "सदनिका"
            : prev.propertyUnitType,
        bloodRelation: extracted.bloodRelation || prev.bloodRelation,
        unitNo: rawUnitNo ? toMarathiDigits(rawUnitNo) : prev.unitNo,
        carpetArea: extracted.carpetArea
          ? toMarathiDigits(extracted.carpetArea)
          : prev.carpetArea,

        sellerAddress: mrSellerAddr || prev.sellerAddress,
        purchaserAddress: mrPurchaserAddr || prev.purchaserAddress,

        transfereeEntityType: [
          "individual",
          "registeredSociety",
          "proposedSociety",
          "company",
          "partnership",
          "trust",
        ].includes(extracted.transfereeEntityType)
          ? extracted.transfereeEntityType
          : mrSociety
            ? "registeredSociety"
            : prev.transfereeEntityType,
        entityName: mrSociety || prev.entityName,
        entityAddress: mrSocietyAddr || prev.entityAddress,
        chiefPromoterName:
          extracted.chiefPromoterName || prev.chiefPromoterName,

        areaExceeds500:
          typeof extracted.areaExceeds500 === "boolean"
            ? extracted.areaExceeds500
            : prev.areaExceeds500,
      }));

      if (Array.isArray(extracted.sellers) && extracted.sellers.length > 0) {
        const mrSellers = await Promise.all(
          extracted.sellers.map(async (s) => ({
            prefix: normalizeMarathiPrefix(s.prefix || s.title),
            name: await toMarathiText(s.name || ""),
            age: toMarathiDigits(String(s.age || "").replace(/\D/g, "")),
            pan: String(s.pan || s.panNo || "")
              .trim()
              .toUpperCase(),
          })),
        );
        setTransferors(mrSellers);
      }

      if (
        Array.isArray(extracted.purchasers) &&
        extracted.purchasers.length > 0
      ) {
        const mrPurchasers = await Promise.all(
          extracted.purchasers.map(async (p) => ({
            ...emptyTransferee(),
            prefix: normalizeMarathiPrefix(p.prefix || p.title),
            name: await toMarathiText(p.name || ""),
            age: toMarathiDigits(String(p.age || "").replace(/\D/g, "")),
            pan: String(p.pan || p.panNo || "")
              .trim()
              .toUpperCase(),
            phoneCurrent: toMarathiDigits(p.phoneCurrent || ""),
            dobDay: toMarathiDigits(p.dobDay || ""),
            dobMonth: toMarathiDigits(p.dobMonth || ""),
            dobYear: toMarathiDigits(p.dobYear || ""),
          })),
        );
        setTransferees(mrPurchasers);
      }
    } catch (error) {
      console.error("Error auto-filling Marathi form:", error.message);
      alert(`Failed to extract data: ${error.message}`);
    } finally {
      setIsExtracting(false);
      event.target.value = "";
    }
  };

  const handleField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const updateTransferor = (idx, field, value) => {
    const updated = [...transferors];
    updated[idx] = { ...updated[idx], [field]: value };
    setTransferors(updated);
  };

  const updateTransferee = (idx, field, value) => {
    const updated = [...transferees];
    updated[idx] = { ...updated[idx], [field]: value };
    setTransferees(updated);
  };

  const handleGenerate = () => {
    if (selectedDocs.length === 0) {
      alert("No document selected.");
      navigate("/all-documents");
      return;
    }

    const resolvedTransferors = transferors.map((p) => ({
      ...p,
      residence: formData.sellerAddress,
      post: "",
      taluka: "",
      district: "",
    }));

    const resolvedTransferees = transferees.map((p) => ({
      ...p,
      currentAddress: formData.purchaserAddress,
      permanentAddress: formData.purchaserAddress,
      post: "",
      taluka: "",
      district: "",
    }));

    const finalData = {
      ...formData,
      transferors: resolvedTransferors,
      transferees: resolvedTransferees,
      societyMembers,
      otherPlots,
    };

    const documents = [];

    if (selectedDocs.includes("CIDCO Form A")) {
      documents.push({
        title: "प्रपत्र - अ (Transfer Application)",
        html: cidcoFormATemplate(finalData),
      });
    }
    if (selectedDocs.includes("CIDCO Form B")) {
      documents.push({
        title: "प्रपत्र - ब (Transferee Undertaking)",
        html: cidcoFormBTemplate(finalData),
      });
    }
    if (selectedDocs.includes("CIDCO Form C")) {
      documents.push({
        title: "प्रपत्र - क (Transferor Undertaking)",
        html: cidcoFormCTemplate(finalData),
      });
    }
    if (selectedDocs.includes("CIDCO Form D")) {
      documents.push({
        title: "प्रपत्र - ड (Joint Affidavit)",
        html: cidcoFormDTemplate(finalData),
      });
    }
    if (selectedDocs.includes("CIDCO Form E")) {
      documents.push({
        title: "प्रपत्र - इ (Society Resolution)",
        html: cidcoFormETemplate(finalData),
      });
    }
    if (selectedDocs.includes("CIDCO Form F")) {
      documents.push({
        title: "प्रपत्र - फ (Member Information)",
        html: cidcoFormFTemplate(finalData),
      });
    }
    if (selectedDocs.includes("CIDCO Form P")) {
      documents.push({
        title: 'प्रपत्र - "प" (Identity Certificate)',
        html: cidcoFormPTemplate(finalData),
      });
    }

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
        {/* LEFT NAVIGATION RAIL (DESKTOP)                            */}
        {/* ========================================================= */}
        <aside className="hidden lg:flex relative z-10 w-[30%] xl:w-[28%] h-full flex-col px-8 xl:px-10 py-6">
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

          <div
            className="flex-1 overflow-y-auto hide-scrollbar space-y-6 pr-1 animate-enter"
            style={{ animationDelay: "0.06s" }}
          >
            <div>
              <h1 className="text-white text-2xl xl:text-[28px] leading-snug tracking-tight">
                {t("सिडको १२.५% योजना", "CIDCO 12.5% Scheme")}
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                {t(
                  "मराठी प्रपत्रे (अ ते प) अचूक आणि त्वरित तयार करण्यासाठी तपशील भरा.",
                  "Upload a document to auto-fill in Marathi or fill the sections below.",
                )}
              </p>
            </div>

            <nav className="space-y-1">
              {sections.map((sec) => (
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
                  {t(
                    `निवडलेली प्रपत्रे (${selectedDocs.length})`,
                    `Selected (${selectedDocs.length})`,
                  )}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDocs.map((doc) => (
                    <span
                      key={doc}
                      className="text-[11px] text-white/90 bg-white/10 border border-white/[0.14] px-2.5 py-0.5 rounded-full"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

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
              <span>{t("प्रपत्रे बदला", "Change Templates")}</span>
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
              {t("प्रपत्रे", "Templates")}
            </button>
          </div>

          {/* Scrollable Form Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto custom-slim-scroll px-4 sm:px-6 lg:px-8 py-5"
          >
            <div className="w-full space-y-5 pb-4">
              {/* Top Heading + Language Switcher + Compact Upload */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 animate-enter">
                <div>
                  <h1 className="text-xl sm:text-2xl text-[#0F172A] tracking-tight">
                    {t(
                      "सिडको १२.५% योजना दस्तऐवज फॉर्म",
                      "CIDCO 12.5% Document Form",
                    )}
                  </h1>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                    {t(
                      "खालील माहिती भरा किंवा दस्तऐवज अपलोड करून मराठीत ऑटो-फिल करा.",
                      "Fill details below or upload a document to auto-fill in Marathi.",
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Marathi / English Switcher */}
                  <div className="inline-flex p-0.5 bg-slate-100 border border-slate-200/80 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setLang("mr")}
                      className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                        lang === "mr"
                          ? "bg-[#0B1221] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      मराठी
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang("en")}
                      className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                        lang === "en"
                          ? "bg-[#0B1221] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      English
                    </button>
                  </div>

                  {/* Compact Auto-Fill Upload */}
                  <div>
                    <input
                      type="file"
                      accept=".pdf, .png, .jpg, .jpeg, .doc, .docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="cidco-marathi-autofill-upload"
                      disabled={isExtracting}
                    />
                    <label
                      htmlFor="cidco-marathi-autofill-upload"
                      className={`inline-flex items-center gap-2 px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-[#0B1221] border border-slate-200/90 hover:border-slate-300 rounded-xl text-xs cursor-pointer transition-all ${
                        isExtracting ? "opacity-60 cursor-not-allowed" : ""
                      }`}
                    >
                      {isExtracting ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-[#0B1221] border-t-transparent rounded-full animate-spin" />
                          <span>{t("प्रक्रिया सुरू...", "Extracting...")}</span>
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
                          <span>
                            {t("अपलोड ऑटो-फिल", "Upload to Auto-Fill")}
                          </span>
                        </>
                      )}
                    </label>
                  </div>
                </div>
              </div>

              {/* Mobile Selected Docs */}
              {selectedDocs.length > 0 && (
                <div className="lg:hidden flex flex-wrap gap-1.5">
                  {selectedDocs.map((doc) => (
                    <span
                      key={doc}
                      className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 rounded-full"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
              )}

              {/* ================= SECTION 1: PLOT & SCHEME DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.04s" }}
              >
                <SectionHeader
                  id="sec-plot"
                  number="1"
                  title={t("भूखंड व योजनेचा तपशील", "Plot & Scheme Details")}
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <Label>{t("योजना", "Scheme")}</Label>
                    <Select
                      value={formData.schemeType}
                      onChange={(e) =>
                        handleField("schemeType", e.target.value)
                      }
                    >
                      <option value="साडेबारा टक्के योजना">
                        साडेबारा टक्के योजना (12.5%)
                      </option>
                      <option value="गावठण विस्तार योजना">
                        गावठण विस्तार योजना (GES)
                      </option>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label>
                      {t("वाटपाचे ठिकाण / नोड / मौजे", "Node / Village")}
                    </Label>
                    <Input
                      placeholder={t(
                        "उदा. उलवे / खारघर / कोपरखैरणे",
                        "e.g. उलवे / खारघर",
                      )}
                      value={formData.nodeOrVillage}
                      onChange={(e) =>
                        handleField("nodeOrVillage", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <Label>{t("सेक्टर", "Sector")}</Label>
                    <Input
                      placeholder={t("उदा. १९", "e.g. १९")}
                      value={formData.sector}
                      onChange={(e) => handleField("sector", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>{t("भूखंड क्रमांक", "Plot No.")}</Label>
                    <Input
                      placeholder={t("उदा. ४५", "e.g. ४५")}
                      value={formData.plotNo}
                      onChange={(e) => handleField("plotNo", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>{t("क्षेत्र (चौ.मी.)", "Plot Area (Sq.m.)")}</Label>
                    <Input
                      placeholder={t("उदा. २००.००", "e.g. २००.००")}
                      value={formData.plotArea}
                      onChange={(e) => handleField("plotArea", e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>
                      {t("भाडेपट्टाखत / करारनामा दिनांक", "Lease Deed Date")}
                    </Label>
                    <Input
                      placeholder={t("उदा. १०/०५/२०१८", "e.g. १०/०५/२०१८")}
                      value={formData.leaseDate}
                      onChange={(e) => handleField("leaseDate", e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label>{t("दस्तऐवजाचा प्रकार", "Deed Type")}</Label>
                    <Select
                      value={formData.deedType}
                      onChange={(e) => handleField("deedType", e.target.value)}
                    >
                      <option value="भाडेपट्टाखत (लिज डीड)">
                        भाडेपट्टाखत (लिज डीड)
                      </option>
                      <option value="करारनामा">करारनामा</option>
                    </Select>
                  </div>
                  <div className="sm:col-span-2">
                    <Label>{t("बांधकाम स्थिती", "Construction Status")}</Label>
                    <Select
                      value={formData.constructionStatus}
                      onChange={(e) =>
                        handleField("constructionStatus", e.target.value)
                      }
                    >
                      <option value="बांधकाम केलेले नाही">
                        बांधकाम केलेले नाही (No Construction)
                      </option>
                      <option value="बांधकाम केलेले आहे">
                        बांधकाम केलेले आहे (Constructed)
                      </option>
                    </Select>
                  </div>
                  <div className="sm:col-span-2 lg:col-span-4">
                    <Label>
                      {t(
                        "मालमत्तेचा पूर्ण पत्ता (मराठीत)",
                        "Full Property Address (In Marathi)",
                      )}
                    </Label>
                    <textarea
                      placeholder={t(
                        "भूखंड / सदनिका / इमारतीचा संपूर्ण पत्ता मराठीत येथे लिहा...",
                        "Enter the complete property address in Marathi...",
                      )}
                      value={formData.propertyAddress}
                      onChange={(e) =>
                        handleField("propertyAddress", e.target.value)
                      }
                      className="font-questrial w-full bg-white border border-slate-200/90 px-3 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none placeholder:text-slate-400 focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all h-16 resize-none"
                    />
                  </div>
                </div>
              </section>

              {/* ================= SECTION 2: TRANSFER CATEGORY ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.08s" }}
              >
                <SectionHeader
                  id="sec-category"
                  number="2"
                  title={t("हस्तांतरणाचा प्रकार", "Transfer Category")}
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <Label>
                      {t("कशाचे हस्तांतरण करायचे आहे?", "Transfer Type")}
                    </Label>
                    <Select
                      value={formData.transferCategory}
                      onChange={(e) =>
                        handleField("transferCategory", e.target.value)
                      }
                    >
                      <option value="plot">
                        {t("भूखंडाचे हस्तांतरण", "Plot Transfer")}
                      </option>
                      <option value="bloodRelative">
                        {t(
                          "कुटुंबसदस्य / रक्तसंबंधी (विनामोबदला)",
                          "Blood Relative (Without Consideration)",
                        )}
                      </option>
                      <option value="flatOrShop">
                        {t(
                          "सदनिका किंवा दुकानाचे हस्तांतरण",
                          "Flat / Shop Transfer",
                        )}
                      </option>
                    </Select>
                  </div>

                  {formData.transferCategory === "bloodRelative" && (
                    <div className="sm:col-span-2 animate-enter">
                      <Label>
                        {t("नाते (उदा. मुलगा / पत्नी / भाऊ)", "Relationship")}
                      </Label>
                      <Input
                        placeholder="उदा. मुलगा"
                        value={formData.bloodRelation}
                        onChange={(e) =>
                          handleField("bloodRelation", e.target.value)
                        }
                      />
                    </div>
                  )}

                  {formData.transferCategory === "flatOrShop" && (
                    <>
                      <div className="animate-enter">
                        <Label>{t("सदनिका की दुकान?", "Unit Type")}</Label>
                        <Select
                          value={formData.propertyUnitType}
                          onChange={(e) =>
                            handleField("propertyUnitType", e.target.value)
                          }
                        >
                          <option value="सदनिका">सदनिका (Flat)</option>
                          <option value="दुकान">दुकान (Shop)</option>
                        </Select>
                      </div>
                      <div className="animate-enter">
                        <Label>
                          {t("सदनिका / दुकान क्रमांक", "Flat / Shop No.")}
                        </Label>
                        <Input
                          value={formData.unitNo}
                          onChange={(e) =>
                            handleField("unitNo", e.target.value)
                          }
                        />
                      </div>
                      <div className="sm:col-span-2 animate-enter">
                        <Label>
                          {t("चटई क्षेत्र (चौ.मी.)", "Carpet Area (Sq.m.)")}
                        </Label>
                        <Input
                          value={formData.carpetArea}
                          onChange={(e) =>
                            handleField("carpetArea", e.target.value)
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              </section>

              {/* ================= SECTION 3: SELLER DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.12s" }}
              >
                <SectionHeader
                  id="sec-sellers"
                  number="3"
                  title={t("हस्तांतरण करून देणार (भूधारक)", "Seller Details")}
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <div>
                    <Label>
                      {t(
                        "सर्व भूधारकांसाठी समान पत्ता",
                        "Common Address for All Sellers",
                      )}
                    </Label>
                    <Input
                      placeholder={t(
                        "सर्वांचा समान राहण्याचा पत्ता येथे लिहा...",
                        "Enter shared residential address...",
                      )}
                      value={formData.sellerAddress}
                      onChange={(e) =>
                        handleField("sellerAddress", e.target.value)
                      }
                    />
                  </div>

                  {transferors.map((person, index) => (
                    <div
                      key={`transferor-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          {t(`भूधारक #${index + 1}`, `Seller #${index + 1}`)}
                        </span>
                        {transferors.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setTransferors(
                                transferors.filter((_, i) => i !== index),
                              )
                            }
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            {t("काढा", "Remove")}
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <div className="sm:col-span-2">
                          <Label>{t("संबोधन", "Title")}</Label>
                          <Select
                            value={person.prefix}
                            onChange={(e) =>
                              updateTransferor(index, "prefix", e.target.value)
                            }
                          >
                            <option value="श्री.">श्री.</option>
                            <option value="श्रीमती">श्रीमती</option>
                            <option value="कु.">कु.</option>
                          </Select>
                        </div>
                        <div className="sm:col-span-5">
                          <Label>{t("पूर्ण नाव", "Full Legal Name")}</Label>
                          <Input
                            placeholder={t(
                              "पूर्ण नाव मराठीत",
                              "e.g. राजेश पाटील",
                            )}
                            value={person.name}
                            onChange={(e) =>
                              updateTransferor(index, "name", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>{t("वय (वर्षे)", "Age")}</Label>
                          <Input
                            placeholder={t("वर्षे", "Years")}
                            value={person.age}
                            onChange={(e) =>
                              updateTransferor(index, "age", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <Label>{t("पॅन कार्ड क्र.", "PAN Card No.")}</Label>
                          <Input
                            placeholder="ABCDE1234F"
                            value={person.pan}
                            onChange={(e) =>
                              updateTransferor(
                                index,
                                "pan",
                                e.target.value.toUpperCase(),
                              )
                            }
                            className="uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setTransferors([...transferors, emptyTransferor()])
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>{t("आणखी भूधारक जोडा", "Add Seller")}</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 4: PURCHASER DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.16s" }}
              >
                <SectionHeader
                  id="sec-purchasers"
                  number="4"
                  title={t(
                    "हस्तांतरण करून घेणार (खरेदीदार)",
                    "Purchaser Details",
                  )}
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <div>
                    <Label>
                      {t(
                        "सर्व खरेदीदारांसाठी समान पत्ता",
                        "Common Address for All Purchasers",
                      )}
                    </Label>
                    <Input
                      placeholder={t(
                        "सर्वांचा समान राहण्याचा पत्ता येथे लिहा...",
                        "Enter shared residential address...",
                      )}
                      value={formData.purchaserAddress}
                      onChange={(e) =>
                        handleField("purchaserAddress", e.target.value)
                      }
                    />
                  </div>

                  {transferees.map((person, index) => (
                    <div
                      key={`transferee-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex justify-between items-center mb-2.5">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          {t(
                            `खरेदीदार #${index + 1}`,
                            `Purchaser #${index + 1}`,
                          )}
                        </span>
                        {transferees.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setTransferees(
                                transferees.filter((_, i) => i !== index),
                              )
                            }
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            {t("काढा", "Remove")}
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <div className="sm:col-span-2">
                          <Label>{t("संबोधन", "Title")}</Label>
                          <Select
                            value={person.prefix}
                            onChange={(e) =>
                              updateTransferee(index, "prefix", e.target.value)
                            }
                          >
                            <option value="श्री.">श्री.</option>
                            <option value="श्रीमती">श्रीमती</option>
                            <option value="कु.">कु.</option>
                          </Select>
                        </div>
                        <div className="sm:col-span-5">
                          <Label>{t("पूर्ण नाव", "Full Legal Name")}</Label>
                          <Input
                            placeholder={t(
                              "पूर्ण नाव मराठीत",
                              "e.g. अमित देशमुख",
                            )}
                            value={person.name}
                            onChange={(e) =>
                              updateTransferee(index, "name", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <Label>{t("वय (वर्षे)", "Age")}</Label>
                          <Input
                            placeholder={t("वर्षे", "Years")}
                            value={person.age}
                            onChange={(e) =>
                              updateTransferee(index, "age", e.target.value)
                            }
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <Label>{t("पॅन कार्ड क्र.", "PAN Card No.")}</Label>
                          <Input
                            placeholder="ABCDE1234F"
                            value={person.pan}
                            onChange={(e) =>
                              updateTransferee(
                                index,
                                "pan",
                                e.target.value.toUpperCase(),
                              )
                            }
                            className="uppercase"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setTransferees([...transferees, emptyTransferee()])
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>{t("आणखी खरेदीदार जोडा", "Add Purchaser")}</span>
                  </button>
                </div>
              </section>

              {/* ================= SECTION 5: SOCIETY / ENTITY & DATES ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-society"
                  number="5"
                  title={t(
                    "संस्था व दिनांक तपशील",
                    "Society, Execution & Print Details",
                  )}
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <Label>{t("घेणाऱ्याचा प्रकार", "Transferee Type")}</Label>
                      <Select
                        value={formData.transfereeEntityType}
                        onChange={(e) =>
                          handleField("transfereeEntityType", e.target.value)
                        }
                      >
                        <option value="individual">
                          {t("वैयक्तिक", "Individual")}
                        </option>
                        <option value="registeredSociety">
                          {t(
                            "नोंदणीकृत गृहनिर्माण संस्था",
                            "Registered Housing Society",
                          )}
                        </option>
                        <option value="proposedSociety">
                          {t(
                            "संकल्पित गृहनिर्माण संस्था",
                            "Proposed Housing Society",
                          )}
                        </option>
                        <option value="company">{t("कंपनी", "Company")}</option>
                        <option value="partnership">
                          {t("भागीदारी संस्था", "Partnership Firm")}
                        </option>
                        <option value="trust">
                          {t("विश्वस्त संस्था", "Trust")}
                        </option>
                      </Select>
                    </div>

                    {formData.transfereeEntityType !== "individual" && (
                      <div>
                        <Label>
                          {t(
                            "संस्थेचे / कंपनीचे नाव",
                            "Society / Company Name",
                          )}
                        </Label>
                        <Input
                          value={formData.entityName}
                          onChange={(e) =>
                            handleField("entityName", e.target.value)
                          }
                        />
                      </div>
                    )}

                    {selectedDocs.includes("CIDCO Form E") && (
                      <div className="sm:col-span-2">
                        <Label>
                          {t(
                            "मुख्य प्रवर्तकाचे नाव (Form E)",
                            "Chief Promoter Name (Form E)",
                          )}
                        </Label>
                        <Input
                          placeholder="श्री. ..."
                          value={formData.chiefPromoterName}
                          onChange={(e) =>
                            handleField("chiefPromoterName", e.target.value)
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-200/70">
                    <div>
                      <Label>
                        {t("अर्ज क्रमांक (Form A)", "Application No.")}
                      </Label>
                      <Input
                        placeholder="ब"
                        value={formData.applicationNo}
                        onChange={(e) =>
                          handleField("applicationNo", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label>{t("पूर्ण दिनांक", "Execution Date")}</Label>
                      <Input
                        placeholder="१५/१२/२०२६"
                        value={formData.executionDate}
                        onChange={(e) =>
                          handleField("executionDate", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label>{t("स्थळ", "Place")}</Label>
                      <Input
                        value={formData.executionPlace}
                        onChange={(e) =>
                          handleField("executionPlace", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label>{t("तारीख (Day)", "Day (Marathi)")}</Label>
                      <Input
                        placeholder="१५"
                        value={formData.executionDay}
                        onChange={(e) =>
                          handleField("executionDay", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label>{t("माहे (Month)", "Month (Marathi)")}</Label>
                      <Input
                        placeholder="डिसेंबर"
                        value={formData.executionMonth}
                        onChange={(e) =>
                          handleField("executionMonth", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <Label>{t("सन (Year)", "Year (Marathi)")}</Label>
                      <Input
                        placeholder="२०२६"
                        value={formData.executionYear}
                        onChange={(e) =>
                          handleField("executionYear", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-3 border-t border-slate-200/70 select-none">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-[#0B1221] rounded cursor-pointer"
                      checked={formData.stampPaperTopMargin}
                      onChange={(e) =>
                        handleField("stampPaperTopMargin", e.target.checked)
                      }
                    />
                    <span>
                      {t(
                        "रु. १००/- मुद्रांकासाठी वरची जागा सोडा (Forms B, C, D, E)",
                        "Leave top margin for ₹100 Stamp Paper (Forms B, C, D, E)",
                      )}
                    </span>
                  </label>
                </div>
              </section>
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="px-4 sm:px-6 lg:px-8 py-3 border-t border-slate-200/80 bg-white shrink-0">
            <div className="w-full flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => navigate("/all-documents")}
                className="px-5 py-2 rounded-xl text-[13.5px] text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {t("मागे जा", "Back")}
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                className="btn-premium group px-6 py-2.5 rounded-xl border border-slate-800/80 text-[13.5px] text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none"
              >
                <span className="relative z-10">
                  {t("दस्तऐवज तयार करा", "Generate Documents")}
                </span>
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

export default Cidco125Generator;
