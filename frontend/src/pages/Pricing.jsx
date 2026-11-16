import React, { useState } from "react";
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

const PLANS = [
  {
    id: "1m",
    shortLabel: "1M",
    name: "Monthly Plan",
    duration: "/Month",
    price: "1,511",
    originalPrice: null,
    totalSaving: null,
    perMonthSaving: null,
    effectiveMonthly: "1,511",
    featured: false,
    badge: null,
  },
  {
    id: "3m",
    shortLabel: "3M",
    name: "3 Months Plan",
    duration: "/3 Months",
    price: "3,999",
    originalPrice: "4,533",
    totalSaving: "534",
    perMonthSaving: "178",
    effectiveMonthly: "1,333",
    featured: false,
    badge: "Save ₹534",
  },
  {
    id: "6m",
    shortLabel: "6M",
    name: "6 Months Plan",
    duration: "/6 Months",
    price: "7,999",
    originalPrice: "9,066",
    totalSaving: "1,067",
    perMonthSaving: "178",
    effectiveMonthly: "1,333",
    featured: true,
    badge: "Save ₹1,067",
  },
  {
    id: "12m",
    shortLabel: "12M",
    name: "12 Months Plan",
    duration: "/12 Months",
    price: "14,999",
    originalPrice: "18,132",
    totalSaving: "3,133",
    perMonthSaving: "261",
    effectiveMonthly: "1,250",
    featured: false,
    badge: "Save ₹3,133",
  },
];

const FEATURES = [
  "Unlimited Documents",
  "Auto-Fill Data",
  "Task Automation",
  "Enhanced Productivity Tools",
  "Secure Data Storage",
];

