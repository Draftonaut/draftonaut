// src/pages/ReleaseDeedForm.jsx
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

// --- All Major Navi Mumbai Locations ---
const NAVI_MUMBAI_LOCATIONS = [
  "Vashi, Navi Mumbai",
  "Nerul, Navi Mumbai",
  "CBD Belapur, Navi Mumbai",
  "Kharghar, Navi Mumbai",
  "Kopar Khairane, Navi Mumbai",
  "Ghansoli, Navi Mumbai",
  "Airoli, Navi Mumbai",
  "Sanpada, Navi Mumbai",
  "Juinagar, Navi Mumbai",
  "Seawoods, Navi Mumbai",
  "Kamothe, Navi Mumbai",
  "Kalamboli, Navi Mumbai",
  "Panvel, Navi Mumbai",
  "New Panvel, Navi Mumbai",
  "Ulwe, Navi Mumbai",
  "Taloja, Navi Mumbai",
  "Turbhe, Navi Mumbai",
  "Rabale, Navi Mumbai",
  "Mahape, Navi Mumbai",
  "Dronagiri, Navi Mumbai",
  "Roadpali, Navi Mumbai",
  "Karanjade, Navi Mumbai",
  "Pushpak Nagar, Navi Mumbai",
  "Navi Mumbai",
];

const PROPERTY_TYPES = ["Flat", "Shop", "Apartment", "Row House", "Unit"];

// --- Date Formatting Helper ---
const formatLegalDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return dateString;

  const dateObj = new Date(year, parseInt(month, 10) - 1, day);
  const dayNum = dateObj.getDate();
  const monthName = dateObj.toLocaleString("en-US", { month: "long" });
  const yearNum = dateObj.getFullYear();

  const getOrdinalSuffix = (n) => {
    if (n > 3 && n < 21) return "th";
    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };
  return `${dayNum}${getOrdinalSuffix(dayNum)} day of ${monthName}, ${yearNum}`;
};

// --- AI Extraction Helpers ---
const cleanNumber = (val) => {
  if (val === undefined || val === null) return "";
  return String(val).replace(/[^0-9]/g, "");
};

const inferGenderFromTitle = (rawTitle) => {
  const t = String(rawTitle || "")
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");
  if (["mrs", "ms", "miss", "smt", "kum", "kumari"].includes(t)) {
    return "Female";
  }
  return "Male";
};

const normalizeExtractedParties = (list, fallbackAddress = "") => {
  if (!Array.isArray(list) || list.length === 0) return [];
  return list
    .map((p) => {
      if (typeof p === "string") {
        return {
          name: p.trim(),
          pan: "",
          age: "",
          gender: "Male",
          address: fallbackAddress,
          share: "",
        };
      }
      return {
        name: String(
          p?.name || p?.fullName || p?.purchaserName || p?.sellerName || "",
        ).trim(),
        pan: String(p?.pan || p?.panNo || p?.panCard || "")
          .trim()
          .toUpperCase(),
        age: cleanNumber(p?.age),
        gender: p?.gender
          ? String(p.gender).toLowerCase().startsWith("f")
            ? "Female"
            : "Male"
          : inferGenderFromTitle(p?.title),
        address: String(p?.address || fallbackAddress || "").trim(),
        share: "",
      };
    })
    .filter((p) => p.name);
};

// --- Reusable Form Primitives (Matching NewAgreement Inspo) ---
const InputField = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  className = "",
  inputClassName = "",
  readOnly = false,
  isLegalDate = false,
}) => {
  if (type === "date" && isLegalDate) {
    return (
      <div className={className}>
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={formatLegalDate(value) || ""}
            readOnly
            placeholder="Select a date..."
            className="font-questrial w-full bg-white border border-slate-200/90 pl-3 pr-9 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none placeholder:text-slate-400 cursor-pointer focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all"
          />
          <svg
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.6}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <input
            type="date"
            name={name}
            value={value}
            onChange={onChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`font-questrial w-full px-3 py-2 rounded-lg text-[13.5px] border outline-none transition-all placeholder:text-slate-400 ${
          readOnly
            ? "bg-slate-100/80 border-slate-200 text-slate-500 cursor-not-allowed"
            : "bg-white border-slate-200/90 text-[#0F172A] focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10"
        } ${inputClassName}`}
      />
    </div>
  );
};

