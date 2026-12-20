import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import whiteLogo from "../assets/wlogo.png";
import bgImage from "../assets/pcbg.png";
import camBg from "../assets/background.webp";
import {
  leaveAndLicenseTemplate,
  numberToWords,
} from "../templates/leaveAndLicenseTemplate";

// =========================================================================
// REAL AI OCR INTEGRATION
// =========================================================================
const extractPanDataWithAI = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  try {
    const response = await fetch(
      "https://draftonaut.onrender.com/extract-pan",
      {
        method: "POST",
        body: formData,
      },
    );

    if (!response.ok) {
      throw new Error(`Server Error: ${response.status}`);
    }

    const apiData = await response.json();
    console.log("Success! Data received from API:", apiData);

    return {
      fullName: apiData.extractedName || "",
      dob: apiData.dateOfBirth || "",
      panNumber: apiData.panNumber || "",
      gender: apiData.gender || "",
    };
  } catch (error) {
    console.error("AI Extraction Error:", error);
    throw error;
  }
};

const calculateAgeFromDOB = (dobString) => {
  if (!dobString) return "";
  const parts = dobString.split("/");
  if (parts.length !== 3) return "";
  const birthDate = new Date(parts[2], parts[1] - 1, parts[0]);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age.toString();
};

const guessTitleFromGender = (gender) => {
  if (!gender) return "Mr.";
  const g = gender.toUpperCase();
  if (g === "MALE" || g === "M") return "Mr.";
  if (g === "FEMALE" || g === "F") return "Mrs.";
  return "Mr.";
};

// =========================================================================
// DATE FORMATTER & AUTO DATE ENGINE
// =========================================================================
const formatLegalDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return dateString;

  const dateObj = new Date(year, parseInt(month) - 1, day);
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

