// src/templates/Cidco125Templates.js
// Complete 100% Inline-Styled CIDCO 12.5% Scheme Marathi Templates (Forms A, B, C, D, E, F, P)
// Synced with Common Address (2+ Sellers/Purchasers) & MS Word (.doc) / A4 Print

const FONT = "'Noto Serif Devanagari', 'Mangal', 'Kokila', serif";

const wrapSheet = (content, stampMargin = false) => `
  <div style="font-family:${FONT}; font-size:12.5pt; line-height:1.6; color:#000000; background:#ffffff; padding:${stampMargin ? "240px 24px 24px 24px" : "20px 24px 24px 24px"}; max-width:210mm; margin:0 auto;">
    ${content}
  </div>
`;

const val = (v, fallback = "....................") =>
  v && String(v).trim() !== ""
    ? `<strong>${String(v).trim()}</strong>`
    : fallback;

const getGrammar = (count) => {
  const plural = count > 1;
  return {
    me: plural ? "आम्ही" : "मी",
    myM: plural ? "आमचा" : "माझा",
    myF: plural ? "आमची" : "माझी",
    toMe: plural ? "आम्हांला" : "मला",
    byMe: plural ? "आमच्याकडून" : "माझ्याकडून",
    inMyName: plural ? "आमच्या नावे" : "माझ्या नावे",
    ownCost: plural ? "आमच्या स्वतःच्या खर्चाने" : "माझ्या स्वतःच्या खर्चाने",
    am: plural ? "आहोत" : "आहे",
    willDo: plural ? "करू" : "करीन",
    accept: plural ? "स्वीकारीत आहोत" : "स्वीकारीत आहे",
    agree: plural ? "कबूल करीत आहोत" : "कबूल करीत आहे",
    yours: plural ? "आपले विश्वासू" : "आपला विश्वासू",
    sign: plural ? "सह्या" : "सही",
  };
};

const formatPartyNames = (list) => {
  const valid = (list || []).filter((p) => p.name && p.name.trim());
  if (!valid.length) return "........................................";
  return valid
    .map((p) => `<strong>${p.prefix || "श्री."} ${p.name.trim()}</strong>`)
    .join(", ");
};

// Smart address builder: avoids empty "पो. ...., ता. ...." when Common Address is used
const formatAddressParts = (addr, post, taluka, district) => {
  const parts = [];
  if (addr && addr.trim()) parts.push(`रा. <strong>${addr.trim()}</strong>`);
  if (post && post.trim()) parts.push(`पो. <strong>${post.trim()}</strong>`);
  if (taluka && taluka.trim())
    parts.push(`ता. <strong>${taluka.trim()}</strong>`);
  if (district && district.trim() && (post?.trim() || taluka?.trim())) {
    parts.push(`जि. <strong>${district.trim()}</strong>`);
  }
  return parts.length > 0 ? parts.join(", ") : "रा. ....................";
};

const formatPlainAddress = (addr, post, taluka, district) => {
  const parts = [addr, post, taluka, post || taluka ? district : ""].filter(
    (x) => x && x.trim(),
  );
  return parts.join(", ");
};

const unitWord = (d, form = "base") => {
  const unit = d.propertyUnitType || "भूखंड";
  if (form === "base") return unit;
  if (form === "of")
    return unit === "सदनिका"
      ? "सदनिकेचे"
      : unit === "दुकान"
        ? "दुकानाचे"
        : "भूखंडाचे";
  if (form === "ofF")
    return unit === "सदनिका"
      ? "सदनिकेच्या"
      : unit === "दुकान"
        ? "दुकानाच्या"
        : "भूखंडाच्या";
  if (form === "with")
    return unit === "सदनिका"
      ? "सदनिकेशी"
      : unit === "दुकान"
        ? "दुकानाशी"
        : "भूखंडाशी";
  if (form === "toTransfer")
    return unit === "सदनिका"
      ? "हस्तांतरित करावयाची आहे"
      : unit === "दुकान"
        ? "हस्तांतरित करावयाचे आहे"
        : "हस्तांतरित करावयाचा आहे";
  return unit;
};

const thStyle =
  "border:1px solid #000000; padding:6px 6px; text-align:center; font-weight:bold; vertical-align:middle; font-size:11pt;";
const tdStyle =
  "border:1px solid #000000; padding:6px 6px; text-align:center; vertical-align:top; font-size:11pt;";

