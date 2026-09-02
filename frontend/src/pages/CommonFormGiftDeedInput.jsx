import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logoblue.png";
import bgImage from "../assets/formbg.webp";
import camBg from "../assets/background.webp";

// =========================================================================
// REAL AI OCR INTEGRATION (PAN & DOCUMENT AUTOFILL)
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

    if (!response.ok) throw new Error(`Server Error: ${response.status}`);
    const apiData = await response.json();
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

const extractDocumentDataWithAI = async (file) => {
  const formData = new FormData();
  formData.append("document", file);

  try {
    const response = await fetch(
      "https://draftonaut.onrender.com/api/extract",
      {
        method: "POST",
        body: formData,
      },
    );

    if (!response.ok) throw new Error(`Server Error: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error("Document Autofill Error:", error);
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
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age.toString();
};

const guessTitleFromGender = (gender) => {
  if (!gender) return "Mr.";
  const g = gender.toUpperCase();
  if (g === "MALE" || g === "M") return "Mr.";
  if (g === "FEMALE" || g === "F") return "Mrs.";
  return "Mr.";
};

const formatPaymentDate = (dateString) => {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  if (!year || !month || !day) return dateString;
  return `${day}.${month}.${year}`;
};

// =========================================================================
// GRAMMAR & LOGIC ENGINE
// =========================================================================
export const GrammarEngine = {
  formatNamesNumbered: (parties) => {
    if (parties.length === 0) return "[Name(s)]";
    const parts = parties.map(
      (p, i) =>
        `${parties.length > 1 ? `${i + 1}) ` : ""}<strong>${p.title || ""} ${p.fullName || ""}</strong>`,
    );
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]}, & ${parts[1]}`;
    const last = parts.pop();
    return `${parts.join(", ")}, & ${last}`;
  },

  formatNamesVerticalList: (parties, roleLabel) => {
    if (parties.length === 1)
      return `1) <strong>${parties[0].title || ""} ${parties[0].fullName || ""}</strong>, (${roleLabel})`;
    return (
      parties
        .map((p, i) => {
          let suffix = ",";
          if (i === parties.length - 2) suffix = ", &";
          if (i === parties.length - 1) suffix = "";
          return `${i + 1}) <strong>${p.title || ""} ${p.fullName || ""}</strong>${suffix}`;
        })
        .join("<br>") + `<br>(${roleLabel})`
    );
  },

  formatPartyDetailsNumbered: (parties) => {
    if (parties.length === 0) return "[Details]";
    const parts = parties.map(
      (p, i) =>
        `${parties.length > 1 ? `${i + 1}) ` : ""}<strong>${p.title || ""} ${p.fullName || "_________________"}</strong>, age ${p.age || "____"} years, (having PAN No. ${p.panCard || "________________"})`,
    );
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]}, & ${parts[1]}`;
    const last = parts.pop();
    return `${parts.join(", ")}, & ${last}`;
  },

  getPlurality: (count) => ({
    isPlural: count > 1,
    verbIs: count > 1 ? "are" : "is",
    verbHas: count > 1 ? "have" : "has",
    pronoun: count > 1 ? "their" : "his/her",
    pronounObjective: count > 1 ? "them" : "him/her",
    self: count > 1 ? "themselves" : "himself/herself",
  }),

  getAdultText: (count) => {
    if (count === 1) return "an adult, Indian inhabitant";
    if (count === 2) return "both adults, Indian inhabitants";
    return "all adults, Indian inhabitants";
  },

  renderSignatures: (parties, role) => {
    return parties
      .map(
        (p) => `
      <div style="margin-bottom: 25px; text-align: center;">
        <strong style="text-transform: uppercase; font-size: 11pt;">${p.title || ""} ${p.fullName || "_________________________"}</strong><br>
        <span style="font-size: 11pt;">${role}</span>
      </div>
    `,
      )
      .join("");
  },
};

// =========================================================================
// HTML GENERATOR ENGINE (ALL 15 DOCUMENTS)
// =========================================================================
const generateHTMLDocuments = (
  donors,
  donees,
  useCommonDonorAddress,
  commonDonorAddress,
  useCommonDoneeAddress,
  commonDoneeAddress,
  property,
  misc,
) => {
  const donorName = GrammarEngine.formatNamesNumbered(donors);
  const doneeName = GrammarEngine.formatNamesNumbered(donees);

  const dP = GrammarEngine.getPlurality(donors.length);
  const dnP = GrammarEngine.getPlurality(donees.length);

  const d_I = dP.isPlural ? "We" : "I";
  const d_my = dP.isPlural ? "our" : "my";
  const d_me = dP.isPlural ? "us" : "me";
  const d_am = dP.isPlural ? "are" : "am";
  const d_have = dP.isPlural ? "have" : "has";
  const d_member = dP.isPlural ? "members" : "member";

  const dn_I = dnP.isPlural ? "We" : "I";
  const dn_my = dnP.isPlural ? "our" : "my";
  const dn_me = dnP.isPlural ? "us" : "me";
  const dn_member = dnP.isPlural ? "members" : "member";
  const dn_am = dnP.isPlural ? "are" : "am";

  const donorRoleUpper = dP.isPlural ? "DONORS" : "DONOR";
  const doneeRoleUpper = dnP.isPlural ? "DONEES" : "DONEE";
  const donorRoleCapital = dP.isPlural ? "Donors" : "Donor";
  const doneeRoleCapital = dnP.isPlural ? "Donees" : "Donee";

  const donorAdultText = GrammarEngine.getAdultText(donors.length);
  const doneeAdultText = GrammarEngine.getAdultText(donees.length);

  const donorDetails = GrammarEngine.formatPartyDetailsNumbered(donors);
  const doneeDetails = GrammarEngine.formatPartyDetailsNumbered(donees);

  const donorAddress = useCommonDonorAddress
    ? commonDonorAddress
    : donors.map((d) => d.address).join("; ");
  const doneeAddress = useCommonDoneeAddress
    ? commonDoneeAddress
    : donees.map((d) => d.address).join("; ");

  const pType = property.propertyType || "Flat";
  const propFullAddressBold = `<strong>${property.propertyFullAddress || "______________________________________________________"}</strong>`;
  const propDesc = `${pType} No. ${property.flatNo || "______"}, located in ${property.buildingAddress || "______"}, ${property.societyName || "__________________"}, ${propFullAddressBold}, holding Share Certificate No. ${property.shareCertificateNumber || "______"} with distinctive numbers from ${property.distinctiveFrom || "______"} to ${property.distinctiveTo || "______"}`;

  const pageBreak = `<div style="page-break-before: always; margin-top: 50px; margin-bottom: 50px; border-top: 1px dashed #cbd5e1; padding-top: 50px;"></div>`;

  const signatureBlock = (parties, role, align = "right", showPlace = true) => `
    <table style="width: 100%; border: none; margin-top: 30px;">
      <tr>
        ${
          showPlace
            ? `
        <td style="text-align: left; border: none; vertical-align: bottom; width: 50%;">
          Place : ${property.placeOfExecution || "___________"}<br>
          Date : _______________
        </td>`
            : `<td style="width: 50%; border: none;"></td>`
        }
        <td style="text-align: center; border: none; vertical-align: top; width: 50%;">
          ${role !== "Specimen Signature" ? "Yours Faithfully,<br><br><br><br>" : "<br><br><br>"}
          ${GrammarEngine.renderSignatures(parties, role)}
        </td>
      </tr>
    </table>
  `;

  // Right-Aligned perfectly block-formatted From section
  const fromBlock = (parties, useCommon, commonAddr) => {
    let partiesHtml = "";
    if (parties.length === 1) {
      partiesHtml = `<strong>${parties[0].title || ""} ${parties[0].fullName || "_________________________"}</strong>,<br><span style="white-space: pre-wrap;">${parties[0].address || "________________________________"}</span>`;
    } else {
      if (useCommon) {
        partiesHtml =
          parties
            .map(
              (d, i) =>
                `${i + 1}) <strong>${d.title || ""} ${d.fullName || "_________________________"}</strong>`,
            )
            .join("<br>") +
          `,<br><span style="white-space: pre-wrap;">${commonAddr || "________________________________"}</span>`;
      } else {
        partiesHtml = parties
          .map(
            (d, i) =>
              `${i + 1}) <strong>${d.title || ""} ${d.fullName || "_________________________"}</strong>,<br><span style="white-space: pre-wrap;">${d.address || "________________________________"}</span>`,
          )
          .join("<br><br>");
      }
    }

    return `
      <table style="width: 100%; border: none; margin-bottom: 20px;">
        <tr>
          <td style="width: 50%; border: none; vertical-align: top;"></td>
          <td style="width: 50%; border: none; text-align: left; vertical-align: top; line-height: 1.4;">
            From,<br>
            ${partiesHtml}
          </td>
        </tr>
      </table>
    `;
  };

  const societyNameStr = property.societyName
    ? property.societyName.toUpperCase()
    : "________________________________";
  const buildingAddressStr = property.buildingAddress
    ? property.buildingAddress.toUpperCase()
    : "________________________________";

  const toBlock = `
    <div style="text-align: left; margin-bottom: 20px; line-height: 1.4;">
      TO,<br>
      THE HON.SECRETARY/ CHAIRMAN<br>
      ${societyNameStr}<br>
      <strong>${buildingAddressStr}</strong>
    </div>
  `;

  const combinedHTML = `
    <div style="font-family: 'Cambria', serif; font-size: 11pt; line-height: 1.6; color: #000;">
      
      <!-- 1. AUTHORITY LETTER -->
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      <h2 style="text-align: center; text-decoration: underline; font-size: 14pt;">AUTHORITY LETTER</h2>
      <p style="text-align: justify; margin-bottom: 15px;">${d_I} ${donorDetails}, ${donorAdultText}, having address at ${donorAddress || "__________________________________________________________________"}, ${d_have} applied CIDCO to Gift ${d_my} proportionate share, i.e, 100% share of the ${propDesc}, to ${doneeDetails}, ${doneeAdultText}, having address at ${doneeAddress || "__________________________________________________________________"}, vide application No. ______________ dt. _________________.</p>
      <p style="text-align: justify; margin-bottom: 50px;">However, due some personal reasons, ${d_I} ${d_am} unable to attend CIDCO office in this matter. Therefore, ${d_I} ${d_have} authorized Mr. <strong>${misc.authPersonName || "______________________________"}</strong> address, ${misc.authPersonAddress || "______________________________________________________"}, Mobile No. ${misc.authPersonMobile || "__________________"}, to appear on ${d_my} behalf on CIDCO office in this matter to submit ${d_my} application and to receive Transfer of Gift NOC, Final Order and all other relevant papers.</p>
      
      <table style="width: 100%; border: none;"><tr><td style="text-align: right; border: none;"><br><br><br>____________________________________<br>Specimen Signature of Authorized Person</td></tr></table>
      <table style="width: 100%; margin-top: 50px; border: none;">
        <tr>
          <td style="text-align: left; vertical-align: top; border: none; width: 50%;">
            ${GrammarEngine.renderSignatures(donors, `(The ${donorRoleCapital})`)}
          </td>
          <td style="text-align: right; vertical-align: top; border: none; width: 50%;">
            ${GrammarEngine.renderSignatures(donees, `(The ${doneeRoleCapital})`)}
          </td>
        </tr>
      </table>

      ${pageBreak}

      <!-- 2. REQUEST FOR NOC -->
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donors, useCommonDonorAddress, commonDonorAddress)}
      ${toBlock}
      <p style="text-align: justify;">Dear Sir,</p>
      <p style="text-align: justify; margin-left: 40px;"><strong>Ref: ${pType} No. ${property.flatNo || "____"}, ${buildingAddressStr}, in the Building of Society.</strong><br><strong>Sub: Grant of No Objection Certificate for Gift of aforesaid ${pType}.</strong></p>
      <p style="text-align: justify;">This is to inform you that ${d_I} ${d_am} present owner of the aforesaid ${pType} No. ${property.flatNo || "____"}, of the Society's Building.</p>
      <p style="text-align: justify;">${d_I} intend to Gift ${d_my} aforesaid premises to ${d_my} relative, <strong>${doneeName}</strong>, ${d_I} ${d_have} cleared all dues, charges & taxes till date to society.</p>
      <p style="text-align: justify; margin-bottom: 40px;">Therefore, ${d_I} hereby request you to kindly grant ${d_me}, your No Objection Certificate for Gift of the aforesaid premises, at the earliest and oblige.</p>
      ${signatureBlock(donors, `(THE OWNER)`, "right", false)}

      ${pageBreak}

      <!-- 3. RESIGNATION LETTER -->
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donors, useCommonDonorAddress, commonDonorAddress)}
      ${toBlock}
      <p style="text-align: justify;">Dear Sir,</p>
      <p style="text-align: justify; margin-left: 40px;"><strong>Ref: ${pType} No. ${property.flatNo || "____"}, in the Building of Society.</strong><br><strong>Sub: Resignation Letter</strong></p>
      <p style="text-align: justify;">This is to be stated that ${d_I} ${d_have} voluntarily gifted ${d_my} aforesaid premises to <strong>${doneeName}</strong>, vide Gift Deed therefore, ${d_I} ${d_am} unable to continue as a ${d_member} of the Society.</p>
      <p style="text-align: justify;">${d_I} therefore hereby tender ${d_my} resignation letter, from the membership of the Society and request you to kindly accept ${d_my} resignation and oblige.</p>
      <p style="text-align: justify; margin-bottom: 40px;">You are also requested to admit the incoming ${dn_member} <strong>${doneeName}</strong>, in place of ${d_me}.</p>
      ${signatureBlock(donors, `(THE ${donorRoleUpper})`, "right", false)}

      ${pageBreak}

      <!-- 4. SOCIETY NOC -->
      <div style="text-align: right; margin-bottom: 20px;">DATE: _______________</div>
      <h2 style="text-align: center; text-decoration: underline; font-size: 14pt;">TO WHOMSOEVER IT MAY CONCERN<br>(NO OBJECTION CERTIFICATE)</h2>
      <p style="text-align: justify; margin-top: 30px;">This is to certify that <strong>${donorName}</strong>, ${d_am} the bonafide ${d_member} of the <strong>${property.societyName || "______________________________"}</strong>, in respect of ${pType} No. ${property.flatNo || "____"}, of the Society's Building.</p>
      <p style="text-align: justify;">They ${d_have} cleared all the dues, charges and taxes inclusive of Maintenance Charges and Transfer Charges, till the date of this No Objection Certificate.</p>
      <p style="text-align: justify; margin-bottom: 40px;">The Society has no objection to Gift the said ${pType}, as aforesaid from the name of <strong>${donorName}</strong>, to the name of <strong>${doneeName}</strong>, as requested by them on compliance of all the formalities pertaining to the Gift of ${pType} as applicable under the Bye-Laws of the Society.</p>
      <div style="text-align: right; font-weight: bold; margin-bottom: 40px;">For & On behalf of ${property.societyName || "______________________________"}<br><br><br><br>Chairman/ Hon. Secretary/ Treasurer</div>
      <p style="text-align: justify;">To,<br>The Estate officer,<br>Cidco Ltd.,<br>Koprakhairane, Navi Mumbai</p>

      ${pageBreak}

      <!-- 5. RESOLUTION EXTRACT -->
      <h2 style="text-align: center; text-decoration: underline; font-size: 14pt;">RESOLUTION</h2>
      <h3 style="text-align: center; font-size: 12pt;">Extract from proceeding of the managing committee</h3>
      <p style="text-align: justify; margin-bottom: 20px;">${propDesc}, (hereinafter referred the "Said Premises"), held on _____________</p>
      <p style="text-align: justify;">Resolved that the resignation of the following ${d_member} for Extract ${pType} No. ${property.flatNo || "____"}, have been accepted by the Managing committee.</p>
      
      <div style="margin-left: 40px; margin-bottom: 20px; line-height: 1.8;">
        ${GrammarEngine.formatNamesVerticalList(donors, donorRoleCapital)}
      </div>

      <p style="text-align: justify;">Resolved that the new membership of the following ${dn_member} have been accepted by the managing committee in place of old ${d_member}.</p>
      
      <div style="margin-left: 40px; margin-bottom: 20px; line-height: 1.8;">
        ${GrammarEngine.formatNamesVerticalList(donees, doneeRoleCapital)}
      </div>

      <p style="text-align: justify; margin-bottom: 30px;">Resolved that new ${dn_member} will have to pay necessary Gift charges to CIDCO LTD as per the rules.</p>
      <p style="text-align: justify; font-weight: bold; margin-bottom: 40px;">As per the society record the area of the ${pType} is as above.</p>
      <div style="text-align: right; font-weight: bold;">For & On behalf of ${property.societyName || "______________________________"},<br><br><br><br>Chairman/ Hon. Secretary/ Treasurer</div>

      ${pageBreak}

      <!-- 6. FORM 20 (1) -->
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON Form No-20 (1)<br>[Under the Bye-Law No.38 (a)]</h3>
      <h4 style="text-align: center; margin-bottom: 30px; text-decoration: underline;">A Form of Notice of Intention of a Member/s to transfer his Shares and Interest in the Capital/Property of the Society</h4>
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donors, useCommonDonorAddress, commonDonorAddress)}
      ${toBlock}
      <p style="text-align: justify;">Sir,</p>
      <p style="text-align: justify;">${d_I}, <strong>${donorName}</strong>, Member of ${property.societyName || "______________________________"}, having address at, ${propDesc}, (hereinafter for brevity's sake referred to as "the said Premises"), and holding fully paid up Shares bearing distinctive numbers from share Certificate No. ${property.shareCertificateNumber || "__________"}, Register Member's No. _________________, and is holding Shares bearing distinctive numbers from ${property.distinctiveFrom || "_______"} to ${property.distinctiveTo || "__________"} (both inclusive) hereby give you notice as required under Rule-24 of the Maharashtra Co-operative Societies Rules, 1961, as under;</p>
      <p style="text-align: justify; margin-bottom: 30px;">${d_I}, <strong>${donorName}</strong> (${donorRoleCapital}), intend to transfer ${d_my} Shares and ${d_my} right, title and interest in the ${pType} in the Building of the Society and ${d_my} interest in the Capital of the Society to <strong>${doneeName}</strong>, (${doneeRoleCapital}), for consideration of Gift. The consent of the Transferee/s is enclosed.</p>
      ${signatureBlock(donors, `(The ${donorRoleCapital})`, "right", true)}
      <p style="text-align: justify; font-weight: bold; margin-top: 20px;">Encl: 1). Consent Letter from the Transferee/s.</p>

      ${pageBreak}

      <!-- 7. FORM 20 (2) -->
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON Form No-20 (2)<br>[Under the Bye-Law No.38 (a)]</h3>
      <h4 style="text-align: center; margin-bottom: 30px; text-decoration: underline;">A Form of Letter of consent of the proposed Transferee/s for the transfer of the Shares and interest of the Member/s (${donorRoleCapital}) to him (${doneeRoleCapital})</h4>
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donees, useCommonDoneeAddress, commonDoneeAddress)}
      ${toBlock}
      <p style="text-align: justify;">Sir,</p>
      <p style="text-align: justify;"><strong>${donorName}</strong>, Member/s of ${property.societyName || "______________________________"}, having address at, ${propDesc}, proposes to transfer their Shares and interest in the Capital/ Property of the Society to ${dn_me}.</p>
      <p style="text-align: justify; margin-bottom: 20px;">${dn_I} hereby give ${dn_my} consent for the proposed transfer of Shares and interest of <strong>${donorName}</strong>, in the Capital/Property of the Society to ${dn_me} as required under Rule-24(i) (b) of the Maharashtra Co-operative Societies Rules, 1961. ${dn_my} name and address is as under;</p>
      <p style="text-align: justify; font-weight: bold; font-size: 12pt;">${doneeName}</p>
      <p style="text-align: justify; margin-bottom: 40px; white-space: pre-wrap;">Address:<br>${doneeAddress || "_____________________________________________________________________"}</p>
      ${signatureBlock(donees, `(The ${doneeRoleCapital})`, "right", true)}

      ${pageBreak}

      <!-- 8. FORM 21 -->
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON Form No-21<br>[Under the Bye-Law No.38 (e)(i)]</h3>
      <h4 style="text-align: center; margin-bottom: 30px; text-decoration: underline;">A Form of Application for Transfer of Shares and Interest in the Capital/Property of the Society by the ${doneeRoleCapital}.</h4>
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donors, useCommonDonorAddress, commonDonorAddress)}
      ${toBlock}
      <p style="text-align: justify;">Sir,</p>
      <div style="padding-left: 20px;">
        <p style="text-align: justify;">1. ${d_I}, <strong>${donorName}</strong>, ${d_am} Member of ${property.societyName || "______________________________"}, and holding share Certificate No. ${property.shareCertificateNumber || "______"}, bearing distinctive numbers from ${property.distinctiveFrom || "_______"} to ${property.distinctiveTo || "_______"} and the ${propDesc};</p>
        <p style="text-align: justify;">2. ${d_I}, had given you notice of ${d_my} intention to transfer the said Shares and ${d_my} interest in the Capital/ Property of the Society on ______________ as required under Rule-24(1) (b) of the Maharashtra Co-operative Societies Rules, 1961, alongwith the consent of the proposed ${doneeRoleCapital}, <strong>${doneeName}</strong>.</p>
        <p style="text-align: justify;">3. ${d_I} enclose herewith the Application in the prescribed form of Membership of the said Society by the said proposed ${doneeRoleCapital}.</p>
        <p style="text-align: justify;">4. ${d_I} state that the said Shares and the interest in the Capital/ Property of the said Society have been held by ${d_me} for a period of not less than a year.</p>
        <p style="text-align: justify;">5. ${d_I} further state that the liabilities due to the said Society by ${d_me}, as on the date of this Application have been fully paid by ${d_me}. ${d_I} also undertake to pay the liabilities, which may become due till the transfer Application is approved by the Society.</p>
        <p style="text-align: justify;">6. ${d_I} propose to transfer the said Shares and ${d_my} interest in the Capital/ Property of the said Society on the following grounds; Gift Deed duly registered under Document No.${misc.giftDeedDocNo || "______________"}, Dated ${misc.giftDeedDate || "______________"}.</p>
        <p style="text-align: justify;">7. ${d_I} request you to approve the proposed transfer and inform ${d_me} accordingly.</p>
      </div>
      ${signatureBlock(donors, `(The ${donorRoleCapital})`, "right", true)}

      ${pageBreak}

      <!-- 9. FORM 23 -->
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON Form No-23<br>[Under the Bye-Law No.38 (e)(ii)]</h3>
      <h4 style="text-align: center; margin-bottom: 30px; text-decoration: underline;">A Form of Application for Membership of the Society by the Proposed ${doneeRoleCapital}.</h4>
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donees, useCommonDoneeAddress, commonDoneeAddress)}
      ${toBlock}
      <p style="text-align: justify;">Sir,</p>
      <div style="padding-left: 20px;">
        <p style="text-align: justify;">1. ${dn_I}, <strong>${doneeName}</strong>, intend to become a ${dn_member} of ${property.societyName || "______________________________"}, by transfer of share Certificate No. ${property.shareCertificateNumber || "______"}, distinctive numbers from ${property.distinctiveFrom || "_______"} to ${property.distinctiveTo || "_______"} (both inclusive) held by <strong>${donorName}</strong>, the Member of the said Society and their interest in ${propDesc}, in the Building of the Society to ${dn_my} name.</p>
        <p style="text-align: justify;">2. ${dn_I} had given ${dn_my} consent to the proposed Transfer of the said Shares and the interest of the said Transferor/s in the Capital/ Property of the said Society to ${dn_me} on ___________________________.</p>
        <p style="text-align: justify;">3. ${dn_I} now make this Application for Membership of the said Society and for transfer of the said Shares and the interest of the said Transferor/s in the Capital/ Property of the said Society to ${dn_my} name.</p>
        <p style="text-align: justify;">4. The particulars for the purpose of consideration of ${dn_my} Application for Membership are given below;</p>
        
        ${donees
          .map(
            (d, idx) => `
          <div style="margin-left: 20px; font-weight: bold; margin-bottom: 15px;">
            ${donees.length > 1 ? `<p style="text-decoration: underline; margin-bottom: 5px;">${doneeRoleCapital} ${idx + 1} (Share: ${(100 / donees.length).toFixed(2).replace(/\.00$/, "")}%):</p>` : ""}
            <p style="margin: 2px 0;">Age : ${d.age || "_____________________________________"}</p>
            <p style="margin: 2px 0;">Occupation : ${d.occupation || "_____________________________________"}</p>
            <p style="margin: 2px 0;">Monthly Income : ${d.monthlyIncome || "_____________________________________"}</p>
            <p style="margin: 2px 0; white-space: pre-wrap;">Residential Address : ${d.address || "_____________________________________"}</p>
          </div>
        `,
          )
          .join("")}

        <p style="text-align: justify;">5. ${dn_I} remit herewith the Entrance Fee of Rs.100/- (Rupees One Hundred Only).</p>
        <p style="text-align: justify;">6. ${dn_I} declares that there is no plot/ ${pType}/ house owned by ${dn_me}, any of the Members of ${dn_my} family/ the person dependent on ${dn_me} in the area of operation of the Society.</p>
        <p style="text-align: justify;">7. ${dn_I} undertake to use the ${pType}, proposed to be transferred to ${dn_me}, for the purpose mentioned in the letter that will be issued to ${dn_me} by the said Society, under Bye-Law No.76 (a) of the Bye-Laws of the said Society.</p>
        <p style="text-align: justify;">8. ${dn_I} request you to please admit ${dn_me} as a Member of the said Society and transfer the Shares and the interest of the transferor in the Capital / Property of the said Society to ${dn_my} name.</p>
      </div>
      ${signatureBlock(donees, "(Signature of the Applicant/s)", "right", true)}

      ${pageBreak}

      <!-- 10. FORM 14 (ORIGINAL) -->
      <div style="font-weight: bold; margin-bottom: 10px;">ORIGINAL</div>
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON FORM OF NOMINATION<br>Form No.14 [ Under the Bye-law No.32 ]</h3>
      <h4 style="text-align: center; margin-bottom: 30px; text-decoration: underline;">TO BE FURNISHED IN TRIPLICATE</h4>
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donees, useCommonDoneeAddress, commonDoneeAddress)}
      ${toBlock}
      <p style="text-align: justify;">Sir,</p>
      <div style="padding-left: 20px;">
        <p style="text-align: justify;">1. ${dn_I}, <strong>${doneeName}</strong>, ${dn_am} the Member of the ${property.societyName || "______________________________"}, having address at ${propFullAddressBold}</p>
        <p style="text-align: justify;">2. ${dn_I} hold the share Certificate No. ${property.shareCertificateNumber || "______"}, bearing distinctive numbers from ${property.distinctiveFrom || "_______"} to ${property.distinctiveTo || "________"}.</p>
        <p style="text-align: justify;">3. ${dn_I} also hold the ${propDesc} to ${dn_my} name.</p>
        <p style="text-align: justify;">4. As provided under Rule 25 of the Maharashtra Co-op. Societies Rules, 1961, ${dn_I} hereby nominate the person/s whose particulars are as given below:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr><th style="border: 1px solid black; padding: 5px;">Sr</th><th style="border: 1px solid black; padding: 5px;">Name of Nominee</th><th style="border: 1px solid black; padding: 5px;">Address of Nominee</th><th style="border: 1px solid black; padding: 5px;">Relationship</th><th style="border: 1px solid black; padding: 5px;">Share (%)</th><th style="border: 1px solid black; padding: 5px;">DOB if minor</th></tr>
          <tr><td style="border: 1px solid black; padding: 5px; text-align: center;">1.</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeName || ""}</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeAddress || ""}</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeRelation || ""}</td><td style="border: 1px solid black; padding: 5px; text-align: center;">${misc.nomineeShare || "100"}%</td><td style="border: 1px solid black; padding: 5px; text-align: center;">${misc.nomineeDob || ""}</td></tr>
        </table>
        <p style="text-align: justify;">5. As provided under Section 30 of the Maharashtra Co-operative Societies Act, 1960, and the Bye-Law No.34 of the Society, ${dn_I} state that on ${dn_my} death the Shares mentioned above and ${dn_my} interest in the ${pType} should be transferred to <strong>${misc.nomineeName || "_____________________________________________________________"}</strong> the first named nominee.</p>
      </div>
      
      <table style="width: 100%; border: none; margin-top: 30px; margin-bottom: 30px;">
        <tr>
          <td style="text-align: left; border: none; vertical-align: bottom; width: 50%;">
            Place : ${property.placeOfExecution || "___________"}<br>
            Date : _______________
          </td>
          <td style="text-align: center; border: none; vertical-align: top; width: 50%;">
            ${GrammarEngine.renderSignatures(donees, "(Signature of the nominator member)")}
          </td>
        </tr>
      </table>

      <p style="text-align: justify; font-weight: bold;">Witnessess: Name and Addresses of Witnesses</p>
      <table style="width: 100%; border: none; margin-bottom: 30px;">
        <tr><td style="border: none;">(1) __________________________________</td><td style="border: none;">(1) Signature __________________________</td></tr>
        <tr><td style="border: none; padding-top: 20px;">(2) __________________________________</td><td style="border: none; padding-top: 20px;">(2) Signature __________________________</td></tr>
      </table>

      ${pageBreak}

      <!-- 11. FORM 14 (DUPLICATE) -->
      <div style="font-weight: bold; margin-bottom: 10px;">DUPLICATE</div>
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON FORM OF NOMINATION<br>Form No.14 [ Under the Bye-law No.32 ]</h3>
      <h4 style="text-align: center; margin-bottom: 30px; text-decoration: underline;">TO BE FURNISHED IN TRIPLICATE</h4>
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donees, useCommonDoneeAddress, commonDoneeAddress)}
      ${toBlock}
      <p style="text-align: justify;">Sir,</p>
      <div style="padding-left: 20px;">
        <p style="text-align: justify;">1. ${dn_I}, <strong>${doneeName}</strong>, ${dn_am} the Member of the ${property.societyName || "______________________________"}, having address at ${propFullAddressBold}</p>
        <p style="text-align: justify;">2. ${dn_I} hold the share Certificate No. ${property.shareCertificateNumber || "______"}, bearing distinctive numbers from ${property.distinctiveFrom || "_______"} to ${property.distinctiveTo || "________"}.</p>
        <p style="text-align: justify;">3. ${dn_I} also hold the ${propDesc} to ${dn_my} name.</p>
        <p style="text-align: justify;">4. As provided under Rule 25 of the Maharashtra Co-op. Societies Rules, 1961, ${dn_I} hereby nominate the person/s whose particulars are as given below:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr><th style="border: 1px solid black; padding: 5px;">Sr</th><th style="border: 1px solid black; padding: 5px;">Name of Nominee</th><th style="border: 1px solid black; padding: 5px;">Address of Nominee</th><th style="border: 1px solid black; padding: 5px;">Relationship</th><th style="border: 1px solid black; padding: 5px;">Share (%)</th><th style="border: 1px solid black; padding: 5px;">DOB if minor</th></tr>
          <tr><td style="border: 1px solid black; padding: 5px; text-align: center;">1.</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeName || ""}</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeAddress || ""}</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeRelation || ""}</td><td style="border: 1px solid black; padding: 5px; text-align: center;">${misc.nomineeShare || "100"}%</td><td style="border: 1px solid black; padding: 5px; text-align: center;">${misc.nomineeDob || ""}</td></tr>
        </table>
        <p style="text-align: justify;">5. As provided under Section 30 of the Maharashtra Co-operative Societies Act, 1960, and the Bye-Law No.34 of the Society, ${dn_I} state that on ${dn_my} death the Shares mentioned above and ${dn_my} interest in the ${pType} should be transferred to <strong>${misc.nomineeName || "_____________________________________________________________"}</strong> the first named nominee.</p>
      </div>
      
      <table style="width: 100%; border: none; margin-top: 30px; margin-bottom: 30px;">
        <tr>
          <td style="text-align: left; border: none; vertical-align: bottom; width: 50%;">
            Place : ${property.placeOfExecution || "___________"}<br>
            Date : _______________
          </td>
          <td style="text-align: center; border: none; vertical-align: top; width: 50%;">
            ${GrammarEngine.renderSignatures(donees, "(Signature of the nominator member)")}
          </td>
        </tr>
      </table>

      <p style="text-align: justify; font-weight: bold;">Witnessess: Name and Addresses of Witnesses</p>
      <table style="width: 100%; border: none; margin-bottom: 30px;">
        <tr><td style="border: none;">(1) __________________________________</td><td style="border: none;">(1) Signature __________________________</td></tr>
        <tr><td style="border: none; padding-top: 20px;">(2) __________________________________</td><td style="border: none; padding-top: 20px;">(2) Signature __________________________</td></tr>
      </table>

      ${pageBreak}

      <!-- 12. FORM 14 (TRIPLICATE) -->
      <div style="font-weight: bold; margin-bottom: 10px;">TRIPLICATE</div>
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON FORM OF NOMINATION<br>Form No.14 [ Under the Bye-law No.32 ]</h3>
      <h4 style="text-align: center; margin-bottom: 30px; text-decoration: underline;">TO BE FURNISHED IN TRIPLICATE</h4>
      <div style="text-align: right; margin-bottom: 20px;">Date: _______________</div>
      ${fromBlock(donees, useCommonDoneeAddress, commonDoneeAddress)}
      ${toBlock}
      <p style="text-align: justify;">Sir,</p>
      <div style="padding-left: 20px;">
        <p style="text-align: justify;">1. ${dn_I}, <strong>${doneeName}</strong>, ${dn_am} the Member of the ${property.societyName || "______________________________"}, having address at ${propFullAddressBold}</p>
        <p style="text-align: justify;">2. ${dn_I} hold the share Certificate No. ${property.shareCertificateNumber || "______"}, bearing distinctive numbers from ${property.distinctiveFrom || "_______"} to ${property.distinctiveTo || "________"}.</p>
        <p style="text-align: justify;">3. ${dn_I} also hold the ${propDesc} to ${dn_my} name.</p>
        <p style="text-align: justify;">4. As provided under Rule 25 of the Maharashtra Co-op. Societies Rules, 1961, ${dn_I} hereby nominate the person/s whose particulars are as given below:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <tr><th style="border: 1px solid black; padding: 5px;">Sr</th><th style="border: 1px solid black; padding: 5px;">Name of Nominee</th><th style="border: 1px solid black; padding: 5px;">Address of Nominee</th><th style="border: 1px solid black; padding: 5px;">Relationship</th><th style="border: 1px solid black; padding: 5px;">Share (%)</th><th style="border: 1px solid black; padding: 5px;">DOB if minor</th></tr>
          <tr><td style="border: 1px solid black; padding: 5px; text-align: center;">1.</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeName || ""}</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeAddress || ""}</td><td style="border: 1px solid black; padding: 5px;">${misc.nomineeRelation || ""}</td><td style="border: 1px solid black; padding: 5px; text-align: center;">${misc.nomineeShare || "100"}%</td><td style="border: 1px solid black; padding: 5px; text-align: center;">${misc.nomineeDob || ""}</td></tr>
        </table>
        <p style="text-align: justify;">5. As provided under Section 30 of the Maharashtra Co-operative Societies Act, 1960, and the Bye-Law No.34 of the Society, ${dn_I} state that on ${dn_my} death the Shares mentioned above and ${dn_my} interest in the ${pType} should be transferred to <strong>${misc.nomineeName || "_____________________________________________________________"}</strong> the first named nominee.</p>
      </div>
      
      <table style="width: 100%; border: none; margin-top: 30px; margin-bottom: 30px;">
        <tr>
          <td style="text-align: left; border: none; vertical-align: bottom; width: 50%;">
            Place : ${property.placeOfExecution || "___________"}<br>
            Date : _______________
          </td>
          <td style="text-align: center; border: none; vertical-align: top; width: 50%;">
            ${GrammarEngine.renderSignatures(donees, "(Signature of the nominator member)")}
          </td>
        </tr>
      </table>

      <p style="text-align: justify; font-weight: bold;">Witnessess: Name and Addresses of Witnesses</p>
      <table style="width: 100%; border: none; margin-bottom: 30px;">
        <tr><td style="border: none;">(1) __________________________________</td><td style="border: none;">(1) Signature __________________________</td></tr>
        <tr><td style="border: none; padding-top: 20px;">(2) __________________________________</td><td style="border: none; padding-top: 20px;">(2) Signature __________________________</td></tr>
      </table>

      ${pageBreak}

      <!-- 13. FORM 4 -->
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">FORM NO. 4<br>COMMON UNDER BYE LAW NO. 17 (B) AND 19(A)(IV)</h3>
      <h4 style="text-align: center; margin-bottom: 40px; text-decoration: underline;">The Form of Undertaking to be Furnished by the Prospective Member to use the Unit for the purpose for which it is allotted</h4>
      <p style="text-align: justify; margin-bottom: 20px;">${dn_I}, <strong>${doneeName}</strong>, Intending ${dn_member} of the at ${propDesc}, hereby give the undertaking that ${dn_I} will use the Unit to be allotted to ${dn_me}/ proposed to be acquired by ${dn_me}, on cessation of membership of the earlier members, under the Bye laws of the society, for the purpose mentioned in the letter, which will be issued under bye law No. 76 (a) of the Bye laws of the society proposed/registered.</p>
      <p style="text-align: justify; margin-bottom: 60px;">${dn_I}, further give the undertaking that no change of user will be made by ${dn_me} without the previous permission in writing, of the committee of the society.</p>
      ${signatureBlock(donees, "Signature", "right", true)}

      ${pageBreak}

      <!-- 14. FORM 25 -->
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON Form No. 25<br>[under the Bye-Law No. 38(e)(xi)]</h3>
      <h4 style="text-align: center; font-weight: normal;">A Form of Declaration for not holding immovable property exceeding 500 sq. mtrs.</h4>
      <h4 style="text-align: center; margin-bottom: 40px; text-decoration: underline;">(To be given by the ${donorRoleCapital})</h4>
      <p style="text-align: justify; margin-bottom: 60px;">${d_I} <strong>${donorName}</strong>, a ${d_member} of the ${propDesc}, in the building of the Society and intending to Gift/transfer to <strong>${doneeName}</strong>, Intending ${dn_member} of the society, hereby declare that ${d_I} do not hold any vacant land with a building thereon, anywhere in urban agglomeration, mentioned in the Urban Land (ceiling and Regulation) Act, 1976, the area of which, exceeds 500 sq. mtrs.</p>
      ${signatureBlock(donors, `(Signature of the ${donorRoleCapital})`, "right", true)}

      ${pageBreak}

      <!-- 15. FORM 26 -->
      <h3 style="text-align: center; font-weight: bold; font-size: 12pt;">COMMON Form no 26<br>[under the Bye-law No.17(b),19A(vii),19C(iv)and 38(e)(xi)]</h3>
      <h4 style="text-align: center; font-weight: normal;">A Form of Declaration for not holding immovable property exceeding 500 sq.mtrs.</h4>
      <h4 style="text-align: center; margin-bottom: 40px; text-decoration: underline;">(To be given by the ${doneeRoleCapital}/Person seeking admission to membership of the society )</h4>
      <p style="text-align: justify; margin-bottom: 60px;">${dn_I} <strong>${doneeName}</strong>, Intending ${dn_member} of the at ${propDesc}, in the building of the said society hereby declare that ${dn_I} do not hold any vacant land or land with a building thereon, anywhere in Urban agglomeration, mentioned in the Urban Land (Ceiling and Regulation) Act, 1976, the area of which, exceeds 500 sq, mtrs.</p>
      ${signatureBlock(donees, "(Signature of the Donees- Prospective member)", "right", true)}

    </div>
  `;

  return [
    {
      title: "GIFT DEED Common Form Set",
      html: combinedHTML,
    },
  ];
};

// =========================================================================
// REUSABLE PREMIUM INPUT COMPONENTS (STABILIZED TO FIX CURSOR JUMPS)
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
}) => {
  return (
    <div className={className}>
      <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`w-full h-11 px-4 text-sm border text-slate-800 outline-none rounded-none transition-all duration-200 ${
          readOnly
            ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed font-semibold"
            : "bg-slate-50 border-slate-200 focus:bg-white focus:border-[#8D81F2] focus:ring-4 focus:ring-[#8D81F2]/10 hover:border-slate-300"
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
    <label className="block mb-1.5 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
      {label}
    </label>
    <select
      name={name}
      value={value || ""}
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
// MAIN INPUT FORM
// =========================================================================
function CommonFormGiftDeedInput() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const autoFillInputRef = useRef(null);

  // --- MULTIPLE PARTIES STATE ---
  const [donors, setDonors] = useState([
    { title: "", fullName: "", age: "", panCard: "", address: "" },
  ]);
  const [useCommonDonorAddress, setUseCommonDonorAddress] = useState(false);
  const [commonDonorAddress, setCommonDonorAddress] = useState("");

  const [donees, setDonees] = useState([
    {
      title: "",
      fullName: "",
      age: "",
      panCard: "",
      address: "",
      relation: "",
      occupation: "",
      monthlyIncome: "",
    },
  ]);
  const [useCommonDoneeAddress, setUseCommonDoneeAddress] = useState(false);
  const [commonDoneeAddress, setCommonDoneeAddress] = useState("");

  // --- UNIFIED PROPERTY STATE ---
  const [property, setProperty] = useState({
    propertyType: "Flat",
    placeOfExecution: "",
    societyName: "",
    flatNo: "",
    buildingAddress: "",
    propertyFullAddress: "",
    shareCertificateNumber: "",
    distinctiveFrom: "",
    distinctiveTo: "",
  });

  const [misc, setMisc] = useState({
    giftDeedDocNo: "",
    giftDeedDate: "",
    authPersonName: "",
    authPersonAddress: "",
    authPersonMobile: "",
    nomineeName: "",
    nomineeAddress: "",
    nomineeRelation: "",
    nomineeShare: "100",
    nomineeDob: "",
  });

  const [isUploading, setIsUploading] = useState({ type: null, index: null });
  const [isAutoFilling, setIsAutoFilling] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cameraState, setCameraState] = useState({
    isOpen: false,
    type: null,
    index: null,
    stream: null,
  });

  const gradientStyle = {
    backgroundColor: "#8D81F2",
    backgroundImage:
      "linear-gradient(311deg, rgba(141, 129, 242, 1) 0%, rgba(255, 255, 255, 1) 100%)",
  };

  useEffect(() => {
    const observerOptions = {
      root: scrollRef.current,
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

    const elements = document.querySelectorAll(
      ".animate-on-scroll:not(.is-visible)",
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [donors.length, donees.length]);

  useEffect(() => {
    return () => {
      if (cameraState.stream)
        cameraState.stream.getTracks().forEach((t) => t.stop());
    };
  }, [cameraState.stream]);

  useEffect(() => {
    if (cameraState.isOpen && videoRef.current && cameraState.stream) {
      videoRef.current.srcObject = cameraState.stream;
    }
  }, [cameraState.isOpen, cameraState.stream]);

  // --- AUTOFILL HANDLER ---
  const handleAutoFillUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsAutoFilling(true);
    try {
      const data = await extractDocumentDataWithAI(file);

      setProperty((prev) => ({
        ...prev,
        placeOfExecution: data.placeOfExecution || prev.placeOfExecution,
        societyName: data.societyName || prev.societyName,
        flatNo: data.flatNo || prev.flatNo,
        buildingAddress: data.buildingAddress || prev.buildingAddress,
        propertyFullAddress: data.propertyAddress || prev.propertyFullAddress,
        shareCertificateNumber:
          data.shareCertificateNumber || prev.shareCertificateNumber,
        distinctiveFrom: data.shareDistinctiveFrom || prev.distinctiveFrom,
        distinctiveTo: data.shareDistinctiveTo || prev.distinctiveTo,
      }));

      if (data.sellers && data.sellers.length > 0) {
        const mappedDonors = data.sellers.map((s) => ({
          title: s.title || "",
          fullName: s.name || "",
          age: s.age || "",
          panCard: s.pan || "",
          address: data.sellerAddress || "",
        }));
        setDonors(mappedDonors);
        if (mappedDonors.length > 1 && data.sellerAddress) {
          setUseCommonDonorAddress(true);
          setCommonDonorAddress(data.sellerAddress);
        }
      }

      if (data.purchasers && data.purchasers.length > 0) {
        const mappedDonees = data.purchasers.map((p) => ({
          title: p.title || "",
          fullName: p.name || "",
          age: p.age || "",
          panCard: p.pan || "",
          address: data.purchaserAddress || "",
          relation: "",
          occupation: "",
          monthlyIncome: "",
        }));
        setDonees(mappedDonees);
        if (mappedDonees.length > 1 && data.purchaserAddress) {
          setUseCommonDoneeAddress(true);
          setCommonDoneeAddress(data.purchaserAddress);
        }
      }
    } catch (error) {
      alert(
        "Auto-fill extraction failed. Please try a clearer document or enter manually.",
      );
    } finally {
      setIsAutoFilling(false);
      event.target.value = null; // Reset input
    }
  };

  // --- CAMERA & OCR ---
  const openCamera = async (type, index) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      setCameraState({ isOpen: true, type, index, stream });
    } catch (err) {
      alert(
        "Could not access the camera. Please ensure you have granted permission.",
      );
    }
  };

  const closeCamera = () => {
    if (cameraState.stream)
      cameraState.stream.getTracks().forEach((t) => t.stop());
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
          if (!blob) return alert("Failed to capture image.");
          const file = new File([blob], "webcam-capture.jpg", {
            type: "image/jpeg",
          });
          processExtractedPanData(file, cameraState.type, cameraState.index);
          closeCamera();
        },
        "image/jpeg",
        0.95,
      );
    }
  };

  const processExtractedPanData = async (file, type, index) => {
    if (!file) return;
    setIsUploading({ type, index });
    try {
      const extractedData = await extractPanDataWithAI(file);
      const calculatedAge = calculateAgeFromDOB(extractedData.dob);
      const guessedTitle = guessTitleFromGender(extractedData.gender);

      if (type === "donor") {
        const updated = [...donors];
        updated[index] = {
          ...updated[index],
          title: guessedTitle || updated[index].title,
          fullName: extractedData.fullName || updated[index].fullName,
          age: calculatedAge || updated[index].age,
          panCard: extractedData.panNumber || updated[index].panCard,
        };
        setDonors(updated);
      } else {
        const updated = [...donees];
        updated[index] = {
          ...updated[index],
          title: guessedTitle || updated[index].title,
          fullName: extractedData.fullName || updated[index].fullName,
          age: calculatedAge || updated[index].age,
          panCard: extractedData.panNumber || updated[index].panCard,
        };
        setDonees(updated);
      }
    } catch (error) {
      alert("Failed to extract details from the provided PAN card.");
    } finally {
      setIsUploading({ type: null, index: null });
    }
  };

  const handlePanUpload = (event, type, index) => {
    const file = event.target.files[0];
    processExtractedPanData(file, type, index);
    event.target.value = null;
  };

  const handleArrayChange = (index, e, array, setArray) => {
    const newArray = [...array];
    newArray[index][e.target.name] = e.target.value;
    setArray(newArray);
  };

  const addParty = (type) => {
    if (type === "donor")
      setDonors([
        ...donors,
        { title: "", fullName: "", age: "", panCard: "", address: "" },
      ]);
    if (type === "donee")
      setDonees([
        ...donees,
        {
          title: "",
          fullName: "",
          age: "",
          panCard: "",
          address: "",
          relation: "",
          occupation: "",
          monthlyIncome: "",
        },
      ]);
  };

  const removeParty = (type, index) => {
    if (type === "donor") {
      if (donors.length === 1) return;
      const newDonors = [...donors];
      newDonors.splice(index, 1);
      setDonors(newDonors);
      if (newDonors.length === 1) setUseCommonDonorAddress(false);
    } else {
      if (donees.length === 1) return;
      const newDonees = [...donees];
      newDonees.splice(index, 1);
      setDonees(newDonees);
      if (newDonees.length === 1) setUseCommonDoneeAddress(false);
    }
  };

  const handleObjectChange = (e, state, setState) =>
    setState({ ...state, [e.target.name]: e.target.value });

  const handleContinue = () => {
    const generatedDocs = generateHTMLDocuments(
      donors,
      donees,
      useCommonDonorAddress,
      commonDonorAddress,
      useCommonDoneeAddress,
      commonDoneeAddress,
      property,
      misc,
    );
    localStorage.setItem("generatedDocuments", JSON.stringify(generatedDocs));
    navigate("/document-preview");
  };

  return (
    <div
      className="fixed inset-0 w-full h-full bg-slate-50 overflow-hidden font-futura"
      style={{ fontFamily: "Futura PT, Futura, sans-serif" }}
    >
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

      <div
        ref={scrollRef}
        className="absolute right-0 top-0 h-full w-full lg:w-1/2 flex flex-col bg-white lg:bg-white/95 lg:backdrop-blur-md lg:border-l border-white/40 z-10 lg:shadow-[-20px_0_40px_rgba(0,0,0,0.1)] overflow-y-auto custom-scrollbar"
      >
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

        <div className="w-full max-w-3xl mx-auto p-5 md:p-10 lg:p-12 flex flex-col pb-20">
          <div className="border-b border-slate-200 pb-6 text-center lg:text-left pt-2 lg:pt-0 animate-on-scroll">
            <div className="inline-flex items-center justify-center px-3 py-1 mb-4 bg-[#f8f7ff] border border-[#efedff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-widest rounded-none">
              AI Powered Forms
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">
              Generate Common Form Gift Deed
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Fill in the details below to draft your complete set of CIDCO
              transfer documents.
            </p>
          </div>

          {/* ======================= AUTOFILL BUTTON ======================= */}
          <div className="mt-8 mb-8 animate-on-scroll">
            <input
              type="file"
              ref={autoFillInputRef}
              onChange={handleAutoFillUpload}
              className="hidden"
              accept=".pdf,.doc,.docx,image/*"
            />
            <button
              type="button"
              onClick={() => autoFillInputRef.current.click()}
              disabled={isAutoFilling}
              className={`w-full py-4 border border-slate-200 rounded-lg flex items-center justify-center gap-3 text-sm font-bold text-slate-700 transition-colors bg-white shadow-sm
                ${isAutoFilling ? "opacity-70 cursor-not-allowed" : "hover:border-[#8D81F2] hover:text-[#8D81F2] cursor-pointer"}`}
            >
              {isAutoFilling ? (
                <span className="animate-pulse tracking-wide uppercase">
                  EXTRACTING DATA USING AI...
                </span>
              ) : (
                <>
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
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    ></path>
                  </svg>
                  <span className="tracking-wide uppercase">
                    UPLOAD DOCUMENT TO AUTO-FILL
                  </span>
                </>
              )}
            </button>
          </div>

          {/* ======================= DONOR SECTION ======================= */}
          <section className="animate-on-scroll mb-10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  1
                </span>{" "}
                Donors
              </h2>
              <button
                type="button"
                onClick={() => addParty("donor")}
                className="px-4 py-2 bg-[#f8f7ff] text-[#8D81F2] text-xs font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition"
              >
                + Add Donor
              </button>
            </div>

            {donors.length > 1 && (
              <div className="mb-6 p-4 bg-slate-50 border border-slate-200">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useCommonDonorAddress}
                    onChange={(e) => setUseCommonDonorAddress(e.target.checked)}
                    className="w-5 h-5 accent-[#8D81F2] rounded-none"
                  />
                  <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                    Use Common Address for All Donors
                  </span>
                </label>
                {useCommonDonorAddress && (
                  <div className="mt-4">
                    <InputField
                      label="Common Donor Address"
                      name="commonDonorAddress"
                      value={commonDonorAddress}
                      onChange={(e) => setCommonDonorAddress(e.target.value)}
                      placeholder="Enter the shared address..."
                    />
                  </div>
                )}
              </div>
            )}

            {donors.map((donor, index) => (
              <div
                key={`donor-${index}`}
                className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm rounded-none mb-4 relative"
              >
                {donors.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeParty("donor", index)}
                    className="absolute top-4 right-4 text-xs font-bold text-red-500 uppercase tracking-widest hover:text-red-700"
                  >
                    Remove
                  </button>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pr-16">
                  <h3 className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider">
                    Donor {index + 1} Details
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative inline-block overflow-hidden">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePanUpload(e, "donor", index)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <button
                        type="button"
                        className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition whitespace-nowrap"
                      >
                        {isUploading.type === "donor" &&
                        isUploading.index === index
                          ? "Extracting..."
                          : "Upload PAN"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCamera("donor", index)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200 hover:bg-slate-200 transition whitespace-nowrap"
                    >
                      Camera
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 md:gap-5">
                  <div className="flex gap-3">
                    <SelectField
                      label="Title"
                      name="title"
                      value={donor.title}
                      onChange={(e) =>
                        handleArrayChange(index, e, donors, setDonors)
                      }
                      options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                      className="w-[35%]"
                    />
                    <InputField
                      label="Full Legal Name"
                      name="fullName"
                      value={donor.fullName}
                      onChange={(e) =>
                        handleArrayChange(index, e, donors, setDonors)
                      }
                      placeholder="e.g. DINKAR PATSUTE"
                      className="w-[65%]"
                    />
                  </div>
                  <div className="flex gap-3">
                    <InputField
                      label="Age"
                      name="age"
                      type="number"
                      value={donor.age}
                      onChange={(e) =>
                        handleArrayChange(index, e, donors, setDonors)
                      }
                      placeholder="Years"
                      className="w-[35%]"
                    />
                    <InputField
                      label="PAN Card No."
                      name="panCard"
                      value={donor.panCard}
                      onChange={(e) =>
                        handleArrayChange(index, e, donors, setDonors)
                      }
                      placeholder="ABCDE1234F"
                      className="w-[65%] uppercase"
                    />
                  </div>
                  {(!useCommonDonorAddress || donors.length === 1) && (
                    <InputField
                      label="Residential Address"
                      name="address"
                      value={donor.address}
                      onChange={(e) =>
                        handleArrayChange(index, e, donors, setDonors)
                      }
                      placeholder="Full Address"
                      className="md:col-span-2"
                    />
                  )}
                </div>
              </div>
            ))}
          </section>

          {/* ======================= DONEE SECTION ======================= */}
          <section className="animate-on-scroll mb-10">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  2
                </span>{" "}
                Donees
              </h2>
              <button
                type="button"
                onClick={() => addParty("donee")}
                className="px-4 py-2 bg-[#f8f7ff] text-[#8D81F2] text-xs font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition"
              >
                + Add Donee
              </button>
            </div>

            {donees.length > 1 && (
              <div className="mb-6 p-4 bg-slate-50 border border-slate-200">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useCommonDoneeAddress}
                    onChange={(e) => setUseCommonDoneeAddress(e.target.checked)}
                    className="w-5 h-5 accent-[#8D81F2] rounded-none"
                  />
                  <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                    Use Common Address for All Donees
                  </span>
                </label>
                {useCommonDoneeAddress && (
                  <div className="mt-4">
                    <InputField
                      label="Common Donee Address"
                      name="commonDoneeAddress"
                      value={commonDoneeAddress}
                      onChange={(e) => setCommonDoneeAddress(e.target.value)}
                      placeholder="Enter the shared address..."
                    />
                  </div>
                )}
              </div>
            )}

            {donees.map((donee, index) => (
              <div
                key={`donee-${index}`}
                className="p-5 md:p-6 bg-white border border-slate-200 shadow-sm rounded-none mb-4 relative"
              >
                {donees.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeParty("donee", index)}
                    className="absolute top-4 right-4 text-xs font-bold text-red-500 uppercase tracking-widest hover:text-red-700"
                  >
                    Remove
                  </button>
                )}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pr-16">
                  <h3 className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider">
                    Donee {index + 1} Details
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative inline-block overflow-hidden">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePanUpload(e, "donee", index)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <button
                        type="button"
                        className="flex items-center gap-2 px-3 py-1.5 bg-[#f8f7ff] text-[#8D81F2] text-[10px] font-bold uppercase tracking-wider border border-[#efedff] hover:bg-[#efedff] transition whitespace-nowrap"
                      >
                        {isUploading.type === "donee" &&
                        isUploading.index === index
                          ? "Extracting..."
                          : "Upload PAN"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCamera("donee", index)}
                      className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border border-slate-200 hover:bg-slate-200 transition whitespace-nowrap"
                    >
                      Camera
                    </button>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 md:gap-5 mb-4">
                  <div className="flex gap-3">
                    <SelectField
                      label="Title"
                      name="title"
                      value={donee.title}
                      onChange={(e) =>
                        handleArrayChange(index, e, donees, setDonees)
                      }
                      options={["Shri", "Smt.", "Mr.", "Mrs.", "Ms."]}
                      className="w-[35%]"
                    />
                    <InputField
                      label="Full Legal Name"
                      name="fullName"
                      value={donee.fullName}
                      onChange={(e) =>
                        handleArrayChange(index, e, donees, setDonees)
                      }
                      className="w-[65%]"
                    />
                  </div>
                  <div className="flex gap-3">
                    <InputField
                      label="Age"
                      name="age"
                      type="number"
                      value={donee.age}
                      onChange={(e) =>
                        handleArrayChange(index, e, donees, setDonees)
                      }
                      className="w-[35%]"
                    />
                    <InputField
                      label="PAN Card No."
                      name="panCard"
                      value={donee.panCard}
                      onChange={(e) =>
                        handleArrayChange(index, e, donees, setDonees)
                      }
                      className="w-[65%] uppercase"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-3 gap-4 md:gap-5 mb-4">
                  <InputField
                    label="Relation to Donor"
                    name="relation"
                    value={donee.relation}
                    onChange={(e) =>
                      handleArrayChange(index, e, donees, setDonees)
                    }
                    placeholder="e.g. Daughter"
                  />
                  <InputField
                    label="Occupation"
                    name="occupation"
                    value={donee.occupation}
                    onChange={(e) =>
                      handleArrayChange(index, e, donees, setDonees)
                    }
                  />
                  <InputField
                    label="Monthly Income"
                    name="monthlyIncome"
                    value={donee.monthlyIncome}
                    onChange={(e) =>
                      handleArrayChange(index, e, donees, setDonees)
                    }
                    placeholder="e.g. 50000"
                  />
                </div>
                {(!useCommonDoneeAddress || donees.length === 1) && (
                  <InputField
                    label="Residential Address"
                    name="address"
                    value={donee.address}
                    onChange={(e) =>
                      handleArrayChange(index, e, donees, setDonees)
                    }
                  />
                )}
              </div>
            ))}
          </section>

          {/* ======================= PROPERTY & DOCUMENT DETAILS ======================= */}
          <section className="animate-on-scroll mb-10">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  3
                </span>{" "}
                Property Details
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 p-5 bg-white border border-slate-200 shadow-sm rounded-none mb-6">
              {/* === FLAT / SHOP TOGGLE === */}
              <div className="flex gap-4 md:col-span-2 mb-2 p-3 bg-slate-50 border border-slate-200 rounded-md">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-4">
                  Property Type:
                </span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="propertyType"
                    value="Flat"
                    checked={property.propertyType === "Flat"}
                    onChange={(e) =>
                      setProperty({ ...property, propertyType: e.target.value })
                    }
                    className="accent-[#8D81F2] w-4 h-4"
                  />
                  <span className="text-sm font-bold text-slate-700">Flat</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="propertyType"
                    value="Shop"
                    checked={property.propertyType === "Shop"}
                    onChange={(e) =>
                      setProperty({ ...property, propertyType: e.target.value })
                    }
                    className="accent-[#8D81F2] w-4 h-4"
                  />
                  <span className="text-sm font-bold text-slate-700">Shop</span>
                </label>
              </div>

              <InputField
                label="Place of Execution"
                name="placeOfExecution"
                value={property.placeOfExecution}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="e.g. Mumbai"
              />
              <InputField
                label="Society Name"
                name="societyName"
                value={property.societyName}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="e.g. Sunrise CHS"
              />

              <InputField
                label={`${property.propertyType || "Flat"} No.`}
                name="flatNo"
                value={property.flatNo}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="e.g. 402"
              />
              <InputField
                label="Building Address"
                name="buildingAddress"
                value={property.buildingAddress}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="e.g., Plot No. 19, Sector-18, Building No. D-4"
              />

              <InputField
                label="Property Full Address"
                name="propertyFullAddress"
                value={property.propertyFullAddress}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="Enter the complete address here..."
                className="md:col-span-2"
              />

              <InputField
                label="Share Certificate Number"
                name="shareCertificateNumber"
                value={property.shareCertificateNumber}
                onChange={(e) => handleObjectChange(e, property, setProperty)}
                placeholder="e.g. 1502"
              />
              <div className="grid grid-cols-2 gap-3">
                <InputField
                  label="Distinctive From"
                  name="distinctiveFrom"
                  value={property.distinctiveFrom}
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  placeholder="From"
                />
                <InputField
                  label="Distinctive To"
                  name="distinctiveTo"
                  value={property.distinctiveTo}
                  onChange={(e) => handleObjectChange(e, property, setProperty)}
                  placeholder="To"
                />
              </div>
            </div>
          </section>

          {/* ======================= MISC & NOMINEE DETAILS ======================= */}
          <section className="animate-on-scroll mb-10">
            <div className="flex items-center justify-between mb-5 pt-6 border-t border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <span className="w-6 h-6 bg-[#8D81F2] text-white flex items-center justify-center text-xs rounded-none">
                  4
                </span>{" "}
                Gift Deed & Nominee
              </h2>
            </div>
            <div className="grid md:grid-cols-2 gap-4 p-5 bg-white border border-slate-200 shadow-sm rounded-none mb-6">
              <InputField
                label="Gift Deed Doc No."
                name="giftDeedDocNo"
                value={misc.giftDeedDocNo}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
                placeholder="TNN3-1234-2026"
              />
              <InputField
                label="Registration Date"
                name="giftDeedDate"
                type="date"
                value={misc.giftDeedDate}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
              />
              <InputField
                label="Authorized Person"
                name="authPersonName"
                value={misc.authPersonName}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
              />
              <InputField
                label="Auth Mobile No"
                name="authPersonMobile"
                value={misc.authPersonMobile}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
              />
              <InputField
                label="Auth Address"
                name="authPersonAddress"
                value={misc.authPersonAddress}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
                className="md:col-span-2"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4 p-5 bg-white border border-slate-200 shadow-sm rounded-none">
              <h3 className="text-xs font-bold text-[#8D81F2] uppercase tracking-wider md:col-span-2">
                Nominee Details
              </h3>
              <InputField
                label="Nominee Name"
                name="nomineeName"
                value={misc.nomineeName}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
              />
              <InputField
                label="Relation"
                name="nomineeRelation"
                value={misc.nomineeRelation}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
              />
              <InputField
                label="Nominee DOB"
                name="nomineeDob"
                type="date"
                value={misc.nomineeDob}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
              />
              <InputField
                label="Nominee Address"
                name="nomineeAddress"
                value={misc.nomineeAddress}
                onChange={(e) => handleObjectChange(e, misc, setMisc)}
              />
            </div>
          </section>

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
              className="w-full sm:w-auto h-12 px-8 text-white text-sm font-bold tracking-widest uppercase hover:opacity-90 shadow-lg rounded-none"
            >
              Generate Documents to Preview
            </button>
          </div>
        </div>
      </div>

      {cameraState.isOpen && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-start p-4 sm:p-8 md:pl-16 lg:pl-24 animate-fade-in"
          style={{
            backgroundImage: `url(${camBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 pointer-events-none"></div>
          <div className="w-full max-w-sm flex flex-col relative z-10 rounded-none p-6">
            <div className="text-center mb-4">
              <h3 className="text-3xl font-bold text-white tracking-tight">
                Scan PAN Card
              </h3>
              <p className="text-xs text-white mt-1 uppercase tracking-widest">
                Align card inside the frame
              </p>
            </div>
            <div className="w-full bg-black relative flex items-center justify-center aspect-8/5 overflow-hidden mb-4 border border-slate-200 shadow-inner">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              ></video>
              <div className="absolute inset-4 pointer-events-none border-[3px] border-[#8D81F2] shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] z-20"></div>
            </div>
            <div className="flex items-center gap-3 w-full">
              <button
                onClick={capturePhoto}
                style={gradientStyle}
                className="flex-1 flex items-center justify-center gap-3 px-6 py-4 text-white font-bold uppercase tracking-widest rounded-full hover:opacity-90 transition"
              >
                Capture Image
              </button>
              <button
                onClick={closeCamera}
                className="w-12 h-12 shrink-0 bg-red-600 text-white rounded-full flex items-center justify-center hover:bg-red-700 transition shadow-lg cursor-pointer"
              >
                X
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
      )}

      <style>{`
        .font-futura { font-family: 'Futura PT', system-ui, -apple-system, sans-serif; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #cbd5e1; border-radius: 0px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: #94a3b8; }
        .animate-fade-in { animation: fadeIn 0.3s ease-in-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
        .animate-on-scroll { opacity: 0; transform: translateY(40px); transition: opacity 0.8s cubic-bezier(0.2, 0.8, 0.2, 1), transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1); }
        .animate-on-scroll.is-visible { opacity: 1; transform: translateY(0); }
      `}</style>
    </div>
  );
}

export default CommonFormGiftDeedInput;
