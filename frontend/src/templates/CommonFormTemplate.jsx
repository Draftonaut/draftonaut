import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const CommonFormTemplate = () => {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  // Fetch the data from local storage when the page loads
  useEffect(() => {
    const storedData = localStorage.getItem("generatedDocumentData");
    if (storedData) {
      setData(JSON.parse(storedData));
    }
  }, []);

  // Show loading state while grabbing data
  if (!data) {
    return (
      <div className="p-20 text-center font-bold text-gray-500">
        Loading Document Data...
      </div>
    );
  }

  const { donor, donee, property, society, misc } = data;

  const getFullName = (person) =>
    `${person.title || ""} ${person.fullName || "______________________________"}`.trim();

  // Helper string mapping the exact phrase needed across pages
  const propertyDescription = `Apartment No.${property.apartmentNo || "______"}, on the ${property.floor || "______"} Floor, admeasuring about in ${property.area || "______"} sq. ft. Carpet Area, Building No. ${property.buildingNo || "______"}, ${property.scheme || "______"}, or thereabouts, in the Society's Building known as ${society.name || "__________________"}, situated on Plot No. ${society.plotNo || "______"}, in Sector-${society.sector || "______"} at ${society.node || "______"}, ${society.city || "______"}, Tal & Dist. ${society.talukaDistrict || "______"}`;

  return (
    <div className="bg-gray-200 min-h-screen py-8 print:bg-white print:py-0 font-futura">
      {/* Top Action Bar (Hidden in Print) */}
      <div className="max-w-4xl mx-auto mb-6 flex justify-between items-center print:hidden px-4">
        <button
          onClick={() => navigate("/new-common-form-gift-deed")}
          className="bg-slate-600 text-white px-4 py-2 text-sm font-bold uppercase tracking-wider rounded-none hover:bg-slate-700 transition"
        >
          &larr; Edit Form
        </button>
        <button
          onClick={() => window.print()}
          className="bg-[#8D81F2] text-white px-6 py-2 text-sm font-bold uppercase tracking-wider rounded-none hover:opacity-90 shadow-md transition"
        >
          Print / Save PDF
        </button>
      </div>

      <div className="max-w-4xl mx-auto bg-white shadow-xl text-black font-serif text-sm leading-relaxed print:shadow-none print:max-w-none print:w-full">
        <style>
          {`
            @media print {
              @page { margin: 1in; }
              .page-break { page-break-after: always; }
              body { background-color: white !important; }
            }
            .doc-page { padding: 4rem; box-sizing: border-box; min-h: 1056px; }
            .indent { text-indent: 2rem; }
            .justify-text { text-align: justify; }
          `}
        </style>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 1: AUTHORITY LETTER */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break relative">
          <div className="text-right mb-6">Date: _______________</div>
          <h1 className="text-center font-bold underline text-lg mb-8">
            AUTHORITY LETTER
          </h1>

          <p className="justify-text mb-4 leading-loose">
            I <strong>{getFullName(donor)}</strong>, age {donor.age || "____"}{" "}
            years, (having PAN No. {donor.panCard || "________________"}), an
            adult, Indian inhabitant, having address at
            {donor.address ||
              "__________________________________________________________________"}
            , I have applied CIDCO for Gift my proportionate share, i.e, 100%
            share of the {propertyDescription}, to
            <strong> {getFullName(donee)}</strong>, age {donee.age || "____"}{" "}
            years, (having PAN No. {donee.panCard || "________________"}), an
            adult, Indian inhabitant, having address at
            {donee.address ||
              "__________________________________________________________________"}
            , vide application No. ______________ dt. _________________.
          </p>

          <p className="justify-text mb-12 leading-loose">
            However, due some personal reasons, I am unable to attend CIDCO
            office in this matter. Therefore, I have authorized Mr.{" "}
            <strong>
              {misc.authPersonName || "______________________________"}
            </strong>{" "}
            address,
            {misc.authPersonAddress ||
              "______________________________________________________"}
            , Mobile No. {misc.authPersonMobile || "__________________"}, to
            appear on our behalf on CIDCO office in this matter to submit my
            application and to receive Transfer of Gift NOC, Final Order and all
            other relevant papers.
          </p>

          <div className="mt-20 flex justify-between">
            <div className="text-center w-64">
              <div className="border-t border-black pt-2">
                Specimen Signature of Authorized Person
              </div>
            </div>
          </div>

          <div className="mt-16 flex justify-between items-end">
            <div className="text-left font-bold">
              {getFullName(donor)}
              <br />
              (The Donor)
            </div>
            <div className="text-right font-bold">
              {getFullName(donee)}
              <br />
              (The Donee)
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 2: REQUEST FOR NOC */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <div className="mb-8">
            <p>From,</p>
            <p className="font-bold">{getFullName(donor)}</p>
            <p className="w-1/2">
              {donor.address ||
                "__________________________________________________"}
            </p>
          </div>

          <div className="mb-8">
            <p>TO,</p>
            <p className="font-bold">THE HON.SECRETARY/ CHAIRMAN</p>
            <p className="font-bold">
              {society.name || "________________________________"}
            </p>
            <p>
              PLOT NO. {society.plotNo || "____"}, SECTOR-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}
            </p>
          </div>

          <p className="mb-4">Dear Sir,</p>

          <div className="ml-8 mb-6">
            <p className="font-bold">
              Ref: Apartment No. {property.apartmentNo || "____"},{" "}
              {property.floor || "____"} Floor, in the Building of Society.
            </p>
            <p className="font-bold">
              Sub: Grant of No Objection Certificate for Gift of aforesaid
              Apartment.
            </p>
          </div>

          <p className="justify-text mb-4">
            This is to inform you that I am present owner of the aforesaid
            Apartment No.{property.apartmentNo || "____"},{" "}
            {property.floor || "____"} Floor, of the Society's Building.
          </p>
          <p className="justify-text mb-4">
            I intend to Gift my aforesaid premises to my{" "}
            {donee.relation || "______________"},{" "}
            <strong>{getFullName(donee)}</strong>, I have cleared all dues,
            charges & taxes till date to society.
          </p>
          <p className="justify-text mb-12">
            Therefore, I hereby request you to kindly grant me, your No
            Objection Certificate for Gift of the aforesaid premises, at the
            earliest and oblige.
          </p>

          <div className="flex justify-between items-end mt-16">
            <div>Thanking You,</div>
            <div className="text-right">
              Yours Faithfully,
              <br />
              <br />
              <br />
              <strong>{getFullName(donor)}</strong>
              <br />
              (THE OWNER)
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 3: RESIGNATION LETTER */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <div className="flex justify-between mb-8">
            <div>
              <p>FROM,</p>
              <p className="font-bold">{getFullName(donor)}</p>
              <p className="w-64">
                {donor.address ||
                  "__________________________________________________"}
              </p>
            </div>
            <div>Date: _______________</div>
          </div>

          <div className="mb-8">
            <p>TO,</p>
            <p className="font-bold">THE HON.SECRETARY/ CHAIRMAN</p>
            <p className="font-bold">
              {society.name || "________________________________"}
            </p>
            <p>
              PLOT NO. {society.plotNo || "____"}, SECTOR-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}
            </p>
          </div>

          <p className="mb-4">Dear Sir,</p>

          <div className="ml-8 mb-6">
            <p className="font-bold">
              Ref: Apartment No. {property.apartmentNo || "____"},{" "}
              {property.floor || "____"} Floor, in the Building of Society.
            </p>
            <p className="font-bold">Sub: Resignation Letter</p>
          </div>

          <p className="justify-text mb-4">
            This is to be stated that I have voluntarily gifted my aforesaid
            premises to <strong>{getFullName(donee)}</strong>, vide Gift Deed
            therefore, I am unable to continue as a member of the Society.
          </p>
          <p className="justify-text mb-4">
            I therefore hereby tender my resignation letter, from the membership
            of the Society and request you to kindly accept my resignation and
            oblige.
          </p>
          <p className="justify-text mb-12">
            You are also requested to admit the incoming members{" "}
            <strong>{getFullName(donee)}</strong>, in place of me.
          </p>

          <div className="flex justify-between items-end mt-16">
            <div>Thanking You,</div>
            <div className="text-right">
              Yours Faithfully,
              <br />
              <br />
              <br />
              <strong>{getFullName(donor)}</strong>
              <br />
              (THE DONOR)
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 4: NOC FROM SOCIETY */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <div className="text-right mb-6">DATE: _______________</div>
          <h1 className="text-center font-bold underline text-lg mb-8">
            TO WHOMSOEVER IT MAY CONCERN
            <br />
            (NO OBJECTION CERTIFICATE)
          </h1>

          <p className="justify-text mb-4 leading-loose">
            This is to certify that <strong>{getFullName(donor)}</strong>, is
            the bonafide member of the{" "}
            <strong>{society.name || "______________________________"}</strong>,
            in respect of Apartment No.{property.apartmentNo || "____"},{" "}
            {property.floor || "____"} Floor, of the Society's Building.
          </p>
          <p className="justify-text mb-4 leading-loose">
            He has cleared all the dues, charges and taxes inclusive of
            Maintenance Charges and Transfer Charges, till the date of this No
            Objection Certificate.
          </p>
          <p className="justify-text mb-16 leading-loose">
            The Society has no objection to Gift the said Flat, as aforesaid
            from the name of <strong>{getFullName(donor)}</strong>, to the name
            of <strong>{getFullName(donee)}</strong>, as requested by his on
            compliance of all the formalities pertaining to the Gift of
            Apartment as applicable under the Bye-Laws of the Society.
          </p>

          <div className="text-right mb-16 font-bold">
            For & On behalf of{" "}
            {society.name || "______________________________"}
            <br />
            <br />
            <br />
            <br />
            Chairman/ Hon. Secretary/ Treasurer
          </div>

          <div>
            <p>To,</p>
            <p>The Estate officer,</p>
            <p>Cidco Ltd.,</p>
            <p>Koprakhairane, Navi Mumbai</p>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 5: RESOLUTION */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <h1 className="text-center font-bold underline text-lg mb-8">
            RESOLUTION
          </h1>
          <h2 className="text-center font-semibold mb-6">
            Extract from proceeding of the managing committee
          </h2>

          <p className="justify-text mb-6 leading-loose">
            {propertyDescription}, (hereinafter referred the "Said Premises"),
            held on _____________.
          </p>

          <p className="mb-2">
            Resolved that the resignation of the following member for Extract
            Apartment No.{property.apartmentNo || "____"},{" "}
            {property.floor || "____"} Floor, have been accepted by the Managing
            committee.
          </p>
          <p className="font-bold ml-8 mb-6">
            1. {getFullName(donor)}, (Donor)
          </p>

          <p className="mb-2">
            Resolved that the new membership of the following members have been
            accepted by the managing committee in place of old member.
          </p>
          <p className="font-bold ml-8 mb-6">
            1. {getFullName(donee)}, (Donee)
          </p>

          <p className="mb-12">
            Resolved that new members will have to pay necessary Gift charges to
            CIDCO LTD as per the rules.
          </p>

          <p className="mb-16 font-semibold">
            As per the society record the area of the Apartment is as above.
          </p>

          <div className="text-right font-bold">
            For & On behalf of{" "}
            {society.name || "______________________________"},<br />
            <br />
            <br />
            <br />
            Chairman/ Hon. Secretary/ Treasurer
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 6: FORM 20 (1) */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <h1 className="text-center font-bold mb-4">
            COMMON Form No-20 (1)
            <br />
            [Under the Bye-Law No.38 (a)]
          </h1>
          <h2 className="text-center font-semibold mb-8 border-b pb-4">
            A Form of Notice of Intention of a Member/s to transfer his Shares
            and Interest in the Capital/Property of the Society
          </h2>

          <div className="mb-6">
            <p>To,</p>
            <p>The Secretary</p>
            <p>{society.name || "________________________________"}</p>
            <p>
              Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},
            </p>
            <p>{society.city || "____________"} - 400 701</p>
          </div>

          <p className="mb-4">Sir,</p>
          <p className="justify-text mb-4 leading-relaxed">
            I, <strong>{getFullName(donor)}</strong>, Member of{" "}
            {society.name || "______________________________"}, having address
            at, {propertyDescription}, (hereinafter for brevity's sake referred
            to as "the said Premises"), and holding five fully paid up Shares of
            Rupees Fifty each, bearing distinctive numbers from share
            Certificate No. {society.shareCertNo || "__________"}, Register
            Member's No. {society.registerMemberNo || "_____"}, and is holding
            five Shares of Rs. 50/- each, bearing distinctive numbers from{" "}
            {society.distinctiveFrom || "_______"} to{" "}
            {society.distinctiveTo || "__________"} (both inclusive) and the{" "}
            {propertyDescription}, (hereinafter for brevity's sake referred to
            as "the said Premises"), in the Building of the Society, numbered/
            known as {society.name || "______________________________"}, hereby
            give you notice as required under Rule-24 of the Maharashtra
            Co-operative Societies Rules, 1961, as under;
          </p>
          <p className="justify-text mb-8 leading-relaxed">
            I, <strong>{getFullName(donor)}</strong> (Donor), intend to transfer
            my Shares and my right, title and interest in the Unit in the
            Building of the Society and my interest in the Capital of the
            Society to <strong>{getFullName(donee)}</strong>, (Donee), for
            consideration of Rs._____-____/-. The consent of the Transferee/s is
            enclosed.
          </p>

          <div className="flex justify-between mt-12">
            <div>
              <p>
                Place : {society.node || "___________"},{" "}
                {society.city || "___________"}
              </p>
              <p>Date : _______________</p>
            </div>
            <div className="text-center font-bold">
              Yours Faithfully,
              <br />
              <br />
              <br />
              {getFullName(donor)}
              <br />
              (The Donor)
            </div>
          </div>
          <p className="mt-8 font-semibold">
            Encl: 1). Consent Letter from the Transferee/s.
          </p>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 7: FORM 20 (2) */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <h1 className="text-center font-bold mb-4">
            COMMON Form No-20 (2)
            <br />
            [Under the Bye-Law No.38 (a)]
          </h1>
          <h2 className="text-center font-semibold mb-8 border-b pb-4">
            A Form of Letter of consent of the proposed Transferee/s for the
            transfer of the Shares and interest of the Member/s (Donor) to him
            (Donee)
          </h2>

          <div className="mb-6">
            <p>To,</p>
            <p>The Secretary</p>
            <p>{society.name || "________________________________"}</p>
            <p>
              Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},
            </p>
            <p>{society.city || "____________"} - 400 701</p>
          </div>

          <p className="mb-4">Sir,</p>
          <p className="justify-text mb-4 leading-relaxed">
            <strong>{getFullName(donor)}</strong>, Member/s of{" "}
            {society.name || "______________________________"}, having address
            at, {propertyDescription}, (hereinafter for brevity's sake referred
            to as "the said Premises"), proposes to transfer his/her/their
            Shares and interest in the Capital/ Property of the Society to
            me/us.
          </p>
          <p className="justify-text mb-8 leading-relaxed">
            I/We hereby give my/our consent for the proposed transfer of Shares
            and interest of <strong>{getFullName(donor)}</strong>, in the
            Capital/Property of the Society to me/us as required under
            Rule-24(i) (b) of the Maharashtra Co-operative Societies Rules,
            1961. My name and address is as under;
          </p>

          <p className="font-bold text-lg mb-2">{getFullName(donee)}</p>
          <p className="mb-12">
            Address:{" "}
            {donee.address ||
              "_____________________________________________________________________"}
          </p>

          <div className="flex justify-between mt-12">
            <div>
              <p>
                Place : {society.node || "___________"},{" "}
                {society.city || "___________"}
              </p>
              <p>Date : _______________</p>
            </div>
            <div className="text-center font-bold">
              Yours Faithfully,
              <br />
              <br />
              <br />
              {getFullName(donee)}
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 8: FORM 21 */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <h1 className="text-center font-bold mb-4">
            COMMON Form No-21
            <br />
            [Under the Bye-Law No.38 (e)(i)]
          </h1>
          <h2 className="text-center font-semibold mb-8 border-b pb-4">
            A Form of Application for Transfer of Shares and Interest in the
            Capital/Property of the Society by the Donee (being an Individual).
          </h2>

          <div className="mb-6">
            <p>To,</p>
            <p>The Secretary</p>
            <p>{society.name || "________________________________"}</p>
            <p>
              Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}
            </p>
          </div>

          <p className="mb-4">Sir,</p>
          <div className="space-y-4 text-justify leading-relaxed pl-6 -indent-6">
            <p>
              1. I, <strong>{getFullName(donor)}</strong>, am Member of{" "}
              {society.name || "______________________________"}, having address
              at, Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}, Taluka & District{" "}
              {society.talukaDistrict || "____________"}, and holding share
              Certificate No. {society.shareCertNo || "______"}, and is holding
              five Shares of Rs. 50/- each, bearing distinctive numbers from{" "}
              {society.distinctiveFrom || "_______"} to{" "}
              {society.distinctiveTo || "_______"} and the {propertyDescription}
              , (hereinafter for brevity's sake referred to as "the said
              Premises"), in the Building of the Society, numbered/ known as{" "}
              {society.name || "______________________________"};
            </p>
            <p>
              2. I, had given you notice of my intention to transfer the said
              Shares and my interest in the Capital/ Property of the Society on
              ______________ as required under Rule-24(1) (b) of the Maharashtra
              Co-operative Societies Rules, 1961, alongwith the consent of the
              proposed Donees, <strong>{getFullName(donee)}</strong>.
            </p>
            <p>
              3. I enclose herewith the Application in the prescribed form of
              Membership of the said Society by the said proposed Donees.
            </p>
            <p>
              4. I remit herewith the transfer of Rs.500/- (Rupees Five Hundred
              Only). I/We also remit herewith the amount of the premium of
              Rs._________________/- (Rupees __________________________________
              Only), as provided under Bye-Law No.38 (e) (ix) of the Bye-Laws of
              the Society.
            </p>
            <p>
              5. I state that the said Shares and the interest in the Capital/
              Property of the said Society have been held by me/ us for a period
              of not less than a year.
            </p>
            <p>
              6. I further state that the liabilities due to the said Society by
              me, as on the date of this Application have been fully paid by
              me/us. I/We also undertake to pay the liabilities, which may
              become due till the transfer Application is approved by the
              Society.
            </p>
            <p>
              7. I hereby undertake to discharge any liabilities to the said
              Society which related to the period of my/our Membership with the
              said Society and have become payable by me/us after cessation of
              my/ our Membership of the said Society due to any demand made by
              the local authority, Government or by any other authority on any
              account, after cessation of my/our Membership.
            </p>
            <p>
              8. I propose to transfer the said Shares and my interest in the
              Capital/ Property of the said Society on the following grounds;
              Gift Deed duly registered under Document No.
              {misc.giftDeedDocNo || "______________"}, Dated{" "}
              {misc.giftDeedDate || "______________"}, with Sub-Registrar of
              Assurances, {society.talukaDistrict || "Thane"}-3, at Navi Mumbai.
            </p>
            <p>
              9. I furnish herewith the declaration, in the prescribed form, on
              One Hundred Rupees Stamp Paper about non-holding of any vacant
              land or land with a Building in any urban agglomeration, specified
              under the Urban Land (Ceiling and Regulation) Act, 1976, the area
              of which exceeds 500 Sq.Metres.
            </p>
            <p>
              10. I also furnish herewith the undertaking in the prescribed
              form, on One Hundred Rupees Stamp paper about the registration of
              the transfer, as required under Section-269-AB of the Income Tax
              Act.
            </p>
            <p>
              11. I request you to approve the proposed transfer and inform me/
              us accordingly.
            </p>
          </div>

          <div className="flex justify-between mt-12">
            <div>
              <p>
                Place : {society.node || "___________"},{" "}
                {society.city || "___________"}
              </p>
              <p>Date : _______________</p>
            </div>
            <div className="text-center font-bold">
              Yours Faithfully,
              <br />
              <br />
              <br />
              {getFullName(donor)}
              <br />
              (The Donor)
            </div>
          </div>
          <p className="mt-8 text-xs">
            *This undertaking is not necessary if consideration for transfer is
            Rs._____________/- or less.
          </p>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 9: FORM 23 */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <h1 className="text-center font-bold mb-4">
            COMMON Form No-23
            <br />
            [Under the Bye-Law No.38 (e)(ii)]
          </h1>
          <h2 className="text-center font-semibold mb-8 border-b pb-4">
            A Form of Application for Membership of the Society by the Proposed
            Donee (Being an Individual).
          </h2>

          <div className="mb-6">
            <p>To,</p>
            <p>The Secretary</p>
            <p>{society.name || "________________________________"}</p>
            <p>
              Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}
            </p>
          </div>

          <p className="mb-4">Sir,</p>
          <div className="space-y-4 text-justify leading-relaxed pl-6 -indent-6">
            <p>
              1. I, <strong>{getFullName(donee)}</strong>, intend to become a
              Member/s of {society.name || "______________________________"},
              having address at, Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}, Taluka & District{" "}
              {society.talukaDistrict || "____________"}, by transfer of share
              Certificate No. {society.shareCertNo || "______"}, and is holding
              five Shares of Rs. 50/- each, bearing distinctive numbers from{" "}
              {society.distinctiveFrom || "_______"} to{" "}
              {society.distinctiveTo || "_______"} (both inclusive) held by{" "}
              <strong>{getFullName(donor)}</strong>, the Member of the said
              Society and his/her/their interest in {propertyDescription},
              (hereinafter for brevity's sake referred to as "the said
              Premises"), in the Building of the Society, numbered/ known as{" "}
              {society.name || "______________________________"} to my name.
            </p>
            <p>
              2. I had given my consent to the proposed Transfer of the said
              Shares and the interest of the said Transferor/s in the Capital/
              Property of the said Society to me on ___________________________.
            </p>
            <p>
              3. I now make this Application for Membership of the said Society
              and for transfer of the said Shares and the interest of the said
              Transferor/s in the Capital/ Property of the said Society to my
              name.
            </p>
            <p>
              4. The particulars for the purpose of consideration of my
              Application for Membership of the{" "}
              {society.name || "______________________________"}, are given
              below;
            </p>

            <div className="ml-6 space-y-2 py-2 text-sm font-semibold">
              <p>
                Age : {donee.age || "_____________________________________"}
              </p>
              <p>
                Occupation :{" "}
                {donee.occupation || "_____________________________________"}
              </p>
              <p>
                Monthly Income :{" "}
                {donee.monthlyIncome || "_____________________________________"}
              </p>
              <p>
                Office Address :
                _____________________________________________________________
              </p>
              <p>
                Residential Address : {propertyDescription}, (hereinafter for
                brevity's sake referred to as "the said Premises").
              </p>
            </div>

            <p>
              5. I remit herewith the Entrance Fee of Rs.100/- (Rupees One
              Hundred Only).
            </p>
            <p>
              6. I declares that there is no plot/ Unit/ house owned by me/us,
              any of the Members of my/our family/ the person dependent on me/us
              in the area of operation of the Society.
            </p>

            <p className="mt-4 mb-2 indent-0">
              I give below the particulars of the plot/ Unit/ house owned by
              me/us any of the Members of my family/ person dependent on me/us,
              in the area of operation of the Society;
            </p>

            <table className="w-full border-collapse border border-black text-xs my-4 indent-0">
              <thead>
                <tr>
                  <th className="border border-black p-1">Sr.No.</th>
                  <th className="border border-black p-1">
                    Name of the Person
                  </th>
                  <th className="border border-black p-1">
                    Particulars of Plot/Unit/House owned by me /us/ the person
                    dependent on me/us, in the area of operation of the Society.
                  </th>
                  <th className="border border-black p-1">
                    Location of the Plot/Unit/House.
                  </th>
                  <th className="border border-black p-1">
                    Reason as to why it is necessary to have a Unit in this
                    Society.
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black p-4">1</td>
                  <td className="border border-black p-4"></td>
                  <td className="border border-black p-4"></td>
                  <td className="border border-black p-4"></td>
                  <td className="border border-black p-4"></td>
                </tr>
              </tbody>
            </table>

            <p>
              7. I furnish herewith the declaration in the prescribed Form, on
              Ten Rupees Stamp Paper, about non-holding of any vacant land or
              land with a Building, in any Urban Agglomeration, specified under
              the Urban Land (Ceiling and Regulation) Act, 1976, the area of
              which exceeds 500 Sq.Metres.
            </p>
            <p>
              8. I also furnish herewith the undertaking in the prescribed form,
              on Ten Rupees Stamp Paper, about Registration of the transfer
              Under Section-269 AB of the Income Tax Act, and the Rules made
              thereunder.
            </p>
            <p>
              9. I undertake to use the Unit, proposed to be transferred to
              me/us, for the purpose mentioned in the letter that will be issued
              to me/ us by the said Society, under Bye-Law No.76 (a) of the
              Bye-Laws of the said Society and that no change of the user of the
              said Unit will be made by me/ us without the prior approval of the
              Society in writing. The Undertaking to that effect in the
              prescribed Form on Hundred Rupees Stamp Paper is enclosed
              herewith.
            </p>
            <p>
              *10. I undertake to discharge all the liabilities to the Society,
              which may become due from the date of my/our admission to the
              Membership of the Society. As I/we have no independent source of
              income, I/we enclose herewith the undertaking in the prescribed
              form from the person, on whom I am dependent, to the effect that
              he/ she will discharge all the liabilities of the Society (on
              Hundred Rupees Stamp Paper).
            </p>
            <p>
              11. I enclose herewith the undertaking in the prescribed Form that
              the plot/ Unit/ house owned by me/us / any of the Members of my
              family/ the person dependent on me/us the details of which are
              given in this Application about the disposal of the said Plot/
              Unit/ House. (on Hundred Rupees Stamp Paper).
            </p>
            <p>
              12. I have gone through the Bye-Laws of the Society and undertake
              to abide by the same and any modifications that the Registering
              Authority may make in them.
            </p>
            <p>
              13. I request you to please admit me as a Member of the said
              Society and transfer the Shares and the interest of the transferor
              in the Capital / Property of the said Society to my/our name.
            </p>
          </div>

          <div className="flex justify-between mt-12">
            <div>
              <p>
                Place : {society.node || "___________"},{" "}
                {society.city || "___________"}
              </p>
              <p>Date : _______________</p>
            </div>
            <div className="text-center font-bold">
              Yours Faithfully,
              <br />
              <br />
              <br />
              {getFullName(donee)}
              <br />
              (Signature of the Applicant/s)
            </div>
          </div>
          <p className="mt-8 text-xs">
            Note: The expression "a Member of a family" means and include as
            defined under Bye-Law No.3 (xxv).
            <br />
            *This undertaking is not necessary if consideration for transfer is
            Rs.____________/- or less.
          </p>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 10: FORM 14 (ORIGINAL) */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <div className="text-left font-bold mb-2">ORIGINAL</div>
          <h1 className="text-center font-bold mb-2">
            COMMON FORM OF NOMINATION
            <br />
            Form No.14 [ Under the Bye-law7 No.32 ]
          </h1>
          <h2 className="text-center font-semibold mb-6 border-b pb-4">
            TO BE FURNISHED IN TRIPLICATE
            <br />
            [APPLICABLE FOR SINGLE/MORE NOMINEES THAN ONE ]
          </h2>

          <div className="mb-6">
            <p>To,</p>
            <p>The Secretary</p>
            <p>{society.name || "________________________________"}</p>
            <p>
              Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}
            </p>
          </div>

          <p className="mb-4">Sir,</p>
          <div className="space-y-4 text-justify leading-relaxed pl-6 -indent-6">
            <p>
              1. I, <strong>{getFullName(donee)}</strong>, is the Member of the{" "}
              {society.name || "______________________________"}, having address
              at Plot No. {society.plotNo || "____"}, Sector-
              {society.sector || "____"}, {society.node || "____________"},{" "}
              {society.city || "____________"}, Taluka & District{" "}
              {society.talukaDistrict || "____________"}
            </p>
            <p>
              2. I hold the share Certificate No.{" "}
              {society.shareCertNo || "______"}, and is holding five Shares of
              Rs. 50/- each, bearing distinctive numbers from{" "}
              {society.distinctiveFrom || "_______"} to{" "}
              {society.distinctiveTo || "________"}, issued by the said Society
              to me.
            </p>
            <p>
              3. I also hold the {propertyDescription}, (hereinafter for
              brevity's sake referred to as "the said Premises"), in the
              Building of the Society, numbered/ known as{" "}
              {society.name || "______________________________"} to my name.
            </p>
            <p>
              4. As provided under Rule 25 of the Maharashtra Co-op. Societies
              Rules, 1961, I hereby nominate the person/s whose particulars are
              as given below:
            </p>

            <table className="w-full border-collapse border border-black text-xs my-4 indent-0">
              <thead>
                <tr>
                  <th className="border border-black p-1">Sr</th>
                  <th className="border border-black p-1">
                    Name/s of the Nominees
                  </th>
                  <th className="border border-black p-1">
                    Permanent Addresses of Nominee/s
                  </th>
                  <th className="border border-black p-1">
                    Relationship with the Nominator
                  </th>
                  <th className="border border-black p-1">
                    Share of each Nominee (percentage)
                  </th>
                  <th className="border border-black p-1">
                    Date of birth of Nominee/s if minor
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-black p-2 text-center">1.</td>
                  <td className="border border-black p-2">
                    {misc.nomineeName || ""}
                  </td>
                  <td className="border border-black p-2">
                    {misc.nomineeAddress || ""}
                  </td>
                  <td className="border border-black p-2">
                    {misc.nomineeRelation || ""}
                  </td>
                  <td className="border border-black p-2 text-center">
                    {misc.nomineeShare || "100"}%
                  </td>
                  <td className="border border-black p-2 text-center">
                    {misc.nomineeDob || ""}
                  </td>
                </tr>
              </tbody>
            </table>

            <p>
              5. As provided under Section 30 of the Maharashtra Co-operative
              Societies Act, 1960, and the Bye-Law No.34 of the Society, I state
              that on my death the Shares mentioned above and my interest in the
              Unit, the details of which are given above should be transferred
              to Shri/Shrimati{" "}
              <strong>
                {misc.nomineeName ||
                  "_____________________________________________________________"}
              </strong>{" "}
              the first named nominee, on his/her complying with the provisions
              of the Bye-laws of the Society regarding requirements of admission
              to membership and on furnishing *Indemnity bond, alongwith the
              application for membership, indemnifying the Society against any
              claims made to the said shares and my interest in the said Unit by
              the other Nominee/Nominees. Indemnity Bond is not required to be
              furnished in case of a single Nominee.
            </p>
            <p>
              6. As the nominee at Sr.No._______________ is the minor, I hereby
              appoint Shri/Shrimati
              _______________________________________________________________________________
              as the guardian *legal representative of the minor to represent
              the minor nominee in matters connected with nomination.
            </p>
          </div>

          <div className="flex justify-between mt-8 mb-4">
            <div>
              <p>
                Place : {society.node || "___________"},{" "}
                {society.city || "___________"}
              </p>
              <p>Date : _______________</p>
            </div>
            <div className="text-center font-bold">
              <br />
              <br />
              <br />
              Signature of the nominator member
            </div>
          </div>

          <p className="font-bold mb-2">
            Witnessess: Name and Addresses of Witnesses
          </p>
          <div className="grid grid-cols-2 gap-4 text-sm mb-8">
            <div>
              <p>(1) Shri/Shrimati __________________________</p>
              <p>Address __________________________________</p>
            </div>
            <div>
              <p>(1) Signature of the Witness</p>
              <p>_____________________________________</p>
            </div>
            <div>
              <p>(2) Shri/Shrimati __________________________</p>
              <p>Address __________________________________</p>
            </div>
            <div>
              <p>(2) Signature of the Witness</p>
              <p>_____________________________________</p>
            </div>
          </div>

          <div className="border-t border-black pt-4 text-sm">
            <p className="mb-2">
              The nomination was placed in the meeting of the managing Committee
              of the Society held on __________________ for being recorded in
              its minutes.
            </p>
            <p className="mb-8">
              The nomination has been recorded in the Nomination Register at
              Sr.no._______________
            </p>
            <div className="flex justify-between items-end">
              <div>Date: _______________</div>
              <div className="text-right font-bold">
                Hon.Secretary
                <br />
                {society.name || "______________________________"}
              </div>
            </div>
            <p className="mt-8 mb-8">
              Received the duplicate copy of the Nomination.
            </p>
            <div className="flex justify-between items-end">
              <div>Date: _______________</div>
              <div className="text-right font-bold">Nominator-Member</div>
            </div>
            <p className="mt-4 text-xs italic">
              *Strike out which is not applicable.
            </p>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 11: FORM 14 (DUPLICATE) */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break relative">
          <div className="absolute inset-0 flex justify-center items-center z-0 opacity-10 text-9xl font-bold uppercase pointer-events-none transform -rotate-45">
            DUPLICATE
          </div>
          <div className="relative z-10">
            <div className="text-left font-bold mb-2">DUPLICATE</div>
            <h1 className="text-center font-bold mb-2">
              COMMON FORM OF NOMINATION
              <br />
              Form No.14 [ Under the Bye-law7 No.32 ]
            </h1>
            <h2 className="text-center font-semibold mb-6 border-b pb-4">
              TO BE FURNISHED IN TRIPLICATE
              <br />
              [APPLICABLE FOR SINGLE/MORE NOMINEES THAN ONE ]
            </h2>

            <div className="mb-6">
              <p>To,</p>
              <p>The Secretary</p>
              <p>{society.name || "________________________________"}</p>
              <p>
                Plot No. {society.plotNo || "____"}, Sector-
                {society.sector || "____"}, {society.node || "____________"},{" "}
                {society.city || "____________"}
              </p>
            </div>

            <p className="mb-4">Sir,</p>
            <div className="space-y-4 text-justify leading-relaxed pl-6 -indent-6">
              <p>
                1. I, <strong>{getFullName(donee)}</strong>, is the Member of
                the {society.name || "______________________________"}, having
                address at Plot No. {society.plotNo || "____"}, Sector-
                {society.sector || "____"}, {society.node || "____________"},{" "}
                {society.city || "____________"}, Taluka & District{" "}
                {society.talukaDistrict || "____________"}
              </p>
              <p>
                2. I hold the share Certificate No.{" "}
                {society.shareCertNo || "______"}, Register Member's No.{" "}
                {society.registerMemberNo || "_______"}, and is holding five
                Shares of Rs. 50/- each, bearing distinctive numbers from{" "}
                {society.distinctiveFrom || "_______"} to{" "}
                {society.distinctiveTo || "________"}, issued by the said
                Society to me.
              </p>
              <p>
                3. I also hold the {propertyDescription}, (hereinafter for
                brevity's sake referred to as "the said Premises"), in the
                Building of the Society, numbered/ known as{" "}
                {society.name || "______________________________"} to my name.
              </p>
              <p>
                4. As provided under Rule 25 of the Maharashtra Co-op. Societies
                Rules, 1961, I hereby nominate the person/s whose particulars
                are as given below:
              </p>

              <table className="w-full border-collapse border border-black text-xs my-4 indent-0">
                <thead>
                  <tr>
                    <th className="border border-black p-1">Sr</th>
                    <th className="border border-black p-1">
                      Name/s of the Nominees
                    </th>
                    <th className="border border-black p-1">
                      Permanent Addresses of Nominee/s
                    </th>
                    <th className="border border-black p-1">
                      Relationship with the Nominator
                    </th>
                    <th className="border border-black p-1">
                      Share of each Nominee (percentage)
                    </th>
                    <th className="border border-black p-1">
                      Date of birth of Nominee/s if minor
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-black p-2 text-center">1.</td>
                    <td className="border border-black p-2">
                      {misc.nomineeName || ""}
                    </td>
                    <td className="border border-black p-2">
                      {misc.nomineeAddress || ""}
                    </td>
                    <td className="border border-black p-2">
                      {misc.nomineeRelation || ""}
                    </td>
                    <td className="border border-black p-2 text-center">
                      {misc.nomineeShare || "100"}%
                    </td>
                    <td className="border border-black p-2 text-center">
                      {misc.nomineeDob || ""}
                    </td>
                  </tr>
                </tbody>
              </table>

              <p>
                5. As provided under Section 30 of the Maharashtra Co-operative
                Societies Act, 1960, Bye-Laws No.34 of the Society, I state that
                on my death the shares mentioned above and my interest in the
                Unit, the details of which are given above should be transferred
                to Shri/Shrimati{" "}
                <strong>
                  {misc.nomineeName ||
                    "_______________________________________________________"}
                </strong>{" "}
                the first named Nominee, on his/her complying with the
                provisions of the Bye-laws of the Society regarding requirements
                of admission to membership and on furnishing *Indemnity bond,
                alongwith the application for membership, indemnifying the
                society against any claims made to the said shares and my
                interest in the said Unit by the other nominee/nominees.
                Indemnity Bond is not required to be furnished in case of a
                single Nominee.
              </p>
              <p>
                6. As the nominee at Sr.No._______________ is the minor, I
                hereby appoint Shri/Shrimati
                _______________________________________________________________________________
                as the guardian *legal representative of the minor to represent
                the minor nominee in matters connected with nomination.
              </p>
            </div>

            <div className="flex justify-between mt-8 mb-4">
              <div>
                <p>
                  Place : {society.node || "___________"},{" "}
                  {society.city || "___________"}
                </p>
                <p>Date : _______________</p>
              </div>
              <div className="text-center font-bold">
                <br />
                <br />
                <br />
                Signature of the nominator member
              </div>
            </div>

            <p className="font-bold mb-2">
              Witnessess: Name and Addresses of Witnesses
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm mb-8">
              <div>
                <p>[1] Shri/Shrimati __________________________</p>
                <p>Address __________________________________</p>
              </div>
              <div>
                <p>(1) Signature of the Witness</p>
                <p>_____________________________________</p>
              </div>
              <div>
                <p>[2] Shri/Shrimati __________________________</p>
                <p>Address __________________________________</p>
              </div>
              <div>
                <p>(2) Signature of the Witness</p>
                <p>_____________________________________</p>
              </div>
            </div>

            <div className="border-t border-black pt-4 text-sm">
              <p className="mb-2">
                The nomination was placed in the meeting of the managing
                Committee of the Society held on __________________ for being
                recorded in its minutes.
              </p>
              <p className="mb-8">
                The nomination has been recorded in the Nomination Register at
                Sr.no._______________
              </p>
              <div className="flex justify-between items-end">
                <div>Date: _______________</div>
                <div className="text-right font-bold">
                  Hon.Secretary
                  <br />
                  {society.name || "______________________________"}
                </div>
              </div>
              <div className="flex justify-between items-end mt-16">
                <div>Date: _______________</div>
                <div className="text-right font-bold">Nominator-Member</div>
              </div>
              <p className="mt-4 text-xs italic">
                *Strike out which is not applicable.
              </p>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 12: FORM 14 (TRIPLICATE) */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break relative">
          <div className="absolute inset-0 flex justify-center items-center z-0 opacity-10 text-9xl font-bold uppercase pointer-events-none transform -rotate-45">
            TRIPLICATE
          </div>
          <div className="relative z-10">
            <div className="text-left font-bold mb-2">TRIPLICATE</div>
            <h1 className="text-center font-bold mb-2">
              COMMON FORM OF NOMINATION
              <br />
              Form No.14 [Under the bye-law7 No.32]
            </h1>
            <h2 className="text-center font-semibold mb-6 border-b pb-4">
              TO BE FURNISHED IN TRIPLICATE
              <br />
              [APPLICABLE FOR SINGLE/MORE NOMINEES THAN ONE]
            </h2>

            <div className="mb-6">
              <p>To,</p>
              <p>The Secretary</p>
              <p>{society.name || "________________________________"}</p>
              <p>
                Plot No. {society.plotNo || "____"}, Sector-
                {society.sector || "____"}, {society.node || "____________"},{" "}
                {society.city || "____________"}
              </p>
            </div>

            <p className="mb-4">Sir,</p>
            <div className="space-y-4 text-justify leading-relaxed pl-6 -indent-6">
              <p>
                1. I, <strong>{getFullName(donee)}</strong>, is the Member of
                the {society.name || "______________________________"}, having
                address at Plot No. {society.plotNo || "____"}, Sector-
                {society.sector || "____"}, {society.node || "____________"},{" "}
                {society.city || "____________"}, Taluka & District{" "}
                {society.talukaDistrict || "____________"}
              </p>
              <p>
                2. I hold the share Certificate No.{" "}
                {society.shareCertNo || "______"}, Register Member's No.{" "}
                {society.registerMemberNo || "_______"}, and is holding five
                Shares of Rs. 50/- each, bearing distinctive numbers from{" "}
                {society.distinctiveFrom || "_______"} to{" "}
                {society.distinctiveTo || "________"}, issued by the said
                Society to me.
              </p>
              <p>
                3. I also hold the {propertyDescription}, (hereinafter for
                brevity's sake referred to as "the said Premises"), in the
                Building of the Society, numbered/ known as{" "}
                {society.name || "______________________________"} to my name.
              </p>
              <p>
                4. As provided under Rule 25 of the Maharashtra Co-op. Societies
                Rules, 1961, I hereby nominate the person/s whose particulars
                are as given below:
              </p>

              <table className="w-full border-collapse border border-black text-xs my-4 indent-0">
                <thead>
                  <tr>
                    <th className="border border-black p-1">Sr</th>
                    <th className="border border-black p-1">
                      Name/s of the Nominees
                    </th>
                    <th className="border border-black p-1">
                      Permanent Addresses of Nominee/s
                    </th>
                    <th className="border border-black p-1">
                      Relationship with the Nominator
                    </th>
                    <th className="border border-black p-1">
                      Share of each Nominee (percentage)
                    </th>
                    <th className="border border-black p-1">
                      Date of birth of Nominee/s if minor
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-black p-2 text-center">1.</td>
                    <td className="border border-black p-2">
                      {misc.nomineeName || ""}
                    </td>
                    <td className="border border-black p-2">
                      {misc.nomineeAddress || ""}
                    </td>
                    <td className="border border-black p-2">
                      {misc.nomineeRelation || ""}
                    </td>
                    <td className="border border-black p-2 text-center">
                      {misc.nomineeShare || "100"}%
                    </td>
                    <td className="border border-black p-2 text-center">
                      {misc.nomineeDob || ""}
                    </td>
                  </tr>
                </tbody>
              </table>

              <p>
                5. As provided under Section 30 of the Maharashtra Co-operative
                Societies Act, 1960, Bye-Laws No.34 of the Society, I state that
                on my death the shares mentioned above and my interest in the
                Unit, the details of which are given above should be transferred
                to Shri/Shrimati{" "}
                <strong>
                  {misc.nomineeName ||
                    "_______________________________________________________"}
                </strong>{" "}
                the first name of nominee, on his/her complying with the
                provisions of the bye-laws of the Society regarding requirements
                of admission to membership and on furnishing *Indemnity bond,
                alongwith the application for membership, indemnifying the
                society against any claims made to the said shares and my
                interest in the said Unit by the other nominee/nominees.
                Indemnity Bond is not required to be furnished in case of a
                single nominee.
              </p>
              <p>
                6. As the nominee at Sr.No._______________ is the minor, I
                hereby appoint Shri/Shrimati
                _____________________________________________________________________________
                as the guardian *legal representative of the minor to represent
                the minor nominee in matters connected with nomination.
              </p>
            </div>

            <div className="flex justify-between mt-8 mb-4">
              <div>
                <p>
                  Place : {society.node || "___________"},{" "}
                  {society.city || "___________"}
                </p>
                <p>Date : _______________</p>
              </div>
              <div className="text-center font-bold">
                <br />
                <br />
                <br />
                Signature of the nominator member
              </div>
            </div>

            <p className="font-bold mb-2">
              Witnessess: Name and Addresses of Witnesses
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm mb-8">
              <div>
                <p>[1] Shri/Shrimati __________________________</p>
                <p>Address __________________________________</p>
              </div>
              <div>
                <p>(1) Signature of the Witness</p>
                <p>_____________________________________</p>
              </div>
              <div>
                <p>[2] Shri/Shrimati __________________________</p>
                <p>Address __________________________________</p>
              </div>
              <div>
                <p>(2) Signature of the Witness</p>
                <p>_____________________________________</p>
              </div>
            </div>

            <div className="border-t border-black pt-4 text-sm">
              <p className="mb-12">Received the nomination in duplicate</p>
              <div className="flex justify-between items-end">
                <div>Date: _______________</div>
                <div className="text-right font-bold">
                  Hon.Secretary
                  <br />
                  {society.name || "______________________________"}
                </div>
              </div>
              <p className="mt-8 text-xs italic">
                *Strike out which is not applicable.
              </p>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 13: FORM NO. 4 */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <h1 className="text-center font-bold mb-2">
            FORM NO. 4<br />
            COMMON UNDER BYE LAW NO. 17 (B) AND 19(A)(IV)
          </h1>
          <h2 className="text-center font-semibold mb-12 border-b pb-4">
            The Form of Undertaking to be Furnished by the Prospective Member to
            use the Unit for the purpose for which it is allotted
          </h2>

          <p className="justify-text mb-6 leading-loose">
            I, <strong>{getFullName(donee)}</strong>, Intending member/s of the
            at {propertyDescription}, (hereinafter for brevity's sake referred
            to as "the said Premises"), hereby give the undertaking that I/We
            will use the Unit to be allotted to us/ proposed to be acquired by
            us, on cessation of membership of the earlier members, under the Bye
            laws of the society, for the purpose mentioned in the letter, which
            will be issued under bye law No. 76 (a) of the Bye laws of the
            society proposed/registered.
          </p>
          <p className="justify-text mb-16 leading-loose">
            We, further give the undertaking that no change of user will be made
            by us without the previous permission in writing, of the committee
            of the society.
          </p>

          <div className="flex justify-between items-end mt-20">
            <div>
              <p>
                PLACE : {society.node || "___________"},{" "}
                {society.city || "___________"}
              </p>
              <p>DATE : _______________</p>
            </div>
            <div className="text-center font-bold">
              <br />
              <br />
              <br />
              {getFullName(donee)}
              <br />
              Signature
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 14: FORM NO. 25 */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page page-break">
          <h1 className="text-center font-bold mb-2">
            COMMON Form No. 25
            <br />
            [under the Bye-Law No. 38(e)(xi)]
          </h1>
          <h2 className="text-center font-semibold mb-6">
            A Form of Declaration for not holding immovable property (in any
            Urban Aggiomeration, specified under the urban (celling and
            Regulation ) Act 1976, exceeding 500 sq. mtrs.
          </h2>
          <h3 className="text-center font-bold mb-8 border-b pb-4">
            (To be given by the Donor)
          </h3>

          <p className="justify-text mb-16 leading-loose">
            I <strong>{getFullName(donor)}</strong>, a member/s of the{" "}
            {propertyDescription}, (hereinafter for brevity's sake referred to
            as "the said Premises"), in the building of the Society and
            intending to Gift/transfer to <strong>{getFullName(donee)}</strong>,
            Intending member of the society, hereby declare that I do not hold
            any vacant land with a building thereon, anywhere in urban
            agglomeration, mentioned in the Urban Land (ceiling and Regulation)
            Act, 1976, the area of which, exceeds ______ sq. mtrs.
          </p>

          <div className="text-right font-bold mt-20 mb-8">
            <br />
            <br />
            <br />
            Signature of the Donor
            <br />
            {getFullName(donor)}
          </div>

          <div>
            <p>
              PLACE : {society.node || "___________"},{" "}
              {society.city || "___________"}
            </p>
            <p>DATE : _______________</p>
          </div>
        </div>

        {/* ------------------------------------------------------------- */}
        {/* PAGE 15: FORM NO. 26 */}
        {/* ------------------------------------------------------------- */}
        <div className="doc-page">
          <h1 className="text-center font-bold mb-2">
            COMMON Form no 26
            <br />
            [under the Bye-law No.17(b),19A(vii),19C(iv)and 38(e)(xi)]
          </h1>
          <h2 className="text-center font-semibold mb-6">
            A From of Declaration for not holding immoveable property in any
            Urban Agglomeration, specified under the urban Land (Ceiling and
            Regulation) Act,1976, exceeding 500 sq.mtrs.
          </h2>
          <h3 className="text-center font-bold mb-8 border-b pb-4">
            (To be given by the Donee/Person seeking admission to membership of
            the society )
          </h3>

          <p className="justify-text mb-16 leading-loose">
            I <strong>{getFullName(donee)}</strong>, Intending member/s of the
            at {propertyDescription}, (hereinafter for brevity's sake referred
            to as "the said Premises"), in the building of the said society
            hereby declare that we do not hold any vacant land or land with a
            building thereon, anywhere in Urban agglomeration, mentioned in the
            Urban Land (Ceiling and Regulation) Act, 1976, the area of which,
            exceeds ______ sq, mtrs.
          </p>

          <div className="flex justify-between items-end mt-20">
            <div>
              <p>
                PLACE : {society.node || "___________"},{" "}
                {society.city || "___________"}
              </p>
              <p>DATE : _______________</p>
            </div>
            <div className="text-center font-bold">
              <br />
              <br />
              <br />
              Signature of the Donees- Prospective member
              <br />
              {getFullName(donee)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommonFormTemplate;
