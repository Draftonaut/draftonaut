// src/templates/releaseDeedTemplate.js

// Helper: Format YYYY-MM-DD -> "01st day of December, 2026"
export const formatLegalDate = (dateStr) => {
  if (!dateStr) return "________";
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;

  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";

  const paddedDay = String(day).padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "long" });
  const year = date.getFullYear();

  return `${paddedDay}${suffix} day of ${month}, ${year}`;
};

// Helper: Format YYYY-MM-DD -> "DD.MM.YYYY"
export const formatDotDate = (dateStr) => {
  if (!dateStr) return "________";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
};

// Grammar Engine for Releasor(s) / Releasee(s)
const getPartyGrammar = (parties = [], singularRole, pluralRole) => {
  const isPlural = parties.length > 1;
  const gender = !isPlural ? parties[0]?.gender || "Female" : "Plural";

  const subj = isPlural ? "they" : gender === "Male" ? "he" : "she";
  const obj = isPlural ? "them" : gender === "Male" ? "him" : "her";
  const poss = isPlural ? "their" : gender === "Male" ? "his" : "her";
  const refl = isPlural
    ? "themselves"
    : gender === "Male"
      ? "himself"
      : "herself";

  return {
    isPlural,
    roleUpper: isPlural ? pluralRole.toUpperCase() : singularRole.toUpperCase(),
    roleTitle: isPlural ? pluralRole : singularRole,
    possessiveRole: isPlural ? `${pluralRole}’` : `${singularRole}’s`,
    subj,
    obj,
    poss,
    refl,
    hasHave: isPlural ? "have" : "has",
    isAre: isPlural ? "are" : "is",
    doDoes: isPlural ? "do" : "does",
    agree: isPlural ? "agree" : "agrees",
    declare: isPlural ? "declare" : "declares",
    confirm: isPlural ? "confirm" : "confirms",
    deliver: isPlural ? "deliver" : "delivers",
    acquit: isPlural ? "acquit" : "acquits",
    covenant: isPlural ? "covenant" : "covenants",
    undertake: isPlural ? "undertake" : "undertakes",
    state: isPlural ? "state" : "states",
    deem: isPlural ? "deem" : "deems",
    ownerPhrase: isPlural
      ? "joint and absolute owners"
      : "sole and absolute owner",
    nameWord: isPlural ? "names" : "name",
    aloneWord: isPlural ? "exclusively" : "alone",
  };
};

