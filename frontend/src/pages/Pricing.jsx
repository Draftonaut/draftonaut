import React, { useState } from "react";
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logo.png";

function Pricing() {
  const [showPopup, setShowPopup] = useState(false);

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

          /* Hide scrollbar completely to enforce zero-scroll */
          .no-scroll::-webkit-scrollbar {
            display: none;
          }
          .no-scroll {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }

          /* CLIP-TYPE ANIMATIONS */
          @keyframes clipReveal {
            0% { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
            100% { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
          }
          .clip-type {
            display: block;
            clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
            white-space: normal;
          }
          
          /* Slowed down slightly for a more premium reveal effect */
          .type-1 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; white-space: nowrap; }
          .type-2 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.6s forwards; white-space: nowrap; }
          .type-3 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 1.0s forwards; white-space: nowrap; }
          .type-4 { animation: clipReveal 0.8s cubic-bezier(0.16, 1, 0.3, 1) 1.4s forwards; }
          
          /* Fade in for the pricing card */
          .animate-fade-in {
            animation: fadeIn 1s ease-out 1.2s forwards;
            opacity: 0;
          }
          @keyframes fadeIn {
            to { opacity: 1; }
          }
        `}
      </style>

      {/* Main Container */}
      <div className="fixed inset-0 w-full overflow-hidden flex bg-slate-50">
        {/* BACKGROUND IMAGE */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* ================= LEFT SIDE: LOGO & TYPEWRITER TEXT ================= */}
        <div className="hidden lg:flex absolute left-0 top-0 h-full w-1/2 z-10 flex-col justify-center px-16 xl:px-24">
          <img
            src={logo}
            alt="Logo"
            className="absolute top-12 left-16 xl:left-24 h-16 object-contain"
          />

          {/* MAIN HEADLINE WITH CLIP ANIMATION */}
          <div className="flex flex-col items-start text-[#0169fe] text-[4rem] xl:text-[6.5rem] leading-[0.85] tracking-normal font-barlow-condensed font-light uppercase">
            <span className="clip-type type-1">UPGRADE</span>
            <span className="clip-type type-2">FOR MORE</span>
            <span className="clip-type type-3">ACCESS</span>
          </div>

          {/* SUB-HEADLINE */}
          <p className="font-agrandir text-[1rem] xl:text-[1.1rem] leading-snug font-light mt-6 clip-type type-4  opacity-90 tracking-wide max-w-md xl:max-w-lg whitespace-normal drop-shadow-sm">
            Cancel at any time. By subscribing, you agree to our terms of
            service and privacy policy.
          </p>
        </div>

        {/* ================= RIGHT SIDE: PRICING CARD ================= */}
        {/* Removed bg-white/95, backdrop-blur-md, and border-l to make it completely transparent */}
        <div className="absolute right-0 top-0 h-full w-full lg:w-1/2 z-20 flex flex-col bg-transparent no-scroll overflow-y-auto">
          {/* MOBILE LOGO HEADER (Hidden on Desktop) */}
          <div className="w-full flex justify-center lg:hidden py-6 shrink-0 bg-transparent absolute top-0 left-0 z-30">
            <img
              src={logo}
              alt="Logo"
              className="h-12 object-contain drop-shadow-sm"
            />
          </div>

          {/* Center the card perfectly in the right panel */}
          <div className="flex-grow flex items-center justify-center p-6 md:p-12 mt-16 lg:mt-0 animate-fade-in">
            {/* BUSINESS PLAN CARD - ZERO ROUNDER */}
            <div className="w-full max-w-[340px] md:max-w-[380px] bg-white rounded-none border border-gray-200 p-8 shadow-2xl flex flex-col relative">
              {/* Recommended Tag */}
              <div className="absolute top-0 left-0 w-full text-center bg-gray-900 text-white py-1.5">
                <span className="text-[10px] md:text-xs font-barlow-condensed tracking-[0.25em] uppercase">
                  Recommended
                </span>
              </div>

              <h2 className="text-4xl font-barlow-condensed font-medium mt-6 tracking-wide text-center text-gray-900">
                BUSINESS PLAN
              </h2>
              <p className="font-agrandir text-gray-500 text-xs text-center mb-6 mt-2">
                Work smarter and create faster with unlimited automation.
              </p>

              {/* PRICING SECTION - Strikethrough & New Price */}
              <div className="mb-8 flex flex-col items-center justify-center">
                <span className="text-gray-400 line-through font-barlow-condensed text-xl tracking-wide mb-1">
                  Rs.3,999
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-5xl lg:text-6xl font-barlow-condensed font-medium text-gray-900 tracking-tight">
                    Rs.1,511
                  </span>
                  <span className="font-agrandir text-gray-500 text-sm">
                    /mo
                  </span>
                </div>
              </div>

              {/* Gradient Button - Exact Colors & Zero Rounder */}
              <button
                onClick={() => setShowPopup(true)}
                style={{
                  background:
                    "linear-gradient(178deg, rgba(166, 133, 237, 1) 0%, rgba(255, 255, 255, 1) 100%)",
                }}
                className="w-full text-gray-900 rounded-none py-3.5 text-lg lg:text-xl font-barlow-condensed font-medium tracking-[0.15em] mb-8 border border-gray-300 shadow-sm transition-transform active:scale-95 hover:opacity-90"
              >
                GET BUSINESS PLAN
              </button>

              {/* Features List */}
              <ul className="space-y-4 font-agrandir flex-col items-center">
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 leading-tight">
                      Unlimited Documents
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Generate legal documents with no caps
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 leading-tight">
                      Auto-Fill Data
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Save time with smart auto-filling capabilities
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 leading-tight">
                      Priority Support
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Get faster resolutions and dedicated assistance
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 leading-tight">
                      Secure Storage
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Securely save and store your generated drafts
                    </p>
                  </div>
                </li>
              </ul>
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

            <div className="w-12 h-[2px] bg-[#a685ed] mb-6"></div>

            <p className="font-agrandir text-gray-600 mb-8 text-xs md:text-sm px-2">
              To upgrade to the Business Plan, please reach out to our team
              directly.
            </p>

            <div className="w-full flex flex-col gap-6 mb-10">
              <div className="text-center">
                <p className="font-agrandir text-[10px] md:text-xs text-gray-400 uppercase tracking-widest mb-1">
                  Call Us
                </p>
                <p className="font-barlow-condensed text-xl md:text-2xl text-gray-900 tracking-wider">
                  +91 7350212350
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

export default Pricing;

/* Minimal Check Icon */
const CheckIcon = () => (
  <svg
    className="w-4 h-4 text-[#a685ed] shrink-0 mt-0.5 md:mt-1"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path strokeLinecap="square" strokeLinejoin="miter" d="M5 13l4 4L19 7" />
  </svg>
);
