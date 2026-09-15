import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import bgImage from "../assets/pcbg.png"; // Updated to match inspo background
import camBg from "../assets/background.webp";
import {
  leaveAndLicenseTemplate,
  numberToWords,
} from "../templates/leaveAndLicenseTemplate";

// =========================================================================
// REAL AI OCR INTEGRATION (LOCAL DEVELOPMENT)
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
// DATE FORMATTER & BULLETPROOF AUTO DATE ENGINE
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

// =========================================================================
// REUSABLE PREMIUM INPUT COMPONENTS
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
        <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={displayValue || ""}
            readOnly
            placeholder={placeholder || "Select a date..."}
            className="font-poppins w-full h-11 px-4 text-sm border-[0.5px] border-slate-200 bg-white text-slate-800 outline-none rounded-none cursor-pointer focus:border-[#8D81F2] transition-all duration-200 shadow-sm"
          />
          <svg
            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8D81F2] pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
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
        {helperText && (
          <p className="mt-1.5 text-[10px] font-poppins font-medium text-[#8D81F2] tracking-wide uppercase">
            {helperText}
          </p>
        )}
      </div>
    );
  }

  if (type === "textarea") {
    return (
      <div className={className}>
        <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={3}
          className={`font-poppins w-full p-4 text-sm border-[0.5px] text-slate-800 outline-none rounded-none transition-all duration-200 resize-none shadow-sm ${
            readOnly
              ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed font-medium"
              : "bg-white border-slate-200 focus:border-[#8D81F2] hover:border-slate-300"
          }`}
        />
        {helperText && (
          <p className="mt-1.5 text-[10px] font-poppins font-medium text-[#8D81F2] tracking-wide uppercase">
            {helperText}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`font-poppins w-full h-11 px-4 text-sm border-[0.5px] text-slate-800 outline-none rounded-none transition-all duration-200 shadow-sm ${
          readOnly
            ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed font-medium"
            : "bg-white border-slate-200 focus:border-[#8D81F2] hover:border-slate-300"
        }`}
      />
      {helperText && (
        <p className="mt-1.5 text-[10px] font-poppins font-medium text-[#8D81F2] tracking-wide uppercase">
          {helperText}
        </p>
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
    <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="font-poppins w-full h-11 px-4 text-sm border-[0.5px] border-slate-200 bg-white text-slate-800 outline-none rounded-none transition-all duration-200 focus:border-[#8D81F2] hover:border-slate-300 cursor-pointer appearance-none shadow-sm"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 1rem center",
        backgroundSize: "1.2em 1.2em",
        paddingRight: "2.5rem",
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

const SectionHeader = ({ number, title }) => (
  <div className="flex items-center mb-5 animate-on-scroll">
    <div className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center font-medium rounded-none mr-3 text-xs">
      {number}
    </div>
    <h2 className="text-xl sm:text-2xl font-pp-agrandir font-medium text-slate-900 tracking-tight">
      {title}
    </h2>
  </div>
);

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

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  const titleOptions = ["Mr.", "Mrs.", "Shri", "Smt.", "Miss"];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { root: scrollRef.current, rootMargin: "50px", threshold: 0.1 },
    );

    document
      .querySelectorAll(".animate-on-scroll:not(.is-visible)")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [licensors.length, licensees.length]);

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
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');

          /* Font Setup */
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          .font-poppins {
            font-family: 'Poppins', sans-serif;
          }
          .font-pp-agrandir {
            font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif;
          }
          
          .custom-slim-scroll::-webkit-scrollbar {
            width: 6px;
          }
          .custom-slim-scroll::-webkit-scrollbar-track {
            background: transparent;
          }
          .custom-slim-scroll::-webkit-scrollbar-thumb {
            background-color: rgba(203, 213, 225, 0.8);
            border-radius: 0px;
          }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover {
            background-color: rgba(148, 163, 184, 0.9);
          }

          .animate-fade-in {
            animation: fadeIn 0.3s ease-in-out;
          }
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-5px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .animate-on-scroll {
            opacity: 0;
            transform: translateY(40px);
            transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), 
                        transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
          }
          
          .animate-on-scroll.is-visible {
            opacity: 1;
            transform: translateY(0);
          }

          /* CLIP-TYPE ANIMATIONS */
          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type {
            display: block;
            clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
            white-space: normal;
          }
          .type-1 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.6s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards; }
        `}
      </style>

      <div className="fixed inset-0 w-full overflow-hidden font-futura flex bg-slate-50">
        {/* BACKGROUND IMAGE */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* ================= LEFT SIDE: LOGO, TYPEWRITER TEXT & SUBTEXT ================= */}
        <div className="hidden lg:flex absolute left-0 top-0 h-full w-1/2 z-10 flex-col justify-center px-16 xl:px-24">
          <img
            src={logo}
            alt="Logo"
            className="absolute top-12 left-22 h-16 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />

          {/* MAIN HEADLINE */}
          <div className="flex flex-col items-start text-[#0169fe] text-[3.5rem] sm:text-[4.5rem] md:text-[7rem] lg:text-[8.5rem] xl:text-[9.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">DRAFT</span>
            <span className="clip-type type-2">IN</span>
            <span className="clip-type type-3">SECONDS</span>
          </div>
          {/* SUB-HEADLINE */}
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
          {/* MOBILE LOGO HEADER */}
          <div
            className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
            style={gradientStyle}
          >
            <img
              src={logo}
              alt="Logo"
              className="h-14 object-contain brightness-0 invert cursor-pointer"
              onClick={() => navigate("/")}
            />
          </div>

          <div className="w-full flex flex-col px-5 sm:px-10 lg:px-12 max-w-5xl mx-auto lg:pt-10 pb-20 space-y-10">
            {/* Header Title */}
            <div
              className="border-b border-slate-100 pb-6 text-left pt-6 lg:pt-0 animate-on-scroll"
              style={{ transitionDelay: "0.1s" }}
            >
              <div className="inline-block font-poppins bg-[#f8f7ff] text-[#8D81F2] font-medium text-[10px] px-3 py-1.5 mb-3 rounded-none tracking-widest uppercase border-[0.5px] border-[#efedff]">
                Commercial / Residential
              </div>
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Leave & License Agreement
              </h1>
              <p className="font-poppins text-slate-500 text-sm font-light">
                Fill in the exact details required to legally draft the Leave
                and License agreement.
              </p>
            </div>

            {/* ================= 1. EXECUTION DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="1" title="Execution Details" />

              <div className="grid md:grid-cols-2 gap-4 p-5 md:p-6 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <SelectField
                  label="PLACE OF AGREEMENT"
                  name="place"
                  value={execution.place}
                  onChange={(e) =>
                    setExecution({ ...execution, place: e.target.value })
                  }
                  options={executionPlaces}
                  placeholder="Select Execution Place"
                />
                <InputField
                  label="DATE OF AGREEMENT"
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

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= 2. LICENSOR DETAILS (SELLERS / OWNERS) ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="2" title="Licensor Details (Owner)" />

              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
                <InputField
                  label="COMMON ADDRESS FOR ALL LICENSORS"
                  type="textarea"
                  name="licensorsAddress"
                  value={licensorsAddress}
                  onChange={(e) => setLicensorsAddress(e.target.value)}
                  placeholder="Enter the shared residential address here..."
                />
              </div>

              <div className="space-y-4">
                {licensors.map((licensor, index) => (
                  <div
                    key={`licensor-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        LICENSOR #{index + 1}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex gap-1.5">
                          {/* PC File Upload Button */}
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
                              className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-[#efedff] hover:bg-[#8D81F2] hover:text-white transition-all whitespace-nowrap rounded-none"
                              disabled={
                                isUploading.type === "licensor" &&
                                isUploading.index === index
                              }
                            >
                              {isUploading.type === "licensor" &&
                              isUploading.index === index ? (
                                <>
                                  <svg
                                    className="animate-spin h-3.5 w-3.5"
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
                                  Extracting...
                                </>
                              ) : (
                                <>
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.5"
                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                    ></path>
                                  </svg>
                                  Upload
                                </>
                              )}
                            </button>
                          </div>

                          {/* PC Custom Camera Modal Button */}
                          <button
                            type="button"
                            onClick={() => openCamera(index, "licensor")}
                            className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-slate-200 hover:bg-slate-100 transition-all whitespace-nowrap rounded-none"
                            disabled={
                              isUploading.type === "licensor" &&
                              isUploading.index === index
                            }
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                              ></path>
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                              ></path>
                            </svg>
                            Camera
                          </button>
                        </div>

                        {licensors.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeField(index, licensors, setLicensors)
                            }
                            className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors ml-2"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                      <SelectField
                        label="TITLE"
                        name="title"
                        value={licensor.title}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensors, setLicensors)
                        }
                        options={titleOptions}
                        className="sm:col-span-3"
                      />
                      <InputField
                        label="FULL LEGAL NAME"
                        name="fullName"
                        value={licensor.fullName}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensors, setLicensors)
                        }
                        placeholder="e.g. John Doe"
                        className="sm:col-span-9"
                      />
                      <InputField
                        label="AGE"
                        type="number"
                        name="age"
                        value={licensor.age}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensors, setLicensors)
                        }
                        placeholder="Years"
                        className="sm:col-span-4"
                      />
                      <InputField
                        label="PAN CARD NO."
                        name="panCard"
                        value={licensor.panCard}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensors, setLicensors)
                        }
                        placeholder="ABCDE1234F"
                        className="sm:col-span-8 uppercase"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() =>
                  addField(licensors, setLicensors, {
                    title: "Mr.",
                    fullName: "",
                    age: "",
                    panCard: "",
                  })
                }
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER LICENSOR
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= 3. LICENSEE DETAILS (TENANTS / PURCHASERS) ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="3" title="Licensee Details (Tenant)" />

              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
                <InputField
                  label="COMMON ADDRESS FOR ALL LICENSEES"
                  type="textarea"
                  name="licenseesAddress"
                  value={licenseesAddress}
                  onChange={(e) => setLicenseesAddress(e.target.value)}
                  placeholder="Enter the shared residential address here..."
                />
              </div>

              <div className="space-y-4">
                {licensees.map((licensee, index) => (
                  <div
                    key={`licensee-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        LICENSEE #{index + 1}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex gap-1.5">
                          {/* PC File Upload Button */}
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
                              className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-[#efedff] hover:bg-[#8D81F2] hover:text-white transition-all whitespace-nowrap rounded-none"
                              disabled={
                                isUploading.type === "licensee" &&
                                isUploading.index === index
                              }
                            >
                              {isUploading.type === "licensee" &&
                              isUploading.index === index ? (
                                <>
                                  <svg
                                    className="animate-spin h-3.5 w-3.5"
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
                                  Extracting...
                                </>
                              ) : (
                                <>
                                  <svg
                                    className="w-3.5 h-3.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.5"
                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                    ></path>
                                  </svg>
                                  Upload
                                </>
                              )}
                            </button>
                          </div>

                          {/* PC Custom Camera Modal Button */}
                          <button
                            type="button"
                            onClick={() => openCamera(index, "licensee")}
                            className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-slate-200 hover:bg-slate-100 transition-all whitespace-nowrap rounded-none"
                            disabled={
                              isUploading.type === "licensee" &&
                              isUploading.index === index
                            }
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                              ></path>
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.5"
                                d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                              ></path>
                            </svg>
                            Camera
                          </button>
                        </div>

                        {licensees.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              removeField(index, licensees, setLicensees)
                            }
                            className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors ml-2"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4">
                      <SelectField
                        label="TITLE"
                        name="title"
                        value={licensee.title}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensees, setLicensees)
                        }
                        options={titleOptions}
                        className="sm:col-span-3"
                      />
                      <InputField
                        label="FULL LEGAL NAME"
                        name="fullName"
                        value={licensee.fullName}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensees, setLicensees)
                        }
                        placeholder="e.g. Sumit Gharal"
                        className="sm:col-span-9"
                      />
                      <InputField
                        label="AGE"
                        type="number"
                        name="age"
                        value={licensee.age}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensees, setLicensees)
                        }
                        placeholder="Years"
                        className="sm:col-span-4"
                      />
                      <InputField
                        label="PAN CARD NO."
                        name="panCard"
                        value={licensee.panCard}
                        onChange={(e) =>
                          handleArrayChange(index, e, licensees, setLicensees)
                        }
                        placeholder="ABCDE1234F"
                        className="sm:col-span-8 uppercase"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() =>
                  addField(licensees, setLicensees, {
                    title: "Mr.",
                    fullName: "",
                    age: "",
                    panCard: "",
                  })
                }
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mt-6 w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER LICENSEE
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= 4. PROPERTY & TERMS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader
                number="4"
                title="Property Information & Duration"
              />
              <div className="p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none space-y-4">
                <InputField
                  label="FULL PROPERTY ADDRESS (PREMISES)"
                  type="textarea"
                  name="address"
                  value={property.address}
                  onChange={(e) =>
                    setProperty({ ...property, address: e.target.value })
                  }
                  placeholder="e.g. Apartment No. SS-III/272, Ground Plus Three Floor, Sector-16..."
                />
                <div className="grid md:grid-cols-3 gap-4 md:gap-5">
                  <SelectField
                    label="PURPOSE OF USE"
                    name="purpose"
                    value={property.purpose}
                    onChange={(e) =>
                      setProperty({ ...property, purpose: e.target.value })
                    }
                    options={["Commercial", "Residential"]}
                  />
                  <InputField
                    label="DURATION (MONTHS)"
                    type="number"
                    name="durationMonths"
                    value={terms.durationMonths}
                    onChange={handleDurationChange}
                    placeholder="e.g. 11"
                  />
                  <InputField
                    label="START DATE"
                    type="date"
                    name="startDate"
                    value={terms.startDate}
                    onChange={handleStartDateChange}
                    dateDisplayFormat="legal"
                  />
                </div>
                <div className="pt-2">
                  <InputField
                    label="CALCULATED END DATE (AUTOMATIC)"
                    type="date"
                    name="endDate"
                    value={terms.endDate}
                    readOnly={true}
                    dateDisplayFormat="legal"
                  />
                </div>
              </div>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= 5. FINANCIALS & DEPOSIT ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="5" title="Financials & Security Deposit" />
              <div className="p-5 md:p-6 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none space-y-4">
                <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                  <InputField
                    label="MONTHLY RENT AMOUNT (₹)"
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
                    label="RENT DUE DATE"
                    name="rentDueDate"
                    value={terms.rentDueDate}
                    onChange={(e) =>
                      setTerms({ ...terms, rentDueDate: e.target.value })
                    }
                    placeholder="e.g. 5th of each month"
                  />
                  <InputField
                    label="SECURITY DEPOSIT AMOUNT (₹)"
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
                    label="DEPOSIT PAYMENT MODE"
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
                    label="DEPOSIT PAYMENT DATE"
                    type="date"
                    name="depositDate"
                    value={terms.depositDate}
                    onChange={(e) =>
                      setTerms({ ...terms, depositDate: e.target.value })
                    }
                    dateDisplayFormat="legal"
                    className="md:col-span-2"
                  />
                </div>
              </div>
            </section>

            {/* ================= FOOTER ================= */}
            <div className="flex flex-col sm:flex-row items-center justify-between mt-10 pt-6 border-t border-slate-100 gap-4 animate-on-scroll">
              <div className="flex-col w-full sm:w-auto text-center sm:text-left hidden sm:flex">
                <span className="font-poppins text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                  Step 1 of 2
                </span>
                <span className="font-poppins text-xs font-medium text-slate-800 uppercase tracking-wide">
                  Review & Continue
                </span>
              </div>
              <button
                onClick={handleContinue}
                style={gradientStyle}
                className="font-pp-agrandir w-full sm:w-auto text-white px-8 py-3 md:py-4 text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] transition-all rounded-none uppercase tracking-wide flex justify-center items-center gap-2"
              >
                GENERATE DOCUMENT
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

      {/* ========================================================================= */}
      {/* COMPACT, STACKED CAMERA MODAL (PAN CARD RATIO) */}
      {/* ========================================================================= */}
      {cameraState.isOpen && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center sm:justify-start p-4 sm:p-8 md:pl-16 lg:pl-24 animate-fade-in"
          style={{
            backgroundImage: `url(${camBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 pointer-events-none bg-black/40 backdrop-blur-sm"></div>
          <div className="w-full max-w-sm flex flex-col relative z-10 rounded-none p-6">
            <div className="text-center sm:text-left mb-6">
              <h3 className="font-pp-agrandir text-3xl font-medium text-white tracking-tight">
                Scan PAN Card
              </h3>
              <p className="font-poppins text-xs text-white/80 mt-2 uppercase tracking-widest font-medium">
                Align card inside the frame
              </p>
            </div>
            <div className="w-full bg-black relative flex items-center justify-center aspect-8/5 overflow-hidden mb-6 border-[0.5px] border-white/20 shadow-2xl">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              ></video>
              <div className="absolute inset-4 pointer-events-none border-2 border-[#8D81F2] shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] z-20"></div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full">
              <button
                onClick={capturePhoto}
                style={gradientStyle}
                className="font-poppins w-full sm:flex-1 flex items-center justify-center gap-3 px-6 py-4 text-white text-[10px] font-medium uppercase tracking-widest rounded-none hover:opacity-90 transition-all shadow-lg active:scale-[0.98]"
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  ></path>
                  <circle cx="12" cy="13" r="3" strokeWidth="1.5"></circle>
                </svg>
                CAPTURE IMAGE
              </button>
              <button
                onClick={closeCamera}
                className="font-poppins w-full sm:w-auto px-6 py-4 bg-white/10 hover:bg-white/20 text-white text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-white/20 transition-all rounded-none flex items-center justify-center gap-2 backdrop-blur-md"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                CANCEL
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
      )}
    </>
  );
}
