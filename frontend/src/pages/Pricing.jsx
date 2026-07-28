import React from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase"; // Ensure this path matches your project structure
import logo from "../assets/logoblue.png"; // Importing the logo

function Pricing() {
  const navigate = useNavigate();

  const handlePlanSelection = (planName) => {
    // Check if user is logged in
    if (!auth.currentUser) {
      // If not logged in, redirect to login page and pass the selected plan
      navigate("/login", {
        state: { returnTo: "/pricing", selectedPlan: planName },
      });
    } else {
      // If logged in, proceed to checkout/dashboard
      console.log(`User logged in. Proceeding to checkout for ${planName}`);
      alert(`Proceeding to payment for the ${planName} plan!`);
    }
  };

  return (
    <>
      <style>
        {`
          /* Apply Futura PT to the entire component */
          .font-futura {
            font-family: "Futura PT", "Futura", sans-serif;
          }
          
          /* Hide scrollbar for Chrome, Safari and Opera */
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          
          /* Hide scrollbar for IE, Edge and Firefox */
          .hide-scrollbar {
            -ms-overflow-style: none;  /* IE and Edge */
            scrollbar-width: none;  /* Firefox */
          }
        `}
      </style>

      {/* 
        Outer wrapper: Fixed to screen height, handles the scrolling, hides the scrollbar.
      */}
      <div className="h-screen w-full overflow-y-auto hide-scrollbar bg-white">
        {/* 
          Inner container: Takes at least full height, centers content. 
          Prevents the top content from being cut off on mobile devices.
        */}
        <div className="min-h-full w-full font-futura text-[#1f1f1f] flex flex-col items-center justify-center px-4 py-12">
          {/* Header Section */}
          <div className="w-full max-w-3xl text-center mb-8 mt-4">
            <h1 className="text-3xl md:text-[40px] leading-tight mb-3 flex flex-wrap items-center justify-center gap-2 md:gap-3 tracking-tight">
              Upgrade for more access to
              <img
                src={logo}
                alt="Logo"
                className="h-12 md:h-17 object-contain translate-y-1"
              />
            </h1>
            <p className="text-xs md:text-sm text-gray-500 max-w-xl mx-auto">
              Cancel at any time. By subscribing, you agree to the terms for our
              service. See how we handle data.
            </p>
          </div>

          {/* Pricing Cards Container */}
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-5 px-2">
            {/* PRO PLAN (Standard styling now) */}
            <div className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow">
              <h2 className="text-2xl font-medium mb-1 mt-1">
                <span className="text-[#0b57d0]">PRO</span> Plan
              </h2>
              <p className="text-gray-500 text-xs mb-4">
                Get essential document creation tools to boost productivity.
              </p>

              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-medium">Rs.899</span>
                  <span className="text-gray-500 text-sm">/mo</span>
                </div>
              </div>

              <button
                onClick={() => handlePlanSelection("PRO")}
                className="w-full bg-white border border-[#0b57d0] text-[#0b57d0] rounded-full py-2 text-sm font-medium mb-5 hover:bg-blue-50 transition-colors shadow-sm"
              >
                Get PRO
              </button>

              <ul className="space-y-3 grow">
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      50 Document Creation
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Create up to 50 legal documents per month
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <MinusIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      NO AUTO FILL DATA
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Manual data entry required for all fields
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      EMAIL SUPPORT
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Standard response times via email
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      Selected Document
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Access to basic document templates
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      Save All Document
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Securely save and store your generated drafts
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* BUSINESS PLAN (Now styled as Recommended) */}
            <div className="relative bg-white rounded-3xl border-2 border-[#0b57d0] p-6 shadow-sm flex flex-col hover:shadow-md transition-shadow">
              <div className="absolute top-0 left-6 transform -translate-y-1/2 bg-white px-2">
                <span className="text-[#0b57d0] text-[10px] font-bold tracking-wider uppercase">
                  Recommended
                </span>
              </div>

              <h2 className="text-2xl font-medium mb-1">
                <span className="text-[#0b57d0]">BUSINESS</span> Plan
              </h2>
              <p className="text-gray-500 text-xs mb-4">
                Work smarter and create faster with unlimited automation.
              </p>

              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-medium">Rs.1,999</span>
                  <span className="text-gray-500 text-sm">/mo</span>
                </div>
              </div>

              <button
                onClick={() => handlePlanSelection("BUSINESS")}
                className="w-full bg-[#0b57d0] text-white rounded-full py-2 text-sm font-medium mb-5 hover:bg-[#0842a0] transition-colors shadow-sm"
              >
                Get BUSINESS
              </button>

              <ul className="space-y-3 grow">
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      Unlimited
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Generate unlimited legal documents with no caps
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      AUTO FILL DATA
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Save time with smart auto-filling capabilities
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      Priority Support
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Get faster resolutions and dedicated assistance
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      All Documents
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      Full access to all premium document templates
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <CheckIcon />
                  <div>
                    <p className="text-sm font-medium text-gray-900 leading-tight">
                      Save All Document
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
    </>
  );
}

export default Pricing;

/* Reusable SVG Icons tailored for tighter spacing */
const CheckIcon = () => (
  <svg
    className="w-4 h-4 text-gray-800 shrink-0 mt-0.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

const MinusIcon = () => (
  <svg
    className="w-4 h-4 text-gray-400 shrink-0 mt-0.5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2.5"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
  </svg>
);
