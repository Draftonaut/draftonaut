export const consentLetterTemplate = (data) => {
  if (!data) return "";

  const purchaserName = data.purchaserNames || "(PURCHASER FULL NAME)";

  // Grammatical Logic for Purchasers (The ones giving consent)
  const isMultiPurchaser = data.purchasers && data.purchasers.length > 1;
  const pProSubj = isMultiPurchaser ? "We" : "I";
  const pProPoss = isMultiPurchaser ? "our" : "my";

  // Grammatical Logic for Sellers
  const isMultiSeller = data.sellers && data.sellers.length > 1;

  // Helper Functions for Formatting with BOLD tags
  const formatPurchasersWithPan = () => {
    if (!data.purchasers || data.purchasers.length === 0)
      return "<strong>(PURCHASER NAME)</strong>";

    let parts = data.purchasers.map((p, i) => {
      const prefix = p.title ? `${p.title} ` : "";
      const base = `${prefix}<strong>${p.name}</strong>, aged about <strong>${p.age}</strong> years, having (Pan No. <strong>${p.pan}</strong>)`;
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

    const adultText =
      data.purchasers.length === 1
        ? "an adult, Indian Inhabitant"
        : "all adults, Indian Inhabitants";
    return `${namesString}, ${adultText}, residing at <strong>${data.purchaserAddress || data.commonAddress || "(PURCHASER ADDRESS)"}</strong>`;
  };

  const renderSellerSignatures = () => {
    if (!data.sellers) return "";
    return data.sellers
      .map(
        (s, i) => `
      <div style="display: flex; flex-direction: column; margin-bottom: 8px;">
        <span style="text-align: left;">_________________________</span>
        <span style="font-weight: bold; text-align: left; text-transform: uppercase;">${isMultiSeller ? `${i + 1}) ` : ""}${s.title ? s.title + " " : ""}${s.name}</span>
      </div>
    `,
      )
      .join("");
  };

  const renderPurchaserSignatures = () => {
    if (!data.purchasers) return "";
    return data.purchasers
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

  // Main HTML Template Generation
  return `
    <div style="font-family: 'Times New Roman', Times, serif; font-size: 12pt; line-height: 1.6; color: black; padding-top: 10px;">
      
      <!-- Top Right Address Block (Perfectly aligned with straight left edge) -->
      <table style="width: 100%; border: none; margin-bottom: 20px; border-collapse: collapse;">
        <tr>
          <td style="width: 45%; border: none;"></td>
          <td style="width: 55%; border: none; text-align: left; vertical-align: top;">
            <p style="margin: 0; font-weight: bold;">${purchaserName}</p>
            <p style="margin: 0; white-space: pre-wrap;">${data.purchaserAddress || data.commonAddress || "(PURCHASER ADDRESS)"}</p>
          </td>
        </tr>
      </table>

      <div style="margin-bottom: 20px;">
        <p style="margin: 0;">To,</p>
        <p style="margin: 0;">The Assistant Estate Officer,</p>
        <p style="margin: 0;">CIDCO Ltd., Koparkhairane,</p>
        <p style="margin: 0;">Navi Mumbai.</p>
      </div>

      <!-- Subject Line -->
      <p style="margin-bottom: 24px; font-weight: bold; padding-left: 20px; text-indent: -20px;">
        Subject: Consent Letter from the PURCHASER/GIFT/ RELEASE for Transfer of Flat <strong>${data.propertyAddress || "…………………."}</strong> in Koparkhairane/Ghansoli
      </p>

      <p style="margin-bottom: 16px;">Sir/Madam,</p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj}, ${formatPurchasersWithPan()}, hereby express ${pProPoss} consent and willingness to purchase the above-mentioned flat, subject to the approval and permission of CIDCO Ltd.
      </p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj} undertake to submit all the documents required by CIDCO from time to time and to pay all applicable charges and fees as prescribed.
      </p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj} further undertake to comply with all the terms and conditions of the Agreement for Sale and any amendments made thereto from time to time. ${pProSubj} shall regularly pay all dues, maintenance charges, association/society charges, and any other applicable charges related to the said flat as required by CIDCO and the concerned association.
      </p>

      <p style="text-align: justify; margin-bottom: 16px;">
        ${pProSubj} declare that this consent letter is being submitted voluntarily and of ${pProPoss} own free will.
      </p>

      <p style="text-align: justify; margin-bottom: 40px;">
        ${pProSubj} therefore request you to kindly take this consent letter on record and approve the application for transfer of the above-mentioned flat at the earliest.
      </p>

      <p style="margin-bottom: 60px;">Thanking you.</p>

      <!-- Signatures Table -->
      <table style="width: 100%; border: none; margin-top: 40px; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; vertical-align: bottom; border: none; padding: 0; text-align: left;">
            ${renderSellerSignatures()}
            <div style="font-weight: bold; margin-top: 8px;">Seller${isMultiSeller ? "s" : ""}</div>
          </td>
          <td style="width: 50%; vertical-align: bottom; border: none; padding: 0; text-align: right;">
            ${renderPurchaserSignatures()}
            <div style="font-weight: bold; margin-top: 8px; text-align: right;">Purchaser${isMultiPurchaser ? "s" : ""}</div>
          </td>
        </tr>
      </table>

      <!-- PAGE BREAK FOR NEXT DOCUMENT -->
      <div style="page-break-before: always; clear: both;"></div>

    </div>
  `;
};
