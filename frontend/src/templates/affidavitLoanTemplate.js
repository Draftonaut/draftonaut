export const affidavitLoanTemplate = (data) => {
  if (!data) return "";

  // Grammatical Logic for Purchasers (The Deponents)
  const purchasers = data.purchasers || [];
  const isMultiPurchaser = purchasers.length > 1;
  const pProSubj = isMultiPurchaser ? "We" : "I";
  const pProPossLower = isMultiPurchaser ? "our" : "my";
  const pAmAre = isMultiPurchaser ? "are" : "am";
  const pIsAre = isMultiPurchaser ? "are" : "is";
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
      const base = `${prefix}<strong>${p.name}</strong>, aged about <strong>${p.age}</strong> years, having (PAN NO. <strong>${p.pan}</strong>)`;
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

  const renderSignatures = () => {
    if (purchasers.length === 0) return "";
    return purchasers
      .map(
        (p, i) => `
      <div style="display: flex; flex-direction: column; margin-bottom: 8px;">
        <span style="text-align: right;">_________________________</span>
        <span style="font-weight: bold; text-align: right; text-transform: uppercase;">${isMultiPurchaser ? `${i + 1}) ` : ""}${p.title ? p.title + " " : ""}${p.name}</span>
      </div>
    `,
      )
      .join("");
  };

  // Safe Extraction of Place and Date
  const executionPlace =
    data.placeOfExecution || data.execution?.place || "(Place of Execution)";
  const executionDate =
    data.execution?.dateFormatted || "_______________________";

  // Main HTML Template Generation
  return `
    <div style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.6; color: black; padding-top: 10px;">
      
      <h1 style="text-align: center; font-weight: bold; font-size: 14pt; text-decoration: underline; margin-bottom: 40px; text-transform: uppercase;">
        AFFIDAVIT CUM UNDERTAKING
      </h1>

      <p style="text-align: justify; margin-bottom: 24px;">
        ${pProSubj}, ${formatPurchasersWithPan()}, do hereby state as follows:
      </p>

      <ol style="padding-left: 20px; text-align: justify; margin-bottom: 0;">
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that ${pProSubj} have purchased the Apartment <strong>${data.propertyAddress || "(Full Property Address)"}</strong> (hereinafter called the "said Apartment"), from the original lessee for the purpose of residential use. 
        </li>
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that ${pProSubj} have applied to <strong>${data.bankName || "_________________________________"}</strong> for the sanction of the Loan of RS. ___________/- (RUPEES _________________________ONLY) in respect of the said Apartment. 
        </li>
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that the Apartment has not been mortgaged with any financial institution, bank, employer or company either with or without possession and the Unit/Flat is totally free from all encumbrances. ${pProSubj} further confirm that the ${sTransferor} ${sHasHave} not borrowed a loan from any financial institution/company/or employer. 
        </li>
        <li style="margin-bottom: 16px;">
          ${pProSubj} say that if the ${sTransferor} ${sHasHave} borrowed a loan from a financial institution/ bank/employer/company, ${sTheyHeShe} ${sHasHave} repaid the entire loan. The necessary loan clearance certificate has been submitted to CIDCO / shall be submitted to CIDCO before granting the NOC. 
        </li>
        <li style="margin-bottom: 16px;">
          Taking into consideration the aforesaid facts, ${pProSubj} say that, if any claim arises from the mortgagee bank or any financial institution or from anybody else against the said Apartment, the Corporation is to be indemnified. ${pProSubj} further say that this condition is free from legal objection and therefore ${pProSubj} ${pAmAre} ready and accept willingly and voluntarily. ${pProSubj} hereby undertake to indemnify and keep indemnified the Corporation from such claim. Hence, this declaration on oath. 
        </li>
        <li style="margin-bottom: 16px;">
          This affidavit cum undertaking is required to be submitted before CIDCO authorities to obtain Mortgage NOC of the said Apartment/Flat, which is to be submitted to the financial institution <strong>${data.bankName || "_________________________________"}</strong>. 
        </li>
        <li style="margin-bottom: 16px;">
          Whatever above stated ${pIsAre} true and correct to the best of ${pProPossLower} knowledge and belief. 
        </li>
      </ol>

      <table style="width: 100%; border: none; margin-top: 48px; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; border: none; vertical-align: bottom;">
            <p style="margin: 0;">Solemnly affirmed at <strong>${executionPlace}</strong> </p>
            <p style="margin: 0;">On this <strong>${executionDate}</strong> </p>
            <br><br><br>
            <p style="margin: 0;">Identified by me </p>
          </td>
          <td style="width: 50%; border: none; vertical-align: bottom; text-align: right;">
            ${renderSignatures()}
            <div style="font-weight: bold; text-align: right; margin-top: 8px;">${deponentText} </div>
          </td>
        </tr>
      </table>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

    </div>
  `;
};
