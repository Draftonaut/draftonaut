import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import html2pdf from "html2pdf.js";
import { auth } from "../firebase";
import logo from "../assets/logoblue.png";

const convertNumberToWords = (num) => {
  if (!num || isNaN(num) || num === "") return "";
  const n = parseInt(num, 10);
  if (n === 0) return "ZERO";
  const a = [
    "",
    "ONE",
    "TWO",
    "THREE",
    "FOUR",
    "FIVE",
    "SIX",
    "SEVEN",
    "EIGHT",
    "NINE",
    "TEN",
    "ELEVEN",
    "TWELVE",
    "THIRTEEN",
    "FOURTEEN",
    "FIFTEEN",
    "SIXTEEN",
    "SEVENTEEN",
    "EIGHTEEN",
    "NINETEEN",
  ];
  const b = [
    "",
    "",
    "TWENTY",
    "THIRTY",
    "FORTY",
    "FIFTY",
    "SIXTY",
    "SEVENTY",
    "EIGHTY",
    "NINETY",
  ];
  const convert = (n) => {
    if (n < 20) return a[n];
    if (n < 100)
      return b[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + a[n % 10] : "");
    if (n < 1000)
      return (
        a[Math.floor(n / 100)] +
        " HUNDRED" +
        (n % 100 !== 0 ? " AND " + convert(n % 100) : "")
      );
    if (n < 100000)
      return (
        convert(Math.floor(n / 1000)) +
        " THOUSAND" +
        (n % 1000 !== 0 ? " " + convert(n % 1000) : "")
      );
    if (n < 10000000)
      return (
        convert(Math.floor(n / 100000)) +
        " LAKH" +
        (n % 100000 !== 0 ? " " + convert(n % 100000) : "")
      );
    return (
      convert(Math.floor(n / 10000000)) +
      " CRORE" +
      (n % 10000000 !== 0 ? " " + convert(n % 10000000) : "")
    );
  };
  return convert(n);
};

const formatIndianComma = (value) => {
  if (!value) return "";
  const num = value.toString().replace(/\D/g, "");
  if (!num) return "";
  return Number(num).toLocaleString("en-IN");
};

