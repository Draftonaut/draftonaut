import { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import axios from "axios";
import { auth } from "../firebase";
import html2pdf from "html2pdf.js";

// IMPORT YOUR ASSETS HERE
import bgImage from "../assets/agreementbg.webp";
import logoImage from "../assets/logoblue.png";

// 100% FREE LOCAL TINYMCE IMPORTS
import "tinymce/tinymce";
import "tinymce/models/dom";
import "tinymce/themes/silver";
import "tinymce/icons/default";
import "tinymce/skins/ui/oxide/skin.css";

// PLUGINS
import "tinymce/plugins/advlist";
import "tinymce/plugins/autolink";
import "tinymce/plugins/lists";
import "tinymce/plugins/link";
import "tinymce/plugins/image";
import "tinymce/plugins/charmap";
import "tinymce/plugins/preview";
import "tinymce/plugins/anchor";
import "tinymce/plugins/searchreplace";
import "tinymce/plugins/visualblocks";
import "tinymce/plugins/code";
import "tinymce/plugins/fullscreen";
import "tinymce/plugins/insertdatetime";
import "tinymce/plugins/media";
import "tinymce/plugins/table";
import "tinymce/plugins/wordcount";
import "tinymce/plugins/pagebreak";

// =========================================================================
// FORMATTING ENGINE
// =========================================================================

const generatePartyFormats = (parties) => {
  if (!parties || parties.length === 0) return null;

  const validParties = parties.filter(
    (p) => p.fullName && p.fullName.trim() !== "",
  );

  if (validParties.length === 0) return null;

  const formatName = (p) =>
    `${p.title ? p.title.toUpperCase() + " " : ""}${p.fullName.toUpperCase()}`.trim();

  const formatNameWithPan = (p) =>
    `${formatName(p)} (PAN NO. ${p.panCard || ""})`;

  const formatFullDetails = (p, index) => {
    let prefix = validParties.length > 1 ? `${index + 1}) ` : "";
    return `${prefix}<strong>${formatName(p)}</strong> aged ${
      p.age || "N/A"
    } years, <strong>(PAN NO. ${p.panCard || "N/A"})</strong>`;
  };

  const buildBlock = (formatFn) => {
    if (validParties.length === 1) {
      return formatFn(validParties[0], 0);
    }
    const allButLast = validParties.slice(0, -1).map((p, i) => formatFn(p, i));
    const last = formatFn(
      validParties[validParties.length - 1],
      validParties.length - 1,
    );
    return `${allButLast.join(" and ")} & ${last}`;
  };

  const buildInline = (formatFn) => {
    if (validParties.length === 1) {
      return formatFn(validParties[0]);
    }
    if (validParties.length === 2) {
      return `${formatFn(validParties[0])} & ${formatFn(validParties[1])}`;
    }
    const allButLast = validParties.slice(0, -1).map(formatFn);
    const last = formatFn(validParties[validParties.length - 1]);
    return `${allButLast.join(", ")} & ${last}`;
  };

  return {
    fullDetailsBlock: buildBlock(formatFullDetails),
    namesOnlyBlock: buildBlock((p) => formatName(p)),
    namesWithPanBlock: buildBlock(formatNameWithPan),
    inlineNames: buildInline(formatName),
    inlineNamesWithPan: buildInline(formatNameWithPan),
  };
};

const parseSafeNumber = (val) => {
  if (!val) return 0;
  const cleanVal = String(val).replace(/,/g, "");
  const num = Number(cleanVal);
  return isNaN(num) ? 0 : num;
};

const formatNumericOnly = (amountNum) => {
  if (!amountNum || isNaN(amountNum)) return "Rs. ____________/-";
  return "Rs. " + new Intl.NumberFormat("en-IN").format(amountNum) + "/-";
};

// =========================================================================
// MAIN COMPONENT
// =========================================================================

function GenerateAgreement() {
  const navigate = useNavigate();
  const location = useLocation();
  const editorRef = useRef(null);

  // Core Data States
  const [agreement, setAgreement] = useState("");
  const [pageSize, setPageSize] = useState("A4");

  // UI States
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const downloadMenuRef = useRef(null);

  // Chatbot States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am your Clause Assistant. How can I help you refine this agreement today?",
    },
  ]);
  const chatEndRef = useRef(null);

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        downloadMenuRef.current &&
        !downloadMenuRef.current.contains(event.target)
      ) {
        setIsDownloadMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages, isChatOpen]);

  const handleSendMessage = async (textOverride = null, prefix = "") => {
    const textToSend = textOverride || chatInput;
    if (!textToSend.trim()) return;

    const userMsg = { sender: "user", text: prefix + textToSend };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");

    const loadingMsg = { sender: "bot", text: "Thinking...", isLoading: true };
    setChatMessages((prev) => [...prev, loadingMsg]);

    try {
      const response = await axios.post(
        "https://draftonaut.onrender.com/api/ai-clause",
        {
          prompt: prefix + textToSend,
        },
      );

      const botMsg = { sender: "bot", text: response.data.reply };
      setChatMessages((prev) =>
        prev.filter((msg) => !msg.isLoading).concat(botMsg),
      );
    } catch (error) {
      console.error("AI API Error:", error);
      const errorMsg = {
        sender: "bot",
        text: "Sorry, I couldn't connect to the AI server. Please check if your backend is running.",
      };
      setChatMessages((prev) =>
        prev.filter((msg) => !msg.isLoading).concat(errorMsg),
      );
    }
  };

  const handleQuickAction = (actionType) => {
    const selectedText =
      editorRef.current?.selection?.getContent({ format: "text" }) ||
      "Selected text...";

    if (!selectedText || selectedText === "Selected text...") {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Please select some text in the editor first before using this action, or type your request below.",
        },
      ]);
      return;
    }

    if (actionType === "rephrase") {
      handleSendMessage(selectedText, "Rephrase this clause: ");
    } else if (actionType === "grammar") {
      handleSendMessage(selectedText, "Correct the grammar for: ");
    }
  };

  const exportToWord = () => {
    setIsDownloadMenuOpen(false);
    const preHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Agreement</title></head><body>`;
    const postHtml = "</body></html>";
    const html = preHtml + agreement + postHtml;

    const blob = new Blob(["\ufeff", html], {
      type: "application/msword",
    });

    const downloadLink = document.createElement("a");
    document.body.appendChild(downloadLink);

    if (navigator.msSaveOrOpenBlob) {
      navigator.msSaveOrOpenBlob(blob, "Agreement.doc");
    } else {
      const url = URL.createObjectURL(blob);
      downloadLink.href = url;
      downloadLink.download = "Agreement.doc";
      downloadLink.click();
      URL.revokeObjectURL(url);
    }
    document.body.removeChild(downloadLink);
  };

  const exportToPDF = () => {
    setIsDownloadMenuOpen(false);
    const element = document.createElement("div");
    element.innerHTML = agreement;

    element.style.padding = "40px";
    element.style.fontFamily = "Cambria, Georgia, serif";
    element.style.fontSize = "14pt";
    element.style.lineHeight = "1.5";
    element.style.color = "#000";

    const opt = {
      margin: 0.5,
      filename: "Agreement.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: {
        unit: "in",
        format: pageSize === "A4" ? "a4" : "legal",
        orientation: "portrait",
      },
    };

    html2pdf().set(opt).from(element).save();
  };

  const saveDraft = async () => {
    try {
      const user = auth.currentUser;

      if (!user) {
        alert("Please login first.");
        return;
      }

      const agreementForm = JSON.parse(
        localStorage.getItem("agreementForm") || "{}",
      );
      const ownershipHistory = localStorage.getItem("ownershipHistory") || "";
      const uploadedDocuments = JSON.parse(
        localStorage.getItem("uploadedDocuments") || "[]",
      );

      const title = agreementForm.property?.flatNumber
        ? `${agreementForm.property.propertyType || "Flat"} ${agreementForm.property.flatNumber}`
        : "Untitled Agreement";

      await axios.post("https://draftonaut.onrender.com/api/save-draft", {
        userId: user.uid,
        title,
        agreementForm,
        ownershipHistory,
        finalAgreement: agreement,
        uploadedDocuments,
      });

      alert("Draft Saved Successfully");
    } catch (error) {
      console.log(error);
      alert("Unable to save draft");
    }
  };

  const pageDimensions = {
    A4: { width: "210mm", minHeight: "297mm", printSize: "A4" },
    Legal: { width: "215.9mm", minHeight: "355.6mm", printSize: "legal" },
  };
  const currentLayout = pageDimensions[pageSize];

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("agreementForm") || "{}");

    const isApartment = data.property?.propertyType === "Apartment";
    const propertyLabel = data.property?.propertyType || "Flat";

    const apartmentDesc = `<strong> Apartment No.</strong><strong>${data.property?.fullAddress || ""}</strong>`;

    let rawHistory =
      location.state?.newHistory ||
      localStorage.getItem("extractedHistory") ||
      localStorage.getItem("ownershipHistory") ||
      "";

    localStorage.setItem("ownershipHistory", rawHistory);

    rawHistory = rawHistory.replace(/(?<!^)(\d+\.\s*AND WHEREAS)/g, "\n$1");

    const formattedHistory = rawHistory
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map(
        (line) =>
          `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">${line.trim()}</p>`,
      )
      .join("\n");

    const sellerFmt = generatePartyFormats(data.sellers) || {
      fullDetailsBlock: "N/A",
      namesOnlyBlock: "N/A",
      inlineNames: "N/A",
    };
    const purchaserFmt = generatePartyFormats(data.purchasers) || {
      fullDetailsBlock: "N/A",
      namesOnlyBlock: "N/A",
      inlineNames: "N/A",
    };

    const isSellerPlural = data.sellers && data.sellers.length > 1;
    const isPurchaserPlural = data.purchasers && data.purchasers.length > 1;

    // TRANSFEROR/TRANSFEREE (Standard Flat Grammar)
    const transferorWord = isSellerPlural ? "Transferors" : "Transferor";
    const transfereeWord = isPurchaserPlural ? "Transferees" : "Transferee";
    const sellerTerm = isSellerPlural ? "THE TRANSFERORS" : "THE TRANSFEROR";
    const purchaserTerm = isPurchaserPlural
      ? "THE TRANSFEREES"
      : "THE TRANSFEREE";

    // VENDOR/VENDEE (Apartment Specific Grammar)
    const vendorWord = isSellerPlural ? "Vendors" : "Vendor";
    const vendeeWord = isPurchaserPlural ? "Vendees" : "Vendee";
    const purchaserWord = isPurchaserPlural ? "Purchasers" : "Purchaser";
    const vendorTermCap = isSellerPlural ? "VENDORS/SELLERS" : "VENDOR/SELLER";
    const vendeeTermCap = isPurchaserPlural
      ? "VENDEES/PURCHASERS"
      : "VENDEE/PURCHASER";

    // UNIVERSAL PRONOUNS & VERBS
    const sellerAgree = isSellerPlural ? "agree" : "agrees";
    const purchaserAgree = isPurchaserPlural ? "agree" : "agrees";
    const sellerHave = isSellerPlural ? "have" : "has";
    const purchaserHave = isPurchaserPlural ? "have" : "has";
    const sellerIs = isSellerPlural ? "are" : "is";
    const purchaserIs = isPurchaserPlural ? "are" : "is";
    const sellerDo = isSellerPlural ? "do" : "does";
    const sellerDoth = isSellerPlural ? "do" : "doth";
    const sellerDeclare = isSellerPlural ? "declare" : "declares";
    const sellerConfirm = isSellerPlural ? "confirm" : "confirms";
    const sellerUndertake = isSellerPlural ? "undertake" : "undertakes";
    const sellerAdmit = isSellerPlural ? "admit" : "admits";
    const sellerAcknowledge = isSellerPlural ? "acknowledge" : "acknowledges";
    const sellerCovenant = isSellerPlural ? "covenant" : "covenants";

    const sellerPronoun = isSellerPlural ? "their" : "his/her";
    const sellerPronounSubj = isSellerPlural ? "they" : "he/she";
    const sellerPronounObj = isSellerPlural ? "them" : "him/her";
    const sellerReflexive = isSellerPlural ? "themselves" : "himself/herself";
    const sellerMe = isSellerPlural ? "us" : "me";
    const sellerSayReceived = isSellerPlural
      ? "WE SAY RECEIVED"
      : "I SAY RECEIVED";
    const sellerResignation = isSellerPlural ? "resignations" : "resignation";
    const sellerMember = isSellerPlural ? "members" : "member";

    const purchaserPronoun = isPurchaserPlural ? "their" : "his/her";
    const purchaserPronounSubj = isPurchaserPlural ? "they" : "he/she";
    const purchaserPronounObj = isPurchaserPlural ? "them" : "him/her";
    const purchaserMember = isPurchaserPlural ? "members" : "member";
    const purchaserReflexive = isPurchaserPlural
      ? "themselves"
      : "himself/herself";

    const sellerHeir = isSellerPlural ? "heirs" : "heir";
    const sellerExecutor = isSellerPlural ? "executors" : "executor";
    const sellerAdministrator = isSellerPlural
      ? "administrators"
      : "administrator";
    const sellerAssign = isSellerPlural ? "assigns" : "assign";

    const purchaserHeir = isPurchaserPlural ? "heirs" : "heir";
    const purchaserExecutor = isPurchaserPlural ? "executors" : "executor";
    const purchaserAdministrator = isPurchaserPlural
      ? "administrators"
      : "administrator";
    const purchaserAssign = isPurchaserPlural ? "assigns" : "assign";

    const getInhabitantText = (arr) => {
      const count = arr ? arr.length : 0;
      if (count <= 1) return "an adult Indian Inhabitant";
      if (count === 2) return "both adult Indian Inhabitants";
      if (count > 2) return "all adult Indian Inhabitants";
      return "an adult Indian Inhabitant";
    };

    const sellerInhabitants = getInhabitantText(data.sellers);
    const purchaserInhabitants = getInhabitantText(data.purchasers);

    const formatIndianCurrency = (amount) => {
      if (!amount || amount === "_________________")
        return "Rs. _________________/- (Rupees ____________ Only)";

      const num = parseInt(amount, 10);
      if (isNaN(num))
        return "Rs. _________________/- (Rupees ____________ Only)";

      const formatString = new Intl.NumberFormat("en-IN").format(num);

      const a = [
        "",
        "One ",
        "Two ",
        "Three ",
        "Four ",
        "Five ",
        "Six ",
        "Seven ",
        "Eight ",
        "Nine ",
        "Ten ",
        "Eleven ",
        "Twelve ",
        "Thirteen ",
        "Fourteen ",
        "Fifteen ",
        "Sixteen ",
        "Seventeen ",
        "Eighteen ",
        "Nineteen ",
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

      const inWords = (n) => {
        if ((n = n.toString()).length > 9) return "Overflow";
        let nArray = ("000000000" + n)
          .substr(-9)
          .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
        if (!nArray) return "";
        let str = "";
        str +=
          nArray[1] != 0
            ? (a[Number(nArray[1])] ||
                b[nArray[1][0]] + " " + a[nArray[1][1]]) + "Crore "
            : "";
        str +=
          nArray[2] != 0
            ? (a[Number(nArray[2])] ||
                b[nArray[2][0]] + " " + a[nArray[2][1]]) + "Lakh "
            : "";
        str +=
          nArray[3] != 0
            ? (a[Number(nArray[3])] ||
                b[nArray[3][0]] + " " + a[nArray[3][1]]) + "Thousand "
            : "";
        str +=
          nArray[4] != 0
            ? (a[Number(nArray[4])] ||
                b[nArray[4][0]] + " " + a[nArray[4][1]]) + "Hundred "
            : "";
        str +=
          nArray[5] != 0
            ? (str != "" ? "and " : "") +
              (a[Number(nArray[5])] || b[nArray[5][0]] + " " + a[nArray[5][1]])
            : "";
        return str.trim();
      };

      const words = inWords(num);
      return `Rs. ${formatString}/- (Rupees ${words} Only)`;
    };

    const totalConsiderationNum = parseSafeNumber(
      data.property?.totalConsideration,
    );
    const considerationText = formatIndianCurrency(totalConsiderationNum);

    // EXACT LOAN AMOUNT INSTEAD OF BALANCE AMOUNT
    const loanAmountNum = parseSafeNumber(data.property?.loanAmount);

    const tdsAmountNum = parseSafeNumber(data.property?.tdsAmount);
    const loanBankName =
      data.property?.loanBankName || "any Bank/Financial Institution";

    const isShareCertIssued = data.property?.isShareCertificateIssued !== false;
    const certNo = data.property?.shareCertificateNumber || "_____";
    const certFrom = data.property?.shareDistinctiveNumberFrom || "_____";
    const certTo = data.property?.shareDistinctiveNumberTo || "_____";

    const northBoundary = data.property?.northBy || "_________________";
    const southBoundary = data.property?.southBy || "_________________";
    const eastBoundary = data.property?.eastBy || "_________________";
    const westBoundary = data.property?.westBy || "_________________";

    // Dynamic property reference for the receipt text
    const propertyReference = isApartment
      ? `the said ${apartmentDesc} (hereinafter called the said “Apartment”)`
      : `the said ${propertyLabel} No. ${data.property?.flatNumber || ""}, in the Society's Building Known as ${data.property?.buildingName || ""}, ${data.property?.fullAddress || ""}, (hereinafter referred to as the said Premises)`;

    // =========================================================================
    // DYNAMIC PAYMENT SUB-CLAUSES (Sale Deed Style List: a, b, c)
    // =========================================================================
    let paymentSubClauses = "";
    let subChar = 97; // charCode for 'a'
    const paymentsArray = data.payments || [];
    const transactionList = [];

    paymentsArray.forEach((p) => {
      const tokenNum = parseSafeNumber(p.tokenAmount);
      const amountNum = parseSafeNumber(p.amount);

      if (!amountNum && !tokenNum) return;

      if (p.paymentType === "Part Payment") {
        if (tokenNum > 0) {
          // Push to transaction list for Receipts
          transactionList.push({
            amount: tokenNum,
            mode: p.tokenMode || "Bank Transfer",
            bank: null,
            ref: null,
            date: p.date || null,
            isToken: true,
          });

          // Build Agreement Clause
          paymentSubClauses += `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px; margin-left: 20px;">${String.fromCharCode(subChar)}). The ${transfereeWord} ${purchaserHave} paid to the ${transferorWord} a Token amount of <strong>${formatIndianCurrency(tokenNum)}</strong> via ${p.tokenMode || "Bank Transfer"}, (the receipt and payment whereof the ${transferorWord} ${sellerDoth} hereby ${sellerAdmit} & ${sellerAcknowledge}).</p>`;
          subChar++;
        }

        if (amountNum > 0) {
          transactionList.push({
            amount: amountNum,
            mode: p.mode || "Bank Transfer",
            bank: p.bankName || null,
            ref: p.transactionDetails || null,
            date: p.date || null,
            isToken: false,
          });

          paymentSubClauses += `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px; margin-left: 20px;">${String.fromCharCode(subChar)}). The ${transfereeWord} ${purchaserHave} already paid to the ${transferorWord}, the sum of <strong>${formatIndianCurrency(amountNum)}</strong> via ${p.mode || "Bank Transfer"} `;
          if (p.date) paymentSubClauses += `on ${p.date} `;
          if (p.bankName) paymentSubClauses += `drawn on ${p.bankName} `;
          if (p.transactionDetails)
            paymentSubClauses += `(Vide Ref/Cheque No: ${p.transactionDetails})`;
          paymentSubClauses += `, being the part payment amount of consideration, towards the sale price of the aforesaid ${propertyLabel}, on or before the execution of these presents, (the receipt and payment whereof the ${transferorWord} ${sellerDoth} hereby ${sellerAdmit} & ${sellerAcknowledge}).</p>`;
          subChar++;
        }
      } else {
        if (amountNum > 0) {
          transactionList.push({
            amount: amountNum,
            mode: p.mode || "Bank Transfer",
            bank: p.bankName || null,
            ref: p.transactionDetails || null,
            date: p.date || null,
            isToken: false,
          });

          paymentSubClauses += `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px; margin-left: 20px;">${String.fromCharCode(subChar)}). The ${transfereeWord} ${purchaserHave} paid to the ${transferorWord} an amount of <strong>${formatIndianCurrency(amountNum)}</strong> via ${p.mode || "Bank Transfer"} `;
          if (p.date) paymentSubClauses += `on ${p.date} `;
          if (p.bankName) paymentSubClauses += `drawn on ${p.bankName} `;
          if (p.transactionDetails)
            paymentSubClauses += `(Vide Ref/Cheque No: ${p.transactionDetails})`;
          paymentSubClauses += `, (the receipt and payment whereof the ${transferorWord} ${sellerDoth} hereby ${sellerAdmit} & ${sellerAcknowledge}).</p>`;
          subChar++;
        }
      }
    });

    // LOAN CLAUSE (USING LOAN AMOUNT SPECIFICALLY AS REQUESTED)
    paymentSubClauses += `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px; margin-left: 20px;">${String.fromCharCode(subChar)}). The ${transfereeWord} shall pay to the ${transferorWord}, the balance sum of <strong>${formatIndianCurrency(loanAmountNum)}</strong> on receipt of Housing Loan amount from ${loanBankName} and/or in any case within _____ days from the date of Registration of Agreement for Sale. (subject to obtaining Transfer/Sale & Mortgage NOC from CIDCO).</p>`;
    subChar++;

    if (totalConsiderationNum > 5000000 && tdsAmountNum > 0) {
      paymentSubClauses += `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px; margin-left: 20px;">${String.fromCharCode(subChar)}). The ${transfereeWord} ${purchaserHave} deducted the sum of <strong>${formatIndianCurrency(tdsAmountNum)}</strong> from the total sale price consideration and will be paid to the Income Tax Department, being the T.D.S. (Tax Deduction at Source) on behalf of the ${transferorWord} of 1% of the Agreement Value, as applicable under the provisions of Section-393(1), of the Income Tax Act, 2025, on or before the date of Registration and a Challan-Cum-Statement shall be furnished to the ${transferorWord} herein.</p>`;
      subChar++;
    }

    paymentSubClauses += `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px; margin-left: 20px;">${String.fromCharCode(subChar)}). On receipt of full and final consideration of the sale price, the ${transferorWord} shall hand over all Original Documents in respect of the premises to the ${transfereeWord}.</p>`;

    // Get Total Paid For Receipts Formatting
    const totalPaymentsPaidNum = transactionList.reduce(
      (sum, t) => sum + t.amount,
      0,
    );

    // =========================================================================
    // DYNAMIC RECEIPTS GENERATION (ONE PER PAYMENT)
    // =========================================================================
    let receiptsHtml = "";

    if (transactionList.length === 0) {
      // Fallback Receipt
      receiptsHtml = `
<div style="page-break-before: always; margin-top: 40px;"></div>
<p style="text-align: center; font-weight: bold; font-size: 16pt; letter-spacing: 5px; margin-bottom: 25px; text-decoration: underline;">R E C E I P T</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">RECEIVED WITH THANKS of and from the within named ${purchaserTerm}, <strong>${purchaserFmt.namesOnlyBlock}</strong>, the sum of <strong>Rs. _________________/- (Rupees ____________ Only)</strong> paid by _________________, being the part payment amount of sale price consideration of ${propertyReference}, as within mentioned the day and the year first hereinabove written paid by the ${transfereeWord} to ${sellerMe}.</p>

<table style="width: 100%; border-collapse: collapse; margin-top: 30px;">
  <tr>
    <td style="width: 50%;"></td>
    <td style="width: 50%; text-align: center; font-size: 14pt;">
      <strong>${sellerSayReceived}</strong><br/>
      <strong>Rs. _________________/-</strong>
      <br/><br/><br/><br/><br/>
      <strong>${sellerFmt.namesOnlyBlock}</strong><br/>
      (${isApartment ? vendorTermCap : sellerTerm})
    </td>
  </tr>
</table>

<div style="margin-top: 50px;">
  <p style="text-align: left; font-weight: bold; text-decoration: underline; margin-bottom: 20px;">
    WITNESSES:
  </p>
  <p style="text-align: left; margin: 0;">1.</p>
  <br/><br/><br/>
  <p style="text-align: left; margin: 0;">2.</p>
</div>`;
    } else {
      // Generate individual receipts
      transactionList.forEach((txn, index) => {
        const amtFormatted = formatIndianCurrency(txn.amount);

        let detailsArr = [];
        if (txn.mode && txn.mode !== "-") detailsArr.push(`by ${txn.mode}`);
        if (txn.bank && txn.bank !== "-")
          detailsArr.push(`drawn on ${txn.bank}`);
        if (txn.ref && txn.ref !== "-")
          detailsArr.push(`(Vide Ref/Cheque No: ${txn.ref})`);
        if (txn.date && txn.date !== "-") detailsArr.push(`dated ${txn.date}`);

        const paymentDetailsStr =
          detailsArr.length > 0 ? detailsArr.join(" ") : "by Bank Transfer";
        const paymentDesc = txn.isToken
          ? "Token payment amount"
          : "part/full payment amount";

        receiptsHtml += `
<div style="page-break-before: always; margin-top: 40px;"></div>
<p style="text-align: center; font-weight: bold; font-size: 16pt; letter-spacing: 5px; margin-bottom: 25px; text-decoration: underline;">R E C E I P T ${transactionList.length > 1 ? ` - ${index + 1}` : ""}</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">RECEIVED WITH THANKS of and from the within named ${purchaserTerm}, <strong>${purchaserFmt.namesOnlyBlock}</strong>, the sum of <strong>${amtFormatted}</strong> ${paymentDetailsStr}, being the ${paymentDesc} of sale price consideration of ${propertyReference}, as within mentioned the day and the year first hereinabove written paid by the ${transfereeWord} to ${sellerMe}.</p>

<table style="width: 100%; border-collapse: collapse; margin-top: 30px;">
  <tr>
    <td style="width: 50%;"></td>
    <td style="width: 50%; text-align: center; font-size: 14pt;">
      <strong>${sellerSayReceived}</strong><br/>
      <strong>${formatNumericOnly(txn.amount)}</strong>
      <br/><br/><br/><br/><br/>
      <strong>${sellerFmt.namesOnlyBlock}</strong><br/>
      (${isApartment ? vendorTermCap : sellerTerm})
    </td>
  </tr>
</table>

<div style="margin-top: 50px;">
  <p style="text-align: left; font-weight: bold; text-decoration: underline; margin-bottom: 20px;">
    WITNESSES:
  </p>
  <p style="text-align: left; margin: 0;">1.</p>
  <br/><br/><br/>
  <p style="text-align: left; margin: 0;">2.</p>
</div>
`;
      });
    }

    let finalAgreement = "";

    if (isApartment) {
      // =========================================================================
      // APARTMENT TEMPLATE
      // =========================================================================

      finalAgreement = `
<p style="text-align: center; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 25px;">AGREEMENT FOR SALE</p>
<p style="text-align: center; font-size: 14pt; line-height: 1.5; margin-bottom: 25px;"><Strong style="font-weight: bold;">THIS AGREEMENT IS </strong> made and entered into at __________, Navi Mumbai, on ${data.property?.agreementDate || "[DATE]"}</p>
<p style="text-align: center; font-size: 14pt; font-weight: bold; margin-bottom: 25px;">BETWEEN</p>

<p style="text-align: justify; font-size: 14pt; line-height: 1.5; margin-bottom: 25px;">${sellerFmt.fullDetailsBlock}, ${sellerInhabitants}, Residing at ${data.sellerAddress || "[SELLER ADDRESS]"}, hereinafter for brevity's sake called the <strong>"${vendorTermCap}"</strong> (which expression shall, unless it be repugnant to the context or meaning thereof be deemed to mean and include ${sellerPronoun} ${sellerHeir}, ${sellerExecutor} and ${sellerAdministrator}, legal representative and ${sellerAssign}) of the ONE PART;</p>

<p style="text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 25px;">AND</p>

<p style="text-align: justify; font-size: 14pt; line-height: 1.5; margin-bottom: 25px;">${purchaserFmt.fullDetailsBlock}, ${purchaserInhabitants}, Residing at ${data.purchaserAddress || "[PURCHASER ADDRESS]"}, hereinafter for brevity's sake called the <strong>"${vendeeTermCap}"</strong> (which expression shall, unless repugnant to the context or meaning thereof be deemed to mean and include ${purchaserPronoun} ${purchaserHeir}, ${purchaserExecutor}, ${purchaserAdministrator} legal representative and ${purchaserAssign}) of the OTHER PART.</p>

<p style="text-align: left; font-weight: bold; font-size: 14pt; margin-bottom: 15px;">WHEREAS:-</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">1. The City and Industrial Development Corporation of Maharashtra LTD., A incorporated under the companies act 1956, and having it's registered office at "Nirmal" 2nd Floor, Nariman Point Mumbai –400 021, (hereinafter referred to as "THE CORPORATION") as New Town Planning Authority declared and appointed by the State Government exercise of its power under Section 113(3) A of the Maharashtra Regional and Town Planning Act, 1966 (hereinafter referred to as "The MRTP Act") for the New Town of Navi Mumbai.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">2. Pursuant to Section 113A of the MRTP Act, the State Government has been acquiring the lands and vesting the corporation the said lands for the development and disposal.</p>

${formattedHistory}

<p style="text-align: left; font-weight: bold; font-size: 14pt; margin-bottom: 15px; margin-top: 25px;">AND WHEREAS :-</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">1. The ${vendorWord} ${sellerIs} the lawful owner of the ${apartmentDesc} (hereinafter called the said “Apartment”) and in any case fully seized and possessed of the same. The inspection of the papers taken by the party of the second part and whereas the party of the second part being in need of a residential accommodation requested the party of the first part, to transfer to the ${purchaserWord} all the rights, title and interest in the agreement whatsoever they be free from all encumbrance at or for a price of <strong>${considerationText}</strong> and party of the first part has sold the said ${apartmentDesc} (hereinafter called the said “Apartment”), to the party of the second part. The party of the second part shall pay to the party of the first part <strong>${considerationText}</strong> on the terms and conditions hereinafter appearing.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">2. The ${vendorWord} ${sellerHave} agreed to transfer by way of sale transfer / assignment/ownership all ${sellerPronoun} rights, title, shares and interest whatsoever the said agreement and other relevant agreement into the and upon the said apartment there under. The ${purchaserWord} will pay to the ${vendorWord} a sum of <strong>${considerationText}</strong> at the time and in the manner hereinafter mentioned towards the full and final settlement of the price towards sale/ transfer /assignment /ownership of all the interest and benefit or rights and title and in the said agreement as stated above and for the said Apartment hereunder and thereafter will keep on paying the relevant charges to CIDCO LTD., as per agreement executed by the ${vendorWord} i.e. the party of the First part with CIDCO. LTD.</p>

${paymentSubClauses}

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">3. The ${vendorWord} hereby ${sellerDeclare} that, there is no suits, litigation, Civil or any other proceedings against the apartment Owner personally affecting the said Apartment.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">4. The party of the First Part ${sellerHave} informed the ${purchaserWord} that under the existing laws and rules of CIDCO LTD, the ${vendorWord} may not without the prior consent in writing of the corporation sell / transfer / assign or part with the interest or benefit under the said agreement in any manner in favour of any person or persons. However the ${vendorWord} ${sellerHave} agreed to obtain such required No objection Certificate from corporation at the cost of the party of the second party i.e. the ${purchaserWord} as and when called for to do so.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">5. The ${vendorWord} ${sellerDoth} hereby grant, convey, assign and assure unto the ${vendeeWord} the said ${apartmentDesc} (hereinafter called the said “Apartment”), for residential purpose together with 0.105 percent of undivided interest appurtenant to the said residential purpose as specified in the said Declaration in and to the common areas and facilities of the said land building as the same are specified in the said Declaration of Hold the Core Unit granted, conveyed assigned and assured unto the ${vendeeWord} as heritable and transferable immovable property within the meaning of any law for the time being in forces subject to the provisions of the Maharashtra Apartment Ownership Act 1970 the said Declaration and Annexure “C” attached hereto being the Bye-laws of the condominium and all rules, regulation and agreement lawfully made and/or entered into pursuant to the provisions of aforesaid act declaration and leases covenants contained in the said lease of the said land and the ${vendorWord} ${sellerDoth} hereby for ${sellerReflexive} for successors and assigns ${sellerCovenant} with the ${vendeeWord}, ${purchaserPronoun} executors, administrators and assigns that notwithstanding anything by ${sellerPronounObj} the ${vendorWord}, done, omitted or knowingly suffered it has ${sellerReflexive} in good rights full power and absolute authority to grant convey, assigns and assure of the said Apartment herein before an expressed to be hereby granted conveyed, assigned and assured unto and to the use of the ${vendeeWord}, ${purchaserPronoun} executors, administrators and assigns subject as aforesaid and that it shall be lawful of ${vendeeWord} at all time hereafter, peaceful and quietly to enter into and upon hold possess and enjoy the said Apartment and receive the rent and profits thereof and every part, thereof subject as aforesaid without any interruption or disturbances by the ${vendorWord} or ${sellerPronoun} successors or any interruption or disturbances by the ${vendorWord} and that freed and cleared person claiming under or in trust for the ${vendorWord} and that freed and cleared and freely, clearly and absolutely released and forever discharged or otherwise by the ${vendorWord} or ${sellerPronoun} successor well and sufficiently served, defined and kept harmless and indemnified of from and against all estates, title charges encumbrances claims and demands, created, occasioned or made by the ${vendorWord} or any person or persons lawfully or equitably claiming any estate, rights, or to the said premises thereof under in trust for ${sellerPronounObj} the ${vendorWord} will at all times hereafter at the request of the ${vendeeWord} or any other persons requiring the same execute or cause to be executed and done all such further and other lawful and reasonable acts, deeds, matters and things conveyance, and assurances in the law whatsoever for better and further granting, conveying, assigning and assuring the said premises and every part thereto unto and to be use of the ${vendeeWord} in any manner to be use of the ${vendeeWord} in any manner and subject to as aforesaid as shall or may be reasonable required by the ${vendeeWord} ${purchaserPronoun} heirs, executors and administrators and assigns or their counsel of law.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">6. The ${vendeeWord} ${sellerDoth} hereby covenant, with the ${vendorWord} that the ${vendeeWord} shall observe and perform the terms and conditions and covenants, contained in the hereinabove recited indenture of lease in so far as the same relates to the said premises and shall as observe and comply with the Bye-Laws (Annexure “C”) to the aforesaid Declaration and shall indemnify and keep indemnified the ${vendorWord} against non-observances or non-performances thereof by them.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">7. The ${purchaserWord} ${purchaserHave} paid stamp duty and registration fee in respect of the said apartment before executing this Agreement.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">8. The ${purchaserWord} shall use the Apartment for the purpose of residential only.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">9. The ${purchaserWord} hereby ${purchaserAgree} to pay all the charges, taxes etc. in respect of the said Apartment and indemnify the ${vendorWord} from the date of possession taken over by ${purchaserPronounObj} from the party of the first part.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">10. The party of the first part agreed that all outstanding dues i. e. NMMC Taxes, Electricity Charges, Water Charges, and association charges or any other charges in respect of above said apartment will be cleared up to date by the ${vendorWord} before giving possession of the above said Apartment.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">11. The party of the First part shall at all time thereafter at the cost of and request of the ${purchaserWord} execute any document as the ${purchaserWord} may require for more perfectly ensuring unto and to the ${purchaserWord} all the rights, title and interest of the ${vendorWord} in the said agreement and upon the Apartment there under.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">12. The ${vendeeWord} covenants with the ${vendorWord} that the ${vendeeWord} shall not sell, assign, mortgage, under let or otherwise transfer wholly or partly the said Apartment save and expect with the provisions written permission of the Corporation which permission shall not be refused if the ${vendeeWord} performs the following conditions, that is to say.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 10px; margin-left: 20px;">i) The ${vendeeWord} pays to the Corporation additional price in consideration of such permission.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 10px; margin-left: 20px;">ii) In the instruments by which the ${vendeeWord} shall transfer the said premises, the ${vendeeWord} binds ${purchaserReflexive} not to sell, assign, mortgage, under let or otherwise transfer wholly or partly the said premises save and except hereunto the observances and performances of the conditions herein written.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px; margin-left: 20px;">iii) A true certified copy of the instrument of transfer executed between the Apartment owner and the ${vendeeWord} is deposited with the Estate of the Corporation within seven days from the date of its execution.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">EXPLANATION : i) the Additional price means the price determined by the Corporation in the month of January and July each year in respect of a Class of premises with reference to carpet area and permitted users, and displayed in the office of the Corporation.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">EXPLANATION : ii) Nothing contained herein shall apply to mortgage of the said premises or any part thereof, to the Central Government a State Government a Nationalized Bank, the Life Insurance’s Corporation, the Housing Development Finance Corporation Ltd., or any employer of the ${purchaserWord} or any financial institution as may be approved by the Board of Directors of the corporation from time to time for the purpose a securing a loan borrowed for buying the said premises.</p>

<p style="text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 15px; text-decoration: underline;">THE FIRST SCHEDULED ABOVE REFERRED TO :</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">All the piece of land containing by _______ Sq. Mtrs. or thereabout being Plot No. ${data.property?.plotNumber || ""}, in Sector No. ${data.property?.sectorNumber || ""}, lying and being at ________, Navi Mumbai, of the layout of land bearing Gat and other lands bearing Gat No. ___ situated, at _________, Tehsil & District, Thane, in the Registration sub-District Thane, District Thane and bounded as follows, that is to say.</p>
<p style="text-align: left; line-height: 1.5; margin-bottom: 25px;">ON THE NORTH BY :  <strong>${northBoundary}</strong><br />
ON THE SOUTH BY : <strong>${southBoundary}</strong><br />
ON THE EAST BY :  <strong>${eastBoundary}</strong><br />
ON THE WEST BY :  <strong>${westBoundary}</strong></p>

<p style="text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 15px; text-decoration: underline;">THE SECOND SCHEDULE ABOVE REFERRED TO :</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">${apartmentDesc} (hereinafter called the said “Apartment”), bearing gat and other lands (more particularly described in the first schedule hereinabove written) and which the said apartment is bounded as follows that is to say.</p>

<p style="text-align: left; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-top: 30px; margin-bottom: 40px;">
IN WITNESS WHEREOF, the parties hereto have hereunto set and subscribed their respective hands on the day and the year hereinabove written.
</p>

<div style="text-align: left; margin-bottom: 60px;">
  <p style="margin: 0; line-height: 1.6;">
    SIGNED AND DELIVERED BY THE<br/>
    Within named <strong>${vendorTermCap}</strong><br/>
    <strong>${sellerFmt.namesOnlyBlock}</strong>
  </p>
  <p style="margin-top: 20px; margin-bottom: 15px;">in the presence of</p>
  <p style="margin: 0;">1.</p>
  <br/><br/><br/>
  <p style="margin: 0;">2.</p>
</div>

<div style="text-align: left; margin-bottom: 40px;">
  <p style="margin: 0; line-height: 1.6;">
    SIGNED AND DELIVERED BY THE<br/>
    Within named <strong>${vendeeTermCap}</strong><br/>
    <strong>${purchaserFmt.namesOnlyBlock}</strong>
  </p>
  <p style="margin-top: 20px; margin-bottom: 15px;">in the presence of</p>
  <p style="margin: 0;">1.</p>
  <br/><br/><br/>
  <p style="margin: 0;">2.</p>
</div>

${receiptsHtml}
`;
    } else {
      // =========================================================================
      // STANDARD FLAT/UNIT TEMPLATE
      // =========================================================================

      const whereasClause14 = isShareCertIssued
        ? `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">14. AND WHEREAS the ${transferorWord} is the member of the Society and holds Share Certificate No. <strong>${certNo}</strong> comprising of 5 Shares of face value of Rs. 50/- each bearing distinctive numbers from <strong>${certFrom}</strong> to <strong>${certTo}</strong> and by virtue of ${sellerPronoun} membership of the said Society is seized and possessed of or otherwise well and sufficiently entitled to the said ${propertyLabel}. The said Plot is more particularly described in the Schedule–I hereunder and the said ${propertyLabel}/Premises is more particularly described in the Schedule–II hereunder.</p>`
        : `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">14. AND WHEREAS the ${transferorWord} is the member of the Society and holds Share Certificate (yet to be issued by the Society) and by virtue of ${sellerPronoun} membership of the said Society is seized and possessed of or otherwise well and sufficiently entitled to the said ${propertyLabel}. The said Plot is more particularly described in the Schedule–I hereunder and the said ${propertyLabel}/Premises is more particularly described in the Schedule–II hereunder.</p>`;

      const witnessethPoint2 = isShareCertIssued
        ? `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">2. The ${transferorWord} ${sellerAgree} to convey and transfer and the ${transfereeWord} ${purchaserAgree} to purchase the aforesaid ${propertyLabel} and five Shares of Rs.50/- each, bearing distinctive numbers from <strong>${certFrom}</strong> to <strong>${certTo}</strong>, under Share Certificate No. <strong>${certNo}</strong>, issued by the said Society in favour of the ${transferorWord} TOGETHER WITH ${sellerPronoun} occupancy and other rights, title and interest in the said Premises in the said Society and other incidental rights and benefits, free from all encumbrances and liabilities, for a consideration of <strong>${considerationText}</strong> payable by the ${transfereeWord} to the ${transferorWord}.</p>`
        : `<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">2. The ${transferorWord} ${sellerAgree} to convey and transfer and the ${transfereeWord} ${purchaserAgree} to purchase the aforesaid ${propertyLabel} and five/ten Shares of Rs.50/- each, to be issued by the said Society in favour of the ${transferorWord} TOGETHER WITH ${sellerPronoun} occupancy and other rights, title and interest in the said Premises in the said Society and other incidental rights and benefits, free from all encumbrances and liabilities, for a consideration of <strong>${considerationText}</strong> payable by the ${transfereeWord} to the ${transferorWord}.</p>`;

      let point5Clauses = "";
      if (isShareCertIssued) {
        point5Clauses = `
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">a). Shall hand over to the ${transfereeWord} the original Share Certificate No. <strong>${certNo}</strong>, comprising of five shares of Rs. 50/- each bearing distinctive numbers from <strong>${certFrom}</strong> to <strong>${certTo}</strong>.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">b). Shall hand over to the ${transfereeWord}, the transfer forms duly signed by the ${transferorWord} as regards the transfer of the said five shares of Rs.50/- each, bearing distinctive numbers from <strong>${certFrom}</strong> to <strong>${certTo}</strong>, under Share Certificate No. <strong>${certNo}</strong>, issued by the said Society and all other necessary papers, letters and documents, required for effectively transferring the said five Shares, by the ${transferorWord} to the ${transfereeWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">c). Shall surrender ${sellerPronoun} occupancy rights, in respect of the said ${propertyLabel} in favour of the ${transfereeWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">d). Shall cause the said Society to allow to occupy the said ${propertyLabel} by the ${transfereeWord} in place and stead of the ${transferorWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">e). Shall tender ${sellerPronoun} ${sellerResignation} as the ${sellerMember} of the said Society.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">f). Shall cause the said Society to enroll the ${transfereeWord} as the ${purchaserMember} of the said Society in place and stead of the ${transferorWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">g). Shall cause the said Society to transfer all the deposits lying with the said Society in the name of the ${transferorWord} to and in favour of the ${transfereeWord} in the records of the said Society.</p>`;
      } else {
        point5Clauses = `
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">a). Shall hand over to the ${transfereeWord}, the transfer forms duly signed by the ${transferorWord} as regards the transfer of the said five/ten shares of Rs.50/- each, to be issued by the said Society and all other necessary papers, letters and documents, required for effectively transferring the said five/ten Shares, by the ${transferorWord} to the ${transfereeWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">b). Shall surrender ${sellerPronoun} occupancy rights, in respect of the said ${propertyLabel} in favour of the ${transfereeWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">c). Shall cause the said Society to allow to occupy the said ${propertyLabel} by the ${transfereeWord} in place and stead of the ${transferorWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">d). Shall tender ${sellerPronoun} ${sellerResignation} as the ${sellerMember} of the said Society.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">e). Shall cause the said Society to enroll the ${transfereeWord} as the ${purchaserMember} of the said Society in place and stead of the ${transferorWord}.</p>
<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">f). Shall cause the said Society to transfer all the deposits lying with the said Society in the name of the ${transferorWord} to and in favour of the ${transfereeWord} in the records of the said Society.</p>`;
      }

      finalAgreement = `
<p style="text-align: center; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 25px;">AGREEMENT FOR SALE</p>
<p style="text-align: center; font-size: 14pt; line-height: 1.5; margin-bottom: 25px;"><Strong style="font-weight: bold;">THIS AGREEMENT IS  </strong> made and entered into at __________, Navi Mumbai, on ${data.property?.agreementDate || "[DATE]"}</p>
<p style="text-align: center; font-size: 14pt; font-weight: bold; margin-bottom: 25px;">BETWEEN</p>

<p style="text-align: justify; font-size: 14pt; line-height: 1.5; margin-bottom: 25px;">${sellerFmt.fullDetailsBlock}, ${sellerInhabitants}, Residing at ${data.sellerAddress || "[SELLER ADDRESS]"}, hereinafter referred to as <strong>“${sellerTerm}”,</strong> (which expression shall unless it be repugnant to the context or meaning thereof shall mean and include ${sellerPronoun} ${sellerHeir}, ${sellerExecutor}, ${sellerAdministrator} & ${sellerAssign}) of the One Part;</p>

<p style="text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 25px;">AND</p>

<p style="text-align: justify; font-size: 14pt; line-height: 1.5; margin-bottom: 25px;">${purchaserFmt.fullDetailsBlock}, ${purchaserInhabitants}, Residing at ${data.purchaserAddress || "[PURCHASER ADDRESS]"}, hereinafter referred to as <strong>“${purchaserTerm}”</strong> (which expression shall unless it be repugnant to the context or meaning thereof shall mean and include ${purchaserPronoun} ${purchaserHeir}, ${purchaserExecutor}, ${purchaserAdministrator} and ${purchaserAssign}) of the Other Part.</p>

<p style="text-align: left; font-weight: bold; font-size: 14pt; margin-bottom: 15px;">WHEREAS:-</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">1. The City and Industrial Development Corporation of Maharashtra Ltd, a Company incorporated under the Companies Act, 1956 [Act No.1, of 1956] and having its Registered Office at Nirmal Building, 2nd Floor, Nariman Point, Mumbai-21, [hereinafter referred to as the Corporation"] is the New Town Development Authority declared for and designated as a site for the New Towns of Navi Mumbai by the government of Maharashtra in exercise of its powers under Sub-Section (i) and (3-a) of the Maharashtra Regional and Town Planning Act, 1966 [Mah.XXXVII of 1966], [hereinafter referred to as <strong>"the said Act"</strong>].</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">2. The State Government has been acquiring lands pursuant to Section-113-A, of the said Act and vesting such lands in the Corporation for development and disposal;</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">3. The Corporation developed one such piece of land so acquired by the State Government and subsequently vested by the State Government in the Corporation laid down plot for being leased to its intending lessees.</p>

${formattedHistory}

${whereasClause14}

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">15. AND WHEREAS the said premises is in occupation and possession of the ${transferorWord}, subject to the bye-laws rules and regulations of the said Society.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">16. AND WHEREAS the ${transferorWord} ${sellerIs} desirous of transferring the shares of the said Society together with the occupancy and other rights, title and interest and incidental rights, benefits in the said premises in the said Society to the ${transfereeWord}, free from all encumbrances and liabilities, on the basis of ‘AS IS WHERE IS’ alongwith the amounts standing to the credit of the ${transferorWord}, on this day in the books of the said Society towards the deposits, stocks, bonds, sinking fund, dividends and any other amounts to which the ${transferorWord} is legitimately entitled to in ${sellerPronoun} capacity as the ${sellerMember} of the said Society.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">17. AND WHEREAS the ${transfereeWord} ${purchaserIs} desirous and agreeable to purchase the said shares and occupancy and other rights, title, interest and incidental rights and benefits in the said premises in the Society, free from all encumbrances and liabilities, on the basis of ‘AS IS WHERE IS’ along with the amounts standing to the credit of the ${transferorWord} in the said Society, on the terms and conditions agreed between the parties hereto.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">18. AND WHEREAS the transfer of the aforesaid shares together with the occupancy and other rights, title and interest in the said premises are subject to the consent of the said Society as represented by the ${transferorWord}.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">19. AND WHEREAS the parties hereto are desirous of recording and reducing into writing the terms and conditions of the agreement for transfer of shares together with the rights, title and interest in the said premises in the said Society.</p>

<p style="text-align: left; font-weight: bold; text-decoration: underline; font-size: 14pt; margin-bottom: 15px;">Now This Agreement Witnesseth and It Is Hereby Agreed By and Between the Parties Hereto As Follows:-</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">1. The ${transferorWord} ${sellerHave} already applied to the Society for transferring the said ${propertyLabel} No. <strong> ${data.property?.flatNumber || ""},</strong> on the  _____Floor, and the said Shares, and other documents, such as; No Objection Certificate in the name of the ${transfereeWord}. The said Society has also granted No Objection Certificate for transferring the said ${propertyLabel} and the said Share Certificate in the name of the ${transfereeWord}</p>

${witnessethPoint2}

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">3. The ${transfereeWord} shall pay to the ${transferorWord} the said sum of <strong>${considerationText}</strong> in the manner and at the time as hereinafter stated;-</p>

${paymentSubClauses}

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">4. The ${transferorWord} shall hand over vacant and peaceful Possession of the said ${propertyLabel} to the ${transfereeWord}, on receipt of full and final amount of consideration as stated hereinabove.</p>

<p style="text-align: justify; font-weight: bold; text-decoration: underline; line-height: 1.5; margin-bottom: 15px;">5. Upon the receipt of the consideration moneys referred to hereinabove the ${transferorWord}:-</p>

${point5Clauses}

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">6. As incidental to the transfer of the said shares, the ${transferorWord} shall also transfer to the ${transfereeWord}, ${sellerPronoun} occupancy rights, in respect of the said Premises & other incidental rights & benefits in respect thereof.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">7. The ${transferorWord} hereby ${sellerAgree} to pay the following dues till the handing over physical possession of the said premises :<br />
i) Pay the NMMC Property Tax till the physical possession is handed over.<br />
ii) Pay the Electricity Bill / maintenance Bill till date.<br />
iii) Society Sale NOC Charges shall be borne and paid by both the parties in equal shares, i.e, 50% each.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">8. It has been agreed that the ${transferorWord} shall comply with all such legal and other formalities including No Objection Certificate from the Society, as may be deemed necessary for effecting the transfer of the aforesaid shares together with the rights, title and interest in the said Premises and also transfer of all the amounts standing to the credit of the ${transferorWord} in the books of the said Society in the name of the ${transfereeWord}</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">9. Upon receipt of full & final amount of consideration moneys as stated hereinabove, the ${transfereeWord} will be entitled to get the electricity bill in respect of the electric meter for supply of electricity to the said premises transferred to the name of the ${transfereeWord} in the records of the MSED Ltd.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">10. The ${transferorWord} ${sellerDeclare} and ${sellerConfirm} that upon payment of consideration money, the ${transfereeWord} and ${purchaserPronoun} ${purchaserHeir}, ${purchaserExecutor}, ${purchaserAdministrator} and ${purchaserAssign} shall and will at all times be entitled to use, occupy, possess the said premises being the Premises, as also the said five shares, issued by the Society without interruption claim or demand of whatsoever nature either from the ${transferorWord} or any other person or persons lawfully or equitably claiming by, from, through, under or in trust for the ${transferorWord}.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">11. The ${transferorWord} ${sellerDeclare} that the said five shares and ${sellerPronoun} occupancy rights in respect of the said Premises are free from all encumbrances, charges, mortgages, litigations and attachments either before or after these presents.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">12. The ${transferorWord} further ${sellerAgree} and ${sellerUndertake} that ${sellerPronounSubj} shall indemnify and keep indemnified the ${transfereeWord} against all claims, including Stamp Duty, Registration Fees, arrears, dues, charges, penalties, suits, legal proceedings or any proceedings before any judicial, quasi-judicial, statutory, municipal, local or other authority in respect of the said Premises brought commenced, filed or instituted by any person whatsoever as relating to the said Premises or the said shares.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">13. The transfer charges, if any, payable to CIDCO for transfer and recording the name of the ${transferorWord} shall be paid and borne by the ${transferorWord}. However, all charges payable to CIDCO for transfer and recording the name of the ${transfereeWord} shall be paid and borne solely by the ${transfereeWord}.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">14. As it is mandatory for disbursement of the loan that all the original documents pertaining to the premises should be handed over to the bank for sanctioning and disbursement of the loan. The ${transferorWord} ${sellerDo} hereby ${sellerAgree} to handover all the original documents pertaining to the flat to the ${transfereeWord} or to the bank so that the loan could be disbursed in time.</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">15. The ${transfereeWord} ${purchaserAgree} to abide by and observe all the Rules, Regulations and Bye-laws of the said Society.</p>

<p style="text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 15px; text-decoration: underline;">SCHEDULE OF THE LAND</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 15px;">ALL THAT PIECE OR PARCEL OF LAND known as Plot No.${data.property?.plotNumber || ""}, in Sector No.${data.property?.sectorNumber || ""}, lying and being at ________, Navi Mumbai, containing by admeasurement _______ Sq. Mtrs., or thereabouts, Taluka & District Thane, Registration District Thane & Registration Sub-District Thane, and bounded as follows that is to say:-</p>

<p style="text-align: left; line-height: 1.5; margin-bottom: 25px;">On Or Towards The North By :  <strong>${northBoundary}</strong><br />
On Or Towards The South By : <strong>${southBoundary}</strong><br />
On Or Towards The East By :  <strong>${eastBoundary}</strong><br />
On Or Towards The West By :  <strong>${westBoundary}</strong></p>

<p style="text-align: justify; font-weight: bold; text-decoration: underline; line-height: 1.5; margin-bottom: 15px;">In Witness Whereof the Parties hereto have Set and Subscribed their Respective Hands and Seals the Day and the Year First Hereinabove Written:</p>

<p style="text-align: center; font-weight: bold; font-size: 14pt; margin-bottom: 15px; text-decoration: underline;">SCHEDULE OF PROPERTY</p>

<p style="text-align: justify; line-height: 1.5; margin-bottom: 25px;">${data.property?.fullAddress || ""} , [hereinafter referred to as <strong>“the said Premises”</strong>), Registration District Thane and Registration Sub-District Vashi/ Koparkhairane.</p>

<p style="text-align: left; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-top: 30px; margin-bottom: 40px;">
  In Witness Whereof the Parties hereto have Set and Subscribed their Respective Hands and Seals the Day and the Year First Hereinabove Written:
</p>

<div style="text-align: left; margin-bottom: 60px;">
  <p style="margin: 0; line-height: 1.6;">
    Signed, Sealed and Delivered by the<br/>
    Within named, <strong>"${sellerTerm}"</strong><br/>
    <strong>${sellerFmt.namesOnlyBlock}</strong>
  </p>
  <p style="margin-top: 20px; margin-bottom: 15px;">in the presence of</p>
  <p style="margin: 0;">1.</p>
  <br/><br/><br/>
  <p style="margin: 0;">2.</p>
</div>

<div style="text-align: left; margin-bottom: 40px;">
  <p style="margin: 0; line-height: 1.6;">
    Signed, Sealed and Delivered by the<br/>
    Within named, <strong>"${purchaserTerm}"</strong><br/>
    <strong>${purchaserFmt.namesOnlyBlock}</strong>
  </p>
  <p style="margin-top: 20px; margin-bottom: 15px;">in the presence of</p>
  <p style="margin: 0;">1.</p>
  <br/><br/><br/>
  <p style="margin: 0;">2.</p>
</div>

${receiptsHtml}
`;
    }

    setAgreement(finalAgreement);
  }, [location]);

  // =========================================================================
  // ICONS (FROM DOCUMENT PREVIEW)
  // =========================================================================
  const Icons = {
    doc: (
      <svg
        className="w-5 h-5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
        ></path>
      </svg>
    ),
    checkCircle: (
      <svg
        className="w-4 h-4 text-green-500 shrink-0"
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
          clipRule="evenodd"
        ></path>
      </svg>
    ),
    undo: (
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
          d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"
        ></path>
      </svg>
    ),
    redo: (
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
          d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6"
        ></path>
      </svg>
    ),
    download: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
        ></path>
      </svg>
    ),
    save: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
        ></path>
      </svg>
    ),
    chevronDown: (
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M19 9l-7 7-7-7"
        ></path>
      </svg>
    ),
    menu: (
      <svg
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 6h16M4 12h16M4 18h16"
        ></path>
      </svg>
    ),
    close: (
      <svg
        className="w-6 h-6 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"
        ></path>
      </svg>
    ),
  };

  // =========================================================================
  // RENDER
  // =========================================================================
  return (
    <>
      <style>
        {`
          .font-futura {
            font-family: "Futura PT", system-ui, -apple-system, sans-serif;
          }
          .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 0px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `}
      </style>

      <div className="h-screen w-screen flex bg-[#f4f5f7] font-futura text-slate-800 overflow-hidden relative">
        {/* ================= MOBILE HEADER ================= */}
        <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-white shadow-sm flex items-center justify-between px-4 border-b border-slate-200 z-30 rounded-none">
          <button
            className="text-slate-600 hover:text-slate-900 focus:outline-none rounded-none"
            onClick={() => setIsSidebarOpen(true)}
          >
            {Icons.menu}
          </button>
          <img
            src={logoImage}
            alt="Draftonaut"
            className="h-16 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
          <div className="w-6"></div>
        </div>

        {/* ================= MOBILE SIDEBAR OVERLAY ================= */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden rounded-none"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* ================= LEFT SIDEBAR ================= */}
        <div
          className={`
          fixed md:relative inset-y-0 left-0 w-70 md:w-65 bg-white border-r border-slate-200 flex flex-col shrink-0 z-50 transform transition-transform duration-300 ease-in-out rounded-none
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
        `}
        >
          {/* LOGO & MOBILE CLOSE */}
          <div className="px-6 py-5 md:py-6 border-b border-slate-200 flex justify-between md:justify-center items-center rounded-none">
            <img
              src={logoImage}
              alt="Draftonaut"
              className="h-10 md:h-16 object-contain cursor-pointer"
              onClick={() => navigate("/")}
            />
            <button
              className="md:hidden text-slate-500 hover:text-slate-800 focus:outline-none rounded-none"
              onClick={() => setIsSidebarOpen(false)}
            >
              {Icons.close}
            </button>
          </div>

          {/* NAVIGATION WRAPPER */}
          <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1 custom-scrollbar rounded-none">
            <h3 className="px-3 text-xs font-bold text-slate-400 mb-2 mt-2 tracking-wider">
              DOCUMENTS
            </h3>

            {/* Static active document representing the current agreement draft */}
            <button
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-none text-sm transition-colors text-left font-bold text-white shadow-sm"
              style={gradientStyle}
              onClick={() => setIsSidebarOpen(false)}
            >
              {Icons.doc}
              <span className="truncate">Agreement Draft</span>
            </button>
          </div>

          {/* USER PROFILE STUB */}
          <div className="p-4 border-t border-slate-200 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors rounded-none">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 text-slate-900"
              style={gradientStyle}
            >
              {auth.currentUser?.email
                ? auth.currentUser.email.substring(0, 2).toUpperCase()
                : "OP"}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-bold text-slate-800 truncate">
                {auth.currentUser?.email || "User"}
              </span>
              <span className="text-xs text-slate-500">Free Plan</span>
            </div>
          </div>
        </div>

        {/* ================= MAIN WORKSPACE ================= */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#f9fafc] pt-16 md:pt-0 h-full rounded-none">
          {/* TOP ACTION BAR */}
          <div className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 md:py-0 md:h-18 flex flex-col xl:flex-row items-start xl:items-center justify-between shrink-0 z-10 gap-4 xl:gap-0 rounded-none">
            {/* Left: Title & Status */}
            <div className="flex flex-col w-full xl:w-auto">
              <div className="flex items-start md:items-center gap-2">
                <div className="mt-1 md:mt-0">{Icons.checkCircle}</div>
                <h1 className="text-base md:text-lg font-bold text-slate-800 leading-tight pr-2">
                  Agreement Draft
                </h1>
              </div>
              <span className="text-[11px] md:text-xs text-slate-400 ml-6">
                All changes saved
              </span>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center flex-wrap gap-2 md:gap-3 w-full xl:w-auto">
              <div className="flex items-center gap-1">
                <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-none transition-colors">
                  {Icons.undo}
                </button>
                <button className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-none transition-colors">
                  {Icons.redo}
                </button>
              </div>

              <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>

              {/* Page Size Dropdown */}
              <div className="relative shrink-0 grow sm:grow-0">
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className="w-full sm:w-auto appearance-none pl-3 md:pl-4 pr-8 py-2 md:py-2.5 border border-slate-200 rounded-none text-[13px] md:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:border-[#8D81F2] cursor-pointer transition-colors"
                >
                  <option value="A4">A4 Size</option>
                  <option value="Legal">Legal Size</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  {Icons.chevronDown}
                </div>
              </div>

              {/* DOWNLOAD DROPDOWN BUTTON */}
              <div
                className="relative shrink-0 grow sm:grow-0"
                ref={downloadMenuRef}
              >
                <button
                  onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 md:px-4 py-2 md:py-2.5 border border-[#8D81F2] text-[#8D81F2] rounded-none text-[13px] md:text-sm font-bold bg-[#f8f7ff] hover:bg-[#efedff] transition-colors"
                >
                  {Icons.download} Download {Icons.chevronDown}
                </button>

                {isDownloadMenuOpen && (
                  <div className="absolute top-full right-0 left-0 sm:left-auto mt-2 w-full sm:w-48 bg-white border border-slate-200 shadow-xl rounded-none py-2 flex flex-col z-50">
                    <button
                      onClick={exportToPDF}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as PDF
                    </button>
                    <button
                      onClick={exportToWord}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as Word (.doc)
                    </button>
                  </div>
                )}
              </div>

              {/* SAVE BUTTON */}
              <button
                onClick={saveDraft}
                style={gradientStyle}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 md:px-5 py-2 md:py-2.5 text-white hover:opacity-90 rounded-none text-[13px] md:text-sm font-bold shadow-sm transition-all active:scale-95 shrink-0"
              >
                {Icons.save} Save Document
              </button>
            </div>
          </div>

          {/* EDITOR AREA */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center relative bg-[#f3f4f6] custom-scrollbar rounded-none">
            <div
              className="bg-white shadow-lg ring-1 ring-slate-900/5 transition-all duration-300 w-full mb-10 rounded-none"
              style={{ maxWidth: pageSize === "Legal" ? "816px" : "794px" }}
            >
              <Editor
                key={pageSize}
                onInit={(evt, editor) => (editorRef.current = editor)}
                value={agreement}
                onEditorChange={(newContent) => setAgreement(newContent)}
                init={{
                  height: pageSize === "Legal" ? 1200 : 1056,
                  menubar: false,
                  statusbar: false,
                  license_key: "gpl",
                  skin: false,
                  content_css: false,
                  plugins: [
                    "advlist",
                    "autolink",
                    "lists",
                    "link",
                    "image",
                    "charmap",
                    "preview",
                    "anchor",
                    "searchreplace",
                    "visualblocks",
                    "code",
                    "fullscreen",
                    "insertdatetime",
                    "media",
                    "table",
                    "wordcount",
                    "pagebreak",
                  ],
                  toolbar:
                    "fontfamily fontsize | undo redo | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist | table pagebreak print | removeformat",
                  font_family_formats:
                    "Cambria=cambria,georgia,serif; Arial=arial,helvetica,sans-serif; Courier New=courier new,courier,monospace; Times margin=times new roman,times,serif; Roboto=roboto,sans-serif;",
                  font_size_formats: "8pt 10pt 11pt 12pt 14pt 18pt 24pt 36pt",
                  content_style: `
                    @media print {
                      @page {
                        size: ${currentLayout.printSize};
                        margin: 25.4mm;
                      }
                      body {
                        margin: 0 !important;
                        padding: 0 !important;
                        box-shadow: none !important;
                        width: 100% !important;
                      }
                    }
                    html {
                      background-color: transparent; 
                    }
                    body { 
                      font-family: Cambria, Georgia, serif; 
                      font-size: 14pt; 
                      line-height: 1.5;
                      padding: 48px 64px; 
                      color: #000;
                      background: #fff;
                    }
                    @media screen and (max-width: 600px) {
                      body {
                        padding: 24px 16px;
                      }
                    }
                    .mce-pagebreak {
                      border: 1px dashed #ccc;
                      margin: 15px 0;
                      display: block;
                      width: 100%;
                      page-break-before: always;
                    }
                    p {
                      margin: 0 0 15px 0;
                    }
                  `,
                }}
              />
            </div>
          </div>
        </div>

        {/* ================= CHATBOT UI ================= */}
        <button
          onClick={() => setIsChatOpen(!isChatOpen)}
          style={gradientStyle}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 p-4 text-slate-900 rounded-full shadow-lg hover:opacity-90 transition-colors z-50 flex items-center justify-center"
          title="Open Clause Assistant"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
        </button>

        {isChatOpen && (
          <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 w-[calc(100vw-2rem)] sm:w-96 max-h-[75vh] sm:max-h-128 h-full bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col z-50 overflow-hidden">
            <div
              style={gradientStyle}
              className="text-slate-900 px-4 py-3 flex justify-between items-center"
            >
              <h3 className="font-bold text-lg flex items-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
                Clause Assistant
              </h3>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-slate-900 hover:text-slate-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="bg-gray-50 p-2 border-b border-gray-200 flex gap-2 overflow-x-auto text-xs whitespace-nowrap hide-scrollbar">
              <button
                onClick={() => handleQuickAction("rephrase")}
                className="px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] rounded-full hover:bg-[#efedff] font-bold transition"
              >
                Rephrase Selected
              </button>
              <button
                onClick={() => handleQuickAction("grammar")}
                className="px-3 py-1.5 bg-green-100 text-green-700 rounded-full hover:bg-green-200 font-bold transition"
              >
                Check Grammar
              </button>
              <button
                onClick={() => setChatInput("Draft a new clause for: ")}
                className="px-3 py-1.5 bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 font-bold transition"
              >
                New Clause
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto bg-gray-50 flex flex-col gap-3 custom-scrollbar">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`max-w-[85%] rounded-lg p-3 text-sm font-medium ${msg.sender === "user" ? "text-slate-900 self-end rounded-br-none shadow-sm" : "bg-white border border-gray-200 text-gray-800 self-start rounded-bl-none shadow-sm"}`}
                  style={msg.sender === "user" ? gradientStyle : {}}
                >
                  {msg.text}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 bg-white border-t border-gray-200 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Ask me to draft or modify..."
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#8D81F2] focus:ring-1 focus:ring-[#8D81F2]"
              />
              <button
                onClick={() => handleSendMessage()}
                style={gradientStyle}
                className="text-slate-900 p-2 rounded-lg hover:opacity-90 transition shadow-sm"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default GenerateAgreement;