// ============================================================================
// 1. प्रपत्र - अ (FORM A — Transfer Application)
// ============================================================================
export const cidcoFormATemplate = (d) => {
  const g = getGrammar((d.transferors || []).length);
  const transferorNames = formatPartyNames(d.transferors);
  const transfereeNames = formatPartyNames(d.transferees);
  const firstTransferee = (d.transferees && d.transferees[0]) || {};
  const isEntity =
    d.transfereeEntityType && d.transfereeEntityType !== "individual";

  const applicantSlots = [0, 1, 2, 3]
    .map((i) => {
      const p = (d.transferors || [])[i];
      const num = ["१", "२", "३", "४"][i];
      const text =
        p && p.name ? `<strong>${p.prefix || "श्री."} ${p.name}</strong>` : "";
      return `<div style="margin-bottom:2px;">${num}. ${text}</div>`;
    })
    .join("");

  const html = `
    <!-- HEADER -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:10px;">
      <tr>
        <td width="25%" valign="bottom" style="border:none; text-align:left; font-weight:bold;">प्रति,</td>
        <td width="50%" align="center" valign="top" style="border:none; text-align:center;">
          <div style="font-size:15pt; font-weight:bold; line-height:1.2;">सिडको</div>
          <div style="font-size:10pt; margin-bottom:4px;">शहरांचे शिल्पकार</div>
          <div style="font-size:11.5pt; font-weight:bold;">- अर्जाचा नमुना -</div>
          <div style="font-size:15pt; font-weight:bold;">प्रपत्र - अ</div>
        </td>
        <td width="25%" align="right" valign="top" style="border:none; text-align:right; font-size:11.5pt;">
          <strong>अर्ज क्रमांक :</strong> ${val(d.applicationNo, "ब")}
        </td>
      </tr>
    </table>

    <!-- TO ADDRESS -->
    <p style="margin:0 0 12px 24px; text-align:left; line-height:1.5;">
      <strong>शहर व औद्योगिक विकास महामंडळ, महाराष्ट्र मर्यादित</strong><br/>
      <strong>व्यवस्थापक (शहर सेवा)</strong><br/>
      सिडको भवन, पहिला मजला,<br/>
      वसाहत विभाग, सीबीडी बेलापूर,<br/>
      नवी मुंबई ४०० ६१४.
    </p>

    <!-- SUBJECT -->
    <p style="margin:0 0 10px 0; text-align:justify;">
      <strong>विषय -</strong> ${val(d.schemeType)} प्रमाणे वाटप करण्यात आलेल्या भूखंडाच्या / त्यावर बांधण्यात आलेल्या इमारतीमधील सदनिका व दुकाने यांच्या हस्तांतरणास परवानगी मिळणेबाबत.
    </p>

    <!-- APPLICANTS -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:10px;">
      <tr>
        <td width="85" valign="top" style="border:none; font-weight:bold;">अर्जदार :</td>
        <td valign="top" style="border:none;">${applicantSlots}</td>
      </tr>
    </table>

    <p style="margin:0 0 8px 0;"><strong>महोदय,</strong></p>

    <p style="margin:0 0 10px 0; text-align:justify; text-indent:30px;">
      ${g.myF} जमीन नवी मुंबई प्रकल्पासाठी संपादित करण्यात आलेली असल्यामुळे, शासनाने घेतलेल्या निर्णयानुसार ${g.toMe} सिडकोने ${val(d.schemeType)} प्रमाणे खालील नमूद केलेल्या तपशिलानुसार भूखंडाचे वाटप केले आहे. या भूखंडाच्या बाबतीत सिडकोबरोबर दिनांक ${val(d.leaseDate)} रोजी आवश्यक तो ${val(d.deedType)} करण्यात आला आहे. त्याचा तपशील खालीलप्रमाणे आहे.
    </p>

    <!-- TABLE 1: PLOT DETAILS -->
    <table width="100%" border="1" cellspacing="0" cellpadding="6" style="width:100%; border-collapse:collapse; border:1px solid #000000; margin:10px 0 14px 0;">
      <tr>
        <th width="18%" style="${thStyle}">भूखंड वाटपाचे ठिकाण</th>
        <th width="14%" style="${thStyle}">भूखंड क्रमांक</th>
        <th width="12%" style="${thStyle}">सेक्टर</th>
        <th width="14%" style="${thStyle}">क्षेत्र चौ.मी.</th>
        <th width="42%" style="${thStyle}">ज्या व्यक्तीस भूखंडाचे वाटप करण्यात आले आहे त्या सर्व व्यक्तींची नावे</th>
      </tr>
      <tr>
        <td style="${tdStyle}">${val(d.nodeOrVillage, "&nbsp;")}</td>
        <td style="${tdStyle}">${val(d.plotNo, "&nbsp;")}</td>
        <td style="${tdStyle}">${val(d.sector, "&nbsp;")}</td>
        <td style="${tdStyle}">${val(d.plotArea, "&nbsp;")}</td>
        <td style="${tdStyle} text-align:left;">${transferorNames}</td>
      </tr>
    </table>

    <!-- MARGIN CALLOUT 1 -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:10px;">
      <tr>
        <td width="22%" valign="top" style="border:none; border-right:1px solid #000000; padding-right:8px; font-size:10.5pt; font-weight:bold; line-height:1.35;">
          भूखंडाचे हस्तांतरणास लागू
        </td>
        <td width="78%" valign="top" style="border:none; padding-left:10px; text-align:justify;">
          उपरोक्त भूखंडावर ${val(d.constructionStatus)}.
          ${
            d.transferCategory === "plot"
              ? `सदरचा भूखंड ${g.me} ${transfereeNames} यांना कायमस्वरूपी सिडकोच्या सर्व अटी व शर्तीस अधीन ठेवून हस्तांतरित करू इच्छितो.`
              : `सदरचा भूखंड मी / आम्ही श्री. ........................ यांना कायमस्वरूपी सिडकोच्या सर्व अटी व शर्तीस अधीन ठेवून हस्तांतरित करू इच्छितो.`
          }
        </td>
      </tr>
    </table>

    <!-- MARGIN CALLOUT 2 -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:14px;">
      <tr>
        <td width="22%" valign="top" style="border:none; border-right:1px solid #000000; padding-right:8px; font-size:10.5pt; font-weight:bold; line-height:1.35;">
          कुटुंबसदस्य अथवा रक्तसंबंधीचे हस्तांतरणास लागू
        </td>
        <td width="78%" valign="top" style="border:none; padding-left:10px; text-align:justify;">
          ${
            d.transferCategory === "bloodRelative"
              ? `सदर भूखंड ${g.me} ${g.myM} ${val(d.bloodRelation)} ${transfereeNames} यांस त्यांच्यावरील प्रेमाखातर विनामोबदला सिडकोच्या सर्व अटी व शर्तीस अधीन ठेवून कायमस्वरूपी हस्तांतरित करू इच्छितो.`
              : `सदर भूखंड मी / आम्ही माझा / आमचा .................. (नाते लिहावे) श्री. ........................ यांस त्यांच्यावरील प्रेमाखातर विनामोबदला सिडकोच्या सर्व अटी व शर्तीस अधीन ठेवून कायमस्वरूपी हस्तांतरित करू इच्छितो.`
          }
        </td>
      </tr>
    </table>

    <!-- PAGE BREAK FOR PAGE 2 -->
    <div style="page-break-before:always;"></div>

    <!-- MARGIN CALLOUT 3 -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:10px;">
      <tr>
        <td width="22%" valign="top" style="border:none; border-right:1px solid #000000; padding-right:8px; font-size:10.5pt; font-weight:bold; line-height:1.35;">
          सदनिकेचे किंवा दुकानाचे हस्तांतरणास लागू
        </td>
        <td width="78%" valign="top" style="border:none; padding-left:10px; text-align:justify;">
          ${
            d.transferCategory === "flatOrShop"
              ? `उपरोक्त भूखंडावर बांधकाम केलेले असून यासोबत जोडलेल्या नकाशावर दर्शविलेल्या केवळ ${unitWord(d, "of")} ${g.me} ${transfereeNames} यांना कायमस्वरूपी सिडकोच्या सर्व अटी व शर्तीस अधीन ठेवून हस्तांतरित करू इच्छितो. या ${unitWord(d, "ofF")} तपशील खाली नमूद केल्याप्रमाणे आहे.`
              : `उपरोक्त भूखंडावर बांधकाम केलेले असून यासोबत जोडलेल्या नकाशावर दर्शविलेल्या केवळ सदनिकेचे / दुकानाचे मी / आम्ही श्री. ........................ यांना कायमस्वरूपी सिडकोच्या सर्व अटी व शर्तीस अधीन ठेवून हस्तांतरित करू इच्छितो. या सदनिकेचा / दुकानाचा तपशील खाली नमूद केल्याप्रमाणे आहे.`
          }
        </td>
      </tr>
    </table>

    <!-- TABLE 2: FLAT / SHOP DETAILS -->
    <table width="100%" border="1" cellspacing="0" cellpadding="5" style="width:100%; border-collapse:collapse; border:1px solid #000000; margin:10px 0 14px 0;">
      <tr>
        <th style="${thStyle}">स्थळ</th>
        <th style="${thStyle}">सेक्टर</th>
        <th style="${thStyle}">भूखंड क्रमांक</th>
        <th style="${thStyle}">महानगरपालिकेचा / ग्रामपंचायतीचा इमारत क्रमांक</th>
        <th style="${thStyle}">सदनिका क्रमांक / दुकान क्रमांक</th>
        <th style="${thStyle}">सदनिकेचे / दुकानाचे चटई क्षेत्र चौ.मी.</th>
        <th style="${thStyle}">सदनिकेच्या / दुकानाच्या चतुःसीमा</th>
      </tr>
      <tr>
        <td style="${tdStyle}">${d.transferCategory === "flatOrShop" ? val(d.nodeOrVillage, "&nbsp;") : "&nbsp;"}</td>
        <td style="${tdStyle}">${d.transferCategory === "flatOrShop" ? val(d.sector, "&nbsp;") : "&nbsp;"}</td>
        <td style="${tdStyle}">${d.transferCategory === "flatOrShop" ? val(d.plotNo, "&nbsp;") : "&nbsp;"}</td>
        <td style="${tdStyle}">${d.transferCategory === "flatOrShop" ? val(d.buildingNo, "-") : "&nbsp;"}</td>
        <td style="${tdStyle}">${d.transferCategory === "flatOrShop" ? val(d.unitNo, "&nbsp;") : "&nbsp;"}</td>
        <td style="${tdStyle}">${d.transferCategory === "flatOrShop" ? val(d.carpetArea, "&nbsp;") : "&nbsp;"}</td>
        <td style="${tdStyle} text-align:left;">${d.transferCategory === "flatOrShop" ? val(d.boundaries, "-") : "&nbsp;"}</td>
      </tr>
    </table>

    <!-- MARGIN CALLOUT 4 -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:10px;">
      <tr>
        <td width="22%" valign="top" style="border:none; border-right:1px solid #000000; padding-right:8px; font-size:10.5pt; font-weight:bold; line-height:1.35;">
          यापैकी लागू असेल ते ठेवावे
        </td>
        <td width="78%" valign="top" style="border:none; padding-left:10px; text-align:justify;">
          <p style="margin:0 0 8px 0; text-indent:24px;">
            ${unitWord(d, "ofF")} हस्तांतरणाचा दस्तऐवज आम्ही आपसामध्ये आमच्या खर्चाने करू व दस्तऐवजाची एक प्रत व दुय्यम निबंधक यांचेकडे दस्तऐवज नोंदणी केल्याच्या पावतीची प्रत आपणाकडे सादर ${g.willDo}.
          </p>
          <p style="margin:0 0 8px 0; text-indent:24px;">
            नगर नियोजन अधिकाऱ्यांनी उपरोक्त भूखंडामध्ये बांधकाम करण्यास जी परवानगी दिली आहे, त्या परवानगीची सत्यप्रत तसेच मंजूर करण्यात आलेल्या नकाशाची प्रत व कोणती सदनिका किंवा दुकान हस्तांतरित करावयाचे आहे ते दर्शविणारा नकाशा यासोबत जोडला आहे.
          </p>
          <p style="margin:0; text-indent:24px;">
            उपरोक्त ${unitWord(d, "base")} ${transfereeNames}, रा. ${val(firstTransferee.currentAddress)} यांना ${unitWord(d, "toTransfer")}. सदरचा ${unitWord(d, "base")} आपल्या नावे सिडकोच्या सर्व अटी आणि शर्तीस अधीन राहून हस्तांतरित करून घ्यावयास ते कबूल असल्याबाबतचे त्यांचे अनुमतीपत्र तथा हमीपत्र यासोबत जोडले आहे. तसेच प्रपत्र ब, क व ड मधील नमुन्यांतील अनुमतीपत्र तथा हमीपत्र, घोषणापत्र तथा हमीपत्र व प्रतिज्ञापत्र तथा हमीपत्र जोडले आहे.
          </p>
        </td>
      </tr>
    </table>

    <!-- MARGIN CALLOUT 5 -->
    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:12px;">
      <tr>
        <td width="22%" valign="top" style="border:none; border-right:1px solid #000000; padding-right:8px; font-size:10.5pt; font-weight:bold; line-height:1.35;">
          फक्त गृहनिर्माण संस्था / कंपनी / भागीदारी संस्था / विश्वस्त संस्था व इतर संस्था असेल तरच भरावे.
        </td>
        <td width="78%" valign="top" style="border:none; padding-left:10px; text-align:justify;">
          <p style="margin:0 0 8px 0; text-indent:24px;">
            उपरोक्त ${unitWord(d, "base")} हस्तांतरित करून घेणारी ही सहकारी गृहनिर्माण संस्था / कंपनी / भागीदारी संस्था / विश्वस्त संस्था किंवा इतर संस्था ${isEntity ? `(${val(d.entityName)})` : ""} ही नोंदणीकृत असून तिच्या नोंदणीच्या प्रमाणपत्राची प्रत यासोबत जोडली आहे. तसेच उपरोक्त सहकारी गृहनिर्माण संस्थेमधील सभासदांची यादी व पोटनियमाची सत्यप्रत, ${unitWord(d, "ofF")} हस्तांतरण करून घेण्यास मान्यता देणाऱ्या ठरावाची प्रत आणि प्रपत्र "फ" मधील नमुन्यातील माहिती यासोबत जोडली आहे.
          </p>
          <p style="margin:0; text-indent:24px;">
            उपरोक्त सहकारी गृहनिर्माण संस्था ही संकल्पित असून त्यामधील सभासदांची यादी / ${unitWord(d, "ofF")} हस्तांतरण करून घेण्यास मान्यता देणारी प्रपत्र इ मधील नमुन्यांतील अनुमती यासोबत जोडली आहे. तसेच "फ" मधील नमुन्यातील प्रत्येक सभासदाची माहितीही जोडली आहे. सिडकोबरोबर सदर भूखंडाच्या बाबतीत केलेल्या ${val(d.deedType)} ची मूळप्रत यासोबत जोडली आहे. आम्ही योग्य त्या दराने हस्तांतरण शुल्क सिडकोस भरावयास कबूल असून, आपणाकडून रक्कम कळविताच ती आम्ही डिमांड ड्राफ्टने भरू.
          </p>
        </td>
      </tr>
    </table>

    <p style="margin:10px 0 16px 0; text-align:justify; text-indent:30px;">
      तरी आपणांस विनंती करतो की, वर नमूद केलेल्या तपशिलाप्रमाणे ${unitWord(d, "of")} हस्तांतरण करण्यास आपणाकडून परवानगी मिळावी.
    </p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-top:20px;">
      <tr>
        <td width="55%" valign="bottom" style="border:none;">
          <strong>दिनांक :</strong> ${val(d.executionDate)}<br/>
          <strong>स्थळ :</strong> ${val(d.executionPlace)}
        </td>
        <td width="45%" align="center" valign="bottom" style="border:none; text-align:center;">
          कळावे.<br/>
          <strong>${g.yours},</strong><br/><br/><br/>
          <strong>${g.sign}</strong>
        </td>
      </tr>
    </table>
  `;

  return wrapSheet(html, false);
};