const calculateEndDate = (startDateStr, monthsCount) => {
  if (!startDateStr || !monthsCount) return "";
  const monthsToAdd = parseInt(monthsCount, 10);
  if (isNaN(monthsToAdd) || monthsToAdd <= 0) return "";

  const [year, month, day] = startDateStr.split("-").map(Number);
  const targetDate = new Date(year, month - 1 + monthsToAdd, day);
  const expectedMonth = (month - 1 + monthsToAdd) % 12;

  if (targetDate.getMonth() !== expectedMonth) {
    targetDate.setDate(0);
  }

  targetDate.setDate(targetDate.getDate() - 1);

  const y = targetDate.getFullYear();
  const m = String(targetDate.getMonth() + 1).padStart(2, "0");
  const d = String(targetDate.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
};

const formatINR = (num) => {
  if (!num && num !== 0) return "₹0";
  return `₹${Number(num).toLocaleString("en-IN")}`;
};

// =========================================================================
// REUSABLE FORM PRIMITIVES
// =========================================================================
const InputField = ({
  label,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  className = "",
  readOnly = false,
  dateDisplayFormat = "standard",
  helperText = "",
}) => {
  if (type === "date" && dateDisplayFormat === "legal") {
    const displayValue = formatLegalDate(value);
    return (
      <div className={className}>
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={displayValue || ""}
            readOnly
            placeholder={placeholder || "Select a date..."}
            className={`font-questrial w-full pl-3 pr-9 py-2 rounded-lg text-[13.5px] border outline-none transition-all placeholder:text-slate-400 ${
              readOnly
                ? "bg-slate-100/80 border-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-white border-slate-200/90 text-[#0F172A] cursor-pointer focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10"
            }`}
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
          {!readOnly && (
            <input
              type="date"
              name={name}
              value={value || ""}
              onChange={onChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          )}
        </div>
        {helperText && (
          <p className="mt-1 text-[11px] text-slate-500">{helperText}</p>
        )}
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div className={className}>
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <textarea
          name={name}
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={3}
          className={`font-questrial w-full px-3 py-2 rounded-lg text-[13.5px] border outline-none transition-all resize-none placeholder:text-slate-400 ${
            readOnly
              ? "bg-slate-100/80 border-slate-200 text-slate-500 cursor-not-allowed"
              : "bg-white border-slate-200/90 text-[#0F172A] focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10"
          }`}
        />
        {helperText && (
          <p className="mt-1 text-[11px] text-slate-500">{helperText}</p>
        )}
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
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`font-questrial w-full px-3 py-2 rounded-lg text-[13.5px] border outline-none transition-all placeholder:text-slate-400 ${
          readOnly
            ? "bg-slate-100/80 border-slate-200 text-slate-500 cursor-not-allowed"
            : "bg-white border-slate-200/90 text-[#0F172A] focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10"
        }`}
      />
      {helperText && (
        <p className="mt-1 text-[11px] text-emerald-700">{helperText}</p>
      )}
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
  placeholder = "Select",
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
      <option value="" disabled>
        {placeholder}
      </option>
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
  { id: "sec-execution", number: "1", label: "Execution Details" },
  { id: "sec-licensors", number: "2", label: "Licensor(s) / Owner" },
  { id: "sec-licensees", number: "3", label: "Licensee(s) / Tenant" },
  { id: "sec-property", number: "4", label: "Property & Duration" },
  { id: "sec-financials", number: "5", label: "Financials & Deposit" },
];

// =========================================================================
// MAIN LEAVE AND LICENSE COMPONENT
// =========================================================================
export default function LeaveAndLicense() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const todayISO = new Date().toISOString().split("T")[0];
  const initialEndDate = calculateEndDate(todayISO, 11);

  const executionPlaces = [
    "Vashi, Navi Mumbai",
    "Nerul, Navi Mumbai",
    "Seawoods, Navi Mumbai",
    "CBD Belapur, Navi Mumbai",
    "Kharghar, Navi Mumbai",
    "Sanpada, Navi Mumbai",
    "Juinagar, Navi Mumbai",
    "Kopar Khairane, Navi Mumbai",
    "Ghansoli, Navi Mumbai",
    "Airoli, Navi Mumbai",
    "Rabale, Navi Mumbai",
    "Mahape, Navi Mumbai",
    "Turbhe, Navi Mumbai",
    "Kamothe, Navi Mumbai",
    "Kalamboli, Navi Mumbai",
  ];

  // --- Form States ---
  const [isUploading, setIsUploading] = useState({ type: null, index: null });
  const [execution, setExecution] = useState({ place: "", date: todayISO });

  const [licensorsAddress, setLicensorsAddress] = useState("");
  const [licensors, setLicensors] = useState([
    { title: "Mr.", fullName: "", age: "", panCard: "" },
  ]);

  const [licenseesAddress, setLicenseesAddress] = useState("");
  const [licensees, setLicensees] = useState([
    { title: "Mr.", fullName: "", age: "", panCard: "" },
  ]);

  const [property, setProperty] = useState({
    address: "",
    purpose: "Commercial",
  });

  const [terms, setTerms] = useState({
    durationMonths: "11",
    startDate: todayISO,
    endDate: initialEndDate,
    monthlyRent: "",
    rentDueDate: "5th",
    securityDeposit: "",
    depositDate: todayISO,
    depositMode: "Online Transfer",
  });

  // --- Camera States ---
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraState, setCameraState] = useState({
    isOpen: false,
    type: null,
    index: null,
    stream: null,
  });

  const titleOptions = ["Mr.", "Mrs.", "Shri", "Smt.", "Miss"];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // =========================================================================
  // CAMERA & UPLOAD HANDLERS
  // =========================================================================
  useEffect(() => {
    return () => {
      if (cameraState.stream) {
        cameraState.stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraState.stream]);

  useEffect(() => {
    if (cameraState.isOpen && videoRef.current && cameraState.stream) {
      videoRef.current.srcObject = cameraState.stream;
    }
  }, [cameraState.isOpen, cameraState.stream]);

  const openCamera = async (index, type) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setCameraState({ isOpen: true, type, index, stream });
    } catch (err) {
      console.error("Camera access error:", err);
      alert(
        "Could not access the camera. Please ensure you have granted permission in your browser.",
      );
    }
  };

  const closeCamera = () => {
    if (cameraState.stream) {
      cameraState.stream.getTracks().forEach((track) => track.stop());
    }
    setCameraState({ isOpen: false, type: null, index: null, stream: null });
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            alert("Failed to capture image.");
            return;
          }
          const file = new File([blob], "webcam-capture.jpg", {
            type: "image/jpeg",
          });

          processExtractedPanData(file, cameraState.index, cameraState.type);
          closeCamera();
        },
        "image/jpeg",
        0.95,
      );
    }
  };

  const processExtractedPanData = async (file, index, type) => {
    if (!file) return;
    setIsUploading({ type, index });

    try {
      const extractedData = await extractPanDataWithAI(file);
      const calculatedAge = calculateAgeFromDOB(extractedData.dob);
      const guessedTitle = guessTitleFromGender(extractedData.gender);

      if (type === "licensor") {
        const updatedLicensors = [...licensors];
        updatedLicensors[index] = {
          ...updatedLicensors[index],
          title: guessedTitle || updatedLicensors[index].title,
          fullName: extractedData.fullName || updatedLicensors[index].fullName,
          age: calculatedAge || updatedLicensors[index].age,
          panCard: extractedData.panNumber || updatedLicensors[index].panCard,
        };
        setLicensors(updatedLicensors);
      } else {
        const updatedLicensees = [...licensees];
        updatedLicensees[index] = {
          ...updatedLicensees[index],
          title: guessedTitle || updatedLicensees[index].title,
          fullName: extractedData.fullName || updatedLicensees[index].fullName,
          age: calculatedAge || updatedLicensees[index].age,
          panCard: extractedData.panNumber || updatedLicensees[index].panCard,
        };
        setLicensees(updatedLicensees);
      }
    } catch (error) {
      console.error("OCR Extraction failed:", error);
      alert(
        "Failed to extract details from the provided PAN card. Please check your API.",
      );
    } finally {
      setIsUploading({ type: null, index: null });
    }
  };

  const handlePanUpload = (event, index, type) => {
    const file = event.target.files[0];
    processExtractedPanData(file, index, type);
    event.target.value = null;
  };

  // =========================================================================
  // STANDARD FORM HANDLERS
  // =========================================================================
  const handleArrayChange = (index, e, state, setState) => {
    const updatedArray = state.map((item, i) =>
      i === index ? { ...item, [e.target.name]: e.target.value } : item,
    );
    setState(updatedArray);
  };

  const addField = (state, setState, defaultObject) =>
    setState([...state, defaultObject]);

  const removeField = (index, state, setState) =>
    setState(state.filter((_, i) => i !== index));

  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    const newEnd = calculateEndDate(newStart, terms.durationMonths);
    setTerms({ ...terms, startDate: newStart, endDate: newEnd });
  };

  const handleDurationChange = (e) => {
    const newDuration = e.target.value;
    const newEnd = calculateEndDate(terms.startDate, newDuration);
    setTerms({ ...terms, durationMonths: newDuration, endDate: newEnd });
  };

  const handleContinue = () => {
    if (!execution.place) {
      alert("Please select a Place of Agreement before continuing.");
      return;
    }

    const finalData = {
      execution,
      licensors,
      licensorsAddress,
      licensees,
      licenseesAddress,
      property,
      terms,
    };

    const generatedHTML = leaveAndLicenseTemplate(finalData);

    const documentsArray = [
      {
        title: "Leave & License Agreement",
        html: generatedHTML,
      },
    ];

    localStorage.setItem("generatedDocuments", JSON.stringify(documentsArray));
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
                Leave &amp; License
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Scan PAN cards or enter owner, tenant, and rent terms to draft
                your agreement.
              </p>
            </div>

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

            {/* Live Terms Summary */}
            <div className="pt-4 border-t border-white/15 space-y-2">
              <p className="text-[10.5px] uppercase tracking-widest text-white/55">
                Agreement Summary
              </p>
              <div className="bg-white/[0.07] border border-white/12 rounded-xl p-3.5 space-y-2 text-xs">
                <div className="flex justify-between text-white/80">
                  <span>Purpose</span>
                  <span className="text-white">{property.purpose}</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Duration</span>
                  <span className="text-white">
                    {terms.durationMonths || 0} Months
                  </span>
                </div>
                {terms.monthlyRent && (
                  <div className="flex justify-between text-white/80">
                    <span>Monthly Rent</span>
                    <span className="text-white">
                      {formatINR(terms.monthlyRent)}
                    </span>
                  </div>
                )}
                {terms.securityDeposit && (
                  <div className="pt-2 border-t border-white/10 flex justify-between text-sky-200">
                    <span>Deposit</span>
                    <span>{formatINR(terms.securityDeposit)}</span>
                  </div>
                )}
              </div>
            </div>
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
              {/* Top Heading */}
              <div className="pb-4 border-b border-slate-100 animate-enter">
                <h1 className="text-xl sm:text-2xl text-[#0F172A] tracking-tight">
                  Leave &amp; License Agreement
                </h1>
                <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                  Fill in the exact details required to legally draft your
                  Commercial or Residential Leave and License agreement.
                </p>
              </div>

              {/* ================= 1. EXECUTION DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.04s" }}
              >
                <SectionHeader
                  id="sec-execution"
                  number="1"
                  title="Execution Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SelectField
                    label="Place of Agreement"
                    name="place"
                    value={execution.place}
                    onChange={(e) =>
                      setExecution({ ...execution, place: e.target.value })
                    }
                    options={executionPlaces}
                    placeholder="Select Execution Place"
                  />
                  <InputField
                    label="Date of Agreement"
                    type="date"
                    name="date"
                    value={execution.date}
                    onChange={(e) =>
                      setExecution({ ...execution, date: e.target.value })
                    }
                    dateDisplayFormat="legal"
                  />
                </div>
              </section>

              {/* ================= 2. LICENSOR DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.08s" }}
              >
                <SectionHeader
                  id="sec-licensors"
                  number="2"
                  title="Licensor Details (Owner)"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Licensors"
                    type="textarea"
                    name="licensorsAddress"
                    value={licensorsAddress}
                    onChange={(e) => setLicensorsAddress(e.target.value)}
                    placeholder="Enter the shared residential address here..."
                  />

                  {licensors.map((licensor, index) => (
                    <div
                      key={`licensor-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Licensor #{index + 1}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <div className="relative inline-block overflow-hidden">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handlePanUpload(e, index, "licensor")
                              }
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              title="Upload PAN Card Image"
                            />
                            <button
                              type="button"
                              disabled={
                                isUploading.type === "licensor" &&
                                isUploading.index === index
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-[#0B1221] text-[11px] border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                            >
                              {isUploading.type === "licensor" &&
                              isUploading.index === index ? (
                                <>
                                  <span className="w-3 h-3 border-2 border-[#0B1221] border-t-transparent rounded-full animate-spin" />
                                  <span>Extracting...</span>
                                </>
                              ) : (
                                <>
                                  <svg
                                    className="w-3.5 h-3.5 text-slate-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.7"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                    />
                                  </svg>
                                  <span>Upload PAN</span>
                                </>
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => openCamera(index, "licensor")}
                            disabled={
                              isUploading.type === "licensor" &&
                              isUploading.index === index
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] border border-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            <svg
                              className="w-3.5 h-3.5 text-slate-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              strokeWidth="1.7"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <span>Camera</span>
                          </button>

                          {licensors.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeField(index, licensors, setLicensors)
                              }
                              className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer ml-1"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <SelectField
                          label="Title"
                          name="title"
                          value={licensor.title}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensors, setLicensors)
                          }
                          options={titleOptions}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={licensor.fullName}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensors, setLicensors)
                          }
                          placeholder="e.g. Rajesh Sharma"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          type="number"
                          name="age"
                          value={licensor.age}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensors, setLicensors)
                          }
                          placeholder="Years"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={licensor.panCard}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensors, setLicensors)
                          }
                          placeholder="ABCDE1234F"
                          className="sm:col-span-3 uppercase"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      addField(licensors, setLicensors, {
                        title: "Mr.",
                        fullName: "",
                        age: "",
                        panCard: "",
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Licensor</span>
                  </button>
                </div>
              </section>

              {/* ================= 3. LICENSEE DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.12s" }}
              >
                <SectionHeader
                  id="sec-licensees"
                  number="3"
                  title="Licensee Details (Tenant)"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Licensees"
                    type="textarea"
                    name="licenseesAddress"
                    value={licenseesAddress}
                    onChange={(e) => setLicenseesAddress(e.target.value)}
                    placeholder="Enter the shared residential address here..."
                  />

                  {licensees.map((licensee, index) => (
                    <div
                      key={`licensee-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Licensee #{index + 1}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <div className="relative inline-block overflow-hidden">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handlePanUpload(e, index, "licensee")
                              }
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              title="Upload PAN Card Image"
                            />
                            <button
                              type="button"
                              disabled={
                                isUploading.type === "licensee" &&
                                isUploading.index === index
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-[#0B1221] text-[11px] border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                            >
                              {isUploading.type === "licensee" &&
                              isUploading.index === index ? (
                                <>
                                  <span className="w-3 h-3 border-2 border-[#0B1221] border-t-transparent rounded-full animate-spin" />
                                  <span>Extracting...</span>
                                </>
                              ) : (
                                <>
                                  <svg
                                    className="w-3.5 h-3.5 text-slate-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    strokeWidth="1.7"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                    />
                                  </svg>
                                  <span>Upload PAN</span>
                                </>
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => openCamera(index, "licensee")}
                            disabled={
                              isUploading.type === "licensee" &&
                              isUploading.index === index
                            }
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 text-[11px] border border-slate-200 rounded-lg transition-colors cursor-pointer"
                          >
                            <svg
                              className="w-3.5 h-3.5 text-slate-600"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              strokeWidth="1.7"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                            </svg>
                            <span>Camera</span>
                          </button>

                          {licensees.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeField(index, licensees, setLicensees)
                              }
                              className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer ml-1"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <SelectField
                          label="Title"
                          name="title"
                          value={licensee.title}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensees, setLicensees)
                          }
                          options={titleOptions}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={licensee.fullName}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensees, setLicensees)
                          }
                          placeholder="e.g. Sumit Gharal"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          type="number"
                          name="age"
                          value={licensee.age}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensees, setLicensees)
                          }
                          placeholder="Years"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={licensee.panCard}
                          onChange={(e) =>
                            handleArrayChange(index, e, licensees, setLicensees)
                          }
                          placeholder="ABCDE1234F"
                          className="sm:col-span-3 uppercase"
                        />
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      addField(licensees, setLicensees, {
                        title: "Mr.",
                        fullName: "",
                        age: "",
                        panCard: "",
                      })
                    }
                    className="inline-flex items-center gap-1.5 text-xs text-[#0B1221] bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
                  >
                    <span>+</span>
                    <span>Add Licensee</span>
                  </button>
                </div>
              </section>

              {/* ================= 4. PROPERTY & TERMS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.16s" }}
              >
                <SectionHeader
                  id="sec-property"
                  number="4"
                  title="Property Information & Duration"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Full Property Address (Premises)"
                    type="textarea"
                    name="address"
                    value={property.address}
                    onChange={(e) =>
                      setProperty({ ...property, address: e.target.value })
                    }
                    placeholder="e.g. Apartment No. SS-III/272, Ground Plus Three Floor, Sector-16..."
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <SelectField
                      label="Purpose of Use"
                      name="purpose"
                      value={property.purpose}
                      onChange={(e) =>
                        setProperty({ ...property, purpose: e.target.value })
                      }
                      options={["Commercial", "Residential"]}
                    />
                    <InputField
                      label="Duration (Months)"
                      type="number"
                      name="durationMonths"
                      value={terms.durationMonths}
                      onChange={handleDurationChange}
                      placeholder="e.g. 11"
                    />
                    <InputField
                      label="Start Date"
                      type="date"
                      name="startDate"
                      value={terms.startDate}
                      onChange={handleStartDateChange}
                      dateDisplayFormat="legal"
                    />
                    <InputField
                      label="End Date (Auto)"
                      type="date"
                      name="endDate"
                      value={terms.endDate}
                      readOnly={true}
                      dateDisplayFormat="legal"
                    />
                  </div>
                </div>
              </section>

              {/* ================= 5. FINANCIALS & DEPOSIT ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-financials"
                  number="5"
                  title="Financials & Security Deposit"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <InputField
                    label="Monthly Rent Amount (₹)"
                    type="number"
                    name="monthlyRent"
                    value={terms.monthlyRent}
                    onChange={(e) =>
                      setTerms({ ...terms, monthlyRent: e.target.value })
                    }
                    placeholder="e.g. 8000"
                    helperText={
                      terms.monthlyRent ? numberToWords(terms.monthlyRent) : ""
                    }
                  />
                  <InputField
                    label="Rent Due Date"
                    name="rentDueDate"
                    value={terms.rentDueDate}
                    onChange={(e) =>
                      setTerms({ ...terms, rentDueDate: e.target.value })
                    }
                    placeholder="e.g. 5th of each month"
                  />
                  <InputField
                    label="Security Deposit Amount (₹)"
                    type="number"
                    name="securityDeposit"
                    value={terms.securityDeposit}
                    onChange={(e) =>
                      setTerms({ ...terms, securityDeposit: e.target.value })
                    }
                    placeholder="e.g. 25000"
                    helperText={
                      terms.securityDeposit
                        ? numberToWords(terms.securityDeposit)
                        : ""
                    }
                  />
                  <SelectField
                    label="Deposit Payment Mode"
                    name="depositMode"
                    value={terms.depositMode}
                    onChange={(e) =>
                      setTerms({ ...terms, depositMode: e.target.value })
                    }
                    options={[
                      "Cash",
                      "Cheque",
                      "Online Transfer",
                      "Demand Draft",
                      "RTGS / NEFT",
                    ]}
                  />
                  <InputField
                    label="Deposit Payment Date"
                    type="date"
                    name="depositDate"
                    value={terms.depositDate}
                    onChange={(e) =>
                      setTerms({ ...terms, depositDate: e.target.value })
                    }
                    dateDisplayFormat="legal"
                    className="sm:col-span-2"
                  />
                </div>
              </section>
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="px-4 sm:px-6 lg:px-8 py-3 border-t border-slate-200/80 bg-white shrink-0">
            <div className="w-full flex items-center justify-between gap-3">
              <div className="hidden sm:flex flex-col">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                  Step 1 of 2
                </span>
                <span className="text-xs text-[#0F172A]">
                  Review &amp; Generate
                </span>
              </div>
              <button
                type="button"
                onClick={handleContinue}
                className="btn-premium group w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-800/80 text-[13.5px] text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none"
              >
                <span className="relative z-10">Generate Document</span>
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

      {/* ========================================================================= */}
      {/* CAMERA MODAL (PAN CARD RATIO)                                             */}
      {/* ========================================================================= */}
      {cameraState.isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-enter font-questrial"
          style={{
            backgroundImage: `url(${camBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 pointer-events-none bg-black/65 backdrop-blur-md" />
          <div className="w-full max-w-md flex flex-col relative z-10 bg-[#0B1221]/90 border border-white/15 rounded-2xl p-6 shadow-2xl">
            <div className="mb-4">
              <h3 className="text-xl text-white tracking-tight">
                Scan PAN Card
              </h3>
              <p className="text-xs text-white/65 mt-0.5">
                Align the card clearly inside the frame
              </p>
            </div>
            <div className="w-full bg-black relative flex items-center justify-center aspect-8/5 overflow-hidden mb-5 rounded-xl border border-white/15">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-3.5 pointer-events-none border-2 border-white/80 rounded-lg shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] z-20" />
            </div>
            <div className="flex items-center gap-3 w-full">
              <button
                type="button"
                onClick={capturePhoto}
                className="btn-premium flex-1 flex items-center justify-center gap-2 px-5 py-2.5 text-white text-xs uppercase tracking-wider rounded-xl border border-white/15 cursor-pointer"
              >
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
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <circle cx="12" cy="13" r="3" />
                </svg>
                <span>Capture</span>
              </button>
              <button
                type="button"
                onClick={closeCamera}
                className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs uppercase tracking-wider border border-white/15 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </>
  );
}
