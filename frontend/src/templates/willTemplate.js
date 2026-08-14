export const willTemplate = (data) => {
  const {
    testators,
    testatorsAddress,
    purchasers,
    purchasersAddress,
    propertyAddress,
    executionDate,
  } = data;

  // ==========================================
  // HELPER FUNCTIONS FOR GRAMMAR LOGIC
  // ==========================================

  // Joins arrays using proper commas and a final "&"
  const joinWithAmpersand = (items) => {
    if (!items || items.length === 0) return "";
    if (items.length === 1) return items[0];
    if (items.length === 2) return items.join(" & ");
    return items.slice(0, -1).join(", ") + " & " + items[items.length - 1];
  };

  // Determines the correct "adult" phrasing based on count
  const getAdultText = (count) => {
    if (count === 1) return "an adult";
    if (count === 2) return "both adults";
    return "all adults";
  };

  // Determines plural/singular for inhabitant
  const getInhabitantText = (count) => {
    return count > 1 ? "Indian inhabitants" : "Indian inhabitant";
  };

  // ==========================================
  // EXECUTION DATE FORMATTER
  // ==========================================
  const dateObj = new Date(executionDate);
  const dayNum = dateObj.getDate();
  const monthName = dateObj.toLocaleString("en-US", { month: "long" });
  const yearNum = dateObj.getFullYear();

  const getOrdinalSuffix = (n) => {
    if (n > 3 && n < 21) return "th";
    switch (n % 10) {
      case 1:
        return "st";
      case 2:
        return "nd";
      case 3:
        return "rd";
      default:
        return "th";
    }
  };
  const formattedDay = `${dayNum}${getOrdinalSuffix(dayNum)}`;

  // ==========================================
  // TESTATOR LOGIC
  // ==========================================
  const tCount = testators ? testators.length : 0;
  const isPluralTestator = tCount > 1;
  const tSubject = isPluralTestator ? "We" : "I";
  const tPossessive = isPluralTestator ? "our" : "my";
  const tAmAre = isPluralTestator ? "are" : "am";

  const tAdultText = getAdultText(tCount);
  const tInhabitantText = getInhabitantText(tCount);

  let testatorsIntro = "";
  let testatorsSignatures = "";

  if (tCount > 0) {
    const formattedTestators = testators.map((t, idx) => {
      // Add 1) 2) only if plural
      const prefix = isPluralTestator ? `${idx + 1}) ` : "";
      const panText =
        t.panCard && t.panCard.trim() !== ""
          ? `, (PAN NO. <strong>${t.panCard.toUpperCase()}</strong>)`
          : "";
      return `${prefix}<strong>${t.title} ${t.fullName}</strong> aged <strong>${t.age}</strong> years${panText}`;
    });
    testatorsIntro = joinWithAmpersand(formattedTestators);

    testatorsSignatures = testators
      .map((t) => `<strong>${t.title} ${t.fullName}</strong>`)
      .join("<br><br><br>");
  }

  // ==========================================
  // PURCHASER LOGIC
  // ==========================================
  const pCount = purchasers ? purchasers.length : 0;
  const isPlural = pCount > 1;
  const adultText = getAdultText(pCount);
  const inhabitantText = getInhabitantText(pCount);

  let possessive = "their";
  if (!isPlural && pCount === 1) {
    const title = purchasers[0].title?.toLowerCase().trim() || "";
    if (["mr.", "shri", "mr", "shri."].includes(title)) {
      possessive = "his";
    } else if (["mrs.", "smt.", "miss", "mrs", "smt"].includes(title)) {
      possessive = "her";
    } else {
      possessive = "his/her";
    }
  }

  let purchasersFull = "";
  let purchasersNames = "";

  if (pCount > 0) {
    const formattedPurchasersFull = purchasers.map((p, index) => {
      // Add 1) 2) only if plural
      const prefix = isPlural ? `${index + 1}) ` : "";
      return `${prefix}<strong>${p.title} ${p.fullName}</strong>, aged <strong>${p.age}</strong> years`;
    });
    purchasersFull = joinWithAmpersand(formattedPurchasersFull);

    const formattedPurchasersNames = purchasers.map(
      (p) => `<strong>${p.title} ${p.fullName}</strong>`,
    );
    purchasersNames = joinWithAmpersand(formattedPurchasersNames);
  }

  // ==========================================
  // STYLES (Cambria 12pt everywhere)
  // ==========================================
  const pStyle =
    "font-family: Cambria, serif; font-size: 12pt; text-align: justify; line-height: 1.8; margin-bottom: 12pt; color: #000000;";
  const liStyle =
    "text-align: justify; margin-bottom: 12pt; padding-left: 10px;";

  // ==========================================
  // HTML TEMPLATE OUTPUT
  // ==========================================
  return `
    <p align="center" style="font-family: Cambria, serif; font-size: 12pt; text-align: center; margin-bottom: 20pt; color: #000000;">
        <strong><u>WILL</u></strong>
    </p>
    
    <p align="justify" style="${pStyle}">
        ${testatorsIntro}, ${tAdultText}, ${tInhabitantText}, resident at <strong>${testatorsAddress}</strong>, do hereby make this ${tPossessive} last WILL and testament as under.
    </p>
    
    <p align="justify" style="${pStyle}">
        ${tSubject} have not made any WILL or other testamentary document, but if any made, ${tSubject} hereby revoke all previous WILLS and codicils if any, and declare that, this is to be ${tPossessive} First and last WILL and Testament in respect of Residential Flat situated at <strong>${propertyAddress}</strong> (hereinafter referred the “Said Flat”).
    </p>
    
    <ol style="font-family: Cambria, serif; font-size: 12pt; line-height: 1.8; color: #000000; padding-left: 24pt;">
        <li style="${liStyle}">
            ${tSubject} have sold to ${purchasersFull}, ${adultText}, ${inhabitantText}, Resident at <strong>${purchasersAddress}</strong>, and ${tSubject} have received full consideration by Cheque/Cash, and ${tSubject} have executed necessary documents free of ${tPossessive} WILL to transfer the said Flat and Sale Deed before Notarized & registered General Power Of Attorney in favour of ${purchasersFull}, ${adultText}, ${inhabitantText}, Resident at <strong>${purchasersAddress}</strong>,
        </li>

        <li style="${liStyle}">
            After ${tPossessive} death Bequeath ${tPossessive} above mentioned Flat property in favour of ${purchasersNames}, for ${possessive} life time or ${possessive} legal heirs. After ${tPossessive} death, ${tPossessive} other legal heirs shall not raise any type of objection to transfer the said Flat to the name of ${purchasersNames}.
        </li>

        <li style="${liStyle}">
            ${tSubject} have made this WILL out of ${tPossessive} free will and consent and while ${tSubject} ${tAmAre} in sound mind, health and in good understanding and in the presence of witnesses thereof ${tSubject} have put ${tPossessive} signatures hereunder in the presence of witnesses this <strong>${formattedDay}</strong> day of <strong>${monthName}, ${yearNum}</strong>.
        </li>
    </ol>
    
    <br>
    
    <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; color: #000000;">
        Signed by within named Testator(s)<br><br><br>
        ${testatorsSignatures}
    </p>
    
    <br>
    
    <p align="left" style="font-family: Cambria, serif; font-size: 12pt; text-align: left; color: #000000;">
        In the presence of witnesses<br><br><br>
        1. Mr. _______________________________________________<br><br><br>
        2. Mr. _______________________________________________
    </p>
  `;
};
