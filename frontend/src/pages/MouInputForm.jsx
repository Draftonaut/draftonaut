import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";
import bgImage from "../assets/formbg.webp";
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
      <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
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
        className={`w-full h-11 px-4 text-sm border text-slate-800 outline-none rounded-none transition-all duration-200 ${
          readOnly
            ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed font-semibold"
            : "bg-slate-50 border-slate-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300"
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

// =========================================================================
// 2. MAIN MOU COMPONENT
// =========================================================================
function MouInputForm() {
  const navigate = useNavigate();
  const scrollRef = useRef(null); // Ref for perfect mobile scroll targeting

  // --- State for Forms ---
  const [isUploading, setIsUploading] = useState({ type: null, index: null });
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
    // POSSESSION TRANCHE FIELDS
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
      root: scrollRef.current, // Target the specific scroll container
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

    // Re-select elements that are not yet visible to handle dynamically added fields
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

  const handleContinue = () => {
    // -------------------------------------------------------------
    // DYNAMIC GRAMMAR GENERATOR (Based on Single vs Multiple & Gender)
    // -------------------------------------------------------------
    const getGrammarTokens = (entities) => {
      if (entities.length > 1) {
        // Plural Grammar
        return {
          pronounTheir: "their",
          pronounThey: "they",
          verbIs: "are",
          verbHas: "have",
        };
      } else {
        // Singular Grammar (Check Male / Female titles)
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
        // DYNAMIC GRAMMAR BASED ON COUNT & GENDER INJECTED HERE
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

    localStorage.setItem("generatedMouData", JSON.stringify(finalData));
    localStorage.setItem("currentPreviewDoc", "MOU");
    navigate("/mou-preview");
  };

  return (
    <div
      className="fixed inset-0 w-full h-full bg-slate-50 overflow-hidden font-futura"
      style={{
        fontFamily: "Futura PT, Futura, sans-serif",
      }}
    >
      {/* 1. DESKTOP LOGO BACKGROUND: Hidden on mobile */}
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

      {/* 3. RIGHT SIDE: Form Container mapped with scrollRef */}
      <div
        ref={scrollRef}
        className="absolute right-0 top-0 h-full w-full lg:w-1/2 flex flex-col bg-white lg:bg-white/95 lg:backdrop-blur-md lg:border-l border-white/40 z-10 lg:shadow-[-20px_0_40px_rgba(0,0,0,0.1)] overflow-y-auto custom-scrollbar"
      >
        {/* 2. MOBILE HEADER: Inside scroll container but sticky/top to avoid layout break */}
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

        {/* Form Area */}
        <div className="w-full max-w-3xl mx-auto p-5 md:p-10 lg:p-12 flex flex-col space-y-10 pb-20">
          {/* HEADER SECTION */}
          <div className="border-b border-slate-200 pb-6 text-center lg:text-left pt-2 lg:pt-0 animate-on-scroll">
            <div className="inline-flex items-center justify-center px-3 py-1 mb-4 bg-[#f8f7ff] border border-[#efedff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-widest rounded-none">
              AI Powered MOU
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Generate New MOU
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Fill in the details below to draft your Memorandum of
              Understanding.
            </p>
          </div>

          {/* ================= SECTION 1: EXECUTION ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  1
                </span>{" "}
                Execution Details
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-4 md:p-5 bg-slate-50 border border-slate-200 rounded-none">
              <SelectField
                label="Execution Place"
                name="place"
                value={execution.place}
                onChange={(e) => handleObjectChange(e, execution, setExecution)}
                options={executionPlaces}
              />
              <InputField
                label="Execution Date"
                type="date"
                name="date"
                value={execution.date}
                onChange={(e) => handleObjectChange(e, execution, setExecution)}
                isLegalDate={true}
              />
            </div>
          </section>

          {/* ================= SECTION 2: SELLERS ================= */}
          <section>
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200 animate-on-scroll">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  2
                </span>{" "}
                Transferor(s) / Seller(s)
              </h2>
            </div>
            <div className="p-4 md:p-5 mb-5 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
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
                  className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  {/* Title & Action Buttons Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider">
                      Seller #{index + 1}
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
                            className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition whitespace-nowrap"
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
                          onClick={() => openCamera(index, "seller")}
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200 hover:bg-slate-200 transition whitespace-nowrap"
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

                      {/* Remove Button */}
                      {sellers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeField(index, sellers, setSellers)
                          }
                          className="text-[10px] bg-red-50 text-red-600 px-3 py-1.5 border border-red-100 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                    <div className="flex gap-3">
                      <SelectField
                        label="Title"
                        name="title"
                        value={seller.title}
                        onChange={(e) =>
                          handleArrayChange(index, e, sellers, setSellers)
                        }
                        options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                        className="w-[35%]"
                      />
                      <InputField
                        label="Full Legal Name"
                        name="fullName"
                        value={seller.fullName}
                        onChange={(e) =>
                          handleArrayChange(index, e, sellers, setSellers)
                        }
                        placeholder="e.g. John Doe"
                        className="w-[65%]"
                      />
                    </div>
                    <div className="flex gap-3">
                      <InputField
                        label="Age"
                        name="age"
                        type="number"
                        value={seller.age}
                        onChange={(e) =>
                          handleArrayChange(index, e, sellers, setSellers)
                        }
                        placeholder="Years"
                        className="w-[35%]"
                      />
                      <InputField
                        label="PAN Card No."
                        name="panCard"
                        value={seller.panCard}
                        onChange={(e) =>
                          handleArrayChange(index, e, sellers, setSellers)
                        }
                        placeholder="ABCDE1234F"
                        className="w-[65%] uppercase"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                addField(sellers, setSellers, {
                  title: "",
                  fullName: "",
                  age: "",
                  panCard: "",
                })
              }
              className="mt-4 px-4 py-2 text-[#8D81F2] bg-[#f8f7ff] hover:bg-[#efedff] text-xs font-bold uppercase tracking-wide transition flex items-center gap-2 rounded-none animate-on-scroll"
            >
              + Add Another Seller
            </button>
          </section>

          {/* ================= SECTION 3: PURCHASERS ================= */}
          <section>
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200 animate-on-scroll">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  3
                </span>{" "}
                Transferee(s) / Purchaser(s)
              </h2>
            </div>
            <div className="p-4 md:p-5 mb-5 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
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
                  className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm transition hover:border-[#8D81F2]/40 rounded-none animate-on-scroll"
                  style={{ transitionDelay: `${index * 0.1}s` }}
                >
                  {/* Title & Action Buttons Row */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                    <h3 className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider">
                      Purchaser #{index + 1}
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
                            className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition whitespace-nowrap"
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
                          onClick={() => openCamera(index, "purchaser")}
                          className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200 hover:bg-slate-200 transition whitespace-nowrap"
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

                      {/* Remove Button */}
                      {purchasers.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            removeField(index, purchasers, setPurchasers)
                          }
                          className="text-[10px] bg-red-50 text-red-600 px-3 py-1.5 border border-red-100 hover:bg-red-100 font-bold uppercase tracking-wider transition rounded-none"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                    <div className="flex gap-3">
                      <SelectField
                        label="Title"
                        name="title"
                        value={purchaser.title}
                        onChange={(e) =>
                          handleArrayChange(index, e, purchasers, setPurchasers)
                        }
                        options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                        className="w-[35%]"
                      />
                      <InputField
                        label="Full Legal Name"
                        name="fullName"
                        value={purchaser.fullName}
                        onChange={(e) =>
                          handleArrayChange(index, e, purchasers, setPurchasers)
                        }
                        placeholder="e.g. Jane Doe"
                        className="w-[65%]"
                      />
                    </div>
                    <div className="flex gap-3">
                      <InputField
                        label="Age"
                        name="age"
                        type="number"
                        value={purchaser.age}
                        onChange={(e) =>
                          handleArrayChange(index, e, purchasers, setPurchasers)
                        }
                        placeholder="Years"
                        className="w-[35%]"
                      />
                      <InputField
                        label="PAN Card No."
                        name="panCard"
                        value={purchaser.panCard}
                        onChange={(e) =>
                          handleArrayChange(index, e, purchasers, setPurchasers)
                        }
                        placeholder="ABCDE1234F"
                        className="w-[65%] uppercase"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                addField(purchasers, setPurchasers, {
                  title: "",
                  fullName: "",
                  age: "",
                  panCard: "",
                })
              }
              className="mt-4 px-4 py-2 text-[#8D81F2] bg-[#f8f7ff] hover:bg-[#efedff] text-xs font-bold uppercase tracking-wide transition flex items-center gap-2 rounded-none animate-on-scroll"
            >
              + Add Another Purchaser
            </button>
          </section>

          {/* ================= SECTION 4: PROPERTY DETAILS ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  4
                </span>{" "}
                Property Details
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4 md:gap-5 p-5 md:p-6 bg-white border border-slate-200 shadow-sm mb-6 rounded-none">
              <SelectField
                label="Property Category"
                name="propertyType"
                value={property.propertyType}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                options={["Residential", "Commercial"]}
              />

              {/* BRAND NEW: Unit Type Field */}
              <SelectField
                label="Unit Type"
                name="unitType"
                value={property.unitType}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                options={["Flat", "Apartment", "Shop", "Row House", "Unit"]}
              />

              {/* Dynamic Label for Unit Number */}
              <InputField
                label={`${property.unitType} Number`}
                name="flatNo"
                value={property.flatNo}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder={`e.g. ${property.unitType === "Shop" ? "S-12" : "A-101"}`}
              />

              <div>
                <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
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
                    className="w-2/3 h-11 px-4 text-sm border border-r-0 border-slate-200 bg-slate-50 text-slate-800 outline-none rounded-none transition-all duration-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300"
                  />
                  <select
                    name="societySuffix"
                    value={property.societySuffix}
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    className="w-1/3 h-11 px-2 text-[10px] sm:text-[11px] font-bold border border-slate-200 bg-slate-100 text-slate-700 outline-none rounded-none transition-all duration-200 focus:bg-white focus:border-[#8D81F2] hover:border-slate-300 cursor-pointer"
                  >
                    <option value="">(No Suffix)</option>
                    <option value="CHS LTD">CHS LTD</option>
                    <option value="CO-OPERATIVE HOUSING SOCIETY LTD">
                      CO-OPERATIVE HOUSING SOCIETY LTD
                    </option>
                  </select>
                </div>
              </div>

              <InputField
                label="Full Property Address"
                name="fullAddress"
                value={property.fullAddress}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="Detailed address of the property..."
                className="md:col-span-2"
              />
            </div>
          </section>

          {/* ================= SECTION 5: FINANCIAL OVERVIEW ================= */}
          <section>
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200 animate-on-scroll">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  5
                </span>{" "}
                Financial Overview
              </h2>
            </div>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-none animate-on-scroll">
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
                  className="bg-white"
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
                  className="bg-white"
                  readOnly
                />
              </div>

              {showTDS && (
                <div className="p-4 bg-amber-50 border border-amber-200 shadow-sm rounded-none animate-fade-in grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <h3 className="text-xs font-bold text-amber-600 uppercase tracking-wider flex items-center gap-2">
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

              <div className="pt-2 border-t border-slate-200 mt-4 animate-on-scroll">
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">
                  Add Payment Tranches
                </p>
                <div className="flex flex-wrap gap-2">
                  {!showToken && (
                    <button
                      type="button"
                      onClick={() => setShowToken(true)}
                      className="px-3 py-1.5 bg-white border border-[#8D81F2] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                    >
                      + Token
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={addPartPayment}
                    className="px-3 py-1.5 bg-white border border-[#8D81F2] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                  >
                    + Part Payment
                  </button>
                  {!showPossession && (
                    <button
                      type="button"
                      onClick={() => setShowPossession(true)}
                      className="px-3 py-1.5 bg-white border border-[#8D81F2] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                    >
                      + Possession Payment
                    </button>
                  )}
                  {!showFullFinal && (
                    <button
                      type="button"
                      onClick={() => setShowFullFinal(true)}
                      className="px-3 py-1.5 bg-white border border-[#8D81F2] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                    >
                      + Full & Final Payment
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={addCashPayment}
                    className="px-3 py-1.5 bg-white border border-[#8D81F2] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                  >
                    + Cash Payment
                  </button>
                  {!showLoan && (
                    <button
                      type="button"
                      onClick={() => setShowLoan(true)}
                      className="px-3 py-1.5 bg-white border border-[#8D81F2] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                    >
                      + Home Loan
                    </button>
                  )}
                </div>
              </div>

              {/* 1. TOKEN */}
              {showToken && (
                <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-none relative animate-fade-in">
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
                    className="absolute -top-2.5 right-2 text-red-500 text-[10px] font-bold uppercase bg-red-50 px-2 py-1 border border-red-100 hover:bg-red-100 transition"
                  >
                    Remove
                  </button>
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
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
                      className="bg-slate-50"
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
                <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-none animate-fade-in animate-on-scroll">
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                    Part Payment(s)
                  </h3>
                  {partPayments.map((payment, index) => (
                    <div
                      key={index}
                      className="relative bg-slate-50 p-4 border border-slate-200 mb-4"
                    >
                      <button
                        type="button"
                        onClick={() => removePartPayment(index)}
                        className="absolute -top-2.5 right-2 text-red-500 text-[10px] font-bold uppercase bg-red-50 px-2 py-1 border border-red-100 hover:bg-red-100 transition"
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
                          className="bg-white"
                        />
                      </div>
                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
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
                  <button
                    type="button"
                    onClick={addPartPayment}
                    className="px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                  >
                    + Add Another Part Payment
                  </button>
                </div>
              )}

              {/* 3. POSSESSION TRANCHE WITH AUTO-RECEIPT NOTICE */}
              {showPossession && (
                <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-none relative animate-fade-in animate-on-scroll">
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
                    className="absolute -top-2.5 right-2 text-red-500 text-[10px] font-bold uppercase bg-red-50 px-2 py-1 border border-red-100 hover:bg-red-100 transition"
                  >
                    Remove
                  </button>
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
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
                      className="bg-slate-50"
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

                  {/* AUTO RECEIPT CONFIRMATION UI */}
                  <div className="mt-4 p-3 bg-[#f8f7ff] border border-[#efedff] flex items-start gap-2">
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
                          strokeWidth="2"
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider">
                        Possession Point & Receipt Auto-Generated
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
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
                <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-none relative animate-fade-in animate-on-scroll">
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
                    className="absolute -top-2.5 right-2 text-red-500 text-[10px] font-bold uppercase bg-red-50 px-2 py-1 border border-red-100 hover:bg-red-100 transition"
                  >
                    Remove
                  </button>
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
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
                      className="bg-slate-50"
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
                <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-none animate-fade-in animate-on-scroll">
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                    Cash Payment Schedule
                  </h3>
                  {cashPayments.map((payment, index) => (
                    <div
                      key={index}
                      className="relative bg-slate-50 p-4 border border-slate-200 mb-4 grid md:grid-cols-2 lg:grid-cols-4 gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => removeCashPayment(index)}
                        className="absolute -top-2.5 right-2 text-red-500 text-[10px] font-bold uppercase bg-red-50 px-2 py-1 border border-red-100 hover:bg-red-100 transition"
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
                        className="bg-white"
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
                  <button
                    type="button"
                    onClick={addCashPayment}
                    className="px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                  >
                    + Add Another Cash Payment
                  </button>
                </div>
              )}

              {/* 6. LOAN */}
              {showLoan && (
                <div className="p-4 bg-white border border-slate-200 shadow-sm rounded-none relative animate-fade-in animate-on-scroll">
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
                    className="absolute -top-2.5 right-2 text-red-500 text-[10px] font-bold uppercase bg-red-50 px-2 py-1 border border-red-100 hover:bg-red-100 transition"
                  >
                    Remove
                  </button>
                  <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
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
                      className="bg-slate-50"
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

          {/* ================= SECTION 6: MORTGAGE DETAILS ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  6
                </span>{" "}
                Mortgage Status
              </h2>
            </div>
            <div className="p-4 md:p-5 bg-slate-50 border border-slate-200 rounded-none mb-6">
              <div className="flex gap-6 mb-4">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input
                    type="radio"
                    checked={mortgage.isMortgaged === true}
                    onChange={() =>
                      setMortgage({ ...mortgage, isMortgaged: true })
                    }
                    className="w-4 h-4 accent-[#8D81F2] cursor-pointer"
                  />
                  <span className="text-sm text-slate-700 font-semibold group-hover:text-[#8D81F2] transition-colors">
                    Property is Mortgaged
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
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
                    className="w-4 h-4 accent-[#8D81F2] cursor-pointer"
                  />
                  <span className="text-sm text-slate-700 font-semibold group-hover:text-[#8D81F2] transition-colors">
                    Not Mortgaged
                  </span>
                </label>
              </div>
              {mortgage.isMortgaged && (
                <div className="grid md:grid-cols-2 gap-4 md:gap-5 bg-white p-4 border border-slate-200 animate-fade-in">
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
                    className="bg-slate-50"
                    readOnly
                  />
                </div>
              )}
            </div>
          </section>

          {/* ================= SECTION 7: BROKERAGE & DEADLINE ================= */}
          <section className="animate-on-scroll">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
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
                  className="px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase rounded-none hover:bg-[#efedff] transition"
                >
                  + Add Broker
                </button>
              )}
            </div>
            <div className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm rounded-none">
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
                  className="bg-slate-50"
                />
              </div>

              {showBrokerage && (
                <div className="mt-6 pt-6 border-t border-slate-200 relative grid md:grid-cols-2 gap-4 animate-fade-in animate-on-scroll">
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
                    className="absolute -top-3 right-0 text-red-500 text-[10px] font-bold uppercase bg-red-50 border border-red-100 px-2 py-1 hover:bg-red-100 transition"
                  >
                    Remove Brokers
                  </button>
                  <div className="border border-slate-200 p-4">
                    <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                      Seller Broker
                    </h3>
                    <InputField
                      label="Name(s)"
                      name="sellerBrokerName"
                      value={brokerage.sellerBrokerName}
                      onChange={(e) =>
                        handleObjectChange(e, brokerage, setBrokerage)
                      }
                      className="mb-3"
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
                  <div className="border border-slate-200 p-4">
                    <h3 className="text-xs font-bold text-[#8D81F2] mb-4 uppercase tracking-wider">
                      Purchaser Broker
                    </h3>
                    <InputField
                      label="Name(s)"
                      name="purchaserBrokerName"
                      value={brokerage.purchaserBrokerName}
                      onChange={(e) =>
                        handleObjectChange(e, brokerage, setBrokerage)
                      }
                      className="mb-3"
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
              Generate MOU Document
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
          {/* Light overlay so the background image remains very clear */}
          <div className="absolute inset-0  pointer-events-none"></div>

          {/* Compact Vertical Modal */}
          <div className=" w-full max-w-sm flex flex-col relative z-10 rounded-none  p-6">
            {/* Header Text */}
            <div className="text-center mb-4">
              <h3 className="text-3xl font-bold text-white tracking-tight">
                Scan PAN Card
              </h3>
              <p className="text-xs text-white mt-1 uppercase  tracking-widest">
                Align card inside the frame
              </p>
            </div>

            {/* Camera View (Exactly standard ID Card Ratio -> aspect-[8/5]) */}
            <div className="w-full bg-black relative flex items-center justify-center aspect-8/5 overflow-hidden mb-4 border border-slate-200 shadow-inner">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              ></video>

              {/* Crisp Target Outline */}
              <div className="absolute inset-4 pointer-events-none border-[3px] border-[#8D81F2] shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] z-20"></div>
            </div>

            {/* Buttons Row: Capture Button + Smaller Circular X Button side-by-side */}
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

        /* =========================================================
            PERFECT SCROLL ANIMATIONS (Slow & Synced)
            ========================================================= */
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
      `}</style>
    </div>
  );
}

export default MouInputForm;
