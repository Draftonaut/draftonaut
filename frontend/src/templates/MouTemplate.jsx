import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import html2pdf from "html2pdf.js";
import logo from "../assets/logoblue.png";

// =========================================================================
// HTML GENERATOR FOR MOU
// =========================================================================
const renderPartiesHTML = (parties, address, inhabitantText) => {
  if (!parties || parties.length === 0) return "";
  let partyString = "";
  parties.forEach((party, index) => {
    const prefix = party.title ? `${party.title} ` : "";
    const separator =
      index === parties.length - 1
        ? ""
        : index === parties.length - 2
          ? " & "
          : ", ";
    // ENFORCING UPPERCASE FOR NAMES
    partyString += `${index + 1}) ${prefix}${party.fullName.toUpperCase()}, aged ${party.age} years, having (Pan No. ${party.panCard})${separator}`;
  });
  return `${partyString}, ${inhabitantText}, residing at ${address}`;
};

const generateMouHTML = (data) => {
  // DYNAMIC GRAMMAR VARIABLES
  const sellerTitle = data.grammar?.sellerTitle || "TRANSFEROR/SELLER";
  const purchaserTitle = data.grammar?.purchaserTitle || "TRANSFEREE/PURCHASER";

  const sellerPronounTheir = data.grammar?.sellerPronounTheir || "their";
  const sellerPronounThey = data.grammar?.sellerPronounThey || "they";
  const sellerVerbIs = data.grammar?.sellerVerbIs || "are";
  const sellerVerbHas = data.grammar?.sellerVerbHas || "have";

  const purchaserPronounTheir = data.grammar?.purchaserPronounTheir || "their";
  const purchaserPronounThey = data.grammar?.purchaserPronounThey || "they";
  const purchaserVerbIs = data.grammar?.purchaserVerbIs || "are";
  const purchaserVerbHas = data.grammar?.purchaserVerbHas || "have";

  const isSingleSeller = data.sellers?.length === 1;
  const isSinglePurchaser = data.purchasers?.length === 1;

  const ownerNoun = isSingleSeller ? "owner" : "owners";
  const sellerVerbState = isSingleSeller
    ? "states, represents and declares"
    : "state, represent and declare";
  const sellerVerbAgree = isSingleSeller ? "agrees" : "agree";
  const purchaserVerbAgree = isSinglePurchaser ? "agrees" : "agree";

  // DYNAMIC PROPERTY TYPES
  const propCategory = data.property?.propertyType || "Residential";
  const propUnit = data.property?.unitType || "Flat";
  const saidProperty = `said ${propUnit}`;

  // CONDITIONAL PAYMENT CLAUSES
  let paymentClausesHTML = "";

  // 1. TOKEN AMOUNT
  if (data.financials?.tokenAmount) {
    if (data.financials.tokenMode === "Cash") {
      paymentClausesHTML += `
      <li style="margin-bottom: 10px;">
        A sum of <strong>Rs. ${data.financials.tokenAmount}/- (Rupees ${data.financials.tokenAmountWords})</strong> shall be 
        paid by Cash as a token Amount.
      </li>`;
    } else {
      const modeStr = data.financials.tokenMode
        ? `by ${data.financials.tokenMode}`
        : "by Cheque/Rtgs";
      let details = [];
      if (data.financials.chequeNo) {
        const refLabel =
          data.financials.tokenMode === "UPI" ? "Transaction ID " : "No. ";
        details.push(`${refLabel}${data.financials.chequeNo}`);
      }
      if (data.financials.formattedChequeDate) {
        details.push(`Dated ${data.financials.formattedChequeDate}`);
      }
      if (data.financials.bankName) {
        details.push(`Drawn on ${data.financials.bankName}`);
      }
      const detailsStr = details.length > 0 ? " " + details.join(", ") : "";

      paymentClausesHTML += `
      <li style="margin-bottom: 10px;">
        A sum of <strong>Rs. ${data.financials.tokenAmount}/- (Rupees ${data.financials.tokenAmountWords})</strong> shall be 
        paid ${modeStr}${detailsStr} as a token Amount.
      </li>`;
    }
  }

  // 2. PART PAYMENTS
  if (data.partPayments && data.partPayments.length > 0) {
    data.partPayments.forEach((p) => {
      const timingWord = p.timing === "After Execution" ? "after" : "before";
      let paymentString = "";

      if (p.mode === "Cash") {
        paymentString = `paid by Cash on or ${timingWord} execution of part payment Registration.`;
      } else {
        const modeStr = p.mode ? `by ${p.mode}` : "by Cheque/Rtgs";
        let details = [];
        if (p.refNo) {
          const refLabel = p.mode === "UPI" ? "Transaction ID " : "No. ";
          details.push(`${refLabel}${p.refNo}`);
        }
        if (p.formattedDate) details.push(`Dated ${p.formattedDate}`);
        if (p.bank) details.push(`Drawn on ${p.bank}`);
        const detailsStr = details.length > 0 ? " " + details.join(", ") : "";

        paymentString = `paid ${modeStr}${detailsStr} on or ${timingWord} execution of part payment Registration.`;
      }

      paymentClausesHTML += `
        <li style="margin-bottom: 10px;">
          A sum of <strong>Rs. ${p.amount}/- (Rupees ${p.amountWords})</strong> shall be 
          ${paymentString}
        </li>`;
    });
  }

  // 3. POSSESSION TRANCHE
  if (
    data.financials?.hasPossessionTranche &&
    data.financials?.possessionAmount
  ) {
    let paymentString = "";
    if (data.financials.possessionMode === "Cash") {
      paymentString = `paid by Cash at the time of handing over of physical, vacant, and peaceful possession of the ${saidProperty}.`;
    } else {
      const modeStr = data.financials.possessionMode
        ? `by ${data.financials.possessionMode}`
        : "by Cheque/Rtgs";
      let details = [];
      if (data.financials.possessionRefNo) {
        const refLabel =
          data.financials.possessionMode === "UPI" ? "Transaction ID " : "No. ";
        details.push(`${refLabel}${data.financials.possessionRefNo}`);
      }
      if (data.financials.formattedPossessionDate) {
        details.push(`Dated ${data.financials.formattedPossessionDate}`);
      }
      if (data.financials.possessionBank) {
        details.push(`Drawn on ${data.financials.possessionBank}`);
      }
      const detailsStr = details.length > 0 ? " " + details.join(", ") : "";

      paymentString = `paid ${modeStr}${detailsStr} at the time of handing over of physical, vacant, and peaceful possession of the ${saidProperty}.`;
    }

    paymentClausesHTML += `
      <li style="margin-bottom: 10px;">
        A sum of <strong>Rs. ${data.financials.possessionAmount}/- (Rupees ${data.financials.possessionAmountWords})</strong> shall be 
        ${paymentString}
      </li>`;
  }

  // 4. FULL & FINAL PAYMENT
  if (data.financials?.fullFinalAmount) {
    const timingWord =
      data.financials.fullFinalTiming === "After Execution"
        ? "after"
        : "before";
    let paymentString = "";

    if (data.financials.fullFinalMode === "Cash") {
      paymentString = `paid by Cash on or ${timingWord} execution of Full and Final payment Registration.`;
    } else {
      const modeStr = data.financials.fullFinalMode
        ? `by ${data.financials.fullFinalMode}`
        : "by Cheque/Rtgs";
      let details = [];
      if (data.financials.fullFinalRefNo) {
        const refLabel =
          data.financials.fullFinalMode === "UPI" ? "Transaction ID " : "No. ";
        details.push(`${refLabel}${data.financials.fullFinalRefNo}`);
      }
      if (data.financials.formattedFullFinalDate) {
        details.push(`Dated ${data.financials.formattedFullFinalDate}`);
      }
      if (data.financials.fullFinalBank) {
        details.push(`Drawn on ${data.financials.fullFinalBank}`);
      }
      const detailsStr = details.length > 0 ? " " + details.join(", ") : "";

      paymentString = `paid ${modeStr}${detailsStr} on or ${timingWord} execution of Full and Final payment Registration.`;
    }

    paymentClausesHTML += `
      <li style="margin-bottom: 10px;">
        A sum of <strong>Rs. ${data.financials.fullFinalAmount}/- (Rupees ${data.financials.fullFinalAmountWords})</strong> shall be 
        ${paymentString}
      </li>`;
  }

  // 5. CASH PAYMENTS
  if (data.cashPayments && data.cashPayments.length > 0) {
    data.cashPayments.forEach((c) => {
      const timingWord = c.timing === "After Execution" ? "after" : "before";
      paymentClausesHTML += `
        <li style="margin-bottom: 10px;">
          A sum of <strong>Rs. ${c.amount}/- (Rupees ${c.amountWords})</strong> shall be 
          paid by Cash, on or ${timingWord} execution of part payment Registration.
        </li>`;
    });
  }

  // 6. LOAN
  if (data.financials?.loanBalanceAmount) {
    paymentClausesHTML += `
      <li style="margin-bottom: 10px;">
        The balance consideration amount of <strong>Rs. ${data.financials.loanBalanceAmount}/- (Rupees ${data.financials.loanBalanceAmountWords})</strong> 
        on receipt of Housing Loan amount from any Bank/Financial Institution/s and/or in any case within 
        <strong> ${data.financials.loanTimeframeDays || "____"} days</strong> from the date of Execution of this MOU.
      </li>`;
  }

  // 7. TDS
  if (data.financials?.tdsAmount) {
    paymentClausesHTML += `
      <li style="margin-bottom: 10px;">
        The ${purchaserTitle} ${purchaserVerbHas} deducted the sum of <strong>Rs. ${data.financials.tdsAmount}/- (Rupees ${data.financials.tdsAmountWords})</strong> 
        from the total sale price consideration and ${purchaserVerbHas} paid to the Income Tax Department, being the T.D.S. (Tax Deduction at Source) of 1% of the 
        Agreement Value, as applicable under the provisions of Section-194 IA, of the Income Tax Act, 1961, on or before the date of 
        Registration and a Challan-Cum-Statement shall be furnished to the ${sellerTitle} herein.
      </li>`;
  }

  // CONDITIONAL MORTGAGE HTML
  const mortgageHTML = data.mortgage?.isMortgaged
    ? `
      <li style="margin-bottom: 10px;">
        The ${sellerTitle} ${sellerVerbHas} mortgaged the ${saidProperty} with ${data.mortgage.bankName}, under Loan Account 
        No. ${data.mortgage.loanAcc}. The ${sellerTitle} hereby ${sellerVerbState} that an outstanding loan amount of 
        <strong> Rs. ${data.mortgage.outstandingAmount}/- (Rupees ${data.mortgage.outstandingWords})</strong> Approx is payable 
        to the said ${data.mortgage.bankName} as on date.
      </li>
      <li style="margin-bottom: 10px;">
        The ${sellerTitle} hereby ${sellerVerbAgree} that it shall be ${sellerPronounTheir} sole 
        responsibility to fully repay and liquidate the aforesaid loan, obtain a No Due Certificate/Loan Closure Certificate from 
        ${data.mortgage.bankName} and cause the mortgage to be released. Upon closure of the said loan, the ${sellerTitle} 
        shall hand over all original title deeds and property documents pertaining to the ${saidProperty} to the Advocate of the 
        ${purchaserTitle} for safe custody, free from all encumbrances.
      </li>
    `
    : "";

  // CONDITIONAL BROKERAGE HTML
  let brokerageClauses = "";
  if (data.brokerage?.showBrokerage) {
    if (data.brokerage.sellerBrokerName) {
      brokerageClauses += `
      <li style="margin-bottom: 15px;">
        It is hereby agreed by the ${sellerTitle} that ${sellerPronounThey} shall pay brokerage at the rate 
        of ${data.brokerage.sellerBrokerPercent || "___"} of the transaction value to ${sellerPronounTheir} respective agent, 
        <strong> ${data.brokerage.sellerBrokerName.toUpperCase()}</strong>. Out of the said brokerage, 1% shall be paid at the time of part 
        registration, and the remaining 1% shall be paid at the time of execution of the Full and Final Payment Registration.
      </li>`;
    }
    if (data.brokerage.purchaserBrokerName) {
      brokerageClauses += `
      <li style="margin-bottom: 15px;">
        It is hereby agreed by the ${purchaserTitle} that ${purchaserPronounThey} shall pay brokerage at the 
        rate of ${data.brokerage.purchaserBrokerPercent || "___"} of the transaction value to ${purchaserPronounTheir} respective 
        agent, <strong> ${data.brokerage.purchaserBrokerName.toUpperCase()}</strong>. Out of the said brokerage, 1% shall be paid at the time of 
        part registration, and the remaining 1% shall be paid at the time of execution of the Full and Final Payment Registration.
      </li>`;
    }
  }

  // Generate Sellers Signature Block
  let sellersSigsHTML = "";
  if (data.sellers && data.sellers.length > 0) {
    data.sellers.forEach((s, i) => {
      const title = s.title ? s.title.toUpperCase() : "";
      const name = s.fullName ? s.fullName.toUpperCase() : "";
      sellersSigsHTML += `<p style="font-weight: bold; margin-bottom: 10px;">${i + 1})${title} ${name}</p>`;
      if (i < data.sellers.length - 1) {
        sellersSigsHTML += `<p style="font-weight: bold; margin-bottom: 10px;">And</p>`;
      }
    });
  }

  // Generate Purchasers Signature Block
  let purchasersSigsHTML = "";
  if (data.purchasers && data.purchasers.length > 0) {
    data.purchasers.forEach((p, i) => {
      const title = p.title ? p.title.toUpperCase() : "";
      const name = p.fullName ? p.fullName.toUpperCase() : "";
      const comma = i < data.purchasers.length - 1 ? "," : "";
      purchasersSigsHTML += `<p style="font-weight: bold; margin-bottom: 10px;">${i + 1})${title} ${name}${comma}</p>`;
      if (i < data.purchasers.length - 1) {
        purchasersSigsHTML += `<p style="margin-bottom: 10px;">&</p>`;
      }
    });
  }

  // -------------------------------------------------------------
  // RECEIPT GENERATION FOR TOKEN
  // -------------------------------------------------------------
  let receiptPaymentDetails = "";
  if (data.financials?.tokenMode === "Cash") {
    receiptPaymentDetails = "paid by Cash";
  } else {
    const modeStr = data.financials?.tokenMode
      ? `by ${data.financials.tokenMode}`
      : "by Cheque/Rtgs";
    let details = [];
    if (data.financials?.chequeNo) {
      const refLabel =
        data.financials.tokenMode === "UPI" ? "Transaction ID " : "No. ";
      details.push(`${refLabel}${data.financials.chequeNo}`);
    }
    if (data.financials?.formattedChequeDate) {
      details.push(`Dated ${data.financials.formattedChequeDate}`);
    }
    if (data.financials?.bankName) {
      details.push(`Drawn on ${data.financials.bankName}`);
    }
    const detailsStr = details.length > 0 ? " " + details.join(", ") : "";
    receiptPaymentDetails = `paid ${modeStr}${detailsStr}`;
  }

  const purchaserNamesInline =
    data.purchasers
      ?.map((p, i) => `${i + 1}) ${p.title} ${p.fullName.toUpperCase()}`)
      .join(", ") || "";

  let receiptSellersSigs =
    data.sellers
      ?.map(
        (s) =>
          `<p style="margin-bottom: 5px; font-weight: bold;">${s.title} ${s.fullName.toUpperCase()}</p>`,
      )
      .join("") || "";

  const receiptHTML = data.financials?.tokenAmount
    ? `
    <div style="page-break-before: always;"></div>
    <h2 style="text-align: center; font-size: 16pt; font-weight: bold; text-decoration: underline; margin-top: 50px; margin-bottom: 30px;">RECEIPT</h2>
    
    <p style="margin-bottom: 40px; text-align: justify; line-height: 1.8;">
      RECEIVED WITH thanks a sum of <strong>Rs. ${data.financials.tokenAmount}/- (Rupees ${data.financials.tokenAmountWords})</strong> 
      ${receiptPaymentDetails} as a token Amount, being towards the token amount for the sale of the ${propCategory.toLowerCase()} ${propUnit.toLowerCase()} located at <strong>(${data.property?.fullAddress || "_________________________________"})</strong> (hereinafter referred to as the <strong>“Said ${propUnit}”</strong>) from the within named ‘${purchaserTitle}’ <strong>${purchaserNamesInline}</strong>.
    </p>

    <div style="text-align: right; margin-top: 60px; margin-bottom: 60px; padding-right: 15%;">
      <p style="margin-bottom: 5px;">WE SAY RECEIVED</p>
      <p style="font-weight: bold; font-size: 13pt;">Rs. ${data.financials.tokenAmount}/-</p>
    </div>

    <table style="width: 100%; border: none;">
      <tr>
        <td style="width: 50%; border: none; vertical-align: bottom;">
          <p style="font-weight: bold; margin-bottom: 15px; text-decoration: underline;">WITNESSES:</p>
          <p style="margin-bottom: 40px;">1.</p>
          <p>2.</p>
        </td>
        <td style="width: 50%; text-align: right; border: none; vertical-align: bottom; padding-right: 5%;">
          ${receiptSellersSigs}
          <p>(The ${sellerTitle})</p>
        </td>
      </tr>
    </table>
  `
    : "";

  // -------------------------------------------------------------
  // POSSESSION RECEIPT GENERATION (AUTO-GENERATED)
  // -------------------------------------------------------------
  let possessionReceiptHTML = "";
  if (
    data.financials?.hasPossessionTranche &&
    data.financials?.possessionAmount
  ) {
    let posReceiptPaymentDetails = "";
    if (data.financials.possessionMode === "Cash") {
      posReceiptPaymentDetails = "paid by Cash";
    } else {
      const modeStr = data.financials.possessionMode
        ? `by ${data.financials.possessionMode}`
        : "by Cheque/Rtgs";
      let details = [];
      if (data.financials.possessionRefNo) {
        const refLabel =
          data.financials.possessionMode === "UPI" ? "Transaction ID " : "No. ";
        details.push(`${refLabel}${data.financials.possessionRefNo}`);
      }
      if (data.financials.formattedPossessionDate) {
        details.push(`Dated ${data.financials.formattedPossessionDate}`);
      }
      if (data.financials.possessionBank) {
        details.push(`Drawn on ${data.financials.possessionBank}`);
      }
      const detailsStr = details.length > 0 ? " " + details.join(", ") : "";
      posReceiptPaymentDetails = `paid ${modeStr}${detailsStr}`;
    }

    const handoverDateText = data.financials.formattedPossessionLegalDate
      ? `on <strong>${data.financials.formattedPossessionLegalDate}</strong>`
      : "";

    possessionReceiptHTML = `
      <div style="page-break-before: always;"></div>
      <h2 style="text-align: center; font-size: 16pt; font-weight: bold; text-decoration: underline; margin-top: 50px; margin-bottom: 30px;">POSSESSION RECEIPT</h2>
      
      <p style="margin-bottom: 40px; text-align: justify; line-height: 1.8;">
        RECEIVED WITH thanks a sum of <strong>Rs. ${data.financials.possessionAmount}/- (Rupees ${data.financials.possessionAmountWords})</strong> 
        ${posReceiptPaymentDetails} being the possession amount for the sale of the ${propCategory.toLowerCase()} ${propUnit.toLowerCase()} located at <strong>(${data.property?.fullAddress || "_________________________________"})</strong> (hereinafter referred to as the <strong>“Said ${propUnit}”</strong>) from the within named ‘${purchaserTitle}’ <strong>${purchaserNamesInline}</strong>. We hereby confirm that the physical, vacant, and peaceful possession of the Said ${propUnit} has been handed over to the ${purchaserTitle} ${handoverDateText}.
      </p>

      <div style="text-align: right; margin-top: 60px; margin-bottom: 60px; padding-right: 15%;">
        <p style="margin-bottom: 5px;">WE SAY RECEIVED</p>
        <p style="font-weight: bold; font-size: 13pt;">Rs. ${data.financials.possessionAmount}/-</p>
      </div>

      <table style="width: 100%; border: none;">
        <tr>
          <td style="width: 50%; border: none; vertical-align: bottom;">
            <p style="font-weight: bold; margin-bottom: 15px; text-decoration: underline;">WITNESSES:</p>
            <p style="margin-bottom: 40px;">1.</p>
            <p>2.</p>
          </td>
          <td style="width: 50%; text-align: right; border: none; vertical-align: bottom; padding-right: 5%;">
            ${receiptSellersSigs}
            <p>(The ${sellerTitle})</p>
          </td>
        </tr>
      </table>
    `;
  }

  return `
    <div style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.5; text-align: justify;">
      <h1 style="text-align: center; text-decoration: underline; font-size: 16pt; font-weight: bold; margin-bottom: 10px;">
        MEMORANDUM OF UNDERSTANDING
      </h1>
      <div style="text-align: center; font-weight: bold; margin-bottom: 30px;"></div>

      <p style="margin-bottom: 20px;">
        THIS MEMORANDUM OF UNDERSTANDING is made and entered into at <strong>${data.execution?.place || "________________"}</strong> 
        on this <strong>${data.execution?.date || "________________"}</strong>.
      </p>

      <div style="text-align: center; font-weight: bold; margin-bottom: 20px; letter-spacing: 2px;">BETWEEN</div>

      <p style="margin-bottom: 20px;">
        <strong>${renderPartiesHTML(data.sellers, data.sellerAddress, data.grammar?.sellerInhabitantText)}</strong>, 
        hereinafter for brevity's sake called the <strong>'${sellerTitle}'</strong> (which expression shall, 
        unless it be repugnant to the context or meaning thereof be deemed to mean and include ${sellerPronounTheir} heirs, 
        executors and administrators, legal representatives and assigns) of the <strong>ONE PART</strong>.
      </p>

      <div style="text-align: center; font-weight: bold; margin-bottom: 20px; letter-spacing: 2px;">AND</div>

      <p style="margin-bottom: 30px;">
        <strong>${renderPartiesHTML(data.purchasers, data.purchaserAddress, data.grammar?.purchaserInhabitantText)}</strong>, 
        hereinafter for brevity's sake called the <strong>'${purchaserTitle}'</strong> (which expression shall, 
        unless repugnant to the context or meaning thereof be deemed to mean and include ${purchaserPronounTheir} heirs, 
        executors, administrators legal representatives and assigns) of the <strong>OTHER PART</strong>.
      </p>

      <p style="margin-bottom: 15px;"><strong>WHEREAS:</strong></p>
      
      <p style="margin-bottom: 15px;">
        The ${sellerTitle} ${sellerVerbIs} the ${ownerNoun} and otherwise well and sufficiently entitled to a ${propCategory.toLowerCase()} ${propUnit.toLowerCase()} at
        <strong> ${data.property?.fullAddress || "________________________________________"}</strong>, 
        (hereinafter referred to as the "Said ${propUnit}").
      </p>

      <p style="margin-bottom: 15px;">
        Pursuant to the negotiations between the parties hereto the ${sellerTitle} ${sellerVerbHas} agreed to sell the ${saidProperty} 
        along with all other rights and benefits attached to the ${saidProperty} to the ${purchaserTitle} and the 
        ${purchaserTitle} ${purchaserVerbHas} agreed to purchase the ${saidProperty} from the ${sellerTitle} on the terms 
        and conditions mutually agreed to between them and mentioned herein below:
      </p>

      <p style="margin-bottom: 15px;"><strong>AND WHEREAS : -</strong></p>
      <p style="margin-bottom: 15px;">
        The ${purchaserTitle} being in need of a ${propCategory.toLowerCase()} premise requested the ${sellerTitle}, 
        to transfer all the rights, title and interest in respect of the ${saidProperty} and the ${sellerTitle} 
        ${sellerVerbAgree} to transfer ${sellerPronounTheir} interest, title and benefit in respect of the ${saidProperty} in the favour of 
        the ${purchaserTitle}, Hence this M.O.U.
      </p>

      <p style="margin-bottom: 15px;"><strong>AND WHEREAS:-</strong></p>
      <p style="margin-bottom: 30px;">
        The parties hereto are desirous of entering into a Memorandum Of Understanding (MOU) to record the same being these presents.
      </p>

      <p style="margin-bottom: 20px; font-weight: bold; text-transform: uppercase;">
        NOW THESE PRESENTS WITNESSETH AND IT IS HEREBY AGREED BY AND BETWEEN THE PARTIES HERETO AS UNDER:
      </p>

      <ol style="margin-bottom: 30px; padding-left: 25px;">
        <li style="margin-bottom: 15px;">
          The ${sellerTitle} hereby ${sellerVerbState} that :
          <ol type="a" style="margin-top: 10px; padding-left: 20px;">
            <li style="margin-bottom: 10px;">
              The ${sellerTitle} ${sellerVerbIs} the ${ownerNoun} of the ${saidProperty} and ${sellerVerbHas} got clear and marketable title thereto free 
              from all encumbrances, charges, claims and demands of any nature whatsoever and that the ${sellerTitle} 
              ${sellerVerbHas} not done any act, deed, matter or thing whereby ${sellerPronounThey} ${sellerVerbIs} prevented from entering 
              into this MOU on the terms and conditions stated herein in favour of the ${purchaserTitle}.
            </li>
            <li style="margin-bottom: 10px;">
              The ${sellerTitle} alone ${sellerVerbIs} in exclusive use, enjoyment, occupation and possession of the ${saidProperty} as the 
              ${ownerNoun} thereof and ${sellerVerbHas} full power and absolute authority to sell, convey and transfer the ${saidProperty} to the 
              ${purchaserTitle} on ownership basis.
            </li>
            <li style="margin-bottom: 10px;">
              The ${sellerTitle} ${sellerVerbHas} not agreed to sell, transfer, alienate or encumber the ${saidProperty} or any part 
              thereof and ${sellerVerbHas} not entered into any agreement orally or in writing to sell, transfer, alienate or encumber the ${saidProperty} 
              or any part thereof to or in favour of any person whomsoever other than the ${purchaserTitle} herein.
            </li>
            <li style="margin-bottom: 10px;">
              The ${sellerTitle} ${sellerVerbHas} not received any token money, earnest money or any amount whatsoever from any person 
              whomsoever in respect of the ${saidProperty} other than the ${purchaserTitle} herein.
            </li>
            <li style="margin-bottom: 10px;">
              The ${saidProperty} is not the subject matter of any pending suit or attachment before or after judgment of any court of Law 
              or Authority for recovery of any debt, decreetal amount, Income tax, Gift Tax or any other amount by way of taxes 
              and/or penalties thereon.
            </li>
            <li style="margin-bottom: 10px;">
              There are no subsisting orders of injunction or appointment of Court Receiver on the ${saidProperty} or any part thereof 
              issued by any Court of Law or other Authority.
            </li>
          </ol>
        </li>

        <li style="margin-bottom: 15px;">
          The ${purchaserTitle} hereby ${purchaserVerbAgree} to purchase and acquire from the ${sellerTitle} and the 
          ${sellerTitle} hereby ${sellerVerbAgree} to sell and transfer unto the ${purchaserTitle} the ${saidProperty} along 
          with the entire right title and interest of the ${sellerTitle} in the ${saidProperty} for a total consideration of 
          <strong> Rs. ${data.property?.totalConsideration || "____"}/- (Rupees ${data.financials?.totalConsiderationWords || "____"})</strong>.
        </li>

        <li style="margin-bottom: 15px;">
          Consideration Registration Agreement of <strong>Rs. ${data.financials?.regConsideration || "____"}/- (Rupees ${data.financials?.regConsiderationWords || "____"})</strong>.
          
          <p style="margin-top: 15px; font-weight: bold; text-decoration: underline;">PAYMENT TO BE MADE BY CHEQUE/RTGS/CASH :-</p>
          <ol type="i" style="margin-top: 10px; padding-left: 20px;">
            ${paymentClausesHTML}
          </ol>
        </li>

        ${mortgageHTML}

        <li style="margin-bottom: 15px;">
          The ${sellerTitle} SHALL SIGN THE FINAL Sale Deed and get it registered along with the ${purchaserTitle} 
          at the time of full and final payment of consideration towards the ${propUnit.toLowerCase()}.
        </li>
        <li style="margin-bottom: 15px;">
          The ${sellerTitle} shall provide all the chain of documents to the ${purchaserTitle}.
        </li>
        <li style="margin-bottom: 15px;">
          The ${sellerTitle} do hereby ${sellerVerbAgree} to pay the following dues till the handing over physical possession of the ${saidProperty} :-
          <ol type="i" style="margin-top: 10px; padding-left: 20px;">
            <li style="margin-bottom: 8px;">Pay the Electricity Bill / Mahanagar Gas Bill / Maintenance Bill till date.</li>
            <li style="margin-bottom: 8px;">Society any other Outstanding Charges shall be paid by ${sellerTitle}.</li>
            <li style="margin-bottom: 8px;">Society Sale NOC/Transfer Charges shall be borne and paid by both the parties in equal shares, i.e, 50% each.</li>
          </ol>
        </li>
        <li style="margin-bottom: 15px;">
          The ${sellerTitle} shall deliver the vacant peaceful and physical possession of the ${saidProperty} and all other relevant 
          document/s in respect of the ${propUnit.toLowerCase()} to the ${purchaserTitle} on getting the full and final consideration.
        </li>
        <li style="margin-bottom: 15px;">
          All costs/charges related to the Stamp Duty, Registration charges etc for this Agreement as well as the final Deed of Assignment 
          will be borne by the ${purchaserTitle}.
        </li>
        <li style="margin-bottom: 15px;">
          It is hereby agreed by and between the parties hereto that the sale transaction shall be completed on or before 
          <strong> ${data.brokerage?.formattedDeadline || "________________"}</strong>.
        </li>
        ${brokerageClauses}
      </ol>

      <p style="margin-bottom: 40px;">
        IN WITNESS WHEREOF, the parties hereto have hereunto set and subscribed their respective hands on the day and the year hereinabove written.
      </p>

      <div style="margin-bottom: 40px;">
        <p style="margin-bottom: 10px;">SIGNED AND SEALED AND DELIVERED BY THE</p>
        <p style="margin-bottom: 10px;">Withinnamed <strong>${sellerTitle}</strong></p>
        ${sellersSigsHTML}
        <p style="margin-bottom: 10px;">in the presence of ...........</p>
        <p style="margin-bottom: 30px;">1.</p>
        <p style="margin-bottom: 30px;">2.</p>
      </div>

      <div style="margin-bottom: 40px;">
        <p style="margin-bottom: 10px;">SIGNED AND DELIVERED BY THE</p>
        <p style="margin-bottom: 10px;">withinnamed <strong>${purchaserTitle}</strong></p>
        ${purchasersSigsHTML}
        <p style="margin-bottom: 10px;">In the presence of</p>
        <p style="margin-bottom: 30px;">1.</p>
        <p style="margin-bottom: 30px;">2.</p>
      </div>

      ${receiptHTML}

      ${possessionReceiptHTML}

    </div>
  `;
};

