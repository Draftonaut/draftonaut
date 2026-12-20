import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";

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
  const navigate = useNavigate();
  const [showPopup, setShowPopup] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(PLANS[2]);

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setShowPopup(true);
  };

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Questrial&display=swap');

          .font-questrial {
            font-family: "Questrial", system-ui, -apple-system, sans-serif;
            font-weight: 400;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-enter {
            animation: fadeSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
          }

          @keyframes modalPop {
            from { opacity: 0; transform: translateY(12px) scale(0.97); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
          .animate-modal {
            animation: modalPop 0.28s cubic-bezier(0.16, 1, 0.3, 1) both;
          }

          .btn-premium {
            position: relative;
            overflow: hidden;
            background: linear-gradient(180deg, #162238 0%, #0b1221 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.14),
              0 1px 2px rgba(0, 0, 0, 0.18),
              0 6px 16px -4px rgba(11, 18, 33, 0.28);
            transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
                        box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
                        background 0.25s ease;
          }
          .btn-premium::after {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(
              110deg,
              transparent 25%,
              rgba(255, 255, 255, 0.12) 50%,
              transparent 75%
            );
            transform: translateX(-120%);
            transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .btn-premium:hover {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover::after {
            transform: translateX(120%);
          }
          .btn-premium:active {
            transform: translateY(0) scale(0.98);
          }
        `}
      </style>

      {/* Main Container: Strictly Fixed 100dvh with Zero Scroll */}
      <div className="fixed inset-0 w-full h-dvh overflow-hidden flex flex-col justify-between select-none font-questrial bg-black">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.28) 100%)",
          }}
        />

        {/* CONTENT WRAPPER */}
        <div className="relative z-10 w-full h-full max-w-330 mx-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-5 lg:py-6 flex flex-col justify-between">
          {/* ================= TOP BAR: LOGO + BACK ================= */}
          <div className="w-full flex items-center justify-between shrink-0 animate-enter">
            <button
              type="button"
              onClick={() => navigate("/")}
              title="Back to Dashboard"
              className="cursor-pointer hover:opacity-85 transition-opacity"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="h-9 sm:h-11 lg:h-12 w-auto max-w-50 object-contain object-left select-none"
              />
            </button>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="group inline-flex items-center gap-2 text-xs text-white/85 hover:text-white bg-white/8 hover:bg-white/16 border border-white/15 px-4 py-2 rounded-xl transition-all cursor-pointer"
            >
              <svg
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 12H5M11 6l-6 6 6 6"
                />
              </svg>
              <span>Dashboard</span>
            </button>
          </div>

          {/* ================= CENTER HEADLINE ================= */}
          <div
            className="w-full flex flex-col items-center text-center shrink-0 my-1 sm:my-2 animate-enter"
            style={{ animationDelay: "0.06s" }}
          >
            <h1 className="text-white text-3xl sm:text-4xl lg:text-[2.85rem] leading-tight tracking-[-0.02em] font-normal drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
              Upgrade for More Access
            </h1>
            <p className="text-white/75 text-xs sm:text-[13.5px] mt-1.5 max-w-md">
              Cancel at any time. By subscribing, you agree to our terms of
              service and privacy policy.
            </p>
          </div>

          {/* ================= MOBILE ONLY: ZERO-SCROLL PLAN SWITCHER ================= */}
          <div
            className="flex lg:hidden justify-center w-full my-1.5 shrink-0 z-20 animate-enter"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="grid grid-cols-4 gap-1 bg-white/12 backdrop-blur-md p-1 rounded-xl border border-white/20 w-full max-w-85">
              {PLANS.map((plan) => {
                const active = selectedPlan.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan)}
                    className={`py-1.5 rounded-lg text-xs tracking-wide transition-all cursor-pointer ${
                      active
                        ? "bg-white text-[#0B1221] shadow-sm"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    {plan.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= PRICING CARDS ================= */}
          <div
            className="w-full grow flex items-center justify-center overflow-hidden animate-enter"
            style={{ animationDelay: "0.14s" }}
          >
            {/* MOBILE SINGLE CARD VIEW */}
            <div className="w-full max-w-90 lg:hidden">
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

      {/* CONTACT POPUP MODAL */}
      {showPopup && (
        <div
          onClick={() => setShowPopup(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md px-4 font-questrial"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white p-7 sm:p-8 border border-slate-200/80 rounded-2xl max-w-sm w-full flex flex-col items-center text-center shadow-2xl animate-modal relative"
          >
            <button
              type="button"
              onClick={() => setShowPopup(false)}
              aria-label="Close"
              className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            <span className="text-[11px] uppercase tracking-widest text-slate-500 bg-slate-100 px-3 py-1 rounded-full mb-3">
              {selectedPlan.name}
            </span>

            <h3 className="text-2xl text-[#0F172A] tracking-tight mb-2">
              Contact Us to Upgrade
            </h3>

            <p className="text-slate-500 mb-6 text-xs sm:text-sm leading-relaxed">
              To activate the {selectedPlan.name} (₹{selectedPlan.price}
              {selectedPlan.totalSaving
                ? ` — Save ₹${selectedPlan.totalSaving}`
                : ""}
              ), reach out to our team directly.
            </p>

            <div className="w-full space-y-3 mb-7">
              <a
                href="tel:+918976501705"
                className="block w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors"
              >
                <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-0.5">
                  Call Us
                </p>
                <p className="text-base text-[#0F172A] tracking-wide">
                  +91 8976501705
                </p>
              </a>

              <a
                href="mailto:Draftonautai@gmail.com"
                className="block w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors"
              >
                <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-0.5">
                  Email Us
                </p>
                <p className="text-base text-[#0F172A]">
                  Draftonautai@gmail.com
                </p>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowPopup(false)}
              className="btn-premium w-full py-2.5 rounded-xl border border-slate-800/80 text-sm text-white tracking-wide cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* ================= PRICING CARD ================= */
function PricingCard({ plan, onSelect }) {
  return (
    <div
      className={`rounded-2xl p-2 flex flex-col justify-between transition-all duration-300 ${
        plan.featured
          ? "bg-white/98 border-2 border-white shadow-[0_20px_50px_rgba(0,0,0,0.28)] lg:-translate-y-1"
          : "bg-white/92 backdrop-blur-xl border border-white/60 shadow-[0_12px_32px_rgba(0,0,0,0.16)] hover:bg-white/98"
      }`}
    >
      {/* INNER TOP SECTION */}
      <div className="bg-slate-50/80 rounded-xl p-4 xl:p-5 border border-slate-200/70 flex flex-col justify-between">
        <div>
          {/* Plan Title & Savings Badge */}
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <h2 className="text-lg xl:text-xl text-[#0F172A] tracking-tight leading-snug">
              {plan.name}
            </h2>
            {plan.badge && (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[10.5px] px-2.5 py-0.5 rounded-full shrink-0">
                {plan.badge}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 leading-relaxed mb-4">
            Perfect for growing businesses and freelancers, taking your projects
            to the next level.
          </p>

          {/* Price Row */}
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl xl:text-[2.2rem] text-[#0F172A] tracking-tight leading-none">
              ₹{plan.price}
            </span>
            <span className="text-xs text-slate-500">{plan.duration}</span>
            {plan.originalPrice && (
              <span className="text-xs text-slate-400 line-through ml-auto">
                ₹{plan.originalPrice}
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-400 mt-1.5">
            Effective ₹{plan.effectiveMonthly}/mo
            {plan.perMonthSaving ? ` • Save ₹${plan.perMonthSaving}/mo` : ""}
          </p>
        </div>

        {/* CTA Button */}
        <button
          type="button"
          onClick={onSelect}
          className={`group w-full py-2.5 px-4 mt-5 rounded-xl text-[13.5px] tracking-wide flex items-center justify-center gap-2 cursor-pointer select-none transition-all duration-200 ${
            plan.featured
              ? "btn-premium text-white border border-slate-800/80"
              : "bg-white text-[#0B1221] border border-slate-200/90 hover:border-[#0B1221] hover:bg-[#0B1221] hover:text-white"
          }`}
        >
          <span className="relative z-10">Get Started</span>
          <svg
            className="relative z-10 w-4 h-4 transition-transform duration-250 group-hover:translate-x-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="1.9"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 12h14M13 6l6 6-6 6"
            />
          </svg>
        </button>
      </div>

      {/* BOTTOM FEATURES LIST */}
      <div className="px-3.5 pt-4 pb-3 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[10.5px] uppercase tracking-widest text-slate-400 mb-3">
            Everything Included
          </p>

          <ul className="space-y-2.5">
            {FEATURES.map((feature, index) => (
              <li key={index} className="flex items-center gap-2.5">
                <CheckCircleIcon />
                <span className="text-[12.5px] text-slate-700 leading-tight">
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

const CheckCircleIcon = () => (
  <svg
    className="w-4 h-4 text-[#0B1221] shrink-0"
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
