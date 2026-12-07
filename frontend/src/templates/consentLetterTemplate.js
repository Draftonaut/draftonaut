export const consentLetterTemplate = (data) => {
  if (!data) return "";

  // Dynamic Property Type Logic
  const pTypeTitle = data.propertyTypeTitle || "Flat";

  const purchaserName = data.purchaserNames || "(PURCHASER FULL NAME)";

  // Grammatical Logic for Purchasers (The ones giving consent)
  const isMultiPurchaser = data.purchasers && data.purchasers.length > 1;
  const pProSubj = isMultiPurchaser ? "We" : "I";
  const pProPoss = isMultiPurchaser ? "our" : "my";

  // Grammatical Logic for Sellers
  const isMultiSeller = data.sellers && data.sellers.length > 1;

  // Dynamic "Adult" Grammar Logic
  const getAdultText = (count) => {
    if (count === 1) return "an adult, Indian Inhabitant";
    if (count === 2) return "both adults, Indian Inhabitants";
    return "all adults, Indian Inhabitants";
  };

  // Helper Functions for Formatting with BOLD tags
  const formatPurchasersWithPan = () => {
    if (!data.purchasers || data.purchasers.length === 0)
      return "<strong>(PURCHASER NAME)</strong>";

    let parts = data.purchasers.map((p, i) => {
      const prefix = p.title ? `${p.title} ` : "";
      // Added nowrap to prevent name breaking inline
      const base = `${prefix}<strong style="white-space: nowrap;">${p.name}</strong>, aged about <strong>${p.age}</strong> years, having (PAN No. <strong>${p.pan}</strong>)`;
      return data.purchasers.length === 1 ? base : `${i + 1}) ${base}`;
    });

    let namesString = "";
    if (data.purchasers.length === 1) {
      namesString = parts[0];
    } else if (data.purchasers.length === 2) {
      namesString = `${parts[0]} & ${parts[1]}`;
    } else {
      const last = parts.pop();
      namesString = `${parts.join(", ")}, & ${last}`;
    }

    const adultText = getAdultText(data.purchasers.length);
    return `${namesString}, ${adultText}, residing at <strong>${data.purchaserAddress || data.commonAddress || "(PURCHASER ADDRESS)"}</strong>`;
  };

  // --- FIXED: DOCX safe stacked signatures using <br> instead of flex divs ---
  const renderSellerSignatures = () => {
    if (!data.sellers || data.sellers.length === 0) return "";
    return data.sellers
      .map((s, i) => {
        const numbering = isMultiSeller ? `${i + 1}) ` : "";
        const title = s.title ? `${s.title} ` : "";
        return `
          <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">_________________________</span><br>
          <strong style="white-space: nowrap; font-family: inherit; font-size: inherit; text-transform: uppercase;">${numbering}${title}${s.name}</strong>
        `;
      })
      .join("<br><br><br>");
  };

  // --- FIXED: DOCX safe stacked signatures using <br> instead of flex divs ---
  const renderPurchaserSignatures = () => {
    if (!data.purchasers || data.purchasers.length === 0) return "";
    return data.purchasers
      .map((p, i) => {
        const numbering = isMultiPurchaser ? `${i + 1}) ` : "";
        const title = p.title ? `${p.title} ` : "";
        return `
          <span style="white-space: nowrap; font-family: inherit; font-size: inherit;">_________________________</span><br>
          <strong style="white-space: nowrap; font-family: inherit; font-size: inherit; text-transform: uppercase;">${numbering}${title}${p.name}</strong>
        `;
      })
      .join("<br><br><br>");
  };

  // Main HTML Template Generation
  return `
    <div style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.6; color: black; padding-top: 10px;">
      
      <!-- Top Right Address Block (Perfectly aligned with straight left edge, cursor-safe) -->
      <table style="width: 100%; border: none; margin-bottom: 20px; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; border: none;"></td>
          <td style="width: 50%; border: none; text-align: left; vertical-align: top; font-family: inherit; font-size: inherit;">
            <strong>${purchaserName}</strong><br>
            <div style="white-space: pre-wrap; margin: 0; padding: 0;">${data.purchaserAddress || data.commonAddress || "(PURCHASER ADDRESS)"}</div>
          </td>
        </tr>
      </table>

      <div style="margin-bottom: 20px;">
        To,<br>
        The Assistant Estate Officer,<br>
        CIDCO Ltd., Koparkhairane,<br>
        Navi Mumbai.
      </div>

      <!-- Subject Line -->
      <p style="margin-bottom: 24px; font-weight: bold; padding-left: 20px; text-indent: -20px;">
        Subject: Consent Letter from the PURCHASER${isMultiPurchaser ? "S" : ""}/GIFT/RELEASE for Transfer of <strong>${data.propertyAddress || "…………………."}</strong>
      </p>

      <p style="margin-bottom: 16px;">Sir/Madam,</p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj}, ${formatPurchasersWithPan()}, hereby express ${pProPoss} consent and willingness to purchase the above-mentioned ${pTypeTitle.toLowerCase()}, subject to the approval and permission of CIDCO Ltd.
      </p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj} undertake to submit all the documents required by CIDCO from time to time and to pay all applicable charges and fees as prescribed.
      </p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj} further undertake to comply with all the terms and conditions of the Agreement for Sale and any amendments made thereto from time to time. ${pProSubj} shall regularly pay all dues, maintenance charges, association/society charges, and any other applicable charges related to the said ${pTypeTitle.toLowerCase()} as required by CIDCO and the concerned association.
      </p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj} declare that this consent letter is being submitted voluntarily and of ${pProPoss} own free will.
      </p>

      <p style="text-align: justify; margin-bottom: 40px;">
        ${pProSubj} therefore request you to kindly take this consent letter on record and approve the application for transfer of the above-mentioned ${pTypeTitle.toLowerCase()} at the earliest.
      </p>

      <p style="margin-bottom: 60px;">Thanking you,</p>

      <!-- Signatures Table (DOCX-safe alignment) -->
      <table style="width: 100%; border: none; margin-top: 40px; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; vertical-align: bottom; border: none; padding: 0; text-align: left; font-family: inherit; font-size: inherit;">
            ${renderSellerSignatures()}<br><br>
            <strong>Seller${isMultiSeller ? "s" : ""}</strong>
          </td>
          <td style="width: 50%; vertical-align: bottom; border: none; padding: 0; text-align: right; font-family: inherit; font-size: inherit;">
            ${renderPurchaserSignatures()}<br><br>
            <strong>Purchaser${isMultiPurchaser ? "s" : ""}</strong>
          </td>
        </tr>
      </table>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

    </div>
  `;
};