// =========================================================================
// MAIN PREVIEW COMPONENT
// =========================================================================
function MouTemplate() {
  const navigate = useNavigate();
  const [editorContent, setEditorContent] = useState("");
  const [pageSize, setPageSize] = useState("a4");

  useEffect(() => {
    const storedData = localStorage.getItem("generatedMouData");
    if (storedData) {
      const data = JSON.parse(storedData);
      const generatedHtml = generateMouHTML(data);
      setEditorContent(generatedHtml);
    } else {
      alert("No MOU data found! Please fill out the form first.");
      navigate("/mou");
    }
  }, [navigate]);

  const handleDownloadPDF = () => {
    const element = document.createElement("div");
    element.innerHTML = editorContent;

    const options = {
      margin: 0.5,
      filename: `Memorandum_of_Understanding.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "in", format: pageSize, orientation: "portrait" },
    };

    html2pdf().set(options).from(element).save();
  };

  const handleDownloadDOCX = () => {
    const isA4 = pageSize === "a4";
    const sizeStr = isA4 ? "8.27in 11.69in" : "8.5in 14.0in";

    const header = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>Memorandum of Understanding</title>
        <style>
          @page WordSection1 {
            size: ${sizeStr};
            margin: 1.0in 1.0in 1.0in 1.0in;
            mso-header-margin: 0.5in;
            mso-footer-margin: 0.5in;
            mso-paper-source: 0;
          }
          div.WordSection1 {
            page: WordSection1;
          }
          body { 
            font-family: 'Times New Roman', Times, serif; 
            font-size: 12pt; 
            line-height: 1.5; 
            color: #000000; 
          }
          p {
            margin-top: 0;
            margin-bottom: 10pt;
          }
          table { width: 100%; border-collapse: collapse; }
          td, th { border: 1px solid black; padding: 5px; }
        </style>
      </head>
      <body>
        <div class="WordSection1">
    `;

    const footer = "</div></body></html>";
    const sourceHTML = header + editorContent + footer;

    const blob = new Blob(["\ufeff", sourceHTML], {
      type: "application/msword",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Memorandum_of_Understanding.doc`;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // SVGs matching your image
  const Icons = {
    doc: (
      <svg
        className="w-5 h-5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        ></path>
      </svg>
    ),
    allDocs: (
      <svg
        className="w-5 h-5 shrink-0"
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
    templates: (
      <svg
        className="w-5 h-5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        ></path>
      </svg>
    ),
    folder: (
      <svg
        className="w-5 h-5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
        ></path>
      </svg>
    ),
    users: (
      <svg
        className="w-5 h-5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
        ></path>
      </svg>
    ),
    trash: (
      <svg
        className="w-5 h-5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        ></path>
      </svg>
    ),
    gift: (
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
          d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
        ></path>
      </svg>
    ),
  };

  return (
    <div className="h-screen flex flex-col md:flex-row bg-[#f9fafc] overflow-hidden relative font-sans">
      <style jsx="true">{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: #cbd5e1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: #94a3b8;
        }
      `}</style>

      {/* MOBILE HEADER */}
      <div className="md:hidden w-full bg-white shadow-sm flex items-center justify-center py-3 px-4 border-b border-slate-200 shrink-0 z-20">
        <img
          src={logo}
          alt="Logo"
          className="h-8 object-contain cursor-pointer"
          onClick={() => navigate("/")}
        />
      </div>

      {/* LEFT SIDEBAR */}
      <div className="w-full md:w-70 bg-white border-b md:border-b-0 md:border-r border-slate-200 p-4 md:p-5 flex flex-col shrink-0 z-10 shadow-sm md:shadow-none overflow-y-auto max-h-48 md:max-h-full custom-scrollbar">
        {/* LOGO */}
        <div className="hidden md:flex justify-center mb-8 pt-2 border-b border-transparent">
          <img
            src={logo}
            alt="Logo"
            className="h-10 object-contain cursor-pointer"
            onClick={() => navigate("/")}
          />
        </div>

        {/* ACTIVE DOCUMENT TAB */}
        <div className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible pb-4 md:pb-6 hide-scrollbar shrink-0">
          <button className="whitespace-nowrap md:whitespace-normal text-left px-4 py-3 border border-transparent rounded-lg transition-colors text-sm bg-[#eef0ff] text-[#5e4dfa] font-bold flex items-center gap-3">
            {Icons.doc}
            Memorandum of Understanding
          </button>
        </div>

        <div className="h-px bg-slate-100 mb-6 hidden md:block shrink-0"></div>

        {/* STATIC SIDEBAR LINKS */}
        <div className="hidden md:flex flex-col gap-1 shrink-0">
          <button
            onClick={() => navigate("/all-documents")}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-[#334155] hover:bg-slate-50 font-semibold transition-colors"
          >
            {Icons.allDocs} All Documents
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-[#334155] hover:bg-slate-50 font-semibold transition-colors">
            {Icons.templates} Templates
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-[#334155] hover:bg-slate-50 font-semibold transition-colors">
            {Icons.folder} My Documents
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-[#334155] hover:bg-slate-50 font-semibold transition-colors">
            {Icons.users} Shared with me
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-[#334155] hover:bg-slate-50 font-semibold transition-colors">
            {Icons.trash} Trash
          </button>
        </div>

        {/* SPACER */}
        <div className="flex-1 min-h-4 hidden md:block"></div>

        {/* UPGRADE BANNER (Matching the image) */}
        <div className="hidden md:block mt-6 shrink-0">
          <div className="bg-[#f8f7ff] border border-[#f0eeff] rounded-xl p-5 flex flex-col gap-2 relative overflow-hidden">
            <h4 className="text-sm font-bold text-[#0f172a]">
              Create Smarter Documents
            </h4>
            <p className="text-[13px] text-[#64748b] leading-relaxed mb-3 pr-2">
              Use smart fields and templates to generate perfect documents.
            </p>
            <button className="w-full py-2.5 bg-white border border-[#5e4dfa] text-[#5e4dfa] rounded-lg text-sm font-bold flex justify-center items-center gap-2 hover:bg-[#5e4dfa] hover:text-white transition-colors shadow-sm">
              Upgrade Now {Icons.gift}
            </button>
          </div>
        </div>
      </div>

      {/* MAIN WORKSPACE (Editor Area) */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8 flex flex-col items-center bg-[#f3f4f6]">
        <div className="w-full max-w-204 flex flex-col">
          {/* ACTION BAR */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-6 bg-white p-4 shadow-sm rounded-lg border border-slate-200 gap-4">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <h3 className="text-base md:text-lg font-bold text-slate-800">
                Memorandum of Understanding
              </h3>
            </div>

            <div className="flex gap-2 w-full sm:w-auto items-center">
              <select
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-300 rounded text-sm font-bold text-slate-700 outline-none focus:border-[#5e4dfa] transition-colors cursor-pointer"
              >
                <option value="a4">A4 Size</option>
                <option value="legal">Legal Size</option>
              </select>

              <button
                onClick={handleDownloadPDF}
                className="flex-1 sm:flex-none px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-bold text-xs md:text-sm transition-colors shadow-sm"
              >
                PDF
              </button>
              <button
                onClick={handleDownloadDOCX}
                className="flex-1 sm:flex-none px-4 py-2 bg-[#5e4dfa] text-white rounded hover:bg-[#4f3feb] font-bold text-xs md:text-sm transition-colors shadow-sm"
              >
                Word
              </button>
            </div>
          </div>

          {/* EDITOR */}
          <div
            className="w-full bg-white shadow-2xl ring-1 ring-slate-900/5 sm:mx-auto transition-all duration-300 rounded-md"
            style={{ maxWidth: pageSize === "legal" ? "816px" : "794px" }}
          >
            {editorContent ? (
              <Editor
                key="mou-editor"
                apiKey="xxn6qkavv3x208h2dmjgvoqsu3jb31b114sqz4mk7uq49xag"
                initialValue={editorContent}
                onEditorChange={(newValue) => setEditorContent(newValue)}
                init={{
                  license_key: "gpl",
                  height: pageSize === "legal" ? 1000 : 900,
                  menubar: false,
                  statusbar: false,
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
                    "help",
                    "wordcount",
                  ],
                  toolbar:
                    "undo redo | formatselect | " +
                    "bold italic underline | alignleft aligncenter " +
                    "alignright alignjustify | bullist numlist | " +
                    "table | removeformat",
                  content_style: `
                    body { 
                      font-family: 'Times New Roman', Times, serif; 
                      font-size: 12pt; 
                      line-height: 1.5;
                      padding: 48px; 
                      color: #000;
                      background: #fff;
                    }
                    table { width: 100%; border-collapse: collapse; }
                    td, th { border: 1px solid black; padding: 5px; }
                    ::-webkit-scrollbar { width: 8px; height: 8px; }
                    ::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 4px; }
                    ::-webkit-scrollbar-thumb { background: #c1c1c1; border-radius: 4px; }
                    ::-webkit-scrollbar-thumb:hover { background: #a8a8a8; }
                    @media (max-width: 600px) {
                      body { padding: 20px; }
                    }
                  `,
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-96 text-slate-400">
                <p className="text-lg font-medium animate-pulse">
                  Generating Document...
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MouTemplate;