// Join array cleanly: "A, AND B" for 2; "A, B, AND C" for 3+
const joinParties = (items) => {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]}, AND ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, AND ${items[items.length - 1]}`;
};

// Format party list block with Common Address support for 2+ parties
const formatPartyBlock = (parties = [], useCommonAddress, commonAddress) => {
  const isMultiple = parties.length > 1;
  const applyCommon = isMultiple && useCommonAddress;

  const formattedItems = parties.map((p, idx) => {
    const prefix = isMultiple ? `(${idx + 1}) ` : "";
    const name = p.name?.trim() || "________";
    const pan = p.pan?.trim() || "________";
    const age = p.age?.toString().trim() || "__";
    const base = `${prefix}<strong>${name}</strong> (PAN: <strong>${pan}</strong>), aged about ${age} years`;

    if (applyCommon) {
      return base;
    }

    const address = p.address?.trim() || "________";
    return `${base}, having address at: ${address}`;
  });

  const joined = joinParties(formattedItems);

  if (applyCommon) {
    const sharedAddr = commonAddress?.trim() || "________";
    const collectiveWord = parties.length === 2 ? "both" : "all";
    return `${joined}, ${collectiveWord} having address at: ${sharedAddr}`;
  }

  return joined;
};

// Format share percentage for 1 or multiple releasors
const formatShareDisplay = (data) => {
  const ensurePercent = (s) => {
    const cleaned = String(s || "").trim();
    if (!cleaned) return "";
    return cleaned.endsWith("%") ? cleaned : `${cleaned}%`;
  };

  const releasors = data.releasors || [];
  if (releasors.length <= 1) {
    const single = ensurePercent(data.sharePercentage) || "50%";
    return { recitalShare: single, scheduleShare: single };
  }

  const individualShares = releasors.map((r) => ensurePercent(r.share));
  const hasIndividual = individualShares.some(Boolean);

  if (!hasIndividual) {
    const fallback = ensurePercent(data.sharePercentage) || "50%";
    return { recitalShare: fallback, scheduleShare: fallback };
  }

  const filledShares = individualShares.map((s) => s || "____%");
  const numericValues = individualShares.map((s) =>
    parseFloat(s.replace(/[^0-9.]/g, "")),
  );
  const allNumeric = numericValues.every((n) => !isNaN(n));
  const total = allNumeric
    ? Number(numericValues.reduce((sum, n) => sum + n, 0).toFixed(2))
    : null;

  const listText =
    filledShares.length === 2
      ? `${filledShares[0]} and ${filledShares[1]}`
      : `${filledShares.slice(0, -1).join(", ")} and ${filledShares[filledShares.length - 1]}`;

  if (total !== null) {
    return {
      recitalShare: `${listText} respectively (aggregating to ${total}%)`,
      scheduleShare: `${total}% (${filledShares.join(" + ")})`,
    };
  }

  return {
    recitalShare: `${listText} respectively`,
    scheduleShare: listText,
  };
};

// Format extracted property / ownership history into WHEREAS recitals
const formatPropertyHistory = (history) => {
  if (!history) return "";

  if (Array.isArray(history)) {
    return history
      .filter((item) => item && String(item).trim())
      .map((item) => {
        const text = String(item).trim();
        return text.startsWith("<p")
          ? text
          : `<p><strong>AND WHEREAS</strong> ${text.replace(/^(AND\s+)?WHEREAS\s*/i, "")}</p>`;
      })
      .join("");
  }

  const str = String(history).trim();
  if (!str) return "";

  if (/<[a-z][\s\S]*>/i.test(str)) {
    return str;
  }

  return str
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(
      (line) =>
        `<p><strong>AND WHEREAS</strong> ${line.replace(/^(AND\s+)?WHEREAS\s*/i, "")}</p>`,
    )
    .join("");
};

export const generateReleaseDeedHTML = (data = {}, propertyHistory = "") => {
  const releasors = data.releasors || [];
  const releasees = data.releasees || [];

  const rel = getPartyGrammar(releasors, "Releasor", "Releasors");
  const ree = getPartyGrammar(releasees, "Releasee", "Releasees");

  // Original Allottee pronouns
  const allotteeObj = data.allotteeGender === "Female" ? "her" : "him";
  const allotteePoss = data.allotteeGender === "Female" ? "her" : "his";

  const val = (v, fallback = "________") =>
    v && v.toString().trim() ? v.toString().trim() : fallback;

  const { recitalShare, scheduleShare } = formatShareDisplay(data);
  const fullPropertyAddress = val(data.fullPropertyAddress);
  const historyBlock = formatPropertyHistory(
    propertyHistory || data.propertyHistory || data.ownershipHistory,
  );

  const releasorSignatures = releasors
    .map(
      (r) =>
        `<p style="margin: 24px 0 6px 0;"><strong>${val(r.name)}</strong></p>`,
    )
    .join("");

  const releaseeSignatures = releasees
    .map(
      (r) =>
        `<p style="margin: 24px 0 6px 0;"><strong>${val(r.name)}</strong></p>`,
    )
    .join("");

  return `
    <div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; color: #000; text-align: justify;">
      <h2 style="text-align: center; text-decoration: underline; margin-bottom: 20px;">RELEASE DEED</h2>

      <p>This <strong>DEED OF RELEASE</strong> made and entered into at <strong>${val(data.executionPlace, "Vashi, Navi Mumbai")}</strong> on this <strong>${formatLegalDate(data.executionDate)}</strong>.</p>

      <p style="text-align: center; font-weight: bold; margin: 16px 0;">BY AND BETWEEN</p>

      <p>${formatPartyBlock(releasors, data.useCommonReleasorAddress, data.commonReleasorAddress)}, hereinafter referred to as the said <strong>“${rel.roleUpper}”</strong> (which expression shall unless be repugnant to the context or meaning thereof be deemed to mean and include ${rel.poss} heirs, executors and administrators) of the <strong>ONE PART</strong>;</p>

      <p style="text-align: center; font-weight: bold; margin: 16px 0;">TO AND IN FAVOUR OF</p>

      <p>${formatPartyBlock(releasees, data.useCommonReleaseeAddress, data.commonReleaseeAddress)}, hereinafter referred to as the said <strong>“${ree.roleUpper}”</strong> (which expression shall unless be repugnant to the context or meaning thereof be deemed to mean and include ${ree.poss} heirs, executors and administrators) of the <strong>OTHER PART</strong>;</p>

      <p><strong>WHEREAS</strong> the City and Industrial Development Corporation of Maharashtra Ltd., a company incorporated under the Companies Act, 1956 and having its registered office at Nirmal, 2nd floor, Nariman Point, Mumbai – 400 021 (hereinafter referred to as “the Corporation”) is a New Town Development Authority declared and appointed by the State Government of Maharashtra in exercise of its powers under Section 113(3)A of the Maharashtra Regional and Town Planning Act, 1966 (hereinafter referred to as “the MRTP Act”) for the New Town of Navi Mumbai.</p>

      <p><strong>AND WHEREAS</strong> pursuant to Section 113A of the MRTP Act, the State Government has been acquiring the lands and vesting in the Corporation the said lands for development and disposal.</p>

      <p><strong>AND WHEREAS</strong> members have come together and formed the Co-operative Housing Society namely <strong>${val(data.societyName)}</strong> duly registered under the Maharashtra Co-operative Societies Act, 1960 on <strong>${formatDotDate(data.societyRegDate)}</strong> bearing registration No. <strong>${val(data.societyRegNo)}</strong> (hereinafter referred to as “the said Society”).</p>

      <p><strong>AND WHEREAS</strong> the Society has allotted <strong>${fullPropertyAddress}</strong> (hereinafter referred to as <strong>“THE SAID FLAT”</strong>) to <strong>${val(data.originalAllotteeName)}</strong>.</p>

      <p><strong>AND WHEREAS</strong> <strong>${val(data.originalAllotteeName)}</strong> was the Original Allottee and the member and registered shareholder of the said Society, holding <strong>${val(data.shareCount, "5")}</strong> shares of face value of Rs. <strong>${val(data.shareFaceValue, "50/-")}</strong> each bearing distinct numbers from <strong>${val(data.shareDistinctNumbers)}</strong> incorporated in Share Certificate No. <strong>${val(data.shareCertNo)}</strong> issued by the Society.</p>

      ${
        data.deathDate
          ? `<p><strong>AND WHEREAS</strong> <strong>${val(data.originalAllotteeName)}</strong> expired on <strong>${formatDotDate(data.deathDate)}</strong> at <strong>${val(data.deathPlace)}</strong> leaving behind ${allotteeObj} the ${rel.roleTitle} and ${ree.roleTitle} herein as ${allotteePoss} only legal heirs and successors.</p>`
          : ""
      }

      ${historyBlock}

      <p><strong>AND WHEREAS</strong> the ${rel.roleTitle} and ${ree.roleTitle} herein are absolutely seized and possessed of and well and sufficiently entitled to their respective undivided share in the said Flat.</p>

      <p><strong>AND WHEREAS</strong> the ${rel.roleTitle} ${rel.hasHave} agreed to release, surrender, waive and relinquish all ${rel.poss} rights, title, interest, share and claim etc. in the said Flat, unto and in favour of the ${ree.roleTitle}.</p>

      <p><strong>AND WHEREAS</strong> the ${rel.roleTitle}, out of natural love and affection for ${rel.poss} <strong>${val(data.relationship, "mother")}</strong>, the ${ree.roleTitle}, ${rel.hasHave} agreed to release, relinquish and forever surrender all ${rel.poss} right, title, interest, claim and demand in respect of ${rel.poss} respective <strong>${recitalShare}</strong> undivided share in the said Flat, together with all benefits and privileges appurtenant thereto, in favour of the ${ree.roleTitle}, so that the ${ree.roleTitle} shall henceforth be the ${ree.ownerPhrase} of the said Flat and ${rel.hasHave} agreed to execute and register this Deed of Release in favour of the ${ree.roleTitle}.</p>

      <p><strong>NOW THIS INDENTURE WITNESSETH</strong> that in the circumstances hereinabove stated, it is hereby agreed and declared by and between the parties hereto as follows:-</p>

      <ol style="padding-left: 20px;">
        <li style="margin-bottom: 10px;">The ${rel.roleTitle} ${rel.doDoes} hereby and hereunder agree, declare, confirm and deliver by this Release Deed that the ${rel.roleTitle} ${rel.hasHave} released, relinquished and surrendered all ${rel.poss} rights, share, title and interest, including the benefits and privileges appurtenant to the said Flat, along with the membership rights in the said Society and every part thereof, unto and to and in favour of the ${ree.roleTitle}, absolutely and forever.</li>

        <li style="margin-bottom: 10px;">That for the reasons hereinbefore stated, the ${rel.roleTitle} ${rel.doDoes} hereby and hereunder acquit, release, discharge, grant, convey, transfer and assure unto and to the use of the ${ree.roleTitle} ${rel.poss} entire rights, title, interest, share and ownership in the said Flat and every part thereof absolutely and forever in the manner herein indicated, and the ${rel.roleTitle} ${rel.doDoes} hereby covenant with the ${ree.roleTitle} that the ${rel.roleTitle} ${rel.hasHave} not done, executed, performed nor been party or privy to any act, deed or thing whereby or whereunder or by reasons or means whereof the said Flat or any part thereof may be in any manner charged, encumbered or otherwise affected or prejudiced in title or estate or the ${rel.roleTitle} may be hindered or prevented from transferring ${rel.poss} entire share in the said Flat unto and to the use of the ${ree.roleTitle} in the manner hereinbefore indicated.</li>

        <li style="margin-bottom: 10px;">The ${ree.roleTitle} hereby ${ree.agree}, ${ree.confirm} and ${ree.declare} that all costs, charges, expenses, including stamp duty and registration charges if any, relating to or in connection with this instrument and/or perfecting the ${ree.possessiveRole} title to the said Flat and the deletion of the ${rel.possessiveRole} ${rel.nameWord} and addition of the ${ree.possessiveRole} ${ree.nameWord} from and in the records of the CIDCO LTD, Society, Municipal Authority, MSEDCL, and any other authority shall be borne and paid by the ${ree.roleTitle}.</li>

        <li style="margin-bottom: 10px;">Upon execution and registration of this Deed of Release, the ${ree.roleTitle} shall become the ${ree.ownerPhrase} of the said Flat.</li>

        <li style="margin-bottom: 10px;">The ${ree.roleTitle}, after execution and registration of this Release Deed, shall have 100% ownership, rights, title and interest including the benefits and privileges appurtenant to the said Flat and will hereinafter be entitled to sell, alienate, transfer, assign, gift, mortgage, pledge and dispose of the said Flat in any manner whatsoever and the ${rel.roleTitle} shall have No Objection thereto.</li>

        <li style="margin-bottom: 10px;">The ${rel.roleTitle} ${rel.doDoes} hereby state, declare and confirm, for ${rel.refl} and for the persons claiming under ${rel.obj}, that ${rel.subj} ${rel.hasHave} not in the past sold, transferred or assigned ${rel.poss} respective share, rights, title, benefits etc. in favour of any person/s and shall not henceforth, in future, raise any claim, dispute or demand over ${rel.poss} respective share in the said Flat or any part thereof or the benefits and privileges arising therefrom and shall indemnify and keep indemnified the ${ree.roleTitle} in respect thereof, absolutely and forever.</li>

        <li style="margin-bottom: 10px;">The ${rel.roleTitle} ${rel.doDoes} hereby covenant with the ${ree.roleTitle} that ${rel.subj} ${rel.hasHave} not done any act, deed, matter or thing whereby ${rel.subj} ${rel.isAre} prevented from releasing and assuring ${rel.poss} respective share and rights in the said Flat unto the ${ree.roleTitle}.</li>

        <li style="margin-bottom: 10px;">Henceforth the ${ree.roleTitle} shall ${ree.aloneWord} be entitled to receive, realise, appropriate and consume the entire privileges and benefits that shall be available from the said Flat and shall further be entitled to deal with the same in the manner ${ree.subj} ${ree.deem} fit and proper.</li>

        <li style="margin-bottom: 10px;">The ${ree.roleTitle} shall be entitled to use, occupy, enjoy and deal with the said Flat and receive the privileges and benefits therefrom from time to time and the ${rel.roleTitle} shall not be liable in any manner whatsoever in respect thereof.</li>

        <li style="margin-bottom: 10px;">The ${rel.roleTitle} ${rel.doDoes} hereby agree and undertake to sign, execute, file and submit all the requisite documents, papers, deeds, instruments, etc. for more perfectly transferring ${rel.poss} respective undivided share, right, title and interest etc. in the said Flat and benefits thereof in favour of the ${ree.roleTitle} and to give proper effect to the intentions of this Deed.</li>

        <li style="margin-bottom: 10px;">The ${rel.roleTitle} and every person having or lawfully or equitably claiming any estate, right, title or interest in the said Flat under or in trust for the ${rel.roleTitle} shall and will from time to time and at all times hereafter, at the request and cost of the ${ree.roleTitle}, execute or do or cause to be executed and done all such assurances, acts, deeds, matters and things whatsoever as may be reasonably required for further and more perfectly and effectually assuring the said Flat and every part thereof unto the ${ree.roleTitle}.</li>

        <li style="margin-bottom: 10px;">The ${rel.roleTitle} ${rel.covenant} and ${rel.undertake} to execute any further documents that may be necessary for more perfectly transferring the title in favour of the ${ree.roleTitle} herein in respect of the said Flat at the cost of the ${ree.roleTitle}.</li>

        <li style="margin-bottom: 10px;">The ${rel.roleTitle} shall hereafter have no right, title, interest, claim or demand of any nature whatsoever in respect of the said Flat, and the ${ree.roleTitle} shall henceforth hold, possess and enjoy the said Flat ${ree.isPlural ? "jointly" : "solely"}, absolutely and forever, together with all rights, title and interest appurtenant thereto.</li>
      </ol>

      <h3 style="text-align: center; text-decoration: underline; margin: 24px 0 12px 0;">THE SCHEDULE OF FLAT ABOVE REFERRED TO</h3>
      <p><strong>${scheduleShare}</strong> Undivided share in respect of <strong>${fullPropertyAddress}</strong>.</p>

      <p style="margin-top: 24px;"><strong>IN WITNESS WHEREOF</strong> the parties hereto have hereunto set and subscribed their respective hands the day and year first hereinabove written.</p>

      <table style="width: 100%; margin-top: 28px; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; vertical-align: top; padding-right: 16px;">
            <p style="margin: 0;"><strong>SIGNED AND DELIVERED</strong></p>
            <p style="margin: 4px 0;">By the within named <strong>“${rel.roleUpper}”</strong></p>
            ${releasorSignatures}
          </td>
          <td style="width: 50%; vertical-align: top; padding-left: 16px;">
            <p style="margin: 0;"><strong>SIGNED AND DELIVERED</strong></p>
            <p style="margin: 4px 0;">By the within named <strong>“${ree.roleUpper}”</strong></p>
            ${releaseeSignatures}
          </td>
        </tr>
      </table>

      <div style="margin-top: 32px;">
        <p><strong>In the presence of…</strong></p>
        <p style="margin-top: 20px;">1. ____________________________________</p>
        <p style="margin-top: 20px;">2. ____________________________________</p>
      </div>
    </div>
  `;
};