// ============================================================================
// 2. प्रपत्र - ब (FORM B — Transferee Undertaking on ₹100 Stamp Paper)
// ============================================================================
export const cidcoFormBTemplate = (d) => {
  const transferees = d.transferees || [];
  const g = getGrammar(transferees.length);
  const transferorNames = formatPartyNames(d.transferors);

  // If 2+ transferees share the same address, list names cleanly and place the shared address once
  let transfereeIntro = "";
  if (transferees.length >= 2) {
    const namesAndAges = transferees
      .map(
        (t) =>
          `<strong>${t.prefix || "श्री."} ${t.name || "...................."}</strong> (वय ${val(t.age, "....")} वर्षे, व्यवसाय ${val(t.occupation, "............")})`,
      )
      .join(" व ");
    const sharedAddr = formatAddressParts(
      transferees[0]?.currentAddress,
      transferees[0]?.post,
      transferees[0]?.taluka,
      transferees[0]?.district,
    );
    transfereeIntro = `${namesAndAges}, सर्व भारतीय रहिवासी, ${sharedAddr}`;
  } else {
    const t = transferees[0] || {};
    const addr = formatAddressParts(
      t.currentAddress,
      t.post,
      t.taluka,
      t.district,
    );
    transfereeIntro = `<strong>${t.prefix || "श्री."} ${t.name || "...................."}</strong>, ${addr}, भारतीय रहिवासी, वय ${val(t.age, "....")} वर्षे, व्यवसाय ${val(t.occupation, "............")}`;
  }

  const html = `
    <p align="center" style="text-align:center; font-size:15pt; font-weight:bold; margin:0 0 2px 0;">प्रपत्र - ब</p>
    <p align="center" style="text-align:center; font-size:11.5pt; font-weight:bold; margin:0 0 4px 0;">(रु. १००/- च्या मुद्रांकावर)</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; margin:0 0 2px 0;">शहर व औद्योगिक विकास महामंडळ, महाराष्ट्र मर्यादित</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; margin:0 0 2px 0;">अनुमतीपत्र तथा हमीपत्र</p>
    <p align="center" style="text-align:center; font-size:11.5pt; margin:0 0 12px 0;">(हस्तांतरण करून घेणाऱ्याने द्यावयाचे)</p>

    <p style="margin:0 0 10px 0; text-align:justify; text-indent:30px;">
      ${g.me} ${transfereeIntro}, आज दिनांक ${val(d.executionDay, "....")} माहे ${val(d.executionMonth, "..........")} सन ${val(d.executionYear, "२०२६")} रोजी सत्यप्रतिज्ञेवर गांभीर्यपूर्वक घोषित करतो की,
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>१)</strong> शहर व औद्योगिक विकास महामंडळ, महाराष्ट्र मर्यादित (ज्याचा यापुढे संक्षेपाने "सिडको" असा निर्देश करण्यात आला आहे.) यांनी ${transferorNames} यांना ${val(d.schemeType)} नुसार ${val(d.nodeOrVillage)} येथे सेक्टर ${val(d.sector)} मध्ये भूखंड क्रमांक ${val(d.plotNo)} (क्षेत्र ${val(d.plotArea)} चौ.मी.) भाडेपट्ट्याने देण्याचे कबूल केले आहे किंवा भाडेपट्ट्याने दिलेला आहे. सदरच्या भाडेपट्ट्याने दिलेल्या भूखंडाचा भाडेपट्टा दिनांक ${val(d.leaseDate)} पासून ६० वर्षांच्या कालावधीपर्यंत वैध आहे.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>२)</strong> वर वर्णन केलेला ${unitWord(d, "base")} ज्यांना हा भूखंड सिडकोने वाटप केला आहे, त्यांनी ${g.inMyName} हस्तांतरित करण्यास संमती दिली आहे आणि त्यानुसार ${g.me} सिडकोच्या भूखंड वाटपाच्या सर्व अटी आणि शर्तीस अधीन राहून या ${unitWord(d, "of")} हस्तांतरण स्वीकारण्यास याद्वारे संमती देत ${g.am}.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>३)</strong> सिडकोने उपरोक्त मूळ भाडेपट्टेदाराच्या नावे दिलेल्या किंवा द्यावयाच्या भूखंडाच्या भाडेपट्ट्याच्या सर्व अटी व शर्ती ${g.me} समजावून घेतल्या आहेत आणि त्या सर्व अटी व शर्तीचे पालन करण्याचे ${g.me} याद्वारे विनाशर्त ${g.agree}.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>४)</strong> ${g.toMe} हेही माहीत आहे की, सिडकोची लेखी परवानगी प्राप्त केल्याशिवाय उपरोक्त ${unitWord(d, "base")} व त्यामध्ये असलेले अधिकार व हक्क पूर्णतः किंवा अंशतः कोणासही हस्तांतरित करण्याचा / विकण्याचा, गहाण ठेवण्याचा, पोटभाड्याने देण्याचा किंवा अन्य प्रकारे हस्तांतरित करण्याचा किंवा जागेचा ताबा देण्याचा किंवा भूखंड सोडून देण्याचा किंवा वापरासाठी देण्याचा ${g.toMe} हक्क व अधिकार नाही.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>५)</strong> सिडकोने ज्यांना उपरोक्त भूखंडाचे वाटप केले आहे, त्यांनी सदर भूखंडावर अनधिकृतपणे बांधकाम केले असल्यास ते ${g.ownCost} काढून टाकण्याची जबाबदारी व दायित्व ${g.me} ${g.accept} व हे अनधिकृत बांधकाम काढून टाकण्याची हमी देत ${g.am}.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>६)</strong> ${g.me} याद्वारे प्रतिज्ञेवर असे सांगतो की, ${unitWord(d, "ofF")} हस्तांतरणासाठी केलेल्या अर्जावर भाडेपट्टेदाराने यथोचितरीत्या आपली स्वाक्षरी / आपल्या स्वाक्षऱ्या केल्या आहेत. मूळ करारपत्रावरील सही आणि हस्तांतरणासाठी केलेल्या अर्जावरील सही यामध्ये कोणतीही विसंगती दिसून येत असेल तर, त्या विसंगतीस ${g.me} पूर्णपणे जबाबदार राहू आणि अशा अर्जाच्या आधारे हस्तांतरण केल्यास सिडकोला उत्तरदायी किंवा जबाबदार धरणार नाही. ${g.me} सिडकोला अशी हमी देतो की, सदर भूखंड ${g.inMyName} हस्तांतरित केल्यास त्यामुळे सिडकोला कोणतेही नुकसान किंवा हानी झाल्यास त्याची क्षतीपूर्ती / परिपूर्ती ${g.me} करू. ही क्षतीपूर्ती / परिपूर्ती ठरविण्याचा अधिकार सिडकोस आहे याची ${g.toMe} जाणीव आहे.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>७)</strong> आमची ${d.transfereeEntityType === "registeredSociety" || d.transfereeEntityType === "proposedSociety" ? val(d.entityName) : ".............................."} या नावाची नोंदणीकृत / संकल्पित गृहनिर्माण संस्था असून या संस्थेच्या नोंदणीपत्राची प्रत तसेच पोटनियमाची प्रत आणि सभासदांची यादी आम्ही हस्तांतरणाच्या अर्जासोबत जोडली आहे.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>८)</strong> आमची ${["company", "partnership", "trust"].includes(d.transfereeEntityType) ? val(d.entityName) : ".............................."} या नावाची नोंदणीकृत कंपनी / भागीदारी संस्था / विश्वस्त संस्था असून उपरोक्त ${unitWord(d, "base")} आम्ही या संस्थेच्या नावे हस्तांतरित करून घेऊ इच्छितो. या कंपनीच्या / भागीदारी संस्थेच्या / विश्वस्त संस्थेच्या नोंदणीपत्राची प्रत तसेच मेमोरॅन्डम अँड आर्टिकल ऑफ असोसिएशनची प्रत / भागीदारी विलेख (पार्टनरशिप डीड) / विश्वस्त संस्थेच्या डीडची प्रत यासोबत जोडली आहे.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>९)</strong> सदर ${unitWord(d, "ofF")} विक्रीचा व्यवहार ${g.me} ${transferorNames} यांच्या समवेत आपसात केला असून सदर व्यवहारामधील रक्कमेसी सिडकोचा कोणताही संबंध नाही. आम्हा उभयंतामध्ये कोणत्याही प्रकारचा न्यायालयीन वाद उद्भवल्यास व त्यामध्ये सिडकोला पक्षकार केल्यास त्यामुळे होणाऱ्या खर्चाच्या क्षतीपूर्तीची सिडकोला भरपाई करून देण्याची ${g.me} याद्वारे हमी घेतो. सदर भूखंडाबाबत किंवा संपादित जमिनीबद्दल आजतागायत कोणताही दावा कोणत्याही न्यायालयामध्ये दाखल केलेला नाही तसेच भूखंडाच्या हस्तांतरणास मनाई करणारा कोणताही हुकूम कोणत्याही न्यायालयाने, प्राधिकरणाने, शासनाने अथवा अन्य कोणीही दिलेला नाही. हस्तांतरणानंतर तसे आढळल्यास त्या दिवसापासून हे हस्तांतरण मुळापासूनच आपोआप रद्द होईल यास आमची मान्यता आहे व याच अटीवर आम्ही हे हस्तांतरण स्वीकारले आहे.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify;">
      <strong>१०)</strong> ज्या इच्छुक भाडेपट्टाधारकांकडून ${g.me} सदर ${val(d.schemeType)} खाली वाटप केलेला भूखंड घेऊ इच्छितो, त्यांचे नवी मुंबई प्रकल्पासाठी संपादित जमिनीला वाढीव दराने मोबदला देण्याबाबतचे प्रकरण सक्षम न्यायालयात / अधिकाऱ्यांकडे प्रलंबित आहे. या प्रकरणात त्यांस जर मोबदल्याची रक्कम वाढवून मिळाली, तर त्या वाढीव मोबदल्याच्या आधारे सिडकोला या हस्तांतरण करावयाच्या भूखंडाची विहित धोरणाप्रमाणे जी जादा भाडेपट्ट्याची रक्कम द्यावी लागेल, अशी सिडको ठरवील ती जादा रक्कम सिडकोला भरण्याची ${g.me} हमी घेतो.
    </p>

    <p style="margin:0 0 10px 0; text-align:justify;">
      <strong>११)</strong> कोणतीही अट आणि शर्तीचे पालन करण्यास ${g.byMe} कसूर झाल्यास किंवा त्याचा भंग झाल्यास सिडकोला ${g.toMe} उक्त मालमत्तेमधून निष्कासित करण्याचा किंवा भाडेपट्ट्याच्या अटीनुसार कोणतीही कार्यवाही करण्याचा हक्क असेल यास ${g.me} कबुली देतो.
    </p>

    <p style="margin:10px 0 16px 0; text-align:justify; text-indent:30px;">
      हे अनुमतीपत्र तथा हमीपत्र आज दिनांक ${val(d.executionDay, "....")} माहे ${val(d.executionMonth, "..........")} सन ${val(d.executionYear, "२०२६")} रोजी गांभीर्यपूर्वक करून दिले.
    </p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-top:20px;">
      <tr>
        <td width="55%" valign="bottom" style="border:none;">
          <strong>दिनांक :</strong> ${val(d.executionDate)}<br/>
          <strong>स्थळ :</strong> ${val(d.executionPlace)}
        </td>
        <td width="45%" align="center" valign="bottom" style="border:none; text-align:center;">
          <br/><br/>
          <strong>${g.sign}</strong>
        </td>
      </tr>
    </table>

    <div style="margin-top:18px; padding-top:8px; border-top:1px solid #000000; font-size:11pt;">
      <p style="margin:0 0 4px 0; text-align:justify;">
        <strong>महत्त्वाची टीप :- १.</strong> हे घोषणापत्र तथा हमीपत्र केवळ तालुका दंडाधिकारी / उपविभागीय दंडाधिकारी / जिल्हा दंडाधिकारी / दिवाणी न्यायाधीश व न्याय दंडाधिकारी यांच्या समक्षच केलेले असले पाहिजे.
      </p>
      <p style="margin:0; text-align:justify; padding-left:95px;">
        <strong>२.</strong> या घोषणापत्र तथा हमीपत्रावर समक्ष म्हणून सही करणाऱ्या अधिकाऱ्याने व्यक्तीच्या ओळखीची पूर्ण खात्री असल्याशिवाय समक्षतेची सही करू नये.
      </p>
    </div>
  `;

  return wrapSheet(html, d.stampPaperTopMargin);
};