const SelectField = ({
  label,
  name,
  value,
  onChange,
  options,
  className = "",
}) => (
  <div className={className}>
    <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="font-questrial w-full bg-white border border-slate-200/90 pl-3 pr-8 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all cursor-pointer appearance-none"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.8' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 0.65rem center",
        backgroundSize: "1em 1em",
      }}
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

const SectionHeader = ({ id, number, title }) => (
  <div id={id} className="scroll-mt-4 flex items-center gap-2.5 mb-2.5">
    <span className="w-5 h-5 rounded-full bg-[#0B1221] text-white text-[11px] flex items-center justify-center shrink-0">
      {number}
    </span>
    <h2 className="text-[16px] text-[#0F172A] tracking-tight">{title}</h2>
  </div>
);

const SECTIONS = [
  { id: "sec-execution", number: "1", label: "Execution & Share" },
  { id: "sec-releasors", number: "2", label: "Releasor Details" },
  { id: "sec-releasees", number: "3", label: "Releasee Details" },
  { id: "sec-property", number: "4", label: "Society & Property" },
];

const emptyParty = () => ({
  name: "",
  pan: "",
  age: "",
  gender: "Female",
  address: "",
  share: "",
});

function ReleaseDeedForm() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  // AI Auto-Fill & Role Picker State
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedPayload, setExtractedPayload] = useState(null);
  const [extractedPurchasers, setExtractedPurchasers] = useState([]);
  const [partyRoles, setPartyRoles] = useState({});
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleError, setRoleError] = useState("");

  const [formData, setFormData] = useState({
    executionPlace: "Vashi, Navi Mumbai",
    executionDate: new Date().toISOString().split("T")[0],
    releasors: [emptyParty()],
    useCommonReleasorAddress: true,
    commonReleasorAddress: "",
    releasees: [emptyParty()],
    useCommonReleaseeAddress: true,
    commonReleaseeAddress: "",
    relationship: "mother",
    sharePercentage: "50%",

    // Society, Property & Original Allottee
    propertyType: "Flat",
    societyName: "",
    societyRegDate: "",
    societyRegNo: "",
    fullPropertyAddress: "",
    originalAllotteeName: "",
    allotteeGender: "Male",
    shareCount: "5",
    shareFaceValue: "50/-",
    shareDistinctNumbers: "",
    shareCertNo: "",

    // Optional Death Details
    deathDate: "",
    deathPlace: "Vashi, Navi Mumbai",
  });

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // =========================================================================
  // AI AUTO-FILL UPLOAD HANDLER
  // =========================================================================
  const applyPropertyFields = (extracted, prev) => {
    let matchedPropType = prev.propertyType;
    if (extracted.propertyType) {
      const found = PROPERTY_TYPES.find(
        (t) => t.toLowerCase() === String(extracted.propertyType).toLowerCase(),
      );
      if (found) matchedPropType = found;
    }

    const distFrom = cleanNumber(
      extracted.shareDistinctiveFrom ?? extracted.distinctiveFrom,
    );
    const distTo = cleanNumber(
      extracted.shareDistinctiveTo ?? extracted.distinctiveTo,
    );
    const distinctRange =
      distFrom && distTo
        ? `${distFrom} to ${distTo}`
        : prev.shareDistinctNumbers;

    return {
      ...prev,
      propertyType: matchedPropType,
      societyName: extracted.societyName || prev.societyName,
      societyRegNo: extracted.societyRegNo || prev.societyRegNo,
      societyRegDate: extracted.societyRegDate || prev.societyRegDate,
      originalAllotteeName:
        extracted.originalAllotteeName || prev.originalAllotteeName,
      fullPropertyAddress:
        extracted.fullPropertyAddress ||
        extracted.propertyAddress ||
        prev.fullPropertyAddress,
      shareCertNo:
        extracted.shareCertificateNumber ||
        extracted.shareCertNo ||
        prev.shareCertNo,
      shareDistinctNumbers: distinctRange,
    };
  };

  const handleAutoFillUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    const data = new FormData();
    data.append("document", file);

    try {
      const API_URL =
        import.meta.env?.VITE_API_URL || "https://draftonaut.onrender.com";

      const response = await fetch(`${API_URL}/api/extract-release-deed`, {
        method: "POST",
        body: data,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(
          errData.message ||
            `Server error (${response.status} ${response.statusText})`,
        );
      }

      const rawResponse = await response.json();
      const extracted =
        rawResponse?.data ||
        rawResponse?.extracted ||
        rawResponse?.result ||
        rawResponse ||
        {};

      const fallbackPurchaserAddr = extracted.purchaserAddress || "";
      const purchasersList = normalizeExtractedParties(
        extracted.purchasers,
        fallbackPurchaserAddr,
      );

      if (purchasersList.length > 0) {
        const initialRoles = {};
        purchasersList.forEach((_, idx) => {
          if (purchasersList.length === 1) {
            initialRoles[idx] = "releasor";
          } else {
            initialRoles[idx] =
              idx === purchasersList.length - 1 ? "releasee" : "releasor";
          }
        });

        setExtractedPayload(extracted);
        setExtractedPurchasers(purchasersList);
        setPartyRoles(initialRoles);
        setRoleError("");
        setShowRoleModal(true);
      } else {
        setFormData((prev) => applyPropertyFields(extracted, prev));
        alert(
          "Property details extracted, but no purchasers were detected in the uploaded document.",
        );
      }
    } catch (error) {
      console.error("Error auto-filling Release Deed:", error);
      alert(`Failed to extract data: ${error.message}`);
    } finally {
      setIsExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleConfirmRoles = () => {
    const selectedReleasors = extractedPurchasers.filter(
      (_, idx) => partyRoles[idx] === "releasor",
    );
    const selectedReleasees = extractedPurchasers.filter(
      (_, idx) => partyRoles[idx] === "releasee",
    );

    if (selectedReleasors.length === 0 || selectedReleasees.length === 0) {
      setRoleError("Please select at least 1 Releasor and 1 Releasee.");
      return;
    }

    const commonAddrFromDoc = extractedPayload?.purchaserAddress || "";

    setFormData((prev) => {
      const withProperty = applyPropertyFields(extractedPayload || {}, prev);
      return {
        ...withProperty,
        releasors: selectedReleasors,
        useCommonReleasorAddress: selectedReleasors.length >= 2,
        commonReleasorAddress:
          commonAddrFromDoc || selectedReleasors[0]?.address || "",
        releasees: selectedReleasees,
        useCommonReleaseeAddress: selectedReleasees.length >= 2,
        commonReleaseeAddress:
          commonAddrFromDoc || selectedReleasees[0]?.address || "",
      };
    });

    setShowRoleModal(false);
    setRoleError("");
  };

  // =========================================================================
  // FORM HANDLERS
  // =========================================================================
  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handlePartyChange = (group, index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev[group]];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, [group]: updated };
    });
  };

  const addParty = (group, commonAddrField) => {
    setFormData((prev) => {
      const currentList = prev[group];
      const syncedCommonAddr =
        currentList.length === 1 &&
        !prev[commonAddrField] &&
        currentList[0].address
          ? currentList[0].address
          : prev[commonAddrField];

      return {
        ...prev,
        [commonAddrField]: syncedCommonAddr,
        [group]: [...currentList, emptyParty()],
      };
    });
  };

  const removeParty = (group, index, commonAddrField) => {
    setFormData((prev) => {
      if (prev[group].length <= 1) return prev;
      const remaining = prev[group].filter((_, i) => i !== index);

      if (
        remaining.length === 1 &&
        !remaining[0].address &&
        prev[commonAddrField]
      ) {
        remaining[0] = { ...remaining[0], address: prev[commonAddrField] };
      }

      return {
        ...prev,
        [group]: remaining,
      };
    });
  };

  const handleContinue = () => {
    localStorage.setItem("currentFlow", "ReleaseDeed");
    localStorage.setItem("releaseDeedForm", JSON.stringify(formData));
    localStorage.setItem("documentForm", JSON.stringify(formData));
    navigate("/upload-document", { state: { flow: "ReleaseDeed" } });
  };

  // Live Summary Calculations
  const hasMultipleReleasors = formData.releasors.length >= 2;
  const totalReleasorShare = formData.releasors.reduce((sum, r) => {
    const num = parseFloat(String(r.share || "").replace(/[^0-9.]/g, ""));
    return sum + (isNaN(num) ? 0 : num);
  }, 0);

  const summaryShareText = hasMultipleReleasors
    ? totalReleasorShare > 0
      ? `${Number(totalReleasorShare.toFixed(2))}%`
      : "—"
    : formData.sharePercentage || "50%";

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
        {/* LEFT NAVIGATION & LIVE SUMMARY RAIL (DESKTOP)             */}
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
                Release Deed
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Complete party, society, and property details to prepare your
                court-ready Release Deed draft.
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

            {/* Live Summary Card */}
            <div className="pt-4 border-t border-white/15 space-y-2">
              <p className="text-[10.5px] uppercase tracking-widest text-white/55">
                Live Summary
              </p>
              <div className="bg-white/[0.07] border border-white/12 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex justify-between text-white/80">
                  <span>Property Type</span>
                  <span className="text-white">{formData.propertyType}</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Releasors</span>
                  <span className="text-white">
                    {formData.releasors.length}
                  </span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Releasees</span>
                  <span className="text-white">
                    {formData.releasees.length}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between text-white">
                  <span>Share Released</span>
                  <span className="text-sky-300">{summaryShareText}</span>
                </div>
              </div>
            </div>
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
                    Generate Release Deed
                  </h1>
                  <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                    Auto-fill purchasers from a previous PDF/DOCX or enter
                    details below.
                  </p>
                </div>

                <div className="shrink-0">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleAutoFillUpload}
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

              {/* ================= SECTION 1: EXECUTION & SHARE ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.05s" }}
              >
                <SectionHeader
                  id="sec-execution"
                  number="1"
                  title="Execution & Share Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <SelectField
                      label="Execution Place"
                      name="executionPlace"
                      value={formData.executionPlace}
                      onChange={handleFieldChange}
                      options={NAVI_MUMBAI_LOCATIONS}
                    />
                    <InputField
                      label="Execution Date"
                      type="date"
                      name="executionDate"
                      value={formData.executionDate}
                      onChange={handleFieldChange}
                      isLegalDate={true}
                    />
                    <InputField
                      label="Releasee Relationship"
                      name="relationship"
                      value={formData.relationship}
                      onChange={handleFieldChange}
                      placeholder="e.g. mother, brother"
                    />
                    {hasMultipleReleasors ? (
                      <InputField
                        label="Total Share (Auto-Summed)"
                        name="totalShareDisplay"
                        value={
                          totalReleasorShare > 0
                            ? `${Number(totalReleasorShare.toFixed(2))}%`
                            : "Enter % per Releasor below"
                        }
                        readOnly={true}
                      />
                    ) : (
                      <InputField
                        label="Undivided Share (%)"
                        name="sharePercentage"
                        value={formData.sharePercentage}
                        onChange={handleFieldChange}
                        placeholder="e.g. 50%"
                      />
                    )}
                  </div>
                </div>
              </section>

              {/* ================= SECTION 2 & 3: RELEASORS & RELEASEES ================= */}
              {[
                {
                  id: "sec-releasors",
                  number: "2",
                  delay: "0.1s",
                  key: "releasors",
                  title: "Releasor Details (Giving Up Share)",
                  singular: "Releasor",
                  plural: "Releasors",
                  useCommonField: "useCommonReleasorAddress",
                  commonAddrField: "commonReleasorAddress",
                  isReleasorGroup: true,
                },
                {
                  id: "sec-releasees",
                  number: "3",
                  delay: "0.15s",
                  key: "releasees",
                  title: "Releasee Details (Receiving Share)",
                  singular: "Releasee",
                  plural: "Releasees",
                  useCommonField: "useCommonReleaseeAddress",
                  commonAddrField: "commonReleaseeAddress",
                  isReleasorGroup: false,
                },
              ].map(
                ({
                  id,
                  number,
                  delay,
                  key,
                  title,
                  singular,
                  plural,
                  useCommonField,
                  commonAddrField,
                  isReleasorGroup,
                }) => {
                  const hasMultiple = formData[key].length >= 2;
                  const useCommon = hasMultiple && formData[useCommonField];

                  return (
                    <section
                      key={key}
                      className="animate-enter"
                      style={{ animationDelay: delay }}
                    >
                      <SectionHeader id={id} number={number} title={title} />
                      <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                        {hasMultiple && (
                          <div className="space-y-2.5 pb-2.5 border-b border-slate-200/70">
                            <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                name={useCommonField}
                                checked={formData[useCommonField]}
                                onChange={handleFieldChange}
                                className="w-4 h-4 accent-[#0B1221] rounded cursor-pointer"
                              />
                              <span>Use Common Address for all {plural}</span>
                            </label>

                            {useCommon && (
                              <InputField
                                label={`Common Address for All ${plural}`}
                                name={commonAddrField}
                                value={formData[commonAddrField]}
                                onChange={handleFieldChange}
                                placeholder={`Enter shared residential address for all ${plural.toLowerCase()}...`}
                              />
                            )}
                          </div>
                        )}

                        {formData[key].map((party, index) => (
                          <div
                            key={`${key}-${index}`}
                            className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                          >
                            <div className="flex justify-between items-center mb-2.5">
                              <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                                {singular} #{index + 1}
                              </span>
                              {formData[key].length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    removeParty(key, index, commonAddrField)
                                  }
                                  className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                >
                                  Remove
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                              <InputField
                                label="Full Legal Name"
                                value={party.name}
                                onChange={(e) =>
                                  handlePartyChange(
                                    key,
                                    index,
                                    "name",
                                    e.target.value,
                                  )
                                }
                                placeholder="e.g. Sunita Sharma"
                                className={
                                  isReleasorGroup && hasMultiple
                                    ? "sm:col-span-4"
                                    : "sm:col-span-5"
                                }
                              />
                              <InputField
                                label="PAN Card No."
                                value={party.pan}
                                onChange={(e) =>
                                  handlePartyChange(
                                    key,
                                    index,
                                    "pan",
                                    e.target.value.toUpperCase(),
                                  )
                                }
                                placeholder="ABCDE1234F"
                                className="sm:col-span-3"
                                inputClassName="uppercase"
                              />
                              <InputField
                                label="Age"
                                type="number"
                                value={party.age}
                                onChange={(e) =>
                                  handlePartyChange(
                                    key,
                                    index,
                                    "age",
                                    e.target.value,
                                  )
                                }
                                placeholder="Yrs"
                                className={
                                  isReleasorGroup && hasMultiple
                                    ? "sm:col-span-1"
                                    : "sm:col-span-2"
                                }
                              />
                              <SelectField
                                label="Gender"
                                value={party.gender}
                                onChange={(e) =>
                                  handlePartyChange(
                                    key,
                                    index,
                                    "gender",
                                    e.target.value,
                                  )
                                }
                                options={["Female", "Male"]}
                                className="sm:col-span-2"
                              />

                              {isReleasorGroup && hasMultiple && (
                                <InputField
                                  label="Share (%)"
                                  value={party.share}
                                  onChange={(e) =>
                                    handlePartyChange(
                                      key,
                                      index,
                                      "share",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="e.g. 25%"
                                  className="sm:col-span-2"
                                />
                              )}

                              {!useCommon && (
                                <InputField
                                  label="Residential Address"
                                  value={party.address}
                                  onChange={(e) =>
                                    handlePartyChange(
                                      key,
                                      index,
                                      "address",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="Enter full residential address..."
                                  className="sm:col-span-12"
                                />
                              )}
                            </div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => addParty(key, commonAddrField)}
                          className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                        >
                          <span>+</span>
                          <span>Add {singular}</span>
                        </button>
                      </div>
                    </section>
                  );
                },
              )}

              {/* ================= SECTION 4: SOCIETY & PROPERTY ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-property"
                  number="4"
                  title="Society, Property & Allottee Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-4">
                  {/* Property Type Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-600 uppercase tracking-wider">
                      Property Type
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {PROPERTY_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              propertyType: type,
                            }))
                          }
                          className={`px-3 py-1 rounded-lg text-xs border transition-all cursor-pointer ${
                            formData.propertyType === type
                              ? "bg-[#0B1221] text-white border-[#0B1221]"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <InputField
                      label="Co-operative Housing Society Name"
                      name="societyName"
                      value={formData.societyName}
                      onChange={handleFieldChange}
                      placeholder="e.g. Sunrise Co-Operative Housing Society Ltd."
                      className="sm:col-span-6"
                    />
                    <InputField
                      label="Society Reg. Date"
                      type="date"
                      name="societyRegDate"
                      value={formData.societyRegDate}
                      onChange={handleFieldChange}
                      isLegalDate={true}
                      className="sm:col-span-3"
                    />
                    <InputField
                      label="Society Reg. No."
                      name="societyRegNo"
                      value={formData.societyRegNo}
                      onChange={handleFieldChange}
                      placeholder="e.g. TNA/HSG/1234"
                      className="sm:col-span-3"
                    />

                    <InputField
                      label={`Full ${formData.propertyType} Address`}
                      name="fullPropertyAddress"
                      value={formData.fullPropertyAddress}
                      onChange={handleFieldChange}
                      placeholder={`e.g. ${formData.propertyType} No. 302, 3rd Floor, A-Wing, Sunrise CHS Ltd., Plot No. 12, Sector 17, Vashi, Navi Mumbai - 400703`}
                      className="sm:col-span-12"
                    />

                    <InputField
                      label="Original Allottee Name"
                      name="originalAllotteeName"
                      value={formData.originalAllotteeName}
                      onChange={handleFieldChange}
                      placeholder="Enter original allottee's full name"
                      className="sm:col-span-8"
                    />
                    <SelectField
                      label="Allottee Gender"
                      name="allotteeGender"
                      value={formData.allotteeGender}
                      onChange={handleFieldChange}
                      options={["Male", "Female"]}
                      className="sm:col-span-4"
                    />
                  </div>

                  {/* Share Certificate Row */}
                  <div className="pt-3 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <InputField
                      label="No. of Shares"
                      name="shareCount"
                      value={formData.shareCount}
                      onChange={handleFieldChange}
                    />
                    <InputField
                      label="Distinctive Share Nos."
                      name="shareDistinctNumbers"
                      value={formData.shareDistinctNumbers}
                      onChange={handleFieldChange}
                      placeholder="e.g. 001 to 005"
                    />
                    <InputField
                      label="Share Certificate No."
                      name="shareCertNo"
                      value={formData.shareCertNo}
                      onChange={handleFieldChange}
                      placeholder="e.g. 102"
                    />
                  </div>

                  {/* Optional Death Details */}
                  <div className="pt-3 border-t border-slate-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <InputField
                      label="Date of Death (Optional)"
                      type="date"
                      name="deathDate"
                      value={formData.deathDate}
                      onChange={handleFieldChange}
                      isLegalDate={true}
                    />
                    <SelectField
                      label="Place of Death (Optional)"
                      name="deathPlace"
                      value={formData.deathPlace}
                      onChange={handleFieldChange}
                      options={NAVI_MUMBAI_LOCATIONS}
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Compact Sticky Bottom Action Bar */}
          <div className="px-4 sm:px-6 lg:px-8 py-3 border-t border-slate-200/80 bg-white shrink-0">
            <div className="w-full flex items-center justify-between gap-3">
              <div className="hidden sm:flex flex-col">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                  Step 1 of 2
                </span>
                <span className="text-xs text-[#0F172A]">
                  Review &amp; Continue
                </span>
              </div>
              <button
                type="button"
                onClick={handleContinue}
                className="btn-premium group w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-800/80 text-[13.5px] text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none"
              >
                <span className="relative z-10">Upload Documents</span>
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

      {/* ========================================================= */}
      {/* ASSIGN RELEASOR / RELEASEE MODAL (FROM PREVIOUS DOC)      */}
      {/* ========================================================= */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 font-questrial">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg text-[#0F172A] tracking-tight">
                  Assign Releasor &amp; Releasee
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Found {extractedPurchasers.length} purchaser
                  {extractedPurchasers.length !== 1 ? "s" : ""} in the previous
                  document. Select each person&apos;s role below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-slim-scroll space-y-3 flex-1">
              {extractedPurchasers.map((person, idx) => {
                const currentRole = partyRoles[idx] || "skip";
                return (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/90 bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-[#0F172A] truncate">
                        {person.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        PAN: {person.pan || "N/A"} · Age: {person.age || "N/A"}{" "}
                        · {person.gender}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {[
                        { value: "releasor", label: "Releasor" },
                        { value: "releasee", label: "Releasee" },
                        { value: "skip", label: "Skip" },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setRoleError("");
                            setPartyRoles((prev) => ({
                              ...prev,
                              [idx]: opt.value,
                            }));
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
                            currentRole === opt.value
                              ? opt.value === "releasor"
                                ? "bg-[#0B1221] text-white border-[#0B1221]"
                                : opt.value === "releasee"
                                  ? "bg-emerald-700 text-white border-emerald-700"
                                  : "bg-slate-600 text-white border-slate-600"
                              : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              {roleError && (
                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {roleError}
                </p>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-white flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="px-4 py-2 rounded-xl text-xs sm:text-[13px] text-slate-600 border border-slate-200 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRoles}
                className="btn-premium px-5 py-2 rounded-xl border border-slate-800/80 text-xs sm:text-[13px] text-white cursor-pointer"
              >
                <span className="relative z-10">
                  Apply &amp; Auto-Fill Form
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ReleaseDeedForm;
