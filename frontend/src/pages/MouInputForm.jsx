import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios"; // NEW: Needed for database calls
import { auth } from "../firebase"; // NEW: Needed to tie the document to the user
import logo from "../assets/logo.png";
import bgImage from "../assets/pcbg.png";
import camBg from "../assets/background.webp";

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
// UNIVERSAL DATE FORMATTER ENGINES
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
  return `${dayNum}${getOrdinalSuffix(dayNum)} day of ${monthName} ${yearNum}`;
};

const formatPaymentDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return dateString;
  return `${day}.${month}.${year}`;
};

// =========================================================================
// INDIAN NUMBER FORMATTER (Adds Commas e.g. 4,00,000)
// =========================================================================
const formatIndianComma = (value) => {
  if (!value) return "";
  const num = value.toString().replace(/\D/g, "");
  if (!num) return "";
  return Number(num).toLocaleString("en-IN");
};

// =========================================================================
// INDIAN NUMBER-TO-WORDS CONVERTER (Auto-Spelling)
// =========================================================================
const convertNumberToWords = (amount) => {
  if (!amount) return "";
  let num = parseInt(amount.toString().replace(/,/g, ""), 10);
  if (isNaN(num)) return "";
  if (num === 0) return "Zero Only";

  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const numToWords = (n) => {
    if (n < 20) return a[n];
    return b[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + a[n % 10] : "");
  };

  let word = "";
  if (Math.floor(num / 10000000) > 0) {
    word += numToWords(Math.floor(num / 10000000)) + " Crore ";
    num %= 10000000;
  }
  if (Math.floor(num / 100000) > 0) {
    word += numToWords(Math.floor(num / 100000)) + " Lakh ";
    num %= 100000;
  }
  if (Math.floor(num / 1000) > 0) {
    word += numToWords(Math.floor(num / 1000)) + " Thousand ";
    num %= 1000;
  }
  if (Math.floor(num / 100) > 0) {
    word += numToWords(Math.floor(num / 100)) + " Hundred ";
    num %= 100;
  }
  if (num > 0) {
    word += numToWords(num);
  }
  return word.trim() + " Only";
};

