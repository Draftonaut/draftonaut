export const nocTemplate = (data) => {
  if (!data) return "";

  // Dynamic Property Type Logic
  const pTypeTitle = data.propertyTypeTitle || "Flat";
  const pTypeLower = data.propertyType || "flat";

  // Grammatical Logic for Sellers
  const sellers = data.sellers || [];
  const isMultiSeller = sellers.length > 1;
  const sProSubj = isMultiSeller ? "We" : "I";
  const sProSubjLower = isMultiSeller ? "we" : "I";
  const sProObj = isMultiSeller ? "us" : "me";
  const sProPoss = isMultiSeller ? "our" : "my";
  const sIsAre = isMultiSeller ? "are" : "is";
  const sAmAre = isMultiSeller ? "are" : "am";
  const sMember = isMultiSeller ? "members" : "member";
  const sOwner = isMultiSeller ? "owners" : "owner";
  const sTheyHeShe = isMultiSeller ? "they" : "he/she";

  // Grammatical Logic for Purchasers
  const purchasers = data.purchasers || [];
  const isMultiPurchaser = purchasers.length > 1;
  const pOwner = isMultiPurchaser ? "owners" : "owner";
  const pPurchaser = isMultiPurchaser ? "purchasers" : "purchaser";

  // Safe Extraction of Place and Date (MAPPED TO FORM)
  const executionDate =
    data.executionDateFormatted ||
    data.datedFieldFormatted ||
    data.execution?.dateFormatted ||
    "_______________________";

  // Dynamic "Adult" Grammar Logic
  const getAdultText = (count) => {
    if (count === 1) return "an adult, Indian Inhabitant";
    if (count === 2) return "both adults, Indian Inhabitants";
    return "all adults, Indian Inhabitants";
  };

  // Standard inline formatting for sentences
  const formatSellers = () => {
    if (sellers.length === 0) return "<strong>(SELLER NAME)</strong>";
    let parts = sellers.map((s, i) => {
      const prefix = s.title ? `${s.title} ` : "";
      const base = `${prefix}<strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${s.name}</strong>`;
      return sellers.length === 1 ? base : `${i + 1})${base}`;
    });
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]} & ${parts[1]}`;
    const last = parts.pop();
    return `${parts.join(", ")} & ${last}`;
  };

  const formatSellersWithAdultLogic = () => {
    if (sellers.length === 0) return "<strong>(SELLER NAME)</strong>";
    const names = formatSellers();
    const adultText = getAdultText(sellers.length);
    return `${names}, ${adultText}`;
  };

  // Special formatter for the Top-Right Block (Matches image perfectly)
  const formatSellersForRightBlock = () => {
    if (sellers.length === 0) return "<strong>(SELLER NAME)</strong>, ";
    let parts = sellers.map((s, i) => {
      const prefix = s.title ? `${s.title} ` : "";
      return `<strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${sellers.length > 1 ? `${i + 1})` : ""}${prefix}${s.name}</strong>`;
    });
    return parts.join(",<br>") + ", <br>";
  };

  const formatPurchasers = () => {
    if (purchasers.length === 0) return "<strong>(PURCHASER NAME)</strong>";
    let parts = purchasers.map((p, i) => {
      const prefix = p.title ? `${p.title} ` : "";
      const base = `${prefix}<strong style="white-space: nowrap; font-family: inherit; font-size: inherit;">${p.name}</strong>`;
      return purchasers.length === 1 ? base : `${i + 1})${base}`;
    });
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]} & ${parts[1]}`;
    const last = parts.pop();
    return `${parts.join(", ")} & ${last}`;
  };

  // --- FIXED: DOCX safe stacked signatures using <br> instead of flex divs ---
  const renderSellerSignatures = () => {
    if (sellers.length === 0) return "";
    return sellers
      .map((s, i) => {
        const numbering = isMultiSeller ? `${i + 1}) ` : "";
        const title = s.title ? `${s.title} ` : "";
        return `
          <br><br><br>
          <strong style="white-space: nowrap; font-family: inherit; font-size: inherit; text-transform: uppercase;">${numbering}${title}${s.name}</strong>
        `;
      })
      .join("");
  };

  // Main HTML Template Generation
  return `
    <div style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.6; color: black;">
      
      <!-- ========================================================= -->
      <!-- DOCUMENT 1: SOCIETY NOC -->
      <!-- ========================================================= -->
      <div style="padding-top: 10px;">
        <h2 style="text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase; margin-bottom: 5px;">
          TO WHOMSOEVER IT MAY CONCERN
        </h2>
        <h2 style="text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase; text-decoration: underline; margin-bottom: 40px;">
          NO OBJECTION CERTIFICATE
        </h2>

        <p style="text-align: justify; margin-bottom: 16px;">
          This is to certify that ${formatSellersWithAdultLogic()} ${sIsAre} the bonafide ${sMember} of our Society and the ${sOwner} of <strong>${data.propertyAddress || "(Full Property Address)"}</strong>.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          This is further to certify that ${sTheyHeShe} have cleared all outstanding dues, including maintenance charges, share transfer charges, and all other applicable Society charges and taxes, up to the date of issuance of this No Objection Certificate.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          The Society has no objection to the sale/transfer of the aforesaid ${pTypeLower} in favour of ${formatPurchasers()}, subject to the rules and regulations of CIDCO and the Bye-laws, Rules, and Regulations of the Society.
        </p>

        <p style="text-align: justify; margin-bottom: 40px;">
          This certificate is issued at the request of the above-mentioned ${sMember} for whatever lawful purpose it may serve.
        </p>

        <!-- FIXED: Right column uses width: 1% and nowrap so long society names never wrap -->
        <table style="width: 100%; border: none; margin-top: 40px; border-collapse: collapse;">
          <tr>
            <td style="border: none;"></td>
            <td style="border: none; text-align: right; white-space: nowrap; width: 1%; font-family: inherit; font-size: inherit;">
              <p style="margin-bottom: 60px;">Thanking you,</p>
              <p style="font-weight: bold; text-transform: uppercase; white-space: nowrap;">${data.societyName || "(SOCIETY NAME CHS LTD)"}</p>
            </td>
          </tr>
        </table>
      </div>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

      <!-- ========================================================= -->
      <!-- DOCUMENT 2: APPLICATION FOR NOC -->
      <!-- ========================================================= -->
      <div style="padding-top: 10px;">
        
        <!-- PERFECTLY ALIGNED TOP RIGHT BLOCK (Wraps big addresses automatically) -->
        <table style="width: 100%; border: none; margin-bottom: 20px; border-collapse: collapse;">
          <tr>
            <td style="width: 50%; border: none;"></td>
            <td style="width: 50%; vertical-align: top; border: none; padding: 0; text-align: left; font-family: inherit; font-size: inherit;">
              <div style="margin: 0; line-height: 1.5; word-wrap: break-word;">
                ${formatSellersForRightBlock()}
                <span style="white-space: normal;">${data.sellerAddress || data.commonAddress || data.propertyAddress || "(Property/Seller Address)"}</span>
              </div>
              <div style="margin-top: 20px;">Dated : <strong>${executionDate}</strong></div>
            </td>
          </tr>
        </table>

        <div style="margin-bottom: 20px;">
          <p style="margin: 0;">To,</p>
          <p style="margin: 0;">The Chairman/Secretary,</p>
          <p style="margin: 0;"><strong>${data.societyName || "(Society Name CHS Ltd)"}</strong></p>
          <p style="margin: 0; white-space: pre-wrap;"><strong>${data.buildingAddress || "(Society Address)"}</strong></p>
        </div>

        <p style="margin-bottom: 24px; font-weight: bold;">
          Sub- issue of No Objection Certificate for selling <strong>${data.propertyAddress || "(Full Property Address)"}</strong>
        </p>

        <p style="margin-bottom: 16px;">Dear Sir,</p>

        <p style="text-align: justify; margin-bottom: 16px;">
          ${sProSubj}, ${formatSellers()}, undersigned ${sOwner} of the subject ${pTypeLower} would like to inform you that ${sProSubjLower} ${sAmAre} selling ${sProPoss} subject ${pTypeLower} to the ${pOwner} as below:
        </p>

        <p style="margin-bottom: 16px; padding-left: 20px;">
          <strong>${data.propertyAddress || "(Full Property Address)"}</strong><br>
          ${formatPurchasers()}
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          This is to inform you that, if any outstanding dues are pending for payment pertaining to the said ${pTypeLower}, same would be cleared immediately once ${sProSubjLower} get to know the final outstanding amount.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          Therefore, ${sProSubj} request you to kindly issue ${sProObj} No Objection Certificate to sell ${sProPoss} above-mentioned ${pTypeLower}.
        </p>

        <p style="text-align: justify; margin-bottom: 40px;">
          Hope to receive the same at the earliest.
        </p>

        <table style="width: 100%; border: none; margin-top: 40px; border-collapse: collapse;">
          <tr>
            <td style="width: 50%; vertical-align: bottom; border: none; font-family: inherit; font-size: inherit;">
              <p style="margin: 0;">Thanking you,</p>
            </td>
            <td style="width: 50%; vertical-align: bottom; border: none; text-align: right; font-family: inherit; font-size: inherit;">
              <p style="margin-bottom: 20px;">Yours faithfully,</p>
              ${renderSellerSignatures()}
              <div style="font-weight: bold; margin-top: 12px;">(The ${capitalize(sOwner)})</div>
            </td>
          </tr>
        </table>
      </div>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

      <!-- ========================================================= -->
      <!-- DOCUMENT 3: RESIGNATION LETTER -->
      <!-- ========================================================= -->
      <div style="padding-top: 10px;">
        
        <!-- PERFECTLY ALIGNED TOP RIGHT BLOCK (Wraps big addresses automatically) -->
        <table style="width: 100%; border: none; margin-bottom: 20px; border-collapse: collapse;">
          <tr>
            <td style="width: 50%; border: none;"></td>
            <td style="width: 50%; vertical-align: top; border: none; padding: 0; text-align: left; font-family: inherit; font-size: inherit;">
              <div style="margin: 0; line-height: 1.5; word-wrap: break-word;">
                ${formatSellersForRightBlock()}
                <span style="white-space: normal;">${data.sellerAddress || data.commonAddress || data.propertyAddress || "(Property/Seller Address)"}</span>
              </div>
              <div style="margin-top: 20px;">Date : <strong>${executionDate}</strong></div>
            </td>
          </tr>
        </table>

        <div style="margin-bottom: 20px;">
          <p style="margin: 0;">To,</p>
          <p style="margin: 0;">The Chairman/Secretary,</p>
          <p style="margin: 0;"><strong>${data.societyName || "(Society Name CHS Ltd)"}</strong></p>
          <p style="margin: 0; white-space: pre-wrap;"><strong>${data.buildingAddress || "(Society Address)"}</strong></p>
        </div>

        <p style="margin-bottom: 24px; font-weight: bold; text-decoration: underline;">
          Subject: Resignation from Membership of the Society and Request for Sale NOC.
        </p>

        <p style="margin-bottom: 16px;">Dear Sir,</p>

        <p style="text-align: justify; margin-bottom: 16px;">
          ${sProSubj}, ${formatSellers()}, ${sAmAre} the bonafide ${sMember} of the Society in respect of <strong>${data.propertyAddress || "(Full Property Address)"}</strong>.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          Due to personal reasons, ${sProSubjLower} ${sAmAre} unable to continue as ${sMember} of the Society and have therefore decided to sell the above-mentioned ${pTypeLower} along with the parking space for valuable consideration.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          ${sProSubj} have already submitted the necessary documents for CIDCO transfer / registration of the said ${pTypeLower} in favour of the ${pPurchaser}.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          Accordingly, ${sProSubjLower} hereby tender ${sProPoss} resignation as ${sMember} of the Society and request you to kindly accept the same.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          Further, ${sProSubjLower} request you to kindly issue a Sale No Objection Certificate (NOC) in favour of the ${pPurchaser}: ${formatPurchasers()}.
        </p>

        <p style="text-align: justify; margin-bottom: 16px;">
          ${sProSubj} also authorize the above ${pPurchaser} to collect the Sale NOC from the Society on ${sProPoss} behalf.
        </p>

        <p style="text-align: justify; margin-bottom: 40px;">
          ${sProSubj} request you to kindly process ${sProPoss} request and oblige.
        </p>

        <table style="width: 100%; border: none; margin-top: 40px; border-collapse: collapse;">
          <tr>
            <td style="width: 50%; vertical-align: bottom; border: none; font-family: inherit; font-size: inherit;">
              <p style="margin: 0;">Thanking you,</p>
            </td>
            <td style="width: 50%; vertical-align: bottom; border: none; text-align: right; font-family: inherit; font-size: inherit;">
              <p style="margin-bottom: 20px;">Yours faithfully,</p>
              ${renderSellerSignatures()}
              <div style="font-weight: bold; margin-top: 12px;">(Members of the Society)</div>
            </td>
          </tr>
        </table>
      </div>

    </div>
  `;
};

// Helper for capitalizing first letter
function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