// ============================================================================
// 3. प्रपत्र - क (FORM C — Transferor Undertaking on ₹100 Stamp Paper)
// ============================================================================
export const cidcoFormCTemplate = (d) => {
  const transferors = d.transferors || [];
  const g = getGrammar(transferors.length);
  const transfereeNames = formatPartyNames(d.transferees);

  const transferorRows =
    transferors.length >= 2
      ? transferors
          .map((t, i) => {
            const num = ["१", "२", "३", "४"][i] || i + 1;
            return `<div style="margin-bottom:2px;">${num}. <strong>${t.prefix || "श्री."} ${t.name || "...................."}</strong></div>`;
          })
          .join("") +
        `<div style="margin-top:4px;">सर्व ${formatAddressParts(transferors[0]?.residence, transferors[0]?.post, transferors[0]?.taluka, transferors[0]?.district)}</div>`
      : transferors
          .map((t, i) => {
            const num = ["१", "२", "३", "४"][i] || i + 1;
            const addr = formatAddressParts(
              t.residence,
              t.post,
              t.taluka,
              t.district,
            );
            return `<div style="margin-bottom:3px;">${num}. <strong>${t.prefix || "श्री."} ${t.name || "...................."}</strong>, ${addr}</div>`;
          })
          .join("");

  const html = `
    <p align="center" style="text-align:center; font-size:15pt; font-weight:bold; margin:0 0 2px 0;">प्रपत्र - क</p>
    <p align="center" style="text-align:center; font-size:11.5pt; font-weight:bold; margin:0 0 4px 0;">(रु. १००/- च्या मुद्रांकावर)</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; margin:0 0 2px 0;">शहर व औद्योगिक विकास महामंडळ, महाराष्ट्र मर्यादित</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; margin:0 0 2px 0;">अनुमतीपत्र तथा हमीपत्र</p>
    <p align="center" style="text-align:center; font-size:11.5pt; margin:0 0 12px 0;">(जे भूधारक हस्तांतरण करून देणार आहेत, त्यांनी सादर करावयाचे आहे.)</p>

    <p style="margin:0 0 4px 0;"><strong>${g.me},</strong></p>
    <div style="margin:0 0 10px 24px;">${transferorRows}</div>

    <p style="margin:0 0 10px 0; text-align:justify; text-indent:30px;">
      आज दिनांक ${val(d.executionDate)} रोजी सत्यप्रतिज्ञेवर गांभीर्यपूर्वक घोषित करतो की, नवी मुंबई प्रकल्पासाठी ${g.myF} जमीन संपादित करण्यात आली असल्यामुळे, सिडकोने ${g.toMe} ${val(d.schemeType)} प्रमाणे खाली नमूद केल्यानुसार भूखंडाचे वाटप केले आहे.
    </p>

    <table width="100%" border="1" cellspacing="0" cellpadding="6" style="width:100%; border-collapse:collapse; border:1px solid #000000; margin:10px 0 14px 0;">
      <tr>
        <th width="30%" style="${thStyle}">स्थळ</th>
        <th width="20%" style="${thStyle}">सेक्टर</th>
        <th width="25%" style="${thStyle}">भूखंड क्रमांक</th>
        <th width="25%" style="${thStyle}">क्षेत्र</th>
      </tr>
      <tr>
        <td style="${tdStyle}">${val(d.nodeOrVillage, "&nbsp;")}</td>
        <td style="${tdStyle}">${val(d.sector, "&nbsp;")}</td>
        <td style="${tdStyle}">${val(d.plotNo, "&nbsp;")}</td>
        <td style="${tdStyle}">${val(d.plotArea, "")} चौ.मी.</td>
      </tr>
    </table>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      सदर भूखंडाच्या बाबतीत सिडकोबरोबर आवश्यक तो ${val(d.deedType)} करण्यात आला असून हा ${unitWord(d, "base")} ${g.me} ${transfereeNames} यांना सिडकोच्या सर्व अटी आणि शर्तीस अधीन ठेवून कायमस्वरूपी हस्तांतरित करू इच्छितो. यासाठी ${g.me} सिडकोकडे हस्तांतरणास परवानगी मिळवण्याकरिता अर्ज सादर केला आहे. या भूखंडाचे हस्तांतरण झाल्यानंतर ${g.myM} हस्तांतरित झालेल्या ${unitWord(d, "with")} काहीही संबंध राहणार नाही याची ${g.toMe} पूर्ण जाणीव आहे.
    </p>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      ${g.me} सदर ${unitWord(d, "base")} ${transfereeNames} यांना कायमस्वरूपी विकले असून त्याचा आपसामध्ये ठरविलेला मोबदला ${g.me} स्वीकारलेला आहे / स्वीकारणार ${g.am}. या विक्री व्यवहारात सदरचा भूखंड विकत घेणार व ${g.me} यांचाच संबंध असून, या व्यवहाराची सर्व जबाबदारी वैयक्तिकरीत्या ${g.myF} आहे. सिडकोचा या व्यवहाराशी कोणताही आर्थिक संबंध नाही. उपरोक्त भूखंड ${g.me} यापूर्वी इतर कोणासही विक्री, गहाण, बक्षीस, अदला-बदल वगैरे मार्गे हस्तांतरित केलेला नाही.
    </p>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      या व्यवहाराबद्दल अथवा भूखंडाबद्दल कोणत्याही प्रकारचे न्यायालयीन प्रकरण अथवा विवाद नाही. तसा तो उद्भवल्यास त्यास ${g.me} जबाबदार राहू व अशा प्रकरणांमध्ये किंवा विवादामध्ये सिडकोला प्रतिवादी करण्यात आल्यास, त्यामुळे जो काही खर्च सिडकोस होईल तो सर्व खर्च भरून देण्याची ${g.me} याद्वारे हमी घेत ${g.am}.
    </p>

    <p style="margin:0 0 14px 0; text-align:justify; text-indent:30px;">
      हे घोषणापत्र तथा हमीपत्र आज दिनांक ${val(d.executionDate)} रोजी खाली सही करणार यांच्या समक्ष स्वखुशीने केले आहे.
    </p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-top:20px;">
      <tr>
        <td width="55%" valign="bottom" style="border:none;">
          <strong>दिनांक :</strong> ${val(d.executionDate)}<br/>
          <strong>स्थळ :</strong> ${val(d.executionPlace)}<br/><br/>
          <strong>समक्ष :</strong> ...............................
        </td>
        <td width="45%" align="center" valign="bottom" style="border:none; text-align:center;">
          <br/><br/>
          <strong>${g.sign}</strong>
        </td>
      </tr>
    </table>

    <div style="margin-top:18px; padding-top:8px; border-top:1px solid #000000; font-size:11pt;">
      <p style="margin:0 0 4px 0; text-align:justify;">
        <strong>महत्त्वाची टीप :- १.</strong> हे घोषणापत्र तथा हमीपत्र केवळ तालुका दंडाधिकारी / उपविभागीय दंडाधिकारी / जिल्हा दंडाधिकारी / दिवाणी न्यायाधीश व न्याय दंडाधिकारी यांच्या समक्षच केलेले असले पाहिजे.
      </p>
      <p style="margin:0; text-align:justify; padding-left:95px;">
        <strong>२.</strong> या घोषणापत्र तथा हमीपत्रावर समक्ष म्हणून सही करणाऱ्या अधिकाऱ्याने व्यक्तीच्या ओळखीची पूर्ण खात्री असल्याशिवाय समक्षतेची सही करू नये.
      </p>
    </div>
  `;

  return wrapSheet(html, d.stampPaperTopMargin);
};

