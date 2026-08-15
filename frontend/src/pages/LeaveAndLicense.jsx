import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";
import bgImage from "../assets/formbg.webp";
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

// Advanced Engine: Handles Leap Years, 30/31 days, and exact legal -1 day end cycles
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
        <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={displayValue || ""}
            readOnly
            placeholder={placeholder || "Select a date..."}
            className="w-full h-11 px-4 text-sm border border-slate-200 bg-slate-50 text-slate-800 outline-none rounded-none cursor-pointer focus:bg-white focus:border-[#8D81F2] transition-all duration-200"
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
              strokeWidth={2}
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

  if (type === "textarea") {
    return (
      <div className={className}>
        <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
          {label}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          rows={3}
          className={`w-full p-4 text-sm border border-slate-200 bg-slate-50 text-slate-800 outline-none rounded-none transition-all duration-200 resize-none focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300 ${
            readOnly
              ? "bg-slate-100 cursor-not-allowed text-slate-400 font-semibold"
              : ""
          }`}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`w-full h-11 px-4 text-sm border border-slate-200 bg-slate-50 text-slate-800 outline-none rounded-none transition-all duration-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300 ${
          readOnly
            ? "bg-slate-100 cursor-not-allowed text-slate-400 font-semibold"
            : ""
        }`}
      />
      {helperText && (
        <p className="mt-1 text-[11px] font-semibold text-[#8D81F2] tracking-wide uppercase">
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
    <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full h-11 px-4 text-sm border border-slate-200 bg-slate-50 text-slate-800 outline-none rounded-none transition-all duration-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300 cursor-pointer appearance-none"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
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
    <div
      className="fixed inset-0 w-full h-full bg-slate-50 overflow-hidden font-futura"
      style={{ fontFamily: "Futura PT, Futura, sans-serif" }}
    >
      <div
        className="absolute inset-0 z-0 hidden lg:block"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />
      <div className="hidden lg:block absolute top-6 left-12 z-20">
        <img
          src={logo}
          alt="LegalTech"
          className="h-15 drop-shadow-md cursor-pointer"
          onClick={() => navigate("/")}
        />
      </div>

      <div
        ref={scrollRef}
        className="absolute right-0 top-0 h-full w-full lg:w-1/2 flex flex-col bg-white lg:bg-white/95 lg:backdrop-blur-md lg:border-l border-white/40 z-10 lg:shadow-[-20px_0_40px_rgba(0,0,0,0.1)] overflow-y-auto custom-scrollbar"
      >
        <div
          className="w-full flex justify-center lg:hidden py-2 shadow-sm shrink-0"
          style={gradientStyle}
        >
          <img
            src={logo}
            alt="LegalTech"
            className="h-14 object-contain brightness-0 invert cursor-pointer"
            onClick={() => navigate("/")}
          />
        </div>

        <div className="w-full max-w-3xl mx-auto p-5 md:p-10 lg:p-12 flex flex-col space-y-10 pb-20">
          <div className="border-b border-slate-200 pb-6 text-center lg:text-left pt-2 lg:pt-0 animate-on-scroll">
            <div className="inline-flex items-center justify-center px-3 py-1 mb-4 bg-[#f8f7ff] border border-[#efedff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-widest rounded-none">
              Commercial / Residential
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Leave & License Agreement
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Fill in the exact details required to legally draft the Leave and
              License agreement.
            </p>
          </div>

          {/* ================= 1. EXECUTION DETAILS ================= */}
          <section className="animate-on-scroll">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-5">
              <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                1
              </span>
              Execution Details
            </h2>
            <div className="grid md:grid-cols-2 gap-4 p-5 bg-white border border-slate-200 shadow-sm">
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

          {/* ================= 2. LICENSOR DETAILS (SELLERS / OWNERS) ================= */}
          <section>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-5 animate-on-scroll">
              <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                2
              </span>
              Licensor Details (Owner)
            </h2>

            <div className="p-4 md:p-5 mb-5 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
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
                  className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider">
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
                            className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition whitespace-nowrap"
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
                                    strokeWidth="2"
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
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200 hover:bg-slate-200 transition whitespace-nowrap"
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
                              strokeWidth="2"
                              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                            ></path>
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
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
                          className="text-[10px] bg-red-50 text-red-600 px-3 py-1.5 border border-red-100 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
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
                      className="sm:col-span-2"
                    />
                    <InputField
                      label="FULL LEGAL NAME"
                      name="fullName"
                      value={licensor.fullName}
                      onChange={(e) =>
                        handleArrayChange(index, e, licensors, setLicensors)
                      }
                      placeholder="e.g. John Doe"
                      className="sm:col-span-5"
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
                      className="sm:col-span-2"
                    />
                    <InputField
                      label="PAN CARD NO."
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
              className="mt-4 px-4 py-2 text-[#8D81F2] bg-[#f8f7ff] hover:bg-[#efedff] text-xs font-bold uppercase tracking-wide transition flex items-center gap-2 rounded-none animate-on-scroll"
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
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Another Licensor
            </button>
          </section>

          {/* ================= 3. LICENSEE DETAILS (TENANTS / PURCHASERS) ================= */}
          <section>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-5 animate-on-scroll">
              <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                3
              </span>
              Licensee Details (Tenant)
            </h2>

            <div className="p-4 md:p-5 mb-5 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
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
                  className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider">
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
                            className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition whitespace-nowrap"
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
                                    strokeWidth="2"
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
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200 hover:bg-slate-200 transition whitespace-nowrap"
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
                              strokeWidth="2"
                              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                            ></path>
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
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
                          className="text-[10px] bg-red-50 text-red-600 px-3 py-1.5 border border-red-100 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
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
                      className="sm:col-span-2"
                    />
                    <InputField
                      label="FULL LEGAL NAME"
                      name="fullName"
                      value={licensee.fullName}
                      onChange={(e) =>
                        handleArrayChange(index, e, licensees, setLicensees)
                      }
                      placeholder="e.g. Sumit Gharal"
                      className="sm:col-span-5"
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
                      className="sm:col-span-2"
                    />
                    <InputField
                      label="PAN CARD NO."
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
              className="mt-4 px-4 py-2 text-[#8D81F2] bg-[#f8f7ff] hover:bg-[#efedff] text-xs font-bold uppercase tracking-wide transition flex items-center gap-2 rounded-none animate-on-scroll"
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
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Another Licensee
            </button>
          </section>

          {/* ================= 4. PROPERTY & TERMS ================= */}
          <section className="animate-on-scroll">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-5">
              <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                4
              </span>
              Property Information & Duration
            </h2>
            <div className="p-5 bg-white border border-slate-200 shadow-sm space-y-4">
              <InputField
                label="FULL PROPERTY ADDRESS (PREMISES)"
                type="textarea"
                name="address"
                value={property.address}
                onChange={(e) =>
                  setProperty({ ...property, address: e.target.value })
                }
                placeholder="e.g. Apartment No. SS-III/272, Ground Plus Three Floor, Sector-16, Koparkhairane, Navi Mumbai"
              />
              <div className="grid md:grid-cols-3 gap-4">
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

          {/* ================= 5. FINANCIALS & DEPOSIT ================= */}
          <section className="animate-on-scroll">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-5">
              <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                5
              </span>
              Financials & Security Deposit
            </h2>
            <div className="p-5 bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-10 pt-6 border-t border-slate-200 gap-4 animate-on-scroll">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                Step 1 of 2
              </span>
              <span className="text-sm font-semibold text-slate-800">
                Review & Continue
              </span>
            </div>
            <button
              onClick={handleContinue}
              style={gradientStyle}
              className="w-full sm:w-auto h-12 px-8 text-white text-sm font-bold tracking-widest uppercase hover:opacity-90 shadow-lg shadow-[#8D81F2]/30 hover:shadow-[#8D81F2]/50 transition-all duration-200 flex justify-center items-center gap-2 rounded-none"
            >
              Generate Document
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14 5l7 7m0 0l-7 7m7-7H3"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* COMPACT, STACKED CAMERA MODAL (PAN CARD RATIO) */}
      {/* ========================================================================= */}
      {cameraState.isOpen && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-start p-4 sm:p-8 md:pl-16 lg:pl-24 animate-fade-in"
          style={{
            backgroundImage: `url(${camBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            fontFamily: "Futura PT, Futura, sans-serif",
          }}
        >
          <div className="absolute inset-0 pointer-events-none"></div>
          <div className="w-full max-w-sm flex flex-col relative z-10 rounded-none p-6">
            <div className="text-center mb-4">
              <h3 className="text-3xl font-bold text-white tracking-tight">
                Scan PAN Card
              </h3>
              <p className="text-xs text-white mt-1 uppercase tracking-widest">
                Align card inside the frame
              </p>
            </div>
            <div className="w-full bg-black relative flex items-center justify-center aspect-8/5 overflow-hidden mb-4 border border-slate-200 shadow-inner">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              ></video>
              <div className="absolute inset-4 pointer-events-none border-[3px] border-[#8D81F2] shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] z-20"></div>
            </div>
            <div className="flex items-center gap-3 w-full">
              <button
                onClick={capturePhoto}
                style={gradientStyle}
                className="flex-1 flex items-center justify-center gap-3 px-6 py-4 text-white font-bold uppercase tracking-widest rounded-full hover:opacity-90 transition shadow-none border-2 border-transparent"
              >
                <svg
                  className="w-5 h-5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  ></path>
                  <circle cx="12" cy="13" r="3" strokeWidth="2.5"></circle>
                </svg>
                Capture Image
              </button>
              <button
                onClick={closeCamera}
                className="w-12 h-12 shrink-0 bg-red-600 text-white rounded-full flex items-center justify-center hover:bg-red-700 transition shadow-lg cursor-pointer"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
      )}

      <style jsx="true">{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 0px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8;
        }
        .animate-on-scroll {
          opacity: 0;
          transform: translateY(40px);
          transition:
            opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1),
            transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .animate-on-scroll.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-in-out;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