const RishiVohraSaleDeedTemplate = () => {
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const [editorContent, setEditorContent] = useState("");
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // UI States
  const [pageSize, setPageSize] = useState("a4");
  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [bundleName, setBundleName] = useState("");

  const downloadMenuRef = useRef(null);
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
      )
        setIsDownloadMenuOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const data = localStorage.getItem("agreementForm");
    if (!data) return;

    const parsedData = JSON.parse(data);
    const transferors = parsedData.transferors || [];
    const transferees = parsedData.transferees || [];
    const property = parsedData.property || {};
    const financials = parsedData.financials || {};
    const partPayments = parsedData.partPayments || [];

    const tCount = transferors.length;
    const bCount = transferees.length;
    const grammar = {
      tLabel: tCount > 1 ? "TRANSFERORS" : "TRANSFEROR",
      tIsAre: tCount > 1 ? "are" : "is",
      tHasHave: tCount > 1 ? "have" : "has",
      tHisTheir: tCount > 1 ? "their" : "his/her",
      tAgrees: tCount > 1 ? "agree" : "agrees",
      tUndertakes: tCount > 1 ? "undertake" : "undertakes",
      tDeclares: tCount > 1 ? "declare" : "declares",
      tCovenants: tCount > 1 ? "covenant" : "covenants",
      bLabel: bCount > 1 ? "TRANSFEREES" : "TRANSFEREE",
      bIsAre: bCount > 1 ? "are" : "is",
      bHasHave: bCount > 1 ? "have" : "has",
      bHisTheir: bCount > 1 ? "their" : "his/her",
      bAgrees: bCount > 1 ? "agree" : "agrees",
      bUndertakes: bCount > 1 ? "undertake" : "undertakes",
    };

    const fullPropertyAddress = property.fullPropertyAddress || "___________";
    const execPlace = parsedData.execution?.place || "___________";
    const execDateStr = parsedData.execution?.date || "___________";
    const prevDocDate =
      property.previousAgreementDateFormatted || "___________";
    const prevDocReg = property.previousRegistrationNo || "___________";
    const subRegistrar = property.subRegistrarOffice || "___________";

    const totalConsideration = financials.totalConsideration || "___________";
    const totalConsiderationWords = financials.totalConsiderationWords
      ? financials.totalConsiderationWords.toUpperCase()
      : "___________";

    // Stamp Duty & Registration Calculations
    const rawConsiderationNum =
      parseFloat(totalConsideration.replace(/,/g, "")) || 0;
    const stampDutyNum = financials.stampDuty
      ? financials.stampDuty.replace(/,/g, "")
      : rawConsiderationNum
        ? (rawConsiderationNum * 0.06).toFixed(0)
        : "";
    const stampDutyFormatted = stampDutyNum
      ? formatIndianComma(stampDutyNum) + "/-"
      : "1,62,000/-";
    const stampDutyWords = stampDutyNum
      ? convertNumberToWords(stampDutyNum)
      : "ONE LAKH & SIXTY-TWO THOUSAND";

    const regFeeFormatted = property.registrationFee
      ? formatIndianComma(property.registrationFee) + "/-"
      : "30,000/-";
    const regFeeWords = property.registrationFeeWords
      ? property.registrationFeeWords.toUpperCase()
      : "THIRTY THOUSAND";

    const socName = property.societyName || "___________";
    const socRegNo = property.societyRegNo || "___________";
    const socRegDate = property.societyRegDateFormatted || "___________";
    const shareCertNo = property.shareCertificateNo || "___";
    const distFrom = property.distinctiveFrom || "___";
    const distTo = property.distinctiveTo || "___";

    const generateCustomPartyString = (parties) => {
      if (!parties || parties.length === 0)
        return "___________________________";
      return (
        parties
          .map((p, index) => {
            const titleStr = p.title ? p.title + " " : "";
            const nameStr = p.fullName || "___________";
            const ageStr = p.age || "___";
            const panStr = p.panCard || "___________";
            const base = `${titleStr}${nameStr}, aged ${ageStr} years, having PAN-${panStr}`;
            if (parties.length === 1) {
              return `${base}, Adult/s, Indian Inhabitant/s`;
            }
            return `${index + 1}.${base}`;
          })
          .join(" & ") +
        (parties.length > 1 ? `, both/all Adult/s, Indian Inhabitant/s` : ``)
      );
    };

    const transferorsFormatted = generateCustomPartyString(transferors);
    const transferorCommonAddress =
      parsedData.transferorAddress || "___________";
    const transfereesFormatted = generateCustomPartyString(transferees);
    const transfereeCommonAddress =
      parsedData.transfereeAddress || "___________";

    // Payment Array Builder
    let tranches = [];

    if (financials.tokenAmount) {
      tranches.push(
        `A sum of <strong>Rs. ${financials.tokenAmount}/-</strong> (Rupees <strong>${financials.tokenAmountWords ? financials.tokenAmountWords.toUpperCase() : ""}</strong> Only), paid on or before the registration of this AGREEMENT FOR SALE, paid before AGREEMENT dated. <strong>${financials.chequeDate || "___________"}</strong>.`,
      );
    }

    partPayments.forEach((p) => {
      if (p.amount && p.paymentType === "Part Payment") {
        tranches.push(
          `And the part payment sum of <strong>Rs. ${p.amount}/-</strong> (Rupees <strong>${p.amountWords ? p.amountWords.toUpperCase() : ""}</strong> Only) paid by <strong>${p.mode}</strong> bearing Ref. No. <strong>${p.refNo || "N/A"}</strong> dated. <strong>${p.formattedDate || "___________"}</strong> drawn on <strong>${p.bank || "___________"}</strong>, before execution of this SALE DEED.`,
        );
      }
    });

    if (financials.tdsAmount) {
      tranches.push(
        `And a balance sum of <strong>Rs. ${financials.tdsAmount}/-</strong> (Rupees <strong>${financials.tdsAmountWords ? financials.tdsAmountWords.toUpperCase() : ""}</strong> Only) from Agreement Value, towards the TDS (Tax Deduction at Source) of 1% of the Agreement Value, and shall pay to the Income Tax Authorities, within prescribed time period, as applicable under the provisions of Section-393(1), of the Income Tax Act, 2025.`,
      );
    }

    partPayments.forEach((p) => {
      if (p.amount && p.paymentType === "Full & Final Payment") {
        tranches.push(
          `And the full and final payment sum of <strong>Rs. ${p.amount}/-</strong> (Rupees <strong>${p.amountWords ? p.amountWords.toUpperCase() : ""}</strong> Only) paid by <strong>${p.mode}</strong> bearing Ref. No. <strong>${p.refNo || "N/A"}</strong> dated. <strong>${p.formattedDate || "___________"}</strong> drawn on <strong>${p.bank || "___________"}</strong>, before execution of this SALE DEED.`,
        );
      }
    });

    if (financials.loanBalanceAmount) {
      const loanInstName =
        financials.loanBankName && financials.loanBankName.trim() !== ""
          ? financials.loanBankName
          : "any financial institution";
      const loanDays =
        financials.loanTimeframeDays &&
        financials.loanTimeframeDays.trim() !== ""
          ? financials.loanTimeframeDays
          : "___";
      tranches.push(
        `And the balance bank loan sum of <strong>Rs. ${financials.loanBalanceAmount}/-</strong> (Rupees <strong>${financials.loanBalanceAmountWords ? financials.loanBalanceAmountWords.toUpperCase() : ""}</strong> Only) financed through <strong>${loanInstName}</strong>, branch <strong>${financials.loanBranch || "___________"}</strong>, within a timeframe of <strong>${loanDays} days</strong>, before execution of this SALE DEED.`,
      );
    }

    // Freely Editable Nested Sub-List (a, b, c)
    let allTranchesHtml = `<ol class="legal-sub-list" type="a">`;
    if (tranches.length === 0) {
      allTranchesHtml += `<li>payable as mutually agreed between the parties.</li>`;
    } else {
      tranches.forEach((text) => {
        allTranchesHtml += `<li>${text}</li>`;
      });
    }
    allTranchesHtml += `</ol>`;

    // BUILD RECEIPT TABLE ROWS
    let totalPaymentNum = 0;
    let tableRows = "";
    let rowIndex = 1;

    if (financials.tokenAmount) {
      const amtNum = parseFloat(financials.tokenAmount.replace(/,/g, "")) || 0;
      totalPaymentNum += amtNum;
      tableRows += `<tr style="line-height: 150%;">
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${rowIndex++}.</td>
        <td style="border: 1px solid black; padding: 6px;">${financials.bankName || "Bank"}</td>
        <td style="border: 1px solid black; padding: 6px;">${financials.branchName || "---"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${financials.tokenMode} (Ref: ${financials.chequeNo || "-"})</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${financials.chequeDate || "-"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: right;">${financials.tokenAmount}/-</td>
      </tr>`;
    }
    partPayments.forEach((p) => {
      const amtNum = parseFloat(p.amount.replace(/,/g, "")) || 0;
      totalPaymentNum += amtNum;
      tableRows += `<tr style="line-height: 150%;">
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${rowIndex++}.</td>
        <td style="border: 1px solid black; padding: 6px;">${p.bank || "Bank"}</td>
        <td style="border: 1px solid black; padding: 6px;">${p.branch || "---"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${p.mode} (Ref: ${p.refNo || "-"})</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${p.formattedDate || "-"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: right;">${p.amount}/-</td>
      </tr>`;
    });
    if (financials.tdsAmount) {
      const amtNum = parseFloat(financials.tdsAmount.replace(/,/g, "")) || 0;
      totalPaymentNum += amtNum;
      tableRows += `<tr style="line-height: 150%;">
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${rowIndex++}.</td>
        <td style="border: 1px solid black; padding: 6px;">TDS</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">---</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">Challan No: ${financials.tdsRefNo || "-"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${financials.tdsDateFormatted || financials.tdsDate || "-"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: right;">${financials.tdsAmount}/-</td>
      </tr>`;
    }
    if (financials.loanBalanceAmount) {
      const amtNum =
        parseFloat(financials.loanBalanceAmount.replace(/,/g, "")) || 0;
      totalPaymentNum += amtNum;
      tableRows += `<tr style="line-height: 150%;">
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${rowIndex++}.</td>
        <td style="border: 1px solid black; padding: 6px;">${financials.loanBankName || "any financial institution"}</td>
        <td style="border: 1px solid black; padding: 6px;">${financials.loanBranch || "---"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">RTGS (Ref: ${financials.loanRefNo || "-"})</td>
        <td style="border: 1px solid black; padding: 6px; text-align: center;">${financials.loanDate || "-"}</td>
        <td style="border: 1px solid black; padding: 6px; text-align: right;">${financials.loanBalanceAmount}/-</td>
      </tr>`;
    }

    const transferorReceiptHtml = transferors
      .map(
        (t) =>
          `<p style="margin-top: 15px; margin-bottom: 0;"><strong>${t.title ? t.title + " " : ""}${t.fullName || "___________________________"}</strong><br/>(The ${grammar.tLabel})</p>`,
      )
      .join("");
    const transfereeReceiptHtml = transferees
      .map(
        (b) =>
          `<p style="margin-top: 15px; margin-bottom: 0;"><strong>${b.title ? b.title + " " : ""}${b.fullName || "___________________________"}</strong><br/>(The ${grammar.bLabel})</p>`,
      )
      .join("");

    // NEW WITNESS BLOCK FORMAT
    const witnessBlockHtml = `
      <div style="margin-top: 40px; line-height: 150%;">
        <p style="margin-bottom: 15px;"><strong>WITNESSES:</strong></p>
        <table style="width: 100%; border: none !important; table-layout: fixed;">
          <tr>
            <td style="border: none !important; padding: 0 0 15px 0;"><strong>1. MR./MS.</strong> ................................................................</td>
            <td style="border: none !important; padding: 0 0 15px 0;"><strong>SIGN:</strong> ........................................................</td>
          </tr>
          <tr>
            <td style="border: none !important; padding: 0;"><strong>2. MR./MS.</strong> ................................................................</td>
            <td style="border: none !important; padding: 0;"><strong>SIGN:</strong> ........................................................</td>
          </tr>
        </table>
      </div>
    `;

    // SIGNATURE BLOCK WITH 1-SIDED BRACKETS
    const buildSignatureBlock = (label, parties) => {
      const partiesHTML = parties
        .map(
          (p) =>
            `<p style="margin: 0; margin-bottom: 15px; text-transform: uppercase;"><strong>${p.title ? p.title + " " : ""}${p.fullName || "___________________________"}</strong></p>`,
        )
        .join("");

      return `
        <table style="width: 100%; border: none !important; margin-top: 30px; line-height: 150%; font-size: 12pt; page-break-inside: avoid;">
          <tr>
            <td style="width: 55%; vertical-align: top; text-align: left; border: none !important; padding: 0;">
              <p style="margin:0;"><strong>SIGNED, SEALED AND DELIVERED BY</strong></p>
              <p style="margin:0; margin-bottom: 20px;">The within named <strong>'the ${label}'</strong></p>
              ${partiesHTML}
              <br/>
              <p style="margin:0; margin-bottom: 15px;">In the presence of:</p>
              <p style="margin:0; margin-bottom: 15px;"><strong>1. MR./MS.</strong> ________________________________</p>
              <p style="margin:0;"><strong>2. MR./MS.</strong> ________________________________</p>
            </td>
            <td style="width: 5%; vertical-align: top; font-weight: bold; font-size: 14pt; text-align: center; border: none !important; padding: 0;">
              )<br/>)<br/>)<br/>)<br/>)<br/>)<br/>)<br/>)<br/>)<br/>)<br/>)<br/>)
            </td>
            <td style="width: 40%; vertical-align: bottom; text-align: right; border: none !important; padding: 0;">
              
            </td>
          </tr>
        </table>
      `;
    };

    const htmlString = `
      <div style="border: 2px solid black; margin-bottom: 20px;">
        <h2 style="text-align: center; text-decoration: underline; letter-spacing: 2px; font-size: 32pt; margin: 0; line-height: 150%;"><strong>SALE DEED</strong></h2>
      </div>
      
      <div style="border: 1px solid black; padding: 6px; margin-bottom: 20px;">
        <p style="text-align: justify; margin: 0; line-height: 150%;"><strong>${fullPropertyAddress}</strong>.</p>
      </div>
      
      <div style="border: 1px solid black; padding: 6px; margin-bottom: 20px;">
        <p style="text-align: justify; margin: 0; line-height: 150%;"><strong>AGREEMENT FOR SALE</strong>, dated. <strong>${prevDocDate}</strong>, previously registered with <strong> SUB-REGISTRAR OF ASSURANCES,</strong> ${subRegistrar}, vide Document No. <strong>${prevDocReg}</strong>, and <strong> STAMP DUTY </strong> paid <strong>Rs. ${stampDutyFormatted}</strong> (Rupees <strong>${stampDutyWords}</strong> Only) &amp; <strong> REGISTRATION FEES </strong> paid <strong>Rs. ${regFeeFormatted}</strong> (Rupees <strong>${regFeeWords}</strong> Only).</p>
      </div>
      
      <p style="text-align: justify; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;">THIS DEED is made and entered into at <strong>${execPlace}</strong> on this <strong>${execDateStr}</strong>,</p>
      
      <p style="text-align: center; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>BETWEEN</strong></p>
      
      <p style="text-align: justify; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>${transferorsFormatted}</strong>, residing at ${transferorCommonAddress}, hereinafter called "the <strong>${grammar.tLabel}</strong>" (which expression shall unless it be repugnant to the context or meaning thereof be deemed to mean and include ${grammar.tHisTheir} heirs, executors, administrators and assigns) of the <span style="text-decoration: underline;"><strong>FIRST PART</strong></span>.</p>
      
      <p style="text-align: center; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>AND</strong></p>
      
      <p style="text-align: justify; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>${transfereesFormatted}</strong>, residing at ${transfereeCommonAddress}, hereinafter called "the <strong>${grammar.bLabel}</strong>" (which expression shall unless it be repugnant to the context or meaning thereof shall be deemed to mean and include ${grammar.bHisTheir} heirs, executors, administrators and assigns) of the <span style="text-decoration: underline;"><strong>SECOND PART</strong></span>.</p>
      
      <p style="text-align: justify; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>AND WHEREAS</strong>-Now, the Party of the FIRST PART, the ${grammar.tLabel}, ${grammar.tIsAre} the lawful owner and the member of <strong>${fullPropertyAddress}</strong> (more particularly described as the said "FLAT" in SCHEDULE-I hereunder written).</p>
      
      <p style="text-align: justify; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>AND WHEREAS</strong>-The ${grammar.tLabel} ${grammar.tIsAre} the registered member/s of "<strong>${socName}</strong>", bearing Reg.No. <strong>${socRegNo}</strong> dated. <strong>${socRegDate}</strong> (hereinafter for brevity's sake referred to as the said "SOCIETY").</p>
      
      <p style="text-align: justify; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>AND WHEREAS</strong>-The Party of the FIRST PART, the ${grammar.tLabel} ${grammar.tIsAre} ready and willing to transfer the rights, title and interest in respect of the SAID FLAT and the Party of the SECOND PART, the ${grammar.bLabel} ${grammar.bHasHave} agreed to accept the rights, title and interest in the said FLAT, upon the terms and conditions hereinafter written.</p>
      
      <p style="text-align: justify; margin-top: 14pt; margin-bottom: 14pt; line-height: 150%;"><strong>NOW THIS INDENTURE WITNESSETH that it is hereby agreed by and between both the parties hereto as follows:-</strong></p>
      
      <ol class="legal-numbered-list">
        <li>The ${grammar.tLabel} hereby agreed to transfer to the ${grammar.bLabel} on what is popularly known as Ownership Basis i.e. <strong>${fullPropertyAddress}</strong> and the ${grammar.bLabel} hereby accepts the said transfer on the payment of the total sale consideration of <strong>Rs. ${totalConsideration}/- (Rupees ${totalConsiderationWords} Only)</strong>, payable as hereinafter mentioned.</li>
        
        <li>
          The ${grammar.bLabel} ${grammar.bHasHave} agreed to accept all the right, title and interest of the ${grammar.tLabel} in the Share Certificate <strong>No. ${shareCertNo}</strong>, bearing distinctive numbers from <strong>${distFrom} to ${distTo}</strong>, as also in respect of the said FLAT with all its assets and liabilities and the ${grammar.tLabel} ${grammar.tHasHave} agreed to transfer and assign to the ${grammar.bLabel}, all ${grammar.tHisTheir} rights, titles, interest, claims, demands and benefits in respect of the said FLAT for a price of <strong>Rs. ${totalConsideration}/- (Rupees ${totalConsiderationWords} Only)</strong>, inclusive of all costs, share capital and the amount to the credit of the ${grammar.tLabel} in the books of the SOCIETY which is paid as follows:
          ${allTranchesHtml}
        </li>

        <li>The ${grammar.tLabel} hereby acknowledge/s the receipt of Rs. ${totalConsideration}/- (Rupees ${totalConsiderationWords} Only) from the ${grammar.bLabel}, being the full and final payment towards the total sale price to be paid in respect of the said FLAT.</li>
        
        <li>The ${grammar.bLabel} shall hereinafter be fully entitled to quiet and peaceful possession and possess, occupy and hold the said FLAT together with all the deposits and amounts lying to the credit of the ${grammar.tLabel} in the said SOCIETY's account for unto and to the use and benefit of the ${grammar.bLabel} without any hindrances, lien, charge, interest, denial, demand, interruption, eviction or claim of whatsoever nature from the ${grammar.tLabel} or any person/s claiming through, under or in trust for the ${grammar.tLabel}.</li>

        <li>The ${grammar.tLabel} confirms to have obtained the No-Objection Certificate from the SOCIETY/DEVELOPER/S in favor of the ${grammar.bLabel} and the charges for obtaining the no-objection from the SOCIETY/DEVELOPER/S have been paid by jointly and equally by both, the ${grammar.tLabel} and the ${grammar.bLabel}.</li>
        
        <li>The ${grammar.tLabel} doth hereby further ${grammar.tAgrees} and ${grammar.tUndertakes} that from time to time and at all times hereafter, at the request and cost of the ${grammar.bLabel} herein, the ${grammar.tLabel} shall do and execute all documents, deeds and writings whatsoever as may be necessary for better and perfecting the transfer of rights, title, interest and benefits of the ${grammar.bLabel} in respect of the said FLAT and every part thereof to the exclusive use and benefit of the ${grammar.bLabel} as aforesaid.</li>

        <li>The ${grammar.bLabel} doth hereby ${grammar.bAgrees} to become the member of the said SOCIETY and also abide by the rules, regulations and bye-laws of the said SOCIETY and also ${grammar.bUndertakes} to pay and discharge all contributions, costs, demands and dues.</li>

        <li>BOTH THE parties understand that the consideration amount therein above mentioned is for transfer of all the shares of the said FLAT and also inclusive of all deposits and sinking funds, etc. lying and being at the credit of the transfer in the books of the DEVELOPER/SOCIETY as on this day of execution of these present.</li>

        <li>THE PARTIES hereto further declare and agree that till the date of execution of this SALE DEED, the ${grammar.tLabel} shall be responsible towards the payment to/of the SOCIETY of all outgoings including Municipal Taxes, Water Charges, Electricity Charges and Land Revenues, Maintenance Charges, CIDCO Transfer Charges (if any), etc. in respect of the said FLAT and thereafter, the ${grammar.bLabel} shall be liable to pay the concerned authorities all such outgoings.</li>

        <li>The ${grammar.tLabel} doth hereby ${grammar.tCovenants} with the ${grammar.bLabel} that notwithstanding any act, deed, matter or thing whatsoever by the ${grammar.tLabel} or by any person lawfully or equitably claiming transfer and assigning the benefits of the said FLAT to the ${grammar.bLabel} in manner aforesaid.</li>

        <li>
          The ${grammar.tLabel} ${grammar.tDeclares} and ${grammar.tHasHave} represented, covenanted and assured to the ${grammar.bLabel}: -
          <ol class="legal-sub-list" type="a">
            <li>That the ${grammar.tLabel} ${grammar.tHasHave} duly paid and discharged in full all the dues and liabilities in respect of the said FLAT including the Municipal Taxes, Water Charges, Electricity Charges and Land Revenues, Maintenance Charges, etc. payable to the said SOCIETY upto the date thereof;</li>
            
            <li>That the ${grammar.tLabel} ${grammar.tIsAre} the sole and absolute owner and beneficiary of the said FLAT duly standing in the name of the ${grammar.tLabel} in the books and all other records of the said SOCIETY and ${grammar.tIsAre} absolutely entitled to the same and to all the incidental rights thereto and to the exclusive right to the use, enjoyment, and occupation of the said FLAT and except the ${grammar.tLabel}, no other person/s has/have any right, title, interest, claim or demand of any nature whatsoever upon the said FLAT;</li>
            
            <li>That notwithstanding any act, deed, matter or thing whatsoever done, omitted by the ${grammar.tLabel} or any person/s lawfully or equitably claiming by from, through or in trust for the ${grammar.tLabel}, the ${grammar.tLabel} ${grammar.tHasHave} full power and absolute authority in ${grammar.tHisTheir} own right to transfer the said FLAT and to relinquish and transfer all ${grammar.tHisTheir} rights, title and interest therein in favor of the ${grammar.bLabel};</li>
            
            <li>That neither the ${grammar.tLabel} nor any one on ${grammar.tHisTheir} behalf ${grammar.tHasHave} committed or omitted any act, deed, matter or thing whereby ${grammar.tHisTheir} holding of the said shares and incidental rights thereto including the right to peaceful use, occupation, ownership and enjoyment of the said FLAT and other rights and benefits in respect thereof may become or may be prejudicially affected or encumbered in any manner or whereby the said shares and ${grammar.tHisTheir} other rights, title and interest therein may become liable to attachment and/or sale whether by a decree or order of the Competent Court or otherwise;</li>

            <li>That the ${grammar.tLabel} ${grammar.tHasHave} not created or purported to create any tenancy, license, charge, lease, mortgage, lien or any kind of third party rights over the said FLAT and no other person/s or party have any right, title, interest, claim or demand in or upon the same either by way of mortgage, gift, trust, inheritance, lease or otherwise and that the same are free from all encumbrances and there is no pending litigation of any kind whatsoever;</li>

            <li>That the ${grammar.bLabel} shall on completion of the transfer be entitled to the peacefully and quiet possession and to hold and own the said FLAT and the said shares and all incidental thereto including the right to enter upon and remain in sole occupation and enjoyment of the said FLAT and/or any part thereof in the ${grammar.bLabel}'s own right without any interference, disturbance, interruption, claim or demand whatsoever and/or any person/s lawfully and equitably claiming by, from, through, under or in trust for the ${grammar.tLabel};</li>

            <li>That the ${grammar.tLabel} ${grammar.tHasHave} fully complied with observed/ performed all the rules, regulations and bye-laws of the said SOCIETY and that the ${grammar.tLabel} ${grammar.tHasHave} neither received any notice from the said SOCIETY for or in relation to any breach of any of the rules, regulations and bye-laws of the said SOCIETY nor are there any actions or proceedings pending against the ${grammar.tLabel} instituted by the SOCIETY or any member of the SOCIETY in respect of the said FLAT including any notice/s or action/s for expulsion or termination of the ${grammar.tLabel} as the member of the said SOCIETY;</li>

            <li>That the ${grammar.tLabel} ${grammar.tHasHave} not received any notice for acquisition or requisition of the said FLAT and/or the said shares;</li>
          </ol>
        </li>

        <li>Relying upon the aforesaid representations, statements, covenants and assurances of the ${grammar.tLabel}, the ${grammar.bLabel} ${grammar.bHasHave} purchased the said FLAT.</li>
        
        <li>The ${grammar.tLabel} ${grammar.tHasHave} represented and assured to the ${grammar.bLabel} that ${grammar.tHisTheir} title of the said FLAT is free from all encumbrances and claim/s and reasonable doubts of whatsoever nature.</li>
        
        <li>In the event, it is found that the ${grammar.tLabel}'s title to the said FLAT is defective or any claim/s is made on the said FLAT or the ${grammar.bLabel} ${grammar.bHasHave} suffered any loss or damage/s by the statements, declarations, representations and assurances made by the ${grammar.tLabel} or any claim whether directly or indirectly is made on the said FLAT, then, in that case the ${grammar.tLabel} shall make good of any or all of the losses, damages, costs and expenses suffered by the ${grammar.bLabel} and/or ${grammar.bHisTheir} nominees/successors in title, on account of above and the ${grammar.tLabel} shall reimburse the ${grammar.bLabel} and/or ${grammar.bHisTheir} nominees and/or successors in title for the same.</li>

        <li>The foresaid recitals and the agreement dated <strong>${prevDocDate}</strong>, earlier executed between the parties hereto shall form an integral part of this instrument.</li>
      </ol>

      <div style="text-align: center; margin-top: 40px; margin-bottom: 30px;">
        <span style="text-decoration: underline; font-size: 32pt; font-weight: bold; line-height: 150%;">SCHEDULE-I ABOVE REFERRED TO SCHEDULE OF FLAT</span>
        <p style="margin-top: 15px; font-size: 12pt; line-height: 150%;"><strong>${fullPropertyAddress}</strong>.</p>
      </div>

      <p style="text-align: justify; margin-top: 30px; line-height: 150%;">IN WITNESS WHEREOF the parties hereto have hereunto set and subscribed their respective hands the day and the year first hereinabove written.</p>

      ${buildSignatureBlock(grammar.tLabel, transferors)}
      
      ${buildSignatureBlock(grammar.bLabel, transferees)}

      <br clear="all" style="page-break-before:always; mso-break-type:section-break" />

      <h2 style="text-align: center; text-decoration: underline; letter-spacing: 1px; line-height: 150%;">RECEIPT</h2>
      <p style="text-align: justify; margin-top: 15px; line-height: 150%;">RECEIVED WITH THANKS a sum of Rs. ${totalConsideration}/- (Rupees ${totalConsiderationWords} Only) from ${transfereesFormatted}, the ${grammar.bLabel}, being the full and final payment towards the total consideration for the sale of <strong>${fullPropertyAddress}</strong> to be paid under this Agreement:</p>
      
      <table class="receipt-table" style="width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 15px; line-height: 150%;">
        <thead>
          <tr>
            <th colspan="6" style="border: 1px solid black; padding: 6px; text-align: center;"><strong>PAYMENTS DETAILS:-</strong></th>
          </tr>
          <tr>
            <th style="border: 1px solid black; padding: 6px; text-align: center;">#.</th>
            <th style="border: 1px solid black; padding: 6px; text-align: left;">BANK</th>
            <th style="border: 1px solid black; padding: 6px; text-align: left;">BRANCH</th>
            <th style="border: 1px solid black; padding: 6px; text-align: center;">INST DETAILS &amp; TRAN.ID/REF.No.</th>
            <th style="border: 1px solid black; padding: 6px; text-align: center;">DATED</th>
            <th style="border: 1px solid black; padding: 6px; text-align: center;">AMOUNT (in Rs.)</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
          <tr>
            <td colspan="5" style="border: 1px solid black; padding: 6px; text-align: center;"><strong>TOTAL (Rupees ${totalConsiderationWords} Only)</strong></td>
            <td style="border: 1px solid black; padding: 6px; text-align: right;">
              <strong>${formatIndianComma(totalPaymentNum)}/-</strong>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div style="margin-top: 30px; text-align: right; line-height: 150%;">
        <p style="margin-bottom: 5px;"><strong>I/WE SAY RECEIVED,</strong></p>
        <p><strong>Rs. ${totalConsideration}/-</strong></p>
        ${transferorReceiptHtml}
      </div>

      ${witnessBlockHtml}

      <br clear="all" style="page-break-before:always; mso-break-type:section-break" />

      <h2 style="text-align: center; text-decoration: underline; letter-spacing: 2px; line-height: 150%;">P O S S E S S I O N &nbsp; L E T T E R</h2>
      <p style="text-align: justify; margin-top: 15px; line-height: 150%;">I hereby confirm the handover of the vacant and peaceful possession to the ${grammar.bLabel}, ${transfereesFormatted} of the said <strong>${fullPropertyAddress}</strong> on receiving the full &amp; final payment of Rs. ${totalConsideration}/- (Rupees ${totalConsiderationWords} Only).</p>
      
      <div style="margin-top: 40px; text-align: left; line-height: 150%;">
        <p><strong>POSSESSION GIVEN BY,</strong></p>
        ${transferorReceiptHtml}
      </div>

      <div style="margin-top: 40px; text-align: left; line-height: 150%;">
        <p><strong>POSSESSION RECEIVED BY,</strong></p>
        ${transfereeReceiptHtml}
      </div>

      ${witnessBlockHtml}
    `;

    setEditorContent(htmlString);
    setIsDataLoaded(true);
  }, []);

  const handleEditorChange = (content) => {
    setEditorContent(content);
  };

  // Shared CSS for TinyMCE Editor, PDF Export, and Word Export:
  // Keeps native <ol> and <li> so pressing Enter always spawns the next number/letter freely.
  const sharedLegalListStyles = `
    p {
      margin-top: 14pt;
      margin-bottom: 14pt;
      line-height: 150%;
    }
    ol {
      list-style-type: decimal;
      list-style-position: outside;
      margin-left: 0 !important;
      padding-left: 24pt !important;
      margin-top: 14pt !important;
      margin-bottom: 14pt !important;
    }
    ol > li {
      text-align: justify;
      margin-top: 14pt !important;
      margin-bottom: 14pt !important;
      mso-margin-top-alt: 14pt !important;
      mso-margin-bottom-alt: 14pt !important;
      padding-left: 12pt !important;
      line-height: 150%;
    }
    ol > li::marker {
      font-weight: bold;
    }
    ol.legal-sub-list, ol[type="a"], ol ol {
      list-style-type: lower-alpha !important;
      list-style-position: outside !important;
      margin-top: 14pt !important;
      margin-bottom: 14pt !important;
      margin-left: 0 !important;
      padding-left: 24pt !important;
    }
    ol.legal-sub-list > li, ol[type="a"] > li, ol ol > li {
      text-align: justify;
      margin-top: 14pt !important;
      margin-bottom: 14pt !important;
      mso-margin-top-alt: 14pt !important;
      mso-margin-bottom-alt: 14pt !important;
      padding-left: 12pt !important;
      line-height: 150%;
    }
    ol.legal-sub-list > li::marker, ol[type="a"] > li::marker, ol ol > li::marker {
      font-weight: bold;
    }
  `;

  // Preserves 100% native <ol> and <li> bullets (so pressing Enter in Word or TinyMCE always adds the next bullet)
  // AND injects explicit line breaks for MS Word so there is ALWAYS a blank line space between every bullet.
  const formatContentForExport = (rawHtml, isWord = false) => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = rawHtml;

    tempDiv.querySelectorAll("ol").forEach((ol) => {
      const isSub =
        ol.getAttribute("type") === "a" ||
        ol.classList.contains("legal-sub-list") ||
        ol.parentElement?.tagName === "LI" ||
        ol.parentElement?.tagName === "OL";

      if (isSub) {
        ol.setAttribute("type", "a");
        ol.style.listStyleType = "lower-alpha";
      } else {
        ol.setAttribute("type", "1");
        ol.style.listStyleType = "decimal";
      }
      ol.style.listStylePosition = "outside";
      ol.style.marginLeft = isWord ? "24pt" : "0";
      ol.style.paddingLeft = "24pt";
      ol.style.marginTop = "14pt";
      ol.style.marginBottom = "14pt";
    });

    tempDiv.querySelectorAll("li").forEach((li) => {
      li.style.textAlign = "justify";
      li.style.marginTop = "14pt";
      li.style.marginBottom = "14pt";
      li.style.setProperty("mso-margin-top-alt", "14pt");
      li.style.setProperty("mso-margin-bottom-alt", "14pt");
      li.style.paddingLeft = "12pt";
      li.style.lineHeight = "150%";

      // MS Word ignores CSS margin-bottom between adjacent <li> items.
      // Adding a <br/> before any nested <ol> and at the end of the <li> forces a clean 1-line gap in Word
      // while keeping the <li> a real, live, editable bullet!
      if (isWord) {
        const nestedOl = li.querySelector(":scope > ol");
        if (nestedOl) {
          const brBeforeSub = document.createElement("br");
          li.insertBefore(brBeforeSub, nestedOl);
        } else {
          const brEnd = document.createElement("br");
          li.appendChild(brEnd);
        }
      }
    });

    tempDiv.querySelectorAll("p").forEach((p) => {
      if (!p.closest("table") && !p.closest("div[style*='border']")) {
        p.style.marginTop = "14pt";
        p.style.marginBottom = "14pt";
        p.style.setProperty("mso-margin-top-alt", "14pt");
        p.style.setProperty("mso-margin-bottom-alt", "14pt");
        p.style.lineHeight = "150%";
      }
    });

    return tempDiv.innerHTML;
  };

  const handleDownloadPDF = () => {
    setIsDownloadMenuOpen(false);
    const element = document.createElement("div");
    const rawContent = editorRef.current
      ? editorRef.current.getContent()
      : editorContent;

    const formattedContent = formatContentForExport(rawContent, false);

    element.innerHTML = `<style>${sharedLegalListStyles}</style>${formattedContent}`;
    element.style.fontFamily = "'Cambria Math', Cambria, serif";
    element.style.fontSize = "12pt";
    element.style.lineHeight = "1.5";
    element.style.textAlign = "justify";
    element.style.color = "#000000";
    element.style.background = "#fff";
    element.style.padding = "48px 64px";
    element.style.width = pageSize === "legal" ? "8.5in" : "8.27in";
    element.style.position = "absolute";
    element.style.left = "-9999px";
    element.style.top = "-9999px";
    document.body.appendChild(element);

    const options = {
      margin: 0.5,
      filename: `Sale_Deed.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "in", format: pageSize, orientation: "portrait" },
    };
    html2pdf()
      .set(options)
      .from(element)
      .save()
      .then(() => {
        setTimeout(() => {
          if (document.body.contains(element))
            document.body.removeChild(element);
        }, 100);
      });
  };

  const handleDownloadDOCX = () => {
    setIsDownloadMenuOpen(false);
    const sizeStr = pageSize === "a4" ? "8.27in 11.69in" : "8.5in 14.0in";
    const rawContent = editorRef.current
      ? editorRef.current.getContent()
      : editorContent;

    const finalContent = formatContentForExport(rawContent, true);

    const header = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Sale Deed</title><style>@page WordSection1 { size: ${sizeStr}; margin: 1.0in; } div.WordSection1 { page: WordSection1; } body, p, td, li { font-family: 'Cambria Math', Cambria, serif; font-size: 12pt; text-align: justify; line-height: 150%; } .receipt-table td, .receipt-table th { border: 1px solid black; padding: 6px; } ${sharedLegalListStyles}</style></head><body><div class="WordSection1">`;
    const blob = new Blob(
      ["\ufeff", header + finalContent + "</div></body></html>"],
      { type: "application/msword" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Sale_Deed.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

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

  if (!isDataLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="font-poppins text-slate-500 text-sm">Loading Editor...</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap'); 
        .font-futura { font-family: "Futura PT", system-ui, sans-serif; } 
        .font-poppins { font-family: 'Poppins', sans-serif; } 
        .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; } 
        .custom-slim-scroll::-webkit-scrollbar { width: 6px; } 
        .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; } 
        .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(203, 213, 225, 0.8); border-radius: 0px; }
      `}</style>

      <div className="h-screen w-screen flex bg-[#f4f5f7] font-futura text-slate-800 overflow-hidden relative">
        <div className="md:hidden absolute top-0 left-0 right-0 h-16 bg-white shadow-sm flex items-center justify-between px-4 border-b border-slate-200 z-30 rounded-none no-print">
          <button
            className="text-slate-600 hover:text-slate-900 focus:outline-none rounded-none"
            onClick={() => setIsSidebarOpen(true)}
          >
            {Icons.menu}
          </button>
          <img
            src={logo}
            alt="Draftonaut"
            className="h-16 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
          <div className="w-6"></div>
        </div>

        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden rounded-none no-print"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <div
          className={`fixed md:relative inset-y-0 left-0 w-70 md:w-65 bg-white border-r border-slate-200 flex flex-col shrink-0 z-50 transform transition-transform duration-300 ease-in-out rounded-none ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 no-print`}
        >
          <div className="px-6 py-5 md:py-6 border-b border-slate-200 flex justify-between md:justify-center items-center rounded-none">
            <img
              src={logo}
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

          <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1 custom-scrollbar rounded-none">
            <h3 className="px-3 text-xs font-bold text-slate-400 mb-2 mt-2 tracking-wider">
              DOCUMENTS
            </h3>
            <button
              style={gradientStyle}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-none text-sm transition-colors text-left font-medium text-white shadow-sm"
            >
              {Icons.doc} <span className="truncate">Sale Deed Document</span>
            </button>
          </div>

          <div className="p-4 border-t border-slate-200 flex items-center gap-3 hover:bg-slate-50 cursor-pointer transition-colors rounded-none">
            <div
              className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm shrink-0"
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

        <div className="flex-1 flex flex-col min-w-0 bg-[#f9fafc] pt-16 md:pt-0 h-full rounded-none">
          <div className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 md:py-0 md:h-18 flex flex-col xl:flex-row items-start xl:items-center justify-between shrink-0 z-10 gap-4 xl:gap-0 rounded-none no-print">
            <div className="flex flex-col w-full xl:w-auto">
              <div className="flex items-start md:items-center gap-2">
                <div className="mt-1 md:mt-0">{Icons.checkCircle}</div>
                <h1 className="text-base md:text-lg font-bold text-slate-800 leading-tight pr-2">
                  Sale Deed Draft
                </h1>
              </div>
              <span className="text-[11px] md:text-xs text-slate-400 ml-6">
                All changes saved locally
              </span>
            </div>

            <div className="flex items-center flex-wrap gap-2 md:gap-3 w-full xl:w-auto">
              <div className="relative shrink-0 grow sm:grow-0">
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className="w-full sm:w-auto appearance-none pl-3 md:pl-4 pr-8 py-2 md:py-2.5 border border-slate-200 rounded-none text-[13px] md:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:border-[#8D81F2] cursor-pointer transition-colors"
                >
                  <option value="a4">A4 Size</option>
                  <option value="legal">Legal Size</option>
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                  {Icons.chevronDown}
                </div>
              </div>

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
                      onClick={handleDownloadPDF}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as PDF
                    </button>
                    <button
                      onClick={handleDownloadDOCX}
                      className="text-left px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#8D81F2] transition-colors rounded-none"
                    >
                      Download as Word (.doc)
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => setIsSaveModalOpen(true)}
                style={gradientStyle}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 md:px-5 py-2 md:py-2.5 text-white hover:opacity-90 rounded-none text-[13px] md:text-sm font-bold shadow-sm transition-all active:scale-95 shrink-0"
              >
                {Icons.save} Save Document
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center relative bg-[#f3f4f6] custom-scrollbar rounded-none">
            <div
              className="bg-white shadow-lg ring-1 ring-slate-900/5 transition-all duration-300 w-full mb-10 rounded-none"
              style={{ maxWidth: pageSize === "legal" ? "816px" : "794px" }}
            >
              <Editor
                apiKey="xxn6qkavv3x208h2dmjgvoqsu3jb31b114sqz4mk7uq49xag"
                onInit={(evt, editor) => (editorRef.current = editor)}
                initialValue={editorContent}
                onEditorChange={(newValue) => handleEditorChange(newValue)}
                init={{
                  license_key: "gpl",
                  height: pageSize === "legal" ? 1200 : 1056,
                  menubar: false,
                  statusbar: false,
                  lists_indent_on_tab: true,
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
                  ],
                  toolbar:
                    "fontfamily fontsize | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | table | removeformat",
                  font_family_formats:
                    "Cambria Math='Cambria Math', Cambria, serif; Arial=arial,helvetica,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Tahoma=tahoma,arial,helvetica,sans-serif; Times New Roman=times new roman,times; Verdana=verdana,geneva;",
                  content_style: `
                    body { font-family: 'Cambria Math', Cambria, serif; font-size: 12pt; line-height: 1.5; text-align: justify; padding: 48px 64px; color: #1e293b; background: #fff; }
                    .receipt-table { border-collapse: collapse; }
                    .receipt-table td, .receipt-table th { border: 1px solid black; padding: 6px; }
                    ${sharedLegalListStyles}
                    @media (max-width: 600px) { body { padding: 24px 16px; } }
                  `,
                }}
              />
            </div>
          </div>
        </div>

        {isSaveModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 rounded-none">
            <div className="bg-white w-full max-w-md shadow-2xl rounded-none overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-5 md:p-6">
                <h2 className="text-lg md:text-xl font-bold text-slate-800 mb-2">
                  Save Document
                </h2>
                <p className="text-xs md:text-sm text-slate-500 mb-6">
                  This will save the document in your "My Work" folder.
                </p>
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Document Name
                  </label>
                  <input
                    type="text"
                    value={bundleName}
                    onChange={(e) => setBundleName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-[#8D81F2] focus:border-[#8D81F2] transition-all font-medium text-slate-800 text-sm md:text-base"
                    placeholder="Enter a name for this file..."
                  />
                </div>
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8">
                  <button
                    onClick={() => setIsSaveModalOpen(false)}
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-none transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      setIsSaveModalOpen(false);
                      alert("Saved!");
                    }}
                    style={gradientStyle}
                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-bold text-white hover:opacity-90 rounded-none transition-colors shadow-sm"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default RishiVohraSaleDeedTemplate;
