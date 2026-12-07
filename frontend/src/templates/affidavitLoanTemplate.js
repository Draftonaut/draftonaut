export const affidavitLoanTemplate = (data) => {
  if (!data) return "";

  // Dynamic Property Type Logic
  const pType = data.propertyTypeTitle || "Flat";

  // Grammatical Logic for Purchasers (The Deponents)
  const purchasers = data.purchasers || [];
  const isMultiPurchaser = purchasers.length > 1;
  const pProSubj = isMultiPurchaser ? "We" : "I";
  const pProSubjLower = isMultiPurchaser ? "we" : "I";
  const pProPossLower = isMultiPurchaser ? "our" : "my";
  const pAmAre = isMultiPurchaser ? "are" : "am";
  const deponentText = isMultiPurchaser ? "Deponents" : "Deponent";

  // Grammatical Logic for Sellers (The Transferors)
  const sellers = data.sellers || [];
  const isMultiSeller = sellers.length > 1;
  const sTransferor = isMultiSeller ? "transferors" : "transferor";
  const sHasHave = isMultiSeller ? "have" : "has";
  const sTheyHeShe = isMultiSeller ? "they" : "he/she";

  // Dynamic "Adult" Grammar Logic
  const getAdultText = (count) => {
    if (count === 1) return "an adult, Indian Inhabitant";
    if (count === 2) return "both adults, Indian Inhabitants";
    return "all adults, Indian Inhabitants";
  };

  // Helper Functions for Formatting with BOLD tags
  const formatPurchasersWithPan = () => {
    if (purchasers.length === 0) return "<strong>(PURCHASER NAME)</strong>";

    let parts = purchasers.map((p, i) => {
      const prefix = p.title ? `${p.title} ` : "";
      // Added nowrap to strictly force names to stay on 1 line inline
      const base = `${prefix}<strong style="white-space: nowrap;">${p.name}</strong>, aged about <strong>${p.age}</strong> years, having (PAN NO. <strong>${p.pan}</strong>)`;
      return purchasers.length === 1 ? base : `${i + 1}) ${base}`;
    });

    let namesString = "";
    if (purchasers.length === 1) {
      namesString = parts[0];
    } else if (purchasers.length === 2) {
      namesString = `${parts[0]} & ${parts[1]}`;
    } else {
      const last = parts.pop();
      namesString = `${parts.join(", ")}, & ${last}`;
    }

    const adultText = getAdultText(purchasers.length);
    return `${namesString}, ${adultText}, residing at <strong>${data.purchaserAddress || data.commonAddress || "(PURCHASER ADDRESS)"}</strong>`;
  };

  // --- FIXED: DOCX safe stacked signatures using <br> instead of flex divs ---
  const renderSignatures = () => {
    if (purchasers.length === 0) return "";
    return purchasers
      .map((p, i) => {
        const numbering = isMultiPurchaser ? `${i + 1}) ` : "";
        const title = p.title ? `${p.title} ` : "";
        return `
          <br><br><br>
          <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">_________________________</span><br>
          <strong style="white-space: nowrap; font-family: inherit; font-size: inherit; text-transform: uppercase;">${numbering}${title}${p.name}</strong>
        `;
      })
      .join("");
  };

  // Safe Extraction of Place and Date mapped to the new form variables
  const executionPlace =
    data?.placeOfExecution || data?.execution?.place || "(Place of Execution)";
  const executionDate =
    data?.executionDateFormatted ||
    data?.datedFieldFormatted ||
    data?.execution?.dateFormatted ||
    "_______________________";

  // Main HTML Template Generation
  return `
    <div style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.6; color: black; padding-top: 10px;">
      
      <h1 style="text-align: center; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 40px; text-transform: uppercase;">
        AFFIDAVIT CUM UNDERTAKING
      </h1>

      <p style="text-align: justify; margin-bottom: 24px;">
        ${pProSubj}, ${formatPurchasersWithPan()}, do hereby state as follows:
      </p>

      <ol style="padding-left: 20px; text-align: justify; margin-bottom: 0;">
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that ${pProSubjLower} have purchased the <strong>${data.propertyAddress || "(Full Property Address)"}</strong> (hereinafter called the "said ${pType}"), from the original lessee for the purpose of residential use. 
        </li>
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that ${pProSubjLower} have applied to <strong>${data.bankName || "_________________________________"}</strong> for the sanction of the Loan of Rs. ___________/- (RUPEES _________________________ ONLY) in respect of the said ${pType}. 
        </li>
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that the ${pType} has not been mortgaged with any financial institution, bank, employer or company either with or without possession and the ${pType} is totally free from all encumbrances. ${pProSubj} further confirm that the ${sTransferor} ${sHasHave} not borrowed a loan from any financial institution, company, or employer. 
        </li>
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that if the ${sTransferor} ${sHasHave} borrowed a loan from a financial institution/bank/employer/company, ${sTheyHeShe} ${sHasHave} repaid the entire loan. The necessary loan clearance certificate has been submitted to CIDCO / shall be submitted to CIDCO before granting the NOC. 
        </li>
        <li style="margin-bottom: 16px;">
          Taking into consideration the aforesaid facts, ${pProSubjLower} say that, if any claim arises from the mortgagee bank or any financial institution or from anybody else against the said ${pType}, the Corporation is to be indemnified. ${pProSubj} further say that this condition is free from legal objection and therefore ${pProSubjLower} ${pAmAre} ready and accept willingly and voluntarily. ${pProSubj} hereby undertake to indemnify and keep indemnified the Corporation from such claim. Hence, this declaration on oath. 
        </li>
        <li style="margin-bottom: 16px;">
          This affidavit cum undertaking is required to be submitted before CIDCO authorities to obtain Mortgage NOC of the said ${pType}, which is to be submitted to the financial institution <strong>${data.bankName || "_________________________________"}</strong>. 
        </li>
        <li style="margin-bottom: 16px;">
          Whatever stated above is true and correct to the best of ${pProPossLower} knowledge and belief. 
        </li>
      </ol>

      <!-- FIXED: 50/50 invisible layout table, strictly pinned, inheriting font styles -->
      <table style="width: 100%; border: none; margin-top: 48px; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; border: none; vertical-align: top; text-align: left; font-family: inherit; font-size: inherit;">
            <p style="margin: 0;">Solemnly affirmed at <strong>${executionPlace}</strong> </p>
            <p style="margin: 0;">On this <strong>${executionDate}</strong> </p>
            <br><br><br>
            <p style="margin: 0;">Identified by me </p>
          </td>
          <td style="width: 50%; border: none; vertical-align: top; text-align: center; font-family: inherit; font-size: inherit;">
            ${renderSignatures()}<br><br>
            <strong>${deponentText}</strong>
          </td>
        </tr>
      </table>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

    </div>
  `;
};