function Pricing() {
  const [showPopup, setShowPopup] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(PLANS[2]); // Default to 6M on mobile & popup

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setShowPopup(true);
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&display=swap');

          /* Font Setup */
          .font-agrandir {
            font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif;
            font-weight: 300;
          }
          
          .font-barlow-condensed {
            font-family: 'Barlow Condensed', sans-serif;
          }

          /* CLIP-TYPE ANIMATIONS */
          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type {
            display: inline-block;
            clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
          }
          
          .type-1 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards; }
          .type-2 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.35s forwards; }
          .type-3 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.55s forwards; }
          .type-4 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.75s forwards; }
          
          /* Fade in for the pricing cards */
          .animate-fade-in {
            animation: fadeIn 0.8s ease-out 0.5s forwards;
            opacity: 0;
          }
          @keyframes fadeIn {
            to { opacity: 1; }
          }
        `}
      </style>

      {/* Main Container: Strictly Fixed 100dvh with Zero Scroll */}
      <div className="fixed inset-0 w-full h-dvh overflow-hidden flex flex-col justify-between select-none">
        {/* ORIGINAL BACKGROUND IMAGE - 100% Visible */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* CONTENT WRAPPER */}
        <div className="relative z-10 w-full h-full max-w-335 mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-6 flex flex-col justify-between">
          {/* ================= TOP SECTION: LOGO + CENTER HEADLINE ================= */}
          <div className="relative w-full flex flex-col items-center shrink-0">
            {/* Logo: Top-Left on Desktop, Top-Center on Mobile */}
            <img
              src={logo}
              alt="Logo"
              className="h-8 sm:h-10 lg:h-16 object-contain lg:absolute lg:left-0 lg:top-1 mb-1.5 lg:mb-0"
            />

            {/* UPGRADE FOR MORE ACCESS - Center Top in Barlow Condensed */}
            <h1 className="text-[#0169fe] text-[2.2rem] sm:text-5xl lg:text-[3.75rem] mt-15 leading-[0.9] tracking-wide font-barlow-condensed font-light uppercase flex flex-wrap justify-center gap-x-2 sm:gap-x-3 text-center">
              <span className="clip-type type-1">UPGRADE</span>
              <span className="clip-type type-2">FOR MORE</span>
              <span className="clip-type type-3">ACCESS</span>
            </h1>

            {/* Subtitle */}
            <p className="font-agrandir text-[10px] sm:text-xs text-gray-700 mt-1 sm:mt-1.5 max-w-md text-center clip-type type-4">
              Cancel at any time. By subscribing, you agree to our terms of
              service and privacy policy.
            </p>
          </div>

          {/* ================= MOBILE ONLY: ZERO-SCROLL PLAN SWITCHER ================= */}
          <div className="flex lg:hidden justify-center w-full my-1.5 shrink-0 z-20">
            <div className="grid grid-cols-4 gap-1 bg-[#F3F4F6]/95 backdrop-blur-md p-1 rounded-full border border-gray-200/80 shadow-sm w-full max-w-85">
              {PLANS.map((plan) => {
                const active = selectedPlan.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className={`py-1.5 rounded-full font-barlow-condensed text-sm tracking-wider font-semibold transition-all ${
                      active
                        ? "bg-[#0B0C14] text-white shadow"
                        : "text-gray-700 hover:text-black"
                    }`}
                  >
                    {plan.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= PRICING CARDS (1 Card on Mobile, 4 Cards on Desktop) ================= */}
          <div className="w-full grow flex items-center justify-center animate-fade-in overflow-hidden">
            {/* MOBILE SINGLE CARD VIEW (Fits 100% on phone screen without scrolling) */}
            <div className="w-full max-w-87.5 lg:hidden">
              <PricingCard
                plan={selectedPlan}
                onSelect={() => handleSelectPlan(selectedPlan)}
              />
            </div>

            {/* DESKTOP 4-COLUMN GRID VIEW */}
            <div className="hidden lg:grid lg:grid-cols-4 gap-4 xl:gap-5 w-full items-stretch">
              {PLANS.map((plan) => (
                <PricingCard
                  key={plan.id}
                  plan={plan}
                  onSelect={() => handleSelectPlan(plan)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ULTRA CLEAN CONTACT POPUP MODAL (Zero Rounding) */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white p-8 md:p-12 border border-gray-200 rounded-none max-w-[320px] md:max-w-sm w-full flex flex-col items-center text-center shadow-2xl">
            <h3 className="text-3xl md:text-4xl font-barlow-condensed text-gray-900 mb-4 tracking-widest">
              CONTACT US
            </h3>

            <div className="w-12 h-0.5 bg-[#a685ed] mb-6"></div>

            <p className="font-agrandir text-gray-600 mb-8 text-xs md:text-sm px-2">
              To upgrade to the {selectedPlan.name} (₹{selectedPlan.price}
              {selectedPlan.totalSaving
                ? ` — Save ₹${selectedPlan.totalSaving}`
                : ""}
              ), please reach out to our team directly.
            </p>

            <div className="w-full flex flex-col gap-6 mb-10">
              <div className="text-center">
                <p className="font-agrandir text-[10px] md:text-xs text-gray-400 uppercase tracking-widest mb-1">
                  Call Us
                </p>
                <p className="font-barlow-condensed text-xl md:text-2xl text-gray-900 tracking-wider">
                  +91 8976501705
                </p>
              </div>

              <div className="text-center">
                <p className="font-agrandir text-[10px] md:text-xs text-gray-400 uppercase tracking-widest mb-1">
                  Email Us
                </p>
                <p className="font-barlow-condensed text-lg md:text-xl text-gray-900 tracking-wide">
                  Draftonautai@gmail.com
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowPopup(false)}
              className="w-full bg-transparent border border-gray-900 text-gray-900 rounded-none py-2.5 text-base md:text-lg font-barlow-condensed tracking-[0.2em] hover:bg-gray-900 hover:text-white transition-colors duration-300"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* ================= REUSABLE REFERENCE-STYLE PRICING CARD ================= */
function PricingCard({ plan, onSelect }) {
  return (
    <div className="bg-[#F3F4F6]/95 backdrop-blur-md rounded-3xl p-2 flex flex-col justify-between border border-white/80 shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_14px_36px_rgba(0,0,0,0.1)] transition-all duration-300">
      {/* INNER WHITE TOP CARD (Matches reference image) */}
      <div className="bg-white rounded-[18px] p-4 xl:p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] flex flex-col justify-between">
        <div>
          {/* Plan Title & Total Savings Badge */}
          <div className="flex items-center justify-between gap-1.5 mb-1.5">
            <h2 className="font-barlow-condensed text-2xl xl:text-[1.6rem] font-semibold text-gray-900 tracking-wide leading-none">
              {plan.name}
            </h2>
            {plan.badge && (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-barlow-condensed font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0">
                {plan.badge}
              </span>
            )}
          </div>

          {/* Subtitle */}
          <p className="font-agrandir text-[11px] text-gray-500 leading-snug mb-3">
            Perfect for growing businesses and freelancers, taking your projects
            to the next level.
          </p>

          {/* Price & Strikethrough Original Price */}
          <div className="flex items-baseline gap-1.5 mb-1">
            <span className="font-barlow-condensed text-3xl xl:text-[2.35rem] font-bold text-gray-900 leading-none">
              ₹{plan.price}
            </span>
            <span className="font-agrandir text-xs font-medium text-gray-700">
              {plan.duration}
            </span>
            {plan.originalPrice && (
              <span className="font-barlow-condensed text-sm text-gray-400 line-through ml-auto">
                ₹{plan.originalPrice}
              </span>
            )}
          </div>
        </div>

        {/* Rounded Pill CTA Button matching reference image */}
        <button
          onClick={onSelect}
          className={`w-full py-2.5 px-4 mt-5 rounded-full font-agrandir text-sm font-normal transition-all duration-200 flex items-center justify-center gap-1.5 ${
            plan.featured
              ? "bg-[#0169fe] text-white shadow-[0_6px_16px_rgba(11,12,20,0.22)] hover:text-[#0169fe] hover:bg-white"
              : "bg-[#F3F4F6] text-gray-900 hover:bg-[#0169fe] hover:text-[#ffffff]"
          }`}
        >
          <span>Get Started</span>
          <span className="text-sm leading-none">→</span>
        </button>
      </div>

      {/* BOTTOM GRAY SECTION: FEATURES LIST */}
      <div className="px-3.5 pt-3.5 pb-2.5 flex-1 flex flex-col justify-between">
        <div>
          <p className="font-barlow-condensed text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400 mb-2.5">
            EVERYTHING INCLUDED
          </p>

          <ul className="space-y-2">
            {FEATURES.map((feature, index) => (
              <li key={index} className="flex items-center gap-2">
                <CheckCircleIcon />
                <span className="font-agrandir text-[11.5px] text-gray-700 leading-tight">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Pricing;

/* Solid Dark Circle Check Icon matching the reference image */
const CheckCircleIcon = () => (
  <svg
    className="w-4 h-4 text-[#0B0C14] shrink-0"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm-1.25 13.5l-4-4 1.5-1.5 2.5 2.5 6-6 1.5 1.5-7.5 7.5z"
      clipRule="evenodd"
    />
  </svg>
);