// ============================================================================
// 4. प्रपत्र - ड (FORM D — Joint Affidavit on ₹100 Stamp Paper)
// ============================================================================
export const cidcoFormDTemplate = (d) => {
  const transferors = d.transferors || [];
  const transferees = d.transferees || [];

  const transferorsFull =
    transferors.length >= 2
      ? transferors
          .map(
            (t) =>
              `<strong>${t.prefix || "श्री."} ${t.name || "........................"}</strong> (वय ${val(t.age, "....")} वर्षे)`,
          )
          .join(", ") +
        `, सर्व ${formatAddressParts(transferors[0]?.residence, transferors[0]?.post, transferors[0]?.taluka, transferors[0]?.district)}`
      : transferors
          .map(
            (t) =>
              `<strong>${t.prefix || "श्री."} ${t.name || "........................"}</strong>, वय ${val(t.age, "....")} वर्षे, ${formatAddressParts(t.residence, t.post, t.taluka, t.district)}`,
          )
          .join(", ");

  const transfereesFull =
    transferees.length >= 2
      ? transferees
          .map(
            (t) =>
              `<strong>${t.prefix || "श्री."} ${t.name || "........................"}</strong> (वय ${val(t.age, "....")} वर्षे)`,
          )
          .join(", ") +
        `, सर्व ${formatAddressParts(transferees[0]?.currentAddress, transferees[0]?.post, transferees[0]?.taluka, transferees[0]?.district)}`
      : transferees
          .map(
            (t) =>
              `<strong>${t.prefix || "श्री."} ${t.name || "........................"}</strong>, वय ${val(t.age, "....")} वर्षे, ${formatAddressParts(t.currentAddress, t.post, t.taluka, t.district)}`,
          )
          .join(", ");

  const transferorNames = formatPartyNames(transferors);
  const transfereeNames = formatPartyNames(transferees);

  const plotRowsData =
    d.areaExceeds500 && d.otherPlots && d.otherPlots.length > 0
      ? d.otherPlots
      : [
          { village: "", plotNo: "", area: "" },
          { village: "", plotNo: "", area: "" },
        ];

  const plotTableRows = plotRowsData
    .map(
      (p) => `
      <tr>
        <td style="${tdStyle} height:26px;">${p.village ? `<strong>${p.village}</strong>` : "&nbsp;"}</td>
        <td style="${tdStyle} height:26px;">${p.plotNo ? `<strong>${p.plotNo}</strong>` : "&nbsp;"}</td>
        <td style="${tdStyle} height:26px;">${p.area ? `<strong>${p.area}</strong>` : "&nbsp;"}</td>
      </tr>`,
    )
    .join("");

  const html = `
    <p align="center" style="text-align:center; font-size:15pt; font-weight:bold; margin:0 0 2px 0;">प्रपत्र - ड</p>
    <p align="center" style="text-align:center; font-size:11.5pt; font-weight:bold; margin:0 0 4px 0;">(रु. १००/- च्या मुद्रांकावर)</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; margin:0 0 2px 0;">शहर आणि औद्योगिक विकास महामंडळ, महाराष्ट्र मर्यादित</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; margin:0 0 2px 0;">प्रतिज्ञापत्र तथा हमीपत्र</p>
    <p align="center" style="text-align:center; font-size:11.5pt; margin:0 0 12px 0;">(हस्तांतरण करून देणार व घेणार यांनी एकत्रित द्यावयाचे)</p>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      आम्ही खाली सही करणारे ${transferorsFull} (हस्तांतरण करून देणार) व ${transfereesFull} (हस्तांतरण करून घेणार) सत्यप्रतिज्ञेवर गांभीर्यपूर्वक लिहून देत आहोत की,
    </p>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      ${val(d.schemeType)} नुसार मौजे ${val(d.nodeOrVillage)} येथील सेक्टर ${val(d.sector)} मध्ये भूखंड क्र. ${val(d.plotNo)}, क्षेत्र ${val(d.plotArea)} चौ.मी. सिडकोने ${transferorNames} यांना वाटप केला असून सदरचा भूखंड ${transfereeNames} यांच्या नावे हस्तांतरित करण्यात यावा असा अर्ज आम्ही दिनांक ${val(d.executionDate)} रोजी केला असून या अर्जासोबत सदरचा भूखंड हस्तांतरित करून घेणार व हस्तांतरित करून देणार यांनी आवश्यक ते अनुमतीपत्र तथा हमीपत्र व घोषणापत्र तथा हमीपत्र सादर केले आहे. या भूखंडाचे हस्तांतरण आम्ही कायमस्वरूपी करू इच्छितो.
    </p>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      सदर भूखंडाचे हस्तांतरण करण्यास परवानगी देण्याकरिता ठरविण्यात आलेले हस्तांतरण शुल्क भरावयास आम्ही कबूल आहोत.
    </p>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      उपरोक्त भूखंडाच्या बाबतीत आजतागायत कोणत्याही न्यायालयामध्ये दावा दाखल झालेला नाही. तसेच कोणत्याही न्यायालयाने या भूखंडाच्या हस्तांतरणास मनाई हुकूम दिलेला नाही अथवा जशी आहे तशी परिस्थिती ठेवण्याचा कोणताही आदेश दिलेला नाही. त्याचप्रमाणे संपादित झालेली जी जमीन विचारात घेऊन उपरोक्त भूखंडाचे वाटप करण्यात आले आहे, त्या जमिनीमध्ये व त्या अनुषंगाने देण्यात येणाऱ्या सर्व फायद्यांमध्ये कोणीही हक्क, हित, संबंध व दावा सांगितलेला नाही. त्याचप्रमाणे सदर भूखंड जी संपादित झालेली जमीन विचारात घेऊन वाटप करण्यात आला आहे, त्या जमिनीबद्दल शासनाकडे, न्यायालयामध्ये, कोणत्याही प्राधिकरणाकडे अथवा प्राधिकाऱ्यांकडे कोणत्याही प्रकारची तक्रार करण्यात आलेली नाही किंवा इतर कोणत्याही व्यक्तीने हित, संबंध, दावा सांगितलेला नाही अथवा याबाबत कोणतीही चौकशी सुरू नाही किंवा कोणताही आदेश देण्यात आलेला नाही. तसेच या भूखंडाचे वाटप जमिनीच्या संपादनाचे व इतर जे कागदपत्र संबंधित भूधारकाने सिडकोकडे सादर केले आहेत, त्या कागदपत्राच्या व दिलेल्या माहितीच्या आधारावर करण्यात आले आहे. त्यामुळे सदर कागदपत्र व भूखंड वाटपासाठी दिलेली माहिती केव्हाही चुकीची आहे, खोटी आहे अथवा प्रत्यक्ष वस्तुस्थिती व दिलेली माहिती यामध्ये तफावत आहे असे केव्हाही निदर्शनास आल्यास सदर भूखंडाचे देयकपत्र आणि करारनामा अथवा भाडेपट्टाखत ही बाब निदर्शनास आल्याच्या दिवसापासून मुळातूनच आपोआप रद्द होईल व या भूखंडाचे उत्तरदायित्व असलेल्या हस्तांतरण करून घेणाऱ्याने या बाबतीत सर्व जबाबदारी घेतली आहे असे समजले जाईल याची आम्हांस जाणीव देण्यात आली आहे व ती आम्हांस मान्य आहे. तसेच अशा प्रसंगी सदर भूखंडावर बांधण्यात आलेल्या कोणत्याही वास्तूसह नुकसान भरपाई अथवा इतर कोणत्याही प्रकारची रक्कम न देता सदर भूखंडाचा ताबा सिडको घेईल व तसे करण्यास या भूखंडाशी ज्याचा प्रत्यक्ष अथवा अप्रत्यक्ष संबंध येतो अशी कोणतीही व्यक्ती विरोध व विवाद करणार नाही हे आम्हांस कबूल आहे. तसा तो कोणी केल्यास त्याचे निराकरण स्वखर्चाने करून देण्याची जबाबदारी आम्ही याद्वारे घेत आहोत.
    </p>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      नवी मुंबई क्षेत्रामध्ये उपरोक्त भूखंडाखेरीज अन्य कोणताही भूखंड या वाटपदारास वाटप करण्यात आलेला नाही. एकूण वाटप करण्यात आलेले क्षेत्र ५०० चौ.मी. हून कमी आहे त्यामुळे नागरी जमीन (कमाल मर्यादा व नियमन) अधिनियमान्वये धारण केलेली जमीन अतिरिक्त ठरत नाही.
    </p>

    <p style="margin:0 0 8px 0; text-align:justify; text-indent:30px;">
      नवी मुंबई क्षेत्रामध्ये हस्तांतरित करावयाच्या भूखंडाखेरीज, खाली नमूद केलेले भूखंड वाटप करण्यात आलेले आहेत.
    </p>

    <table width="100%" border="1" cellspacing="0" cellpadding="6" style="width:100%; border-collapse:collapse; border:1px solid #000000; margin:8px 0 12px 0;">
      <tr>
        <th width="34%" style="${thStyle}">गावाचे नाव</th>
        <th width="33%" style="${thStyle}">भूखंड क्रमांक</th>
        <th width="33%" style="${thStyle}">क्षेत्र</th>
      </tr>
      ${plotTableRows}
    </table>

    <p style="margin:0 0 9px 0; text-align:justify; text-indent:30px;">
      उपरोक्त वाटप करण्यात आलेले एकूण क्षेत्र ५०० चौ.मी. क्षेत्राहून जास्त असल्याने त्यास नागरी जमीन (कमाल मर्यादा व नियमन) अधिनियमाच्या तरतुदी लागू होत असल्यामुळे हे क्षेत्र धारण करण्यास सक्षम प्राधिकाऱ्यांकडून आवश्यक ती सूट मिळवून तसा आदेश सिडकोकडे ${d.areaExceeds500 ? val(d.ulcExemptionSubmitted) : "सादर केला आहे / तसा आदेश आम्ही सिडकोकडे त्वरित सादर करू"}.
    </p>

    <p style="margin:0 0 14px 0; text-align:justify; text-indent:30px;">
      हे प्रतिज्ञापत्र आम्ही आज दिनांक ${val(d.executionDay, "............")} माहे ${val(d.executionMonth, "............")} सन ${val(d.executionYear, "............")} रोजी ${val(d.executionPlace, "............")} येथे भूखंडाचे हस्तांतरण करून देणार व भूखंडाचे हस्तांतरण करून घेणार यांनी स्वखुशीने, स्वतःच्या संमतीने व सिडकोस कोणत्याही प्रकारची तोशीस लागू नये म्हणून करून दिले.
    </p>

    <p align="right" style="text-align:right; font-weight:bold; margin:20px 24px 12px 0;">लिहून देणार</p>

    <p style="margin:0 0 6px 0; text-align:left;"><strong>दिनांक :</strong> ${val(d.executionDate)}</p>
    <p style="margin:0 0 6px 0; text-align:left;"><strong>स्थळ :</strong> ${val(d.executionPlace)}</p>
    <p style="margin:0 0 14px 0; text-align:left;"><strong>समक्ष :</strong> ...............................</p>

    <div style="margin-top:16px; padding-top:8px; border-top:1px solid #000000; font-size:11pt;">
      <p style="margin:0 0 4px 0; text-align:justify;">
        <strong>महत्त्वाची टीप :- १.</strong> हे प्रतिज्ञापत्र केवळ तालुका दंडाधिकारी / उपविभागीय दंडाधिकारी / जिल्हा दंडाधिकारी / दिवाणी न्यायाधीश व न्याय दंडाधिकारी यांच्या समक्षच केलेले असले पाहिजे.
      </p>
      <p style="margin:0; text-align:justify; padding-left:95px;">
        <strong>२.</strong> या प्रतिज्ञापत्रावर समक्ष म्हणून सही करणाऱ्या अधिकाऱ्याने व्यक्तीच्या ओळखीची पूर्ण खात्री असल्याशिवाय समक्षतेची सही करू नये.
      </p>
    </div>
  `;

  return wrapSheet(html, d.stampPaperTopMargin);
};

