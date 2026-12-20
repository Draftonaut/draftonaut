import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { auth } from "../firebase";
import whiteLogo from "../assets/wlogo.png";
import bgImage from "../assets/pcbg.png";
import camBg from "../assets/background.webp";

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
// INDIAN NUMBER FORMATTER & WORDS CONVERTER
// =========================================================================
const formatIndianComma = (value) => {
  if (!value) return "";
  const num = value.toString().replace(/\D/g, "");
  if (!num) return "";
  return Number(num).toLocaleString("en-IN");
};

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
  isLegalDate = false,
  isPaymentDate = false,
}) => {
  if (type === "date") {
    const formatted = value
      ? isPaymentDate
        ? formatPaymentDate(value)
        : isLegalDate
          ? formatLegalDate(value)
          : formatPaymentDate(value)
      : "";

    return (
      <div className={className}>
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <div className="relative">
          <input
            type="text"
            value={formatted}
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
            value={value || ""}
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
        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
          {label}
        </label>
        <textarea
          name={name}
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
          readOnly={readOnly}
          className="font-questrial w-full bg-white border border-slate-200/90 px-3 py-2 rounded-lg text-[13.5px] text-[#0F172A] outline-none placeholder:text-slate-400 focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 transition-all h-16 resize-none"
        />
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

const SectionHeader = ({ id, number, title, action }) => (
  <div
    id={id}
    className="scroll-mt-4 flex items-center justify-between gap-2 mb-2.5"
  >
    <div className="flex items-center gap-2.5">
      <span className="w-5 h-5 rounded-full bg-[#0B1221] text-white text-[11px] flex items-center justify-center shrink-0">
        {number}
      </span>
      <h2 className="text-[16px] text-[#0F172A] tracking-tight">{title}</h2>
    </div>
    {action}
  </div>
);

const SECTIONS = [
  { id: "sec-execution", number: "1", label: "Execution Details" },
  { id: "sec-sellers", number: "2", label: "Seller(s)" },
  { id: "sec-purchasers", number: "3", label: "Purchaser(s)" },
  { id: "sec-property", number: "4", label: "Property Details" },
  { id: "sec-financials", number: "5", label: "Financial Overview" },
  { id: "sec-mortgage", number: "6", label: "Mortgage Status" },
  { id: "sec-brokerage", number: "7", label: "Deadline & Brokerage" },
];

// =========================================================================
// MAIN MOU COMPONENT
// =========================================================================
function MouInputForm() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  const [isUploading, setIsUploading] = useState({ type: null, index: null });
  const [isSaving, setIsSaving] = useState(false);
  const [execution, setExecution] = useState({ place: "", date: "" });
  const [sellers, setSellers] = useState([
    { title: "Mr.", fullName: "", age: "", panCard: "" },
  ]);
  const [sellerAddress, setSellerAddress] = useState("");
  const [purchasers, setPurchasers] = useState([
    { title: "Mr.", fullName: "", age: "", panCard: "" },
  ]);
  const [purchaserAddress, setPurchaserAddress] = useState("");

  const [property, setProperty] = useState({
    propertyType: "Residential",
    unitType: "Flat",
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

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // =========================================================================
  // CAMERA HANDLERS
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

  const addSeller = () =>
    setSellers([
      ...sellers,
      { title: "Mr.", fullName: "", age: "", panCard: "" },
    ]);
  const removeSeller = (index) =>
    sellers.length > 1 && setSellers(sellers.filter((_, i) => i !== index));

  const addPurchaser = () =>
    setPurchasers([
      ...purchasers,
      { title: "Mr.", fullName: "", age: "", panCard: "" },
    ]);
  const removePurchaser = (index) =>
    purchasers.length > 1 &&
    setPurchasers(purchasers.filter((_, i) => i !== index));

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
  // SAVE TO DATABASE
  // =========================================================================
  const handleContinue = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert("Please log in to save your document.");
      return;
    }

    setIsSaving(true);

    try {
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
          .btn-premium:hover:not(:disabled) {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover:not(:disabled)::after {
            transform: translateX(120%);
          }
          .btn-premium:active:not(:disabled) {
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
                Memorandum of Understanding
              </h1>
              <p className="text-white/70 text-[13px] mt-1.5 leading-relaxed">
                Scan PAN cards or fill in the sections below to generate your
                MOU draft.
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

            {(financials.totalConsideration || financials.regConsideration) && (
              <div className="pt-4 border-t border-white/15 space-y-2">
                <p className="text-[10.5px] uppercase tracking-widest text-white/55">
                  Deal Snapshot
                </p>
                <div className="bg-white/[0.07] border border-white/12 rounded-xl p-3.5 space-y-2 text-xs">
                  {financials.totalConsideration && (
                    <div className="flex justify-between text-white/80">
                      <span>Total Value</span>
                      <span className="text-white">
                        ₹{financials.totalConsideration}
                      </span>
                    </div>
                  )}
                  {financials.regConsideration && (
                    <div className="flex justify-between text-white/80">
                      <span>Agreement Value</span>
                      <span className="text-white">
                        ₹{financials.regConsideration}
                      </span>
                    </div>
                  )}
                  {showTDS && financials.tdsAmount && (
                    <div className="pt-2 border-t border-white/10 flex justify-between text-amber-200">
                      <span>TDS (1%)</span>
                      <span>₹{financials.tdsAmount}</span>
                    </div>
                  )}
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
                  Generate New MOU
                </h1>
                <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                  Fill in the details below or scan PAN cards to draft your
                  Memorandum of Understanding.
                </p>
              </div>

              {/* ================= SECTION 1: EXECUTION ================= */}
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

              {/* ================= SECTION 2: SELLERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.08s" }}
              >
                <SectionHeader
                  id="sec-sellers"
                  number="2"
                  title="Transferor(s) / Seller(s)"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Sellers"
                    name="sellerAddress"
                    value={sellerAddress}
                    onChange={(e) => setSellerAddress(e.target.value)}
                    placeholder="Enter shared residential address..."
                  />

                  {sellers.map((seller, index) => (
                    <div
                      key={`seller-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Seller #{index + 1}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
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
                              disabled={
                                isUploading.type === "seller" &&
                                isUploading.index === index
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-[#0B1221] text-[11px] border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                            >
                              {isUploading.type === "seller" &&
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
                            onClick={() => openCamera(index, "seller")}
                            disabled={
                              isUploading.type === "seller" &&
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

                          {sellers.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeSeller(index)}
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
                          value={seller.title}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={seller.fullName}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="e.g. Rajesh Sharma"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          name="age"
                          type="number"
                          value={seller.age}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="Years"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={seller.panCard}
                          onChange={(e) =>
                            handleArrayChange(index, e, sellers, setSellers)
                          }
                          placeholder="ABCDE1234F"
                          className="sm:col-span-3 uppercase"
                        />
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

              {/* ================= SECTION 3: PURCHASERS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.12s" }}
              >
                <SectionHeader
                  id="sec-purchasers"
                  number="3"
                  title="Transferee(s) / Purchaser(s)"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <InputField
                    label="Common Address for All Purchasers"
                    name="purchaserAddress"
                    value={purchaserAddress}
                    onChange={(e) => setPurchaserAddress(e.target.value)}
                    placeholder="Enter shared residential address..."
                  />

                  {purchasers.map((purchaser, index) => (
                    <div
                      key={`purchaser-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 animate-enter"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Purchaser #{index + 1}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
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
                              disabled={
                                isUploading.type === "purchaser" &&
                                isUploading.index === index
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-[#0B1221] text-[11px] border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
                            >
                              {isUploading.type === "purchaser" &&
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
                            onClick={() => openCamera(index, "purchaser")}
                            disabled={
                              isUploading.type === "purchaser" &&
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

                          {purchasers.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removePurchaser(index)}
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
                          value={purchaser.title}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="Full Legal Name"
                          name="fullName"
                          value={purchaser.fullName}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          placeholder="e.g. Amit Patil"
                          className="sm:col-span-5"
                        />
                        <InputField
                          label="Age"
                          name="age"
                          type="number"
                          value={purchaser.age}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          placeholder="Years"
                          className="sm:col-span-2"
                        />
                        <InputField
                          label="PAN Card No."
                          name="panCard"
                          value={purchaser.panCard}
                          onChange={(e) =>
                            handleArrayChange(
                              index,
                              e,
                              purchasers,
                              setPurchasers,
                            )
                          }
                          placeholder="ABCDE1234F"
                          className="sm:col-span-3 uppercase"
                        />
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

              {/* ================= SECTION 4: PROPERTY DETAILS ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.16s" }}
              >
                <SectionHeader
                  id="sec-property"
                  number="4"
                  title="Property Details"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <SelectField
                    label="Property Category"
                    name="propertyType"
                    value={property.propertyType}
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    options={["Residential", "Commercial"]}
                  />
                  <SelectField
                    label="Unit Type"
                    name="unitType"
                    value={property.unitType}
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    options={["Flat", "Apartment", "Shop", "Row House", "Unit"]}
                  />
                  <InputField
                    label={`${property.unitType} Number`}
                    name="flatNo"
                    value={property.flatNo}
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    placeholder={`e.g. ${property.unitType === "Shop" ? "S-12" : "A-101"}`}
                  />
                  <div>
                    <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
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
                        className="font-questrial w-3/5 px-3 py-2 text-[13.5px] border border-r-0 border-slate-200/90 rounded-l-lg bg-white text-[#0F172A] outline-none focus:border-[#0B1221]"
                      />
                      <select
                        name="societySuffix"
                        value={property.societySuffix}
                        onChange={(e) =>
                          handleObjectChange(e, property, setProperty)
                        }
                        className="font-questrial w-2/5 px-2 py-2 text-[11px] border border-slate-200/90 rounded-r-lg bg-slate-100/70 text-slate-700 outline-none focus:bg-white focus:border-[#0B1221] cursor-pointer"
                      >
                        <option value="">(None)</option>
                        <option value="CHS LTD">CHS LTD</option>
                        <option value="CO-OPERATIVE HOUSING SOCIETY LTD">
                          CO-OP HSG SOC
                        </option>
                      </select>
                    </div>
                  </div>

                  <InputField
                    label="Full Property Address"
                    name="fullAddress"
                    type="textarea"
                    value={property.fullAddress}
                    onChange={(e) =>
                      handleObjectChange(e, property, setProperty)
                    }
                    placeholder="Detailed address of the property..."
                    className="sm:col-span-2 lg:col-span-4"
                  />
                </div>
              </section>

              {/* ================= SECTION 5: FINANCIAL OVERVIEW ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.2s" }}
              >
                <SectionHeader
                  id="sec-financials"
                  number="5"
                  title="Financial Overview"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-3 animate-enter">
                      <div className="sm:col-span-2 text-[11px] text-amber-800 uppercase tracking-wider">
                        Auto-Calculated TDS (1% of Agreement Value)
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
                      />
                    </div>
                  )}

                  {/* Add Payment Tranche Buttons */}
                  <div className="pt-3 border-t border-slate-200/70">
                    <p className="text-[11px] text-slate-600 uppercase tracking-wider mb-2">
                      Add Payment Tranches
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {!showToken && (
                        <button
                          type="button"
                          onClick={() => setShowToken(true)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          + Token
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={addPartPayment}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        + Part Payment
                      </button>
                      {!showPossession && (
                        <button
                          type="button"
                          onClick={() => setShowPossession(true)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          + Possession Payment
                        </button>
                      )}
                      {!showFullFinal && (
                        <button
                          type="button"
                          onClick={() => setShowFullFinal(true)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          + Full &amp; Final
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={addCashPayment}
                        className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        + Cash Payment
                      </button>
                      {!showLoan && (
                        <button
                          type="button"
                          onClick={() => setShowLoan(true)}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                        >
                          + Home Loan
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 1. TOKEN */}
                  {showToken && (
                    <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Token Amount (Before Execution)
                        </span>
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
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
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
                  {partPayments.map((payment, index) => (
                    <div
                      key={`part-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Part Payment #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removePartPayment(index)}
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <SelectField
                          label="Payment Timing"
                          name="timing"
                          value={payment.timing}
                          onChange={(e) => handlePartPaymentChange(index, e)}
                          options={timingOptions}
                        />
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
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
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

                  {/* 3. POSSESSION TRANCHE */}
                  {showPossession && (
                    <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          On Possession Payment
                        </span>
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
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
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
                      <p className="text-[11.5px] text-slate-500 bg-slate-50 border border-slate-200/70 rounded-lg px-3 py-2">
                        A physical possession clause and dedicated Possession
                        Receipt annexure will be auto-attached.
                      </p>
                    </div>
                  )}

                  {/* 4. FULL & FINAL */}
                  {showFullFinal && (
                    <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Full &amp; Final Payment
                        </span>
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
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <SelectField
                          label="Payment Timing"
                          name="fullFinalTiming"
                          value={financials.fullFinalTiming}
                          onChange={handleFinancialsChange}
                          options={timingOptions}
                        />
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
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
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
                  {cashPayments.map((payment, index) => (
                    <div
                      key={`cash-${index}`}
                      className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Cash Payment #{index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeCashPayment(index)}
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                    </div>
                  ))}

                  {/* 6. HOME LOAN */}
                  {showLoan && (
                    <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-3 animate-enter">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                          Home Loan Portion
                        </span>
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
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

              {/* ================= SECTION 6: MORTGAGE ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.24s" }}
              >
                <SectionHeader
                  id="sec-mortgage"
                  number="6"
                  title="Mortgage Status"
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setMortgage({ ...mortgage, isMortgaged: true })
                      }
                      className={`px-3.5 py-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
                        mortgage.isMortgaged
                          ? "bg-[#0B1221] text-white border-[#0B1221]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      Property is Mortgaged
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setMortgage({
                          isMortgaged: false,
                          bankName: "",
                          loanAcc: "",
                          outstandingAmount: "",
                          outstandingWords: "",
                        })
                      }
                      className={`px-3.5 py-1.5 rounded-lg text-xs border transition-all cursor-pointer ${
                        !mortgage.isMortgaged
                          ? "bg-[#0B1221] text-white border-[#0B1221]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      Not Mortgaged
                    </button>
                  </div>

                  {mortgage.isMortgaged && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-200/70 animate-enter">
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

              {/* ================= SECTION 7: BROKERAGE & DEADLINE ================= */}
              <section
                className="animate-enter"
                style={{ animationDelay: "0.28s" }}
              >
                <SectionHeader
                  id="sec-brokerage"
                  number="7"
                  title="Completion Deadline & Brokerage"
                  action={
                    !showBrokerage && (
                      <button
                        type="button"
                        onClick={() => setShowBrokerage(true)}
                        className="px-3 py-1 bg-white border border-slate-200 hover:border-[#0B1221] text-[#0B1221] text-xs rounded-lg transition-colors cursor-pointer"
                      >
                        + Add Broker
                      </button>
                    )
                  }
                />
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                    <div className="pt-3 border-t border-slate-200/70 space-y-2.5 animate-enter">
                      <div className="flex justify-end">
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
                          className="text-xs text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                        >
                          Remove Brokers
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-2.5">
                          <span className="inline-block text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                            Seller Broker
                          </span>
                          <InputField
                            label="Name(s)"
                            name="sellerBrokerName"
                            value={brokerage.sellerBrokerName}
                            onChange={(e) =>
                              handleObjectChange(e, brokerage, setBrokerage)
                            }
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
                        <div className="bg-white border border-slate-200/80 rounded-lg p-3.5 space-y-2.5">
                          <span className="inline-block text-[11px] text-[#0B1221] bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 rounded-md">
                            Purchaser Broker
                          </span>
                          <InputField
                            label="Name(s)"
                            name="purchaserBrokerName"
                            value={brokerage.purchaserBrokerName}
                            onChange={(e) =>
                              handleObjectChange(e, brokerage, setBrokerage)
                            }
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
                    </div>
                  )}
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
                disabled={isSaving}
                className="btn-premium group w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-800/80 text-[13.5px] text-white tracking-wide flex items-center justify-center gap-2.5 cursor-pointer select-none disabled:opacity-70"
              >
                <span className="relative z-10">
                  {isSaving ? "Saving..." : "Generate MOU Document"}
                </span>
                {!isSaving && (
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
                )}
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

export default MouInputForm;
