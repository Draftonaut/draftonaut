import { useMemo, useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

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
  import.meta.env.VITE_API_URL || "https://draftonaut.onrender.com";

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
// DEFAULT EMPTY OBJECTS & UI COMPONENTS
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

const Select = ({ className = "", children, ...props }) => (
  <select
    className={`font-poppins w-full bg-white border-[0.5px] border-slate-200 p-3 outline-none focus:border-[#8D81F2] text-slate-700 text-sm rounded-none cursor-pointer shadow-sm ${className}`}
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
  const [societyMembers, setSocietyMembers] = useState([
    { name: "", address: "" },
  ]);
  const [otherPlots, setOtherPlots] = useState([
    { village: "", plotNo: "", area: "" },
  ]);

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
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
  }, [
    transferors.length,
    transferees.length,
    societyMembers.length,
    otherPlots.length,
    lang,
  ]);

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

      // Translate & populate Transferors (Sellers): Title -> Name -> Age -> PAN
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

      // Translate & populate Transferees (Purchasers): Title -> Name -> Age -> PAN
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
            Say goodbye to manual paperwork. Generate flawless &amp; accurate,
            customized CIDCO 12.5% Marathi documents instantly.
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
            {/* HEADER + MARATHI / ENGLISH SWITCHER */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 animate-on-scroll is-visible">
              <div>
                <div className="inline-block font-poppins bg-[#f8f7ff] text-[#8D81F2] font-medium text-[10px] px-3 py-1.5 mb-3 rounded-none tracking-widest uppercase border-[0.5px] border-[#efedff]">
                  CIDCO 12.5% Scheme Bundle
                </div>
                <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                  {t(
                    "सिडको १२.५% योजना दस्तऐवज फॉर्म",
                    "CIDCO 12.5% Document Form",
                  )}
                </h1>
                <p className="font-poppins text-slate-500 text-sm font-light">
                  {t(
                    "खालील माहिती भरा आणि सर्व मराठी प्रपत्रे त्वरित तयार करा.",
                    "Fill in the details below to generate all Marathi CIDCO forms instantly.",
                  )}
                </p>
              </div>

              {/* MARATHI <-> ENGLISH TOGGLE BUTTON */}
              <div className="flex items-center border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => setLang("mr")}
                  className={`font-poppins px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                    lang === "mr"
                      ? "bg-[#8D81F2] text-white"
                      : "text-[#8D81F2] hover:bg-[#efedff]"
                  }`}
                >
                  मराठी
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`font-poppins px-3.5 py-2 text-xs font-medium transition-all cursor-pointer ${
                    lang === "en"
                      ? "bg-[#8D81F2] text-white"
                      : "text-[#8D81F2] hover:bg-[#efedff]"
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <hr className="border-slate-100 mb-6" />

            {/* UPLOAD DOCUMENT TO AUTO-FILL IN MARATHI */}
            <div className="mb-6 relative animate-on-scroll is-visible">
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
                className={`flex items-center justify-center w-full py-5 bg-[#f8fafc] border-[0.5px] border-slate-300 hover:border-[#8D81F2] transition-all rounded-none cursor-pointer group shadow-sm ${
                  isExtracting ? "opacity-60 cursor-not-allowed" : ""
                }`}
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
                  {t(
                    "दस्तऐवज अपलोड करा (मराठीत ऑटो-फिल होईल)",
                    "UPLOAD DOCUMENT TO AUTO-FILL IN MARATHI",
                  )}
                </span>
              </label>

              {isExtracting && (
                <div className="absolute inset-0 bg-white/90 z-20 flex flex-col items-center justify-center backdrop-blur-sm rounded-none">
                  <div className="w-6 h-6 border-[2.5px] border-[#8D81F2] border-t-transparent rounded-full animate-spin mb-2"></div>
                  <span className="font-poppins text-xs font-medium text-[#8D81F2] tracking-wide uppercase">
                    {t(
                      "माहिती वाचून मराठीत रूपांतरित होत आहे...",
                      "Extracting & Converting to Marathi...",
                    )}
                  </span>
                </div>
              )}
            </div>

            {selectedDocs.length > 0 && (
              <div className="mb-6 bg-[#f8fafc] border-[0.5px] border-slate-200 p-4 rounded-none shadow-sm">
                <Label>{t("निवडलेली प्रपत्रे", "Selected Documents")}</Label>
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

            {/* ================= SECTION 1: PLOT & SCHEME DETAILS ================= */}
            <div className="animate-on-scroll is-visible">
              <SectionHeader
                number="1"
                title={t("भूखंड व योजनेचा तपशील", "Plot & Scheme Details")}
              />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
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
                  <div>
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
                  <div>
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
                  <div>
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

                  {/* FULL PROPERTY ADDRESS IN MARATHI */}
                  <div className="md:col-span-2">
                    <Label>
                      {t(
                        "मालमत्तेचा पूर्ण पत्ता (मराठीत)",
                        "FULL PROPERTY ADDRESS (IN MARATHI)",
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
                      className="font-poppins w-full bg-white border-[0.5px] border-slate-200 p-3 outline-none focus:border-[#8D81F2] transition-colors text-slate-700 text-sm rounded-none placeholder:text-slate-400 h-20 resize-none shadow-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ================= SECTION 2: TRANSFER CATEGORY ================= */}
            <div className="animate-on-scroll">
              <SectionHeader
                number="2"
                title={t("हस्तांतरणाचा प्रकार", "Transfer Category")}
              />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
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
                    <div className="md:col-span-2">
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
                      <div>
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
                      <div>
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
                      <div className="md:col-span-2">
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
              </div>
            </div>

            {/* ================= SECTION 3: SELLER DETAILS ================= */}
            <div className="animate-on-scroll">
              <SectionHeader
                number="3"
                title={t("हस्तांतरण करून देणार (भूधारक)", "Seller Details")}
              />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <Label>
                  {t(
                    "सर्व भूधारकांसाठी समान पत्ता",
                    "COMMON ADDRESS FOR ALL SELLERS",
                  )}
                </Label>
                <Input
                  placeholder={t(
                    "सर्वांचा समान राहण्याचा पत्ता येथे लिहा...",
                    "Enter the shared residential address here...",
                  )}
                  value={formData.sellerAddress}
                  onChange={(e) => handleField("sellerAddress", e.target.value)}
                />
              </div>
            </div>

            {transferors.map((person, index) => (
              <div
                key={`transferor-${index}`}
                className="bg-white border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm relative"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                    {t(`भूधारक #${index + 1}`, `SELLER #${index + 1}`)}
                  </h3>
                  {transferors.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setTransferors(
                          transferors.filter((_, i) => i !== index),
                        )
                      }
                      className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest cursor-pointer"
                    >
                      {t("काढा", "REMOVE")}
                    </button>
                  )}
                </div>

                {/* EXACT SEQUENCE: TITLE -> FULL LEGAL NAME -> AGE -> PAN CARD NO. */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-2">
                    <Label>{t("संबोधन", "TITLE")}</Label>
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
                  <div className="md:col-span-5">
                    <Label>{t("पूर्ण नाव", "FULL LEGAL NAME")}</Label>
                    <Input
                      placeholder={t("पूर्ण नाव मराठीत", "e.g. राजेश पाटील")}
                      value={person.name}
                      onChange={(e) =>
                        updateTransferor(index, "name", e.target.value)
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>{t("वय (वर्षे)", "AGE")}</Label>
                    <Input
                      placeholder={t("वर्षे", "Years")}
                      value={person.age}
                      onChange={(e) =>
                        updateTransferor(index, "age", e.target.value)
                      }
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Label>{t("पॅन कार्ड क्र.", "PAN CARD NO.")}</Label>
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
              className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mb-6 w-full cursor-pointer"
            >
              <span className="text-lg leading-none font-light">+</span>{" "}
              {t("आणखी भूधारक जोडा", "ADD ANOTHER SELLER")}
            </button>

            <hr className="border-slate-100 my-4" />

            {/* ================= SECTION 4: PURCHASER DETAILS ================= */}
            <div className="animate-on-scroll">
              <SectionHeader
                number="4"
                title={t(
                  "हस्तांतरण करून घेणार (खरेदीदार)",
                  "Purchaser Details",
                )}
              />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <Label>
                  {t(
                    "सर्व खरेदीदारांसाठी समान पत्ता",
                    "COMMON ADDRESS FOR ALL PURCHASERS",
                  )}
                </Label>
                <Input
                  placeholder={t(
                    "सर्वांचा समान राहण्याचा पत्ता येथे लिहा...",
                    "Enter the shared residential address here...",
                  )}
                  value={formData.purchaserAddress}
                  onChange={(e) =>
                    handleField("purchaserAddress", e.target.value)
                  }
                />
              </div>
            </div>

            {transferees.map((person, index) => (
              <div
                key={`transferee-${index}`}
                className="bg-white border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm relative"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                    {t(`खरेदीदार #${index + 1}`, `PURCHASER #${index + 1}`)}
                  </h3>
                  {transferees.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setTransferees(
                          transferees.filter((_, i) => i !== index),
                        )
                      }
                      className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest cursor-pointer"
                    >
                      {t("काढा", "REMOVE")}
                    </button>
                  )}
                </div>

                {/* EXACT SEQUENCE: TITLE -> FULL LEGAL NAME -> AGE -> PAN CARD NO. */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  <div className="md:col-span-2">
                    <Label>{t("संबोधन", "TITLE")}</Label>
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
                  <div className="md:col-span-5">
                    <Label>{t("पूर्ण नाव", "FULL LEGAL NAME")}</Label>
                    <Input
                      placeholder={t("पूर्ण नाव मराठीत", "e.g. अमित देशमुख")}
                      value={person.name}
                      onChange={(e) =>
                        updateTransferee(index, "name", e.target.value)
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>{t("वय (वर्षे)", "AGE")}</Label>
                    <Input
                      placeholder={t("वर्षे", "Years")}
                      value={person.age}
                      onChange={(e) =>
                        updateTransferee(index, "age", e.target.value)
                      }
                    />
                  </div>
                  <div className="md:col-span-3">
                    <Label>{t("पॅन कार्ड क्र.", "PAN CARD NO.")}</Label>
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
              className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mb-6 w-full cursor-pointer"
            >
              <span className="text-lg leading-none font-light">+</span>{" "}
              {t("आणखी खरेदीदार जोडा", "ADD ANOTHER PURCHASER")}
            </button>

            <hr className="border-slate-100 my-4" />

            {/* ================= SECTION 5: SOCIETY / ENTITY & DATES ================= */}
            <div className="animate-on-scroll">
              <SectionHeader
                number="5"
                title={t(
                  "संस्था व दिनांक तपशील",
                  "Society, Execution & Print Details",
                )}
              />
              <div className="bg-[#fcfdff] border-[0.5px] border-slate-200 p-5 rounded-none mb-4 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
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
                        {t("संस्थेचे / कंपनीचे नाव", "Society / Company Name")}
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
                    <div className="md:col-span-2">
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

                <hr className="border-slate-100 mb-5" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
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

                <label className="font-poppins flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-2 border-t border-slate-100">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-[#8D81F2]"
                    checked={formData.stampPaperTopMargin}
                    onChange={(e) =>
                      handleField("stampPaperTopMargin", e.target.checked)
                    }
                  />
                  {t(
                    "रु. १००/- मुद्रांकासाठी वरची जागा सोडा (Forms B, C, D, E)",
                    "Leave top margin for ₹100 Stamp Paper (Forms B, C, D, E)",
                  )}
                </label>
              </div>
            </div>

            {/* FOOTER BUTTONS */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6 pt-6 border-t border-slate-200">
              <button
                type="button"
                onClick={() => navigate("/all-documents")}
                className="font-pp-agrandir bg-white border-[0.5px] border-slate-300 text-slate-600 px-8 py-3 md:py-4 text-sm font-medium hover:bg-slate-50 transition-colors rounded-none uppercase tracking-wide shadow-sm cursor-pointer"
              >
                {t("मागे जा", "Back")}
              </button>
              <button
                type="button"
                onClick={handleGenerate}
                style={gradientStyle}
                className="font-pp-agrandir text-white px-8 py-3 md:py-4 text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] transition-all rounded-none uppercase tracking-wide flex justify-center items-center gap-2 cursor-pointer"
              >
                {t("दस्तऐवज तयार करा", "GENERATE DOCUMENTS")}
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