// ============================================================================
// 5. प्रपत्र - इ (FORM E — Society Resolution on ₹100 Stamp Paper)
// ============================================================================
export const cidcoFormETemplate = (d) => {
  const transferorNames = formatPartyNames(d.transferors);
  const rows = (d.societyMembers || [{ name: "", address: "" }])
    .map(
      (m, idx) => `
      <tr>
        <td style="${tdStyle} height:30px;">${idx + 1}</td>
        <td style="${tdStyle} text-align:left;">${val(m.name, "&nbsp;")}</td>
        <td style="${tdStyle} text-align:left;">${val(m.address, "&nbsp;")}</td>
        <td style="${tdStyle}">&nbsp;</td>
      </tr>`,
    )
    .join("");

  const html = `
    <p align="center" style="text-align:center; font-size:11.5pt; font-weight:bold; margin:0 0 2px 0;">(रु. १००/- च्या मुद्रांकावर)</p>
    <p align="center" style="text-align:center; font-size:15pt; font-weight:bold; margin:0 0 2px 0;">प्रपत्र - इ</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; margin:0 0 10px 0;">शहर व औद्योगिक विकास महामंडळ, महाराष्ट्र मर्यादित</p>

    <p align="center" style="text-align:center; font-size:12pt; margin:0 0 12px 0;">
      साडेबारा टक्के योजनेप्रमाणे सिडकोने ${transferorNames} यांना ${val(d.nodeOrVillage)} येथे नोडमधील सेक्टर ${val(d.sector)} मध्ये वाटप केलेला भूखंड क्रमांक ${val(d.plotNo)}, क्षेत्र ${val(d.plotArea)} चौ.मी., मे. ${val(d.entityName)} को. ऑप. हौसिंग सोसायटी (नियोजित) यांना हस्तांतरित करण्यासाठी मुख्य प्रवर्तकाची नेमणूक करण्यासाठी केलेला ठराव व संमतीपत्र.
    </p>

    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; text-decoration:underline; margin:10px 0 12px 0;">ठराव व संमतीपत्र</p>

    <p style="margin:0 0 16px 0; text-align:justify; text-indent:30px;">
      आम्ही खाली सह्या करणाऱ्या व्यक्ती याद्वारे असा ठराव करतो व संमती देतो की, साडेबारा टक्के योजनेप्रमाणे सिडकोने ${transferorNames} यांना ${val(d.nodeOrVillage)} येथे नोडमधील सेक्टर ${val(d.sector)} मध्ये भूखंड क्रमांक ${val(d.plotNo)}, क्षेत्र ${val(d.plotArea)} चौ.मी. वाटप केला आहे. तो भूखंड आम्ही स्थापन केलेल्या ${val(d.entityName)} को. ऑप. हौसिंग सोसायटी (नियोजित) ला हस्तांतरित करून घेण्यासाठी आमच्यापैकी ${val(d.chiefPromoterName)} यांना मुख्य प्रवर्तक म्हणून नेमले असून त्यांच्यावर आमचा पूर्ण भरवसा व विश्वास आहे. हा भूखंड सिडकोकडून हस्तांतरित करून घेण्यासाठी आणि त्यासाठी लागणारी सर्व कार्यवाही करण्यासाठी या ठरावाद्वारे एकमताने ${val(d.chiefPromoterName)} यांना मुख्य प्रवर्तक म्हणून निवडले आहे व प्राधिकृत केले आहे. उपरोक्त भूखंड हस्तांतरित करून घेण्यासाठी संकल्पित सोसायटीच्या वतीने, सोसायटीकरिता व आमच्यासाठी सिडकोकडे, सह निबंधक (सहकारी संस्था), नवी मुंबई यांचेकडे, महानगरपालिकेकडे आणि अन्य शासकीय किंवा निमशासकीय कार्यालयांमध्ये किंवा कोणत्याही प्राधिकाऱ्यांकडे जेथे जेथे अनुमती देण्याची, करार अथवा कोणताही विलेख करून देण्याची तसेच हमीपत्र आणि अर्ज विनंतीसह इतर कोणतेही आवश्यक ते कागदपत्र करून देण्याची जरुरी असेल ते ते सर्व कागदपत्र ${val(d.chiefPromoterName)} यांनी आमच्या वतीने व सोसायटीकरिता करावे, याद्वारे त्यांना संमती व अधिकार देण्यात येत आहेत. हा ठराव आणि संमतीपत्र आम्ही खाली सह्या करणाऱ्या व्यक्तींनी आज दिनांक ${val(d.executionDate)} रोजी ${val(d.executionPlace)} या ठिकाणी एकमताने केला.
    </p>

    <div style="page-break-before:always;"></div>

    <table width="100%" border="1" cellspacing="0" cellpadding="6" style="width:100%; border-collapse:collapse; border:1px solid #000000; margin-top:10px;">
      <tr>
        <th width="10%" style="${thStyle}">अ. क्र.</th>
        <th width="30%" style="${thStyle}">व्यक्तीचे नाव</th>
        <th width="40%" style="${thStyle}">पत्ता</th>
        <th width="20%" style="${thStyle}">सही</th>
      </tr>
      ${rows}
    </table>
  `;

  return wrapSheet(html, d.stampPaperTopMargin);
};