// =========================================================================
// 1. REUSABLE PREMIUM INPUT COMPONENTS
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
  isLegalDate = false,
  isPaymentDate = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const actualType = type === "date" ? (isFocused ? "date" : "text") : type;

  let displayValue = value || "";
  if (type === "date" && !isFocused && value) {
    if (isPaymentDate) {
      displayValue = formatPaymentDate(value);
    } else if (isLegalDate) {
      displayValue = formatLegalDate(value);
    } else {
      displayValue = formatPaymentDate(value);
    }
  }

  return (
    <div className={className}>
      <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={actualType}
        name={name}
        value={displayValue}
        onChange={onChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onClick={(e) => {
          if (
            actualType === "date" &&
            typeof e.target.showPicker === "function"
          ) {
            try {
              e.target.showPicker();
            } catch (err) {}
          }
        }}
        placeholder={type === "date" ? "Select a day" : placeholder}
        readOnly={readOnly}
        className={`font-poppins w-full h-11 px-4 text-sm border-[0.5px] text-slate-800 outline-none rounded-none transition-all duration-200 shadow-sm ${
          readOnly
            ? "bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed font-medium"
            : "bg-white border-slate-200 focus:border-[#8D81F2] hover:border-slate-300"
        } ${type === "date" ? "cursor-pointer" : ""}`}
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
        Select {label}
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
// 2. MAIN MOU COMPONENT
// =========================================================================
function MouInputForm() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  // --- State for Forms ---
  const [isUploading, setIsUploading] = useState({ type: null, index: null });
  const [isSaving, setIsSaving] = useState(false); // NEW: Save State
  const [execution, setExecution] = useState({ place: "", date: "" });
  const [sellers, setSellers] = useState([
    { title: "", fullName: "", age: "", panCard: "" },
  ]);
  const [sellerAddress, setSellerAddress] = useState("");
  const [purchasers, setPurchasers] = useState([
    { title: "", fullName: "", age: "", panCard: "" },
  ]);
  const [purchaserAddress, setPurchaserAddress] = useState("");

  const [property, setProperty] = useState({
    propertyType: "Residential", // Commercial / Residential
    unitType: "Flat", // Shop, Apartment, Flat, Row House, Unit
    flatNo: "",
    societyName: "",
    societySuffix: "CHS LTD",
    fullAddress: "",
  });

  const [financials, setFinancials] = useState({
    totalConsideration: "",
    totalConsiderationWords: "",
    regConsideration: "",
    regConsiderationWords: "",
    tokenAmount: "",
    tokenAmountWords: "",
    tokenMode: "Cheque",
    chequeNo: "",
    chequeDate: "",
    bankName: "",
    fullFinalAmount: "",
    fullFinalAmountWords: "",
    fullFinalMode: "Cheque",
    fullFinalRefNo: "",
    fullFinalBank: "",
    fullFinalDate: "",
    fullFinalTiming: "After Execution",
    loanBalanceAmount: "",
    loanBalanceAmountWords: "",
    loanTimeframeDays: "",
    tdsAmount: "",
    tdsAmountWords: "",
    possessionAmount: "",
    possessionAmountWords: "",
    possessionMode: "Cheque",
    possessionRefNo: "",
    possessionBank: "",
    possessionDate: "",
  });

  const [partPayments, setPartPayments] = useState([]);
  const [cashPayments, setCashPayments] = useState([]);

  const [showToken, setShowToken] = useState(false);
  const [showFullFinal, setShowFullFinal] = useState(false);
  const [showPossession, setShowPossession] = useState(false);
  const [showLoan, setShowLoan] = useState(false);
  const [showBrokerage, setShowBrokerage] = useState(false);

  const [mortgage, setMortgage] = useState({
    isMortgaged: false,
    bankName: "",
    loanAcc: "",
    outstandingAmount: "",
    outstandingWords: "",
  });

  const [brokerage, setBrokerage] = useState({
    completionTimeframeDays: "",
    sellerBrokerName: "",
    sellerBrokerPercent: "",
    purchaserBrokerName: "",
    purchaserBrokerPercent: "",
  });

  // --- PC WEBCAM STATE & REFS ---
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraState, setCameraState] = useState({
    isOpen: false,
    type: null,
    index: null,
    stream: null,
  });

  const regConsiderationNum =
    Number(financials.regConsideration.replace(/,/g, "")) || 0;
  const showTDS = regConsiderationNum >= 5000000;

  // =========================================================================
  // USER CUSTOM GRADIENT STYLE
  // =========================================================================
  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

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
    "Panvel, Navi Mumbai",
    "New Panvel, Navi Mumbai",
    "Taloja, Navi Mumbai",
    "Ulwe, Navi Mumbai",
    "Dronagiri, Navi Mumbai",
  ];
  const loanBankOptions = [
    "HDFC Bank",
    "ICICI Bank",
    "State Bank of India",
    "Axis Bank",
    "Kotak Mahindra Bank",
    "Bank of Baroda",
    "Punjab National Bank",
    "Canara Bank",
    "Union Bank of India",
    "IDBI Bank",
  ];
  const paymentModeOptions = [
    "Cheque",
    "RTGS",
    "NEFT",
    "UPI",
    "Cash",
    "Demand Draft",
  ];
  const timingOptions = ["Before Execution", "After Execution"];

  // =========================================================================
  // SCROLL ANIMATION OBSERVER
  // =========================================================================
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
    sellers.length,
    purchasers.length,
    partPayments.length,
    cashPayments.length,
    showToken,
    showFullFinal,
    showPossession,
    showLoan,
    showBrokerage,
    mortgage.isMortgaged,
  ]);

  // =========================================================================
  // CAMERA HANDLERS (PC SUPPORT)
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

      if (type === "seller") {
        const updatedSellers = [...sellers];
        updatedSellers[index] = {
          ...updatedSellers[index],
          title: guessedTitle || updatedSellers[index].title,
          fullName: extractedData.fullName || updatedSellers[index].fullName,
          age: calculatedAge || updatedSellers[index].age,
          panCard: extractedData.panNumber || updatedSellers[index].panCard,
        };
        setSellers(updatedSellers);
      } else {
        const updatedPurchasers = [...purchasers];
        updatedPurchasers[index] = {
          ...updatedPurchasers[index],
          title: guessedTitle || updatedPurchasers[index].title,
          fullName: extractedData.fullName || updatedPurchasers[index].fullName,
          age: calculatedAge || updatedPurchasers[index].age,
          panCard: extractedData.panNumber || updatedPurchasers[index].panCard,
        };
        setPurchasers(updatedPurchasers);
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

  const handleObjectChange = (e, state, setState) =>
    setState({ ...state, [e.target.name]: e.target.value });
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

  const handleFinancialsChange = (e) => {
    let { name, value } = e.target;
    const amountFields = [
      "totalConsideration",
      "regConsideration",
      "tokenAmount",
      "fullFinalAmount",
      "loanBalanceAmount",
      "possessionAmount",
    ];

    let cleanValue = value;
    if (amountFields.includes(name)) {
      cleanValue = value.replace(/,/g, "");
      if (cleanValue && isNaN(cleanValue)) return;
      value = formatIndianComma(cleanValue);
    }

    let updatedFinancials = { ...financials, [name]: value };

    if (name === "regConsideration") {
      const tempReg = Number(cleanValue);
      if (tempReg >= 5000000) {
        const calcTds = (tempReg * 0.01).toFixed(0);
        updatedFinancials.tdsAmount = formatIndianComma(calcTds);
        updatedFinancials.tdsAmountWords = convertNumberToWords(calcTds);
      } else {
        updatedFinancials.tdsAmount = "";
        updatedFinancials.tdsAmountWords = "";
      }
    }

    if (amountFields.includes(name)) {
      updatedFinancials[`${name}Words`] = convertNumberToWords(cleanValue);
    }
    setFinancials(updatedFinancials);
  };

  const addPartPayment = () =>
    setPartPayments([
      ...partPayments,
      {
        amount: "",
        amountWords: "",
        mode: "Cheque",
        refNo: "",
        bank: "",
        date: "",
        timing: "Before Execution",
      },
    ]);
  const removePartPayment = (index) =>
    setPartPayments(partPayments.filter((_, i) => i !== index));
  const handlePartPaymentChange = (index, e) => {
    let { name, value } = e.target;
    const updated = [...partPayments];
    if (name === "amount") {
      const rawValue = value.replace(/,/g, "");
      if (rawValue && isNaN(rawValue)) return;
      value = formatIndianComma(rawValue);
      updated[index].amountWords = convertNumberToWords(rawValue);
    }
    updated[index][name] = value;
    setPartPayments(updated);
  };

  const addCashPayment = () =>
    setCashPayments([
      ...cashPayments,
      { amount: "", amountWords: "", date: "", timing: "Before Execution" },
    ]);
  const removeCashPayment = (index) =>
    setCashPayments(cashPayments.filter((_, i) => i !== index));
  const handleCashPaymentChange = (index, e) => {
    let { name, value } = e.target;
    const updated = [...cashPayments];
    if (name === "amount") {
      const rawValue = value.replace(/,/g, "");
      if (rawValue && isNaN(rawValue)) return;
      value = formatIndianComma(rawValue);
      updated[index].amountWords = convertNumberToWords(rawValue);
    }
    updated[index][name] = value;
    setCashPayments(updated);
  };

  const handleMortgageChange = (e) => {
    let { name, value } = e.target;
    const updatedMortgage = { ...mortgage };
    if (name === "outstandingAmount") {
      const rawValue = value.replace(/,/g, "");
      if (rawValue && isNaN(rawValue)) return;
      value = formatIndianComma(rawValue);
      updatedMortgage.outstandingWords = convertNumberToWords(rawValue);
    }
    updatedMortgage[name] = value;
    setMortgage(updatedMortgage);
  };

  // =========================================================================
  // NEW: SAVE TO DATABASE INSTEAD OF LOCAL STORAGE
  // =========================================================================
  const handleContinue = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert("Please log in to save your document.");
      return;
    }

    setIsSaving(true);

    try {
      // -------------------------------------------------------------
      // DYNAMIC GRAMMAR GENERATOR (Based on Single vs Multiple & Gender)
      // -------------------------------------------------------------
      const getGrammarTokens = (entities) => {
        if (entities.length > 1) {
          return {
            pronounTheir: "their",
            pronounThey: "they",
            verbIs: "are",
            verbHas: "have",
          };
        } else {
          const title = (entities[0]?.title || "").toLowerCase();
          const isFemale = ["mrs.", "ms.", "smt.", "mrs", "ms", "smt"].includes(
            title,
          );
          const isMale = ["mr.", "shri", "mr", "shri."].includes(title);

          return {
            pronounTheir: isFemale ? "her" : isMale ? "his" : "his/her",
            pronounThey: isFemale ? "she" : isMale ? "he" : "he/she",
            verbIs: "is",
            verbHas: "has",
          };
        }
      };

      const sellerGrammar = getGrammarTokens(sellers);
      const purchaserGrammar = getGrammarTokens(purchasers);

      const sellerTitle =
        sellers.length === 1 ? "TRANSFEROR/SELLER" : "TRANSFERORS/SELLERS";
      const purchaserTitle =
        purchasers.length === 1
          ? "TRANSFEREE/PURCHASER"
          : "TRANSFEREES/PURCHASERS";
      const sellerInhabitantText =
        sellers.length === 1
          ? "an adult, Indian inhabitant"
          : "adults, Indian inhabitants";
      const purchaserInhabitantText =
        purchasers.length === 1
          ? "an adult, Indian inhabitant"
          : "adults, Indian inhabitants";

      const formattedPartPayments = partPayments.map((p) => ({
        ...p,
        formattedDate: formatPaymentDate(p.date),
      }));
      const formattedCashPayments = cashPayments.map((c) => ({
        ...c,
        formattedDate: formatPaymentDate(c.date),
      }));

      const finalSocietyName = property.societySuffix
        ? `${property.societyName} ${property.societySuffix}`.trim()
        : property.societyName;

      let computedDeadlineDateString = "";
      if (execution.date && brokerage.completionTimeframeDays) {
        const parsedDays = parseInt(brokerage.completionTimeframeDays, 10);
        if (!isNaN(parsedDays)) {
          const [y, m, d] = execution.date.split("-");
          const dateObj = new Date(y, parseInt(m) - 1, d);
          dateObj.setDate(dateObj.getDate() + parsedDays);
          computedDeadlineDateString = `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1).toString().padStart(2, "0")}-${dateObj.getDate().toString().padStart(2, "0")}`;
        }
      }

      const finalData = {
        execution: {
          place: execution.place,
          date: formatLegalDate(execution.date),
        },
        sellers,
        sellerAddress,
        purchasers,
        purchaserAddress,
        property: {
          ...property,
          societyName: finalSocietyName,
          totalConsideration: financials.totalConsideration,
        },
        financials: {
          ...financials,
          hasPossessionTranche: showPossession,
          formattedChequeDate: formatPaymentDate(financials.chequeDate),
          formattedFullFinalDate: formatPaymentDate(financials.fullFinalDate),
          formattedPossessionDate: formatPaymentDate(financials.possessionDate),
          formattedPossessionLegalDate: formatLegalDate(
            financials.possessionDate,
          ),
        },
        partPayments: formattedPartPayments,
        cashPayments: formattedCashPayments,
        mortgage,
        brokerage: {
          ...brokerage,
          showBrokerage,
          formattedDeadline: formatLegalDate(computedDeadlineDateString),
        },
        grammar: {
          sellerTitle,
          purchaserTitle,
          sellerInhabitantText,
          purchaserInhabitantText,
          sellerPronounTheir: sellerGrammar.pronounTheir,
          sellerPronounThey: sellerGrammar.pronounThey,
          sellerVerbIs: sellerGrammar.verbIs,
          sellerVerbHas: sellerGrammar.verbHas,
          purchaserPronounTheir: purchaserGrammar.pronounTheir,
          purchaserPronounThey: purchaserGrammar.pronounThey,
          purchaserVerbIs: purchaserGrammar.verbIs,
          purchaserVerbHas: purchaserGrammar.verbHas,
        },
      };

      // Since the MOU page uses a custom preview page (/mou-preview),
      // we still pass the form data into the DB payload
      const payload = {
        userId: user.uid,
        title: "Memorandum of Understanding",
        documentType: "MOU",
        formState: finalData,
      };

      const response = await axios.post(
        "https://draftonaut.onrender.com/api/drafts",
        payload,
      );

      if (response.data.success) {
        // Navigate and pass the generated ID in memory
        navigate("/mou-preview", {
          state: { draftId: response.data.agreement._id },
        });
      } else {
        alert("Failed to save draft to the database.");
      }
    } catch (error) {
      console.error("Database Save Error:", error);
      alert("Failed to communicate with the database.");
    } finally {
      setIsSaving(false);
    }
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
            className="absolute top-12 left-22 h-14 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />

          {/* MAIN HEADLINE */}
          <div className="flex flex-col items-start text-[#0169fe] text-[3rem] sm:text-[3.5rem] md:text-[6rem] lg:text-[7.5rem] xl:text-[7.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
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
                AI Powered MOU
              </div>
              <h1 className="font-pp-agrandir text-2xl lg:text-3xl font-medium text-slate-900 mb-2 tracking-tight">
                Generate New MOU
              </h1>
              <p className="font-poppins text-slate-500 text-sm font-light">
                Fill in the details below to draft your Memorandum of
                Understanding.
              </p>
            </div>

            {/* ================= SECTION 1: EXECUTION ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="1" title="Execution Details" />
              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <SelectField
                  label="Execution Place"
                  name="place"
                  value={execution.place}
                  onChange={(e) =>
                    handleObjectChange(e, execution, setExecution)
                  }
                  options={executionPlaces}
                />
                <InputField
                  label="Execution Date"
                  type="date"
                  name="date"
                  value={execution.date}
                  onChange={(e) =>
                    handleObjectChange(e, execution, setExecution)
                  }
                  isLegalDate={true}
                />
              </div>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= SECTION 2: SELLERS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="2" title="Transferor(s) / Seller(s)" />

              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <InputField
                  label="Common Address for All Sellers"
                  name="sellerAddress"
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  placeholder="Enter the shared residential address here..."
                />
              </div>
              <div className="space-y-4">
                {sellers.map((seller, index) => (
                  <div
                    key={`seller-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        SELLER #{index + 1}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex gap-1.5">
                          {/* PC File Upload Button */}
                          <div className="relative inline-block overflow-hidden">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handlePanUpload(e, index, "seller")
                              }
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              title="Upload PAN Card Image"
                            />
                            <button
                              type="button"
                              className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-[#efedff] hover:bg-[#8D81F2] hover:text-white transition-all whitespace-nowrap rounded-none"
                              disabled={
                                isUploading.type === "seller" &&
                                isUploading.index === index
                              }
                            >
                              {isUploading.type === "seller" &&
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
                                  Upload PAN
                                </>
                              )}
                            </button>
                          </div>

                          {/* PC Custom Camera Modal Button */}
                          <button
                            type="button"
                            onClick={() => openCamera(index, "seller")}
                            className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-slate-200 hover:bg-slate-100 transition-all whitespace-nowrap rounded-none"
                            disabled={
                              isUploading.type === "seller" &&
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

                        {sellers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSeller(index)}
                            className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors ml-2"
                          >
                            Remove
                          </button>
                        )}
                      </div>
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
              </div>

              <button
                onClick={addSeller}
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mb-6 animate-on-scroll w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER SELLER
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= SECTION 3: PURCHASERS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="3" title="Transferee(s) / Purchaser(s)" />

              <div className="p-5 mb-5 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <InputField
                  label="Common Address for All Purchasers"
                  name="purchaserAddress"
                  value={purchaserAddress}
                  onChange={(e) => setPurchaserAddress(e.target.value)}
                  placeholder="Enter the shared residential address here..."
                />
              </div>
              <div className="space-y-4">
                {purchasers.map((purchaser, index) => (
                  <div
                    key={`purchaser-${index}`}
                    className="relative p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                    style={{ transitionDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff]">
                        PURCHASER #{index + 1}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex gap-1.5">
                          {/* PC File Upload Button */}
                          <div className="relative inline-block overflow-hidden">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handlePanUpload(e, index, "purchaser")
                              }
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                              title="Upload PAN Card Image"
                            />
                            <button
                              type="button"
                              className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-[#efedff] hover:bg-[#8D81F2] hover:text-white transition-all whitespace-nowrap rounded-none"
                              disabled={
                                isUploading.type === "purchaser" &&
                                isUploading.index === index
                              }
                            >
                              {isUploading.type === "purchaser" &&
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
                                  Upload PAN
                                </>
                              )}
                            </button>
                          </div>

                          {/* PC Custom Camera Modal Button */}
                          <button
                            type="button"
                            onClick={() => openCamera(index, "purchaser")}
                            className="font-poppins flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-600 text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-slate-200 hover:bg-slate-100 transition-all whitespace-nowrap rounded-none"
                            disabled={
                              isUploading.type === "purchaser" &&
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

                        {purchasers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePurchaser(index)}
                            className="font-poppins text-red-400 hover:text-red-600 text-[10px] font-medium uppercase tracking-widest transition-colors ml-2"
                          >
                            Remove
                          </button>
                        )}
                      </div>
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
              </div>

              <button
                onClick={addPurchaser}
                className="font-poppins flex items-center justify-center gap-2 border-[0.5px] border-[#8D81F2] bg-[#f8f7ff] text-[#8D81F2] text-xs font-medium px-4 py-3 rounded-none hover:bg-[#8D81F2] hover:text-white transition-all mb-8 animate-on-scroll w-full sm:w-auto"
              >
                <span className="text-lg leading-none font-light">+</span> ADD
                ANOTHER PURCHASER
              </button>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= SECTION 4: PROPERTY DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="4" title="Property Details" />

              <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <SelectField
                  label="Property Category"
                  name="propertyType"
                  value={property.propertyType}
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  options={["Residential", "Commercial"]}
                />

                <SelectField
                  label="Unit Type"
                  name="unitType"
                  value={property.unitType}
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  options={["Flat", "Apartment", "Shop", "Row House", "Unit"]}
                />

                <InputField
                  label={`${property.unitType} Number`}
                  name="flatNo"
                  value={property.flatNo}
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  placeholder={`e.g. ${property.unitType === "Shop" ? "S-12" : "A-101"}`}
                />

                <div>
                  <label className="block mb-1.5 text-[10px] font-poppins font-medium text-slate-500 uppercase tracking-wider">
                    Society / Building Name
                  </label>
                  <div className="flex w-full">
                    <input
                      type="text"
                      name="societyName"
                      value={property.societyName}
                      onChange={(e) =>
                        handleObjectChange(e, property, setProperty)
                      }
                      placeholder="e.g. Sunshine"
                      className="font-poppins w-2/3 h-11 px-4 text-sm border-[0.5px] border-r-0 border-slate-200 bg-white text-slate-800 outline-none rounded-none transition-all duration-200 focus:border-[#8D81F2] hover:border-slate-300 shadow-sm"
                    />
                    <select
                      name="societySuffix"
                      value={property.societySuffix}
                      onChange={(e) =>
                        handleObjectChange(e, property, setProperty)
                      }
                      className="font-poppins w-1/3 h-11 px-2 text-[10px] font-medium border-[0.5px] border-slate-200 bg-slate-50 text-slate-700 outline-none rounded-none transition-all duration-200 focus:bg-white focus:border-[#8D81F2] hover:border-slate-300 cursor-pointer shadow-sm"
                    >
                      <option value="">(No Suffix)</option>
                      <option value="CHS LTD">CHS LTD</option>
                      <option value="CO-OPERATIVE HOUSING SOCIETY LTD">
                        CO-OP HSG SOC LTD
                      </option>
                    </select>
                  </div>
                </div>

                <InputField
                  label="Full Property Address"
                  name="fullAddress"
                  type="textarea"
                  value={property.fullAddress}
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  placeholder="Detailed address of the property..."
                  className="md:col-span-2"
                />
              </div>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= SECTION 5: FINANCIAL OVERVIEW ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="5" title="Financial Overview" />

              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4 p-5 bg-[#fcfdff] border-[0.5px] border-slate-200 rounded-none shadow-sm">
                  <InputField
                    label="Total Consideration Amount (Rs.)"
                    name="totalConsideration"
                    value={financials.totalConsideration}
                    onChange={handleFinancialsChange}
                    placeholder="e.g. 1,42,00,000"
                  />
                  <InputField
                    label="Total Consideration (In Words)"
                    name="totalConsiderationWords"
                    value={financials.totalConsiderationWords}
                    onChange={handleFinancialsChange}
                    placeholder="Auto-generates spelling..."
                    readOnly
                  />
                  <InputField
                    label="Agreement Value (Rs.)"
                    name="regConsideration"
                    value={financials.regConsideration}
                    onChange={handleFinancialsChange}
                    placeholder="e.g. 1,15,00,000"
                  />
                  <InputField
                    label="Agreement Value (In Words)"
                    name="regConsiderationWords"
                    value={financials.regConsiderationWords}
                    onChange={handleFinancialsChange}
                    placeholder="Auto-generates spelling..."
                    readOnly
                  />
                </div>

                {showTDS && (
                  <div className="p-5 bg-amber-50 border-[0.5px] border-amber-200 shadow-sm rounded-none animate-fade-in grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <h3 className="font-poppins text-[10px] font-bold text-amber-600 uppercase tracking-widest flex items-center gap-2">
                        Auto-Calculated TDS (1% of Agreement Value)
                      </h3>
                    </div>
                    <InputField
                      label="TDS Amount (1%)"
                      name="tdsAmount"
                      value={financials.tdsAmount}
                      onChange={handleFinancialsChange}
                      readOnly
                    />
                    <InputField
                      label="TDS Words"
                      name="tdsAmountWords"
                      value={financials.tdsAmountWords}
                      onChange={handleFinancialsChange}
                      readOnly
                      className="bg-white"
                    />
                  </div>
                )}

                <div className="pt-2 mt-4 animate-on-scroll">
                  <p className="font-poppins text-[10px] font-medium text-slate-500 uppercase tracking-widest mb-4">
                    Add Payment Tranches
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {!showToken && (
                      <button
                        type="button"
                        onClick={() => setShowToken(true)}
                        className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest rounded-none hover:bg-[#8D81F2] hover:text-white transition-all shadow-sm"
                      >
                        + Token
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={addPartPayment}
                      className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest rounded-none hover:bg-[#8D81F2] hover:text-white transition-all shadow-sm"
                    >
                      + Part Payment
                    </button>
                    {!showPossession && (
                      <button
                        type="button"
                        onClick={() => setShowPossession(true)}
                        className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest rounded-none hover:bg-[#8D81F2] hover:text-white transition-all shadow-sm"
                      >
                        + Possession Payment
                      </button>
                    )}
                    {!showFullFinal && (
                      <button
                        type="button"
                        onClick={() => setShowFullFinal(true)}
                        className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest rounded-none hover:bg-[#8D81F2] hover:text-white transition-all shadow-sm"
                      >
                        + Full & Final Payment
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={addCashPayment}
                      className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest rounded-none hover:bg-[#8D81F2] hover:text-white transition-all shadow-sm"
                    >
                      + Cash Payment
                    </button>
                    {!showLoan && (
                      <button
                        type="button"
                        onClick={() => setShowLoan(true)}
                        className="font-poppins px-4 py-2 bg-white border-[0.5px] border-[#8D81F2] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest rounded-none hover:bg-[#8D81F2] hover:text-white transition-all shadow-sm"
                      >
                        + Home Loan
                      </button>
                    )}
                  </div>
                </div>

                {/* 1. TOKEN */}
                {showToken && (
                  <div className="p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none relative animate-fade-in mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setShowToken(false);
                        setFinancials((prev) => ({
                          ...prev,
                          tokenAmount: "",
                          tokenAmountWords: "",
                          tokenMode: "Cheque",
                          chequeNo: "",
                          chequeDate: "",
                          bankName: "",
                        }));
                      }}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] font-medium uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100 hover:bg-red-100 transition tracking-widest"
                    >
                      Remove
                    </button>
                    <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-5">
                      Token Amount (Before Execution)
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <InputField
                        label="Amount (Rs.)"
                        name="tokenAmount"
                        value={financials.tokenAmount}
                        onChange={handleFinancialsChange}
                        placeholder="e.g. 2,00,000"
                      />
                      <InputField
                        label="Amount (Words)"
                        name="tokenAmountWords"
                        value={financials.tokenAmountWords}
                        onChange={handleFinancialsChange}
                        readOnly
                      />
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-100">
                      <SelectField
                        label="Payment Mode"
                        name="tokenMode"
                        value={financials.tokenMode}
                        onChange={handleFinancialsChange}
                        options={paymentModeOptions}
                      />
                      <InputField
                        label="Date"
                        type="date"
                        name="chequeDate"
                        value={financials.chequeDate}
                        onChange={handleFinancialsChange}
                        isPaymentDate={true}
                      />
                      <InputField
                        label={
                          financials.tokenMode === "UPI"
                            ? "Transaction ID"
                            : "Ref / Cheque No."
                        }
                        name="chequeNo"
                        value={financials.chequeNo}
                        onChange={handleFinancialsChange}
                        placeholder="013385"
                      />
                      <InputField
                        label="Bank Name"
                        name="bankName"
                        value={financials.bankName}
                        onChange={handleFinancialsChange}
                        placeholder="IDBI Bank"
                      />
                    </div>
                  </div>
                )}

                {/* 2. PART PAYMENTS */}
                {partPayments.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-200 animate-fade-in animate-on-scroll">
                    <h3 className="font-poppins text-[10px] font-medium text-slate-500 uppercase tracking-widest mb-4">
                      Part Payment(s)
                    </h3>
                    {partPayments.map((payment, index) => (
                      <div
                        key={index}
                        className="relative bg-white p-5 border-[0.5px] border-slate-200 shadow-sm mb-4 rounded-none"
                      >
                        <button
                          type="button"
                          onClick={() => removePartPayment(index)}
                          className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] font-medium uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100 hover:bg-red-100 transition tracking-widest"
                        >
                          Remove
                        </button>
                        <div className="mb-4">
                          <SelectField
                            label="Payment Timing"
                            name="timing"
                            value={payment.timing}
                            onChange={(e) => handlePartPaymentChange(index, e)}
                            options={timingOptions}
                            className="w-full md:w-1/2"
                          />
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                          <InputField
                            label="Amount (Rs.)"
                            name="amount"
                            value={payment.amount}
                            onChange={(e) => handlePartPaymentChange(index, e)}
                          />
                          <InputField
                            label="Amount in Words"
                            name="amountWords"
                            value={payment.amountWords}
                            readOnly
                          />
                        </div>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                          <SelectField
                            label="Payment Mode"
                            name="mode"
                            value={payment.mode}
                            onChange={(e) => handlePartPaymentChange(index, e)}
                            options={paymentModeOptions}
                          />
                          <InputField
                            label="Date"
                            name="date"
                            type="date"
                            value={payment.date}
                            onChange={(e) => handlePartPaymentChange(index, e)}
                            isPaymentDate={true}
                          />
                          <InputField
                            label={
                              payment.mode === "UPI"
                                ? "Transaction ID"
                                : "Ref / Cheque No."
                            }
                            name="refNo"
                            value={payment.refNo}
                            onChange={(e) => handlePartPaymentChange(index, e)}
                          />
                          <InputField
                            label="Bank Name"
                            name="bank"
                            value={payment.bank}
                            onChange={(e) => handlePartPaymentChange(index, e)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 3. POSSESSION TRANCHE */}
                {showPossession && (
                  <div className="p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none relative animate-fade-in animate-on-scroll mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setShowPossession(false);
                        setFinancials((prev) => ({
                          ...prev,
                          possessionAmount: "",
                          possessionAmountWords: "",
                          possessionMode: "Cheque",
                          possessionRefNo: "",
                          possessionBank: "",
                          possessionDate: "",
                        }));
                      }}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] font-medium uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100 hover:bg-red-100 transition tracking-widest"
                    >
                      Remove
                    </button>
                    <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-5">
                      On Possession Payment
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <InputField
                        label="Amount (Rs.)"
                        name="possessionAmount"
                        value={financials.possessionAmount}
                        onChange={handleFinancialsChange}
                        placeholder="e.g. 5,00,000"
                      />
                      <InputField
                        label="Amount in Words"
                        name="possessionAmountWords"
                        value={financials.possessionAmountWords}
                        onChange={handleFinancialsChange}
                        readOnly
                      />
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                      <SelectField
                        label="Payment Mode"
                        name="possessionMode"
                        value={financials.possessionMode}
                        onChange={handleFinancialsChange}
                        options={paymentModeOptions}
                      />
                      <InputField
                        label="Date of Possession"
                        type="date"
                        name="possessionDate"
                        value={financials.possessionDate}
                        onChange={handleFinancialsChange}
                        isPaymentDate={true}
                      />
                      <InputField
                        label={
                          financials.possessionMode === "UPI"
                            ? "Transaction ID"
                            : "Ref / Cheque No."
                        }
                        name="possessionRefNo"
                        value={financials.possessionRefNo}
                        onChange={handleFinancialsChange}
                      />
                      <InputField
                        label="Bank Name"
                        name="possessionBank"
                        value={financials.possessionBank}
                        onChange={handleFinancialsChange}
                      />
                    </div>

                    <div className="mt-5 p-4 bg-[#f8f7ff] border-[0.5px] border-[#8D81F2]/20 flex items-start gap-3">
                      <span className="text-[#8D81F2] mt-0.5">
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.5"
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </span>
                      <div>
                        <p className="font-poppins text-[10px] font-medium text-[#8D81F2] uppercase tracking-widest">
                          Possession Point & Receipt Auto-Generated
                        </p>
                        <p className="font-poppins text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                          A clause handling physical possession and a dedicated
                          Possession Receipt annexure will be automatically
                          generated and attached to your document based on these
                          tranche details.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. FULL & FINAL */}
                {showFullFinal && (
                  <div className="p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none relative animate-fade-in animate-on-scroll mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setShowFullFinal(false);
                        setFinancials((prev) => ({
                          ...prev,
                          fullFinalAmount: "",
                          fullFinalAmountWords: "",
                          fullFinalMode: "Cheque",
                          fullFinalRefNo: "",
                          fullFinalBank: "",
                          fullFinalDate: "",
                          fullFinalTiming: "After Execution",
                        }));
                      }}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] font-medium uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100 hover:bg-red-100 transition tracking-widest"
                    >
                      Remove
                    </button>
                    <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-5">
                      Full & Final Payment
                    </h3>
                    <div className="mb-4">
                      <SelectField
                        label="Payment Timing"
                        name="fullFinalTiming"
                        value={financials.fullFinalTiming}
                        onChange={handleFinancialsChange}
                        options={timingOptions}
                        className="w-full md:w-1/2"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <InputField
                        label="Amount (Rs.)"
                        name="fullFinalAmount"
                        value={financials.fullFinalAmount}
                        onChange={handleFinancialsChange}
                        placeholder="e.g. 53,85,000"
                      />
                      <InputField
                        label="Amount in Words"
                        name="fullFinalAmountWords"
                        value={financials.fullFinalAmountWords}
                        onChange={handleFinancialsChange}
                        readOnly
                      />
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-100">
                      <SelectField
                        label="Payment Mode"
                        name="fullFinalMode"
                        value={financials.fullFinalMode}
                        onChange={handleFinancialsChange}
                        options={paymentModeOptions}
                      />
                      <InputField
                        label="Date"
                        type="date"
                        name="fullFinalDate"
                        value={financials.fullFinalDate}
                        onChange={handleFinancialsChange}
                        isPaymentDate={true}
                      />
                      <InputField
                        label={
                          financials.fullFinalMode === "UPI"
                            ? "Transaction ID"
                            : "Ref / Cheque No."
                        }
                        name="fullFinalRefNo"
                        value={financials.fullFinalRefNo}
                        onChange={handleFinancialsChange}
                      />
                      <InputField
                        label="Bank Name"
                        name="fullFinalBank"
                        value={financials.fullFinalBank}
                        onChange={handleFinancialsChange}
                      />
                    </div>
                  </div>
                )}

                {/* 5. CASH PAYMENTS */}
                {cashPayments.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-200 animate-fade-in animate-on-scroll">
                    <h3 className="font-poppins text-[10px] font-medium text-slate-500 uppercase tracking-widest mb-4">
                      Cash Payment Schedule
                    </h3>
                    {cashPayments.map((payment, index) => (
                      <div
                        key={index}
                        className="relative bg-white p-5 border-[0.5px] border-slate-200 shadow-sm mb-4 grid md:grid-cols-2 lg:grid-cols-4 gap-4 rounded-none"
                      >
                        <button
                          type="button"
                          onClick={() => removeCashPayment(index)}
                          className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] font-medium uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100 hover:bg-red-100 transition tracking-widest"
                        >
                          Remove
                        </button>
                        <SelectField
                          label="Payment Timing"
                          name="timing"
                          value={payment.timing}
                          onChange={(e) => handleCashPaymentChange(index, e)}
                          options={timingOptions}
                        />
                        <InputField
                          label="Amount (Rs.)"
                          name="amount"
                          value={payment.amount}
                          onChange={(e) => handleCashPaymentChange(index, e)}
                        />
                        <InputField
                          label="Amount in Words"
                          name="amountWords"
                          value={payment.amountWords}
                          readOnly
                        />
                        <InputField
                          label="Payment Date"
                          name="date"
                          type="date"
                          value={payment.date}
                          onChange={(e) => handleCashPaymentChange(index, e)}
                          isPaymentDate={true}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* 6. LOAN */}
                {showLoan && (
                  <div className="p-5 bg-[#fcfdff] border-[0.5px] border-slate-200 shadow-sm rounded-none relative animate-fade-in animate-on-scroll mt-6">
                    <button
                      type="button"
                      onClick={() => {
                        setShowLoan(false);
                        setFinancials((prev) => ({
                          ...prev,
                          loanBalanceAmount: "",
                          loanBalanceAmountWords: "",
                          loanTimeframeDays: "",
                        }));
                      }}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] font-medium uppercase bg-red-50 px-3 py-1.5 border-[0.5px] border-red-100 hover:bg-red-100 transition tracking-widest"
                    >
                      Remove
                    </button>
                    <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-5">
                      Home Loan Portion
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      <InputField
                        label="Loan Amount (Rs.)"
                        name="loanBalanceAmount"
                        value={financials.loanBalanceAmount}
                        onChange={handleFinancialsChange}
                        placeholder="e.g. 40,00,000"
                      />
                      <InputField
                        label="Loan Amount in Words"
                        name="loanBalanceAmountWords"
                        value={financials.loanBalanceAmountWords}
                        onChange={handleFinancialsChange}
                        readOnly
                      />
                      <InputField
                        label="Timeframe (Days)"
                        name="loanTimeframeDays"
                        type="number"
                        value={financials.loanTimeframeDays}
                        onChange={handleFinancialsChange}
                        placeholder="e.g. 60"
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= SECTION 6: MORTGAGE DETAILS ================= */}
            <section className="animate-on-scroll">
              <SectionHeader number="6" title="Mortgage Status" />

              <div className="p-5 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none mb-6">
                <div className="flex gap-6 mb-4">
                  <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mortgage.isMortgaged === true}
                      onChange={() =>
                        setMortgage({ ...mortgage, isMortgaged: true })
                      }
                      className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                    />
                    <span className="text-xs text-slate-700 font-medium uppercase tracking-wide group-hover:text-[#8D81F2] transition-colors">
                      Property is Mortgaged
                    </span>
                  </label>
                  <label className="font-poppins flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mortgage.isMortgaged === false}
                      onChange={() =>
                        setMortgage({
                          ...mortgage,
                          isMortgaged: false,
                          bankName: "",
                          loanAcc: "",
                          outstandingAmount: "",
                          outstandingWords: "",
                        })
                      }
                      className="w-3.5 h-3.5 accent-[#8D81F2] rounded-none cursor-pointer"
                    />
                    <span className="text-xs text-slate-700 font-medium uppercase tracking-wide group-hover:text-[#8D81F2] transition-colors">
                      Not Mortgaged
                    </span>
                  </label>
                </div>
                {mortgage.isMortgaged && (
                  <div className="grid md:grid-cols-2 gap-4 md:gap-5 pt-4 border-t border-slate-100 animate-fade-in">
                    <SelectField
                      label="Bank Name"
                      name="bankName"
                      value={mortgage.bankName}
                      onChange={handleMortgageChange}
                      options={loanBankOptions}
                    />
                    <InputField
                      label="Loan Account No."
                      name="loanAcc"
                      value={mortgage.loanAcc}
                      onChange={handleMortgageChange}
                    />
                    <InputField
                      label="Outstanding Amount"
                      name="outstandingAmount"
                      value={mortgage.outstandingAmount}
                      onChange={handleMortgageChange}
                      placeholder="e.g. 91,00,000"
                    />
                    <InputField
                      label="Amount in Words"
                      name="outstandingWords"
                      value={mortgage.outstandingWords}
                      onChange={handleMortgageChange}
                      placeholder="Auto-generates spelling..."
                      readOnly
                    />
                  </div>
                )}
              </div>
            </section>

            <hr className="border-slate-100 animate-on-scroll" />

            {/* ================= SECTION 7: BROKERAGE & DEADLINE ================= */}
            <section className="animate-on-scroll">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                    7
                  </span>{" "}
                  Completion Deadline & Brokerage
                </h2>
                {!showBrokerage && (
                  <button
                    type="button"
                    onClick={() => setShowBrokerage(true)}
                    className="font-poppins px-4 py-2 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-medium uppercase tracking-widest border-[0.5px] border-[#efedff] hover:bg-[#8D81F2] hover:text-white transition-all rounded-none"
                  >
                    + Add Broker
                  </button>
                )}
              </div>

              <div className="p-5 md:p-6 bg-white border-[0.5px] border-slate-200 shadow-sm rounded-none">
                <div className="grid md:grid-cols-2 gap-4">
                  <InputField
                    label="Completion Timeframe (Days)"
                    type="number"
                    name="completionTimeframeDays"
                    value={brokerage.completionTimeframeDays}
                    onChange={(e) =>
                      handleObjectChange(e, brokerage, setBrokerage)
                    }
                    placeholder="e.g. 60"
                  />
                  <InputField
                    label="Auto-Calculated Completion Date"
                    value={
                      execution.date && brokerage.completionTimeframeDays
                        ? (() => {
                            const parsedDays = parseInt(
                              brokerage.completionTimeframeDays,
                              10,
                            );
                            if (isNaN(parsedDays)) return "";
                            const [y, m, d] = execution.date.split("-");
                            const dateObj = new Date(y, parseInt(m) - 1, d);
                            dateObj.setDate(dateObj.getDate() + parsedDays);
                            return formatLegalDate(
                              `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1).toString().padStart(2, "0")}-${dateObj.getDate().toString().padStart(2, "0")}`,
                            );
                          })()
                        : ""
                    }
                    readOnly
                    placeholder="Last date of Transactions"
                  />
                </div>

                {showBrokerage && (
                  <div className="mt-6 pt-6 border-t border-slate-100 relative grid md:grid-cols-2 gap-4 animate-fade-in animate-on-scroll">
                    <button
                      type="button"
                      onClick={() => {
                        setShowBrokerage(false);
                        setBrokerage({
                          ...brokerage,
                          sellerBrokerName: "",
                          purchaserBrokerName: "",
                          sellerBrokerPercent: "",
                          purchaserBrokerPercent: "",
                        });
                      }}
                      className="font-poppins absolute -top-3 right-0 text-red-500 text-[10px] font-medium uppercase bg-red-50 border-[0.5px] border-red-100 px-3 py-1.5 hover:bg-red-100 transition tracking-widest"
                    >
                      Remove Brokers
                    </button>
                    <div className="border-[0.5px] border-slate-200 p-5 bg-[#fcfdff]">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-4">
                        Seller Broker
                      </h3>
                      <InputField
                        label="Name(s)"
                        name="sellerBrokerName"
                        value={brokerage.sellerBrokerName}
                        onChange={(e) =>
                          handleObjectChange(e, brokerage, setBrokerage)
                        }
                        className="mb-4"
                      />
                      <InputField
                        label="Brokerage %"
                        name="sellerBrokerPercent"
                        value={brokerage.sellerBrokerPercent}
                        onChange={(e) =>
                          handleObjectChange(e, brokerage, setBrokerage)
                        }
                        placeholder="e.g. 2%"
                      />
                    </div>
                    <div className="border-[0.5px] border-slate-200 p-5 bg-[#fcfdff]">
                      <h3 className="font-poppins text-[#8D81F2] font-medium text-[10px] tracking-widest uppercase border-[0.5px] border-[#8D81F2] px-2 py-1 bg-[#f8f7ff] inline-block mb-4">
                        Purchaser Broker
                      </h3>
                      <InputField
                        label="Name(s)"
                        name="purchaserBrokerName"
                        value={brokerage.purchaserBrokerName}
                        onChange={(e) =>
                          handleObjectChange(e, brokerage, setBrokerage)
                        }
                        className="mb-4"
                      />
                      <InputField
                        label="Brokerage %"
                        name="purchaserBrokerPercent"
                        value={brokerage.purchaserBrokerPercent}
                        onChange={(e) =>
                          handleObjectChange(e, brokerage, setBrokerage)
                        }
                        placeholder="e.g. 2%"
                      />
                    </div>
                  </div>
                )}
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
                disabled={isSaving}
                style={gradientStyle}
                className="font-pp-agrandir w-full sm:w-auto text-white px-8 py-3 md:py-4 text-sm font-medium shadow-lg hover:shadow-xl hover:shadow-[#8D81F2]/20 hover:opacity-95 active:scale-[0.98] transition-all rounded-none uppercase tracking-wide flex justify-center items-center gap-2 disabled:opacity-75"
              >
                {isSaving ? "SAVING..." : "GENERATE MOU DOCUMENT"}
                {!isSaving && (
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
                )}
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

export default MouInputForm;