// ============================================================================
// 6. प्रपत्र - फ (FORM F — Member Information Form)
// ============================================================================
export const cidcoFormFTemplate = (d) => {
  const member = (d.transferees && d.transferees[0]) || {};

  const html = `
    <p align="center" style="text-align:center; font-size:16pt; font-weight:bold; margin:0 0 6px 0;">प्रपत्र - फ</p>
    <p align="center" style="text-align:center; font-size:13pt; font-weight:bold; margin:0 0 16px 0;">शहर व औद्योगिक विकास महामंडळ, महाराष्ट्र मर्यादित</p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:16px;">
      <tr>
        <td width="68%" valign="top" style="border:none; padding-right:18px; font-weight:bold; text-align:justify; line-height:1.55;">
          साडेबारा टक्के योजनेनुसार वाटप करण्यात आलेला भूखंड ${val(d.plotNo, "..............")} सहकारी गृहनिर्माण संस्थेत हस्तांतरित करून घेण्यासाठी / नोंदणीकृत गृहनिर्माण संस्थेत नवीन सभासद / बदली सभासद घेण्यासाठी सभासदांची माहिती.
        </td>
        <td width="32%" align="right" valign="top" style="border:none;">
          <table width="120" height="145" border="1" cellspacing="0" cellpadding="4" style="width:120px; height:145px; border-collapse:collapse; border:1px solid #000000; margin-left:auto;">
            <tr>
              <td align="center" valign="middle" style="border:1px solid #000000; text-align:center; vertical-align:middle; font-size:11pt;">
                आताचे<br/>छायाचित्र
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 12px 0;">
      <strong>१. व्यक्तीचे पूर्ण नाव :</strong> ${val(`${member.prefix || ""} ${member.name || ""}`.trim(), "............................................................")}
    </p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:12px;">
      <tr>
        <td width="50%" valign="top" style="border:none; padding-right:16px;">
          <strong>२. सध्याचा पत्ता</strong><br/>
          <div style="margin-top:6px; min-height:48px;">${val(member.currentAddress, "..................................................<br/>..................................................")}</div>
        </td>
        <td width="50%" valign="top" style="border:none; padding-left:16px;">
          <strong>कायम पत्ता</strong><br/>
          <div style="margin-top:6px; min-height:48px;">${val(member.permanentAddress || member.currentAddress, "..................................................<br/>..................................................")}</div>
        </td>
      </tr>
    </table>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:12px;">
      <tr>
        <td width="50%" valign="top" style="border:none; padding-right:16px;">
          <strong>३. दूरध्वनी क्रमांक -</strong> ${val(member.phoneCurrent, "........................")}
        </td>
        <td width="50%" valign="top" style="border:none; padding-left:16px;">
          <strong>दूरध्वनी क्रमांक -</strong> ${val(member.phoneCurrent, "........................")}
        </td>
      </tr>
    </table>

    <p style="margin:0 0 12px 0;">
      <strong>४. जरुरीनुसार पुढील पत्रव्यवहार कोणत्या पत्त्यावर करावा -</strong> ${val(member.correspondenceAddress, "सध्याचा / कायम")}
    </p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin-bottom:14px;">
      <tr>
        <td width="28%" valign="top" style="border:none;"><strong>५. जन्मतारीख -</strong></td>
        <td width="24%" align="center" valign="top" style="border:none; text-align:center;">
          ${val(member.dobDay, "................")}<br/>तारीख
        </td>
        <td width="24%" align="center" valign="top" style="border:none; text-align:center;">
          ${val(member.dobMonth, "................")}<br/>महिना
        </td>
        <td width="24%" align="center" valign="top" style="border:none; text-align:center;">
          ${val(member.dobYear, "................")}<br/>वर्षे
        </td>
      </tr>
    </table>

    <p style="margin:0 0 18px 0;">
      <strong>६. सहकारी गृहनिर्माण संस्थेचे नाव व पत्ता :</strong> ${val(`${d.entityName || ""} ${d.entityAddress ? `, ${d.entityAddress}` : ""}`.trim(), "................................................................................")}
    </p>

    <p style="margin:0 0 24px 0; text-align:justify; text-indent:30px;">
      वर नमूद केलेली सर्व माहिती माझ्या समजुतीप्रमाणे खरी व बरोबर आहे. चुकीची असल्याचे केव्हाही आढळून आल्यास मी योग्य त्या कार्यवाहीस पात्र ठरेन.
    </p>

    <p align="right" style="text-align:right; font-weight:bold; margin:0 60px 18px 0;">सही /-</p>

    <p style="margin:0 0 16px 0; font-weight:bold; line-height:1.5;">
      मुख्य प्रवर्तक / चेअरमन - सेक्रेटरी यांची साक्षीदार<br/>
      म्हणून सही व सहकारी गृहनिर्माण संस्थेचा शिक्का
    </p>

    <p style="margin:0; font-weight:bold; font-size:11pt;">
      टीप - वरील छायाचित्र मुख्य प्रवर्तक / चेअरमन / सेक्रेटरी यांनी साक्षांकित करावे.
    </p>
  `;

  return wrapSheet(html, false);
};

// ============================================================================
// 7. प्रपत्र - "प" (FORM P — Identity Certificate with 4 Photo Boxes Only)
// ============================================================================
export const cidcoFormPTemplate = (d) => {
  const allPeople = [
    ...(d.transferors || []).map((t) => ({
      name: `${t.prefix || "श्री."} ${t.name || ""}`.trim(),
      address: formatPlainAddress(t.residence, t.post, t.taluka, t.district),
    })),
    ...(d.transferees || []).map((t) => ({
      name: `${t.prefix || "श्री."} ${t.name || ""}`.trim(),
      address: formatPlainAddress(
        t.currentAddress,
        t.post,
        t.taluka,
        t.district,
      ),
    })),
  ];

  while (allPeople.length < 4) {
    allPeople.push({ name: "", address: "" });
  }

  const cells = allPeople
    .slice(0, 4)
    .map(
      (p) => `
      <td width="25%" valign="top" style="border:none; padding:6px; font-size:10.5pt;">
        <table width="100%" height="125" border="1" cellspacing="0" cellpadding="4" style="width:100%; height:125px; border-collapse:collapse; border:1px solid #000000; margin-bottom:8px;">
          <tr>
            <td align="center" valign="middle" style="border:1px solid #000000; text-align:center; vertical-align:middle; font-size:10pt;">
              छायाचित्र
            </td>
          </tr>
        </table>
        <div style="min-height:36px; margin-bottom:6px;">
          <strong>व्यक्तीचे नाव :</strong><br/>${p.name ? `<strong>${p.name}</strong>` : "&nbsp;"}
        </div>
        <div style="min-height:48px; margin-bottom:24px;">
          <strong>पत्ता :</strong><br/>${p.address ? `<strong>${p.address}</strong>` : "&nbsp;"}
        </div>
        <div style="border-top:1px solid #000000; padding-top:4px; text-align:center; font-size:9.5pt;">
          सही किंवा अंगठ्याचा ठसा
        </div>
      </td>`,
    )
    .join("");

  const html = `
    <p align="center" style="text-align:center; font-size:15pt; font-weight:bold; margin:0 0 2px 0;">प्रपत्र - "प"</p>
    <p align="center" style="text-align:center; font-size:13pt; font-weight:bold; margin:0 0 2px 0;">साडेबारा टक्के योजनेप्रमाणे वाटप करण्यात आलेल्या भूखंडाचे हस्तांतरण करण्यासाठी आवश्यक असलेले ओळख प्रमाणपत्र</p>
    <p align="center" style="text-align:center; font-size:11.5pt; margin:0 0 8px 0;">(कार्यालयीन प्रयोजनासाठी)</p>
    <p align="center" style="text-align:center; font-size:13.5pt; font-weight:bold; text-decoration:underline; margin:0 0 12px 0;">ओळख प्रमाणपत्र</p>

    <p style="margin:0 0 14px 0; text-align:justify; text-indent:30px;">
      प्रमाणित करण्यात येते की, खालील छायाचित्रामधील व्यक्ती या माझ्या परिचयाच्या असून मी त्यांना चांगल्या प्रकारे ओळखतो. सदर व्यक्तींना त्यांच्या छायाचित्राखाली लिहिलेल्या नावानेच ओळखले जाते. त्यांचे निवासाचे स्थान नावाखाली दर्शविल्यानुसारच आहे. त्यांनी सदर छायाचित्राखाली आपली स्वाक्षरी / अंगठ्याचा ठसा माझ्या समोरच उमटविला आहे.
    </p>

    <table width="100%" border="0" cellspacing="0" cellpadding="0" style="width:100%; border-collapse:collapse; border:none; margin:14px 0 16px 0;">
      <tr>${cells}</tr>
    </table>

    <p style="margin:0 0 18px 0; text-align:justify; text-indent:30px;">
      हे ओळखपत्र / प्रमाणपत्र आज दिनांक ${val(d.executionDate)} रोजी उपरोक्त व्यक्तींच्या खरेपणाबद्दल खात्री करून माझ्या सहीनिशी व शिक्क्यानिशी दिले.
    </p>

    <p style="margin:14px 0 0 0; padding-top:8px; border-top:1px solid #000000; font-size:11pt; text-align:justify;">
      <strong>टीप :</strong> हे ओळखपत्र केवळ तालुका दंडाधिकारी / उपविभागीय दंडाधिकारी / जिल्हा दंडाधिकारी / दिवाणी न्यायाधीश व न्याय दंडाधिकारी यांच्या समक्षच केलेले असले पाहिजे. समक्ष म्हणून सही करणाऱ्या अधिकाऱ्याने व्यक्तीच्या ओळखीची पूर्ण खात्री असल्याशिवाय समक्षतेची सही करू नये.
    </p>
  `;

  return wrapSheet(html, false);
};
