import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/logoblue.png";
import mobileLogo from "../assets/logo.png";
import pcbgImage from "../assets/pcbg.png";
import mobileBgImage from "../assets/mobilebg.jpg";

function Navbar({ onMyWorkClick }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogin = () => {
    navigate("/login");
  };

  const userEmail = auth.currentUser?.email || "";
  const firstLetter = userEmail ? userEmail.charAt(0).toUpperCase() : "";

  return (
    <div className="fixed top-0 left-0 right-0 z-40 px-4 md:px-6 bg-transparent">
      <nav className="w-full h-20 md:h-24 flex items-center justify-between max-w-350 mx-auto">
        {/* Left Side Desktop Logo */}
        <div
          className="flex-1 flex items-center justify-start cursor-pointer"
          onClick={() => navigate("/")}
        >
          <img
            src={mobileLogo}
            alt="Draftonaut"
            className="hidden md:block h-12 md:h-16 object-contain object-left"
          />
        </div>

        {/* Mobile Logo */}
        <div
          className="flex-1 flex items-center justify-start md:hidden cursor-pointer"
          onClick={() => navigate("/")}
        >
          <img
            src={mobileLogo}
            alt="Draftonaut"
            className="h-16 sm:h-16 object-contain object-left"
          />
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex flex-1 items-center justify-end gap-8 lg:gap-10">
          <div className="flex items-center gap-8 lg:gap-10 text-xs lg:text-sm font-normal">
            <button
              onClick={() => navigate("/all-documents")}
              className="text-[#0169FE] hover:text-[#0153CB] transition-colors tracking-widest uppercase"
            >
              Templates
            </button>
            <button
              onClick={onMyWorkClick}
              className="text-[#0169FE] font-medium hover:text-[#0153CB] transition-colors tracking-widest uppercase"
            >
              My Work
            </button>
            {/* NEW: Client Payments Button */}
            <button
              onClick={() => navigate("/client-payments")}
              className="text-[#0169FE] hover:text-[#0153CB] transition-colors tracking-widest uppercase"
            >
              Client Payments
            </button>
            <button
              onClick={() => navigate("/pricing")}
              className="text-[#0169FE] hover:text-[#0153CB] transition-colors tracking-widest uppercase"
            >
              Pricing
            </button>
          </div>

          {/* Desktop Auth */}
          <div className="relative ml-2 lg:ml-4">
            {userEmail ? (
              <>
                <button
                  onClick={() => setOpen(!open)}
                  className="w-10 h-10 lg:w-11 lg:h-11 bg-[#0169FE] text-white font-normal text-sm hover:bg-[#0153CB] transition-colors rounded-full flex items-center justify-center ring-2 ring-[#0169FE]/20 ring-offset-2 ring-offset-transparent"
                >
                  {firstLetter}
                </button>
                {open && (
                  <div className="absolute right-0 top-14 w-64 bg-white/95 backdrop-blur-xl shadow-2xl border border-[#0169FE]/10 rounded-none z-50">
                    <div className="p-4 border-b border-[#0169FE]/10 bg-[#0169FE]/5">
                      <p className="text-sm font-normal text-[#0169FE] truncate">
                        {userEmail}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-[#0169FE] font-normal hover:bg-[#0169FE]/5 transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="text-[#0169FE] border border-[#0169FE]/40 px-5 py-2 lg:px-6 lg:py-2.5 rounded-none hover:bg-[#0169FE] hover:text-white font-normal tracking-widest uppercase transition-all"
              >
                Login
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu Icon */}
        <div className="flex-1 flex justify-end md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 sm:p-2 text-white focus:outline-none hover:opacity-80 transition-opacity rounded-none"
          >
            <svg
              className="w-7 h-7 sm:w-8 sm:h-8 font-light"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-20 sm:top-24 left-4 right-4 bg-white/98 backdrop-blur-2xl shadow-2xl border border-[#0169FE]/10 flex flex-col rounded-none z-50">
          <button
            onClick={() => {
              navigate("/all-documents");
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            Templates
          </button>
          <button
            onClick={() => {
              onMyWorkClick();
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-medium text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            My Work
          </button>
          {/* NEW: Client Payments Button (Mobile) */}
          <button
            onClick={() => {
              navigate("/client-payments");
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            Client Payments
          </button>
          <button
            onClick={() => {
              navigate("/pricing");
              setMobileMenuOpen(false);
            }}
            className="p-4 sm:p-5 border-b border-[#0169FE]/10 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
          >
            Pricing
          </button>
          {userEmail ? (
            <button
              onClick={handleLogout}
              className="p-4 sm:p-5 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
            >
              Logout
            </button>
          ) : (
            <button
              onClick={() => {
                handleLogin();
                setMobileMenuOpen(false);
              }}
              className="p-4 sm:p-5 text-left font-normal text-sm sm:text-base tracking-wider text-[#0169FE] hover:bg-[#0169FE]/5 transition-colors"
            >
              Login
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [activeTab, setActiveTab] = useState("Agreements");

  const tabs = ["Agreements", "Notices", "Letters", "Forms"];

  // Typewriter Effect State
  const [typewriterText, setTypewriterText] = useState("");
  const fullText = "Draftonaut AI coming soon...";

  useEffect(() => {
    // Check Auth and get drafts
    const user = auth.currentUser;
    if (user) getDrafts(user.uid);

    // Handle Resize
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);

    // Typewriter Effect Logic
    let index = 0;
    const timer = setInterval(() => {
      setTypewriterText(fullText.substring(0, index + 1));
      index++;
      if (index === fullText.length) {
        clearInterval(timer);
      }
    }, 100); // Speed of typing in ms

    return () => {
      window.removeEventListener("resize", handleResize);
      clearInterval(timer);
    };
  }, []);

  const getDrafts = async (uid) => {
    try {
      const response = await axios.get(
        `https://draftonaut.onrender.com/api/drafts/${uid}`,
      );
      setDrafts(response.data.drafts);
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditDraft = (draft) => {
    const documentHtml =
      draft.html || draft.content || draft.text || draft.agreementHtml || "";
    if (
      draft.status === "Saved Bundle" ||
      (draft.title && draft.title.includes("Bundle")) ||
      documentHtml
    ) {
      localStorage.setItem(
        "generatedDocuments",
        JSON.stringify([
          { title: draft.title || "Saved Document Bundle", html: documentHtml },
        ]),
      );
      navigate("/document-preview");
    } else {
      navigate(`/draft/${draft._id}`);
    }
  };

  const handleProtectedAction = (actionCallback) => {
    if (!auth.currentUser) {
      setShowLoginPrompt(true);
    } else {
      actionCallback();
    }
  };

  return (
    <>
      <style>
        {`
          body { overflow: hidden; margin: 0; padding: 0; }
          
          /* Restored ultra-light font */
          .font-futura {
            font-family: "Futura PT", "Futura", "Trebuchet MS", sans-serif;
            font-weight: 300; 
          }
          
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }

          .hide-scrollbar::-webkit-scrollbar { display: none; }
          .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(15px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          .animate-fade-in-up { animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          
          @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
          .animate-blink { animation: blink 1s step-end infinite; }
        `}
      </style>

      {/* Main Fixed Container */}
      <div className="h-screen w-full flex flex-col relative font-futura overflow-hidden bg-white">
        {/* Background Image - Fully Visible */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${isMobile ? mobileBgImage : pcbgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        <Navbar
          onMyWorkClick={() => handleProtectedAction(() => setShowPopup(true))}
        />

        {/* --- CENTER HERO SECTION --- */}
        <main className="flex-1 flex flex-col items-start justify-center px-4 md:px-6 relative z-10 w-full max-w-4xl mx-auto -mt-6 md:-mt-10">
          {/* Typewriter Heading */}
          <div className="w-full mb-4 md:mb-6 pl-1 md:pl-2">
            <h1 className="text-4xl sm:text-5xl md:text-[3.5rem] text-[#0169FE] font-light tracking-tight min-h-12 sm:min-h-16 md:min-h-20 leading-tight">
              {typewriterText}
              <span className="inline-block w-0.5 md:w-0.75 h-8 sm:h-10 md:h-14 bg-[#0169FE] ml-1 align-middle animate-blink"></span>
            </h1>
          </div>

          {/* Navigation Options (Tabs) - One Line on Mobile */}
          <div
            className="flex flex-nowrap overflow-x-auto hide-scrollbar justify-start gap-2 sm:gap-2.5 md:gap-4 mb-4 md:mb-5 w-full pl-1 md:pl-2 animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={
                  activeTab === tab
                    ? {
                        backgroundColor: "#BD95F3",
                        backgroundImage:
                          "linear-gradient(90deg, rgba(189, 149, 243, 1) 0%, rgba(255, 255, 255, 1) 100%)",
                      }
                    : {}
                }
                className={`whitespace-nowrap shrink-0 px-4 py-2 sm:px-5 sm:py-2.5 rounded-none text-xs sm:text-sm md:text-base font-light tracking-wide transition-all duration-300 ${
                  activeTab === tab
                    ? "text-white font-normal shadow-md"
                    : "bg-white/60 text-[#0169FE] hover:bg-white border-transparent"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Locked Meta AI Style Search Bar */}
          <div
            className="w-full relative animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="bg-white/80 rounded-none p-1.5 sm:p-2.5 pl-4 sm:pl-6 flex items-center shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#0169FE]/10 transition-all">
              {/* Input Field - Disabled */}
              <input
                type="text"
                disabled
                placeholder={`Ask Draftonaut AI about ${activeTab}...`}
                className="flex-1 bg-transparent border-none text-[#0169FE] py-2 sm:py-3 pr-2 sm:pr-4 text-base sm:text-lg md:text-xl outline-none placeholder:text-[#0169FE]/60 font-light w-full cursor-not-allowed"
              />

              {/* Submit Lock Button - Rounded Full (As requested) */}
              <button
                disabled
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0169FE]/50 flex items-center justify-center text-white cursor-not-allowed shrink-0 sm:mr-1 shadow-sm"
              >
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </button>
            </div>
          </div>

          <p
            className="w-full text-left pl-1 md:pl-2 text-[#0169FE]/80 text-xs sm:text-sm mt-4 md:mt-6 font-normal tracking-wide animate-fade-in-up"
            style={{ animationDelay: "0.3s" }}
          >
            Generating millions of precise legal clauses for professionals CIDCO
            Doumentations & all.
          </p>
        </main>

        {/* --- MODALS --- */}

        {/* "My Work" Modal */}
        {showPopup && (
          <div className="fixed inset-0 bg-[#0169FE]/10 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
            <div className="bg-white/95 backdrop-blur-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl border border-white rounded-none animate-fade-in-up">
              {/* Modal Header */}
              <div className="p-5 sm:p-6 md:p-8 border-b border-[#0169FE]/10 flex justify-between items-center bg-[#0169FE]/5 shrink-0">
                <div>
                  <h2 className="text-xl sm:text-2xl font-normal text-[#0169FE] tracking-wide uppercase">
                    My Work
                  </h2>
                  <p className="text-xs sm:text-sm text-[#0169FE] mt-1 font-light tracking-wide">
                    Manage and edit your saved drafts
                  </p>
                </div>
                <button
                  onClick={() => setShowPopup(false)}
                  className="p-2 text-[#0169FE] hover:bg-[#0169FE]/10 transition-colors border border-transparent rounded-none bg-white/50"
                >
                  <svg
                    className="w-5 h-5 sm:w-6 sm:h-6 font-light"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1"
                  >
                    <path
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Modal List */}
              <div className="p-4 sm:p-6 md:p-8 overflow-y-auto grow space-y-3 sm:space-y-4 hide-scrollbar bg-[#0169FE]/2">
                {drafts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 sm:h-48 text-center opacity-80">
                    <p className="text-[#0169FE] font-normal tracking-wide text-base sm:text-lg">
                      No documents saved yet.
                    </p>
                  </div>
                ) : (
                  drafts.map((draft) => (
                    <div
                      key={draft._id}
                      className="group flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-[#0169FE]/10 p-4 sm:p-5 md:p-6 rounded-none hover:border-[#0169FE]/40 hover:shadow-lg transition-all gap-3 sm:gap-4"
                    >
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <h4 className="font-normal text-[#0169FE] truncate text-base sm:text-lg tracking-wide">
                          {draft.title || "Untitled Document"}
                        </h4>
                        <span className="inline-block mt-1 sm:mt-2 px-2 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-normal bg-[#0169FE]/5 border border-[#0169FE]/20 text-[#0169FE] rounded-none uppercase tracking-widest">
                          {draft.status || "Draft"}
                        </span>
                      </div>
                      <div className="flex gap-2 sm:gap-3 w-full sm:w-auto shrink-0 mt-2 sm:mt-0">
                        <button
                          onClick={() => {
                            setShowPopup(false);
                            handleEditDraft(draft);
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 sm:px-6 sm:py-2.5 bg-transparent border border-[#0169FE]/30 text-[#0169FE] text-xs sm:text-sm font-normal hover:bg-[#0169FE] hover:text-white hover:border-[#0169FE] transition-all rounded-none uppercase tracking-wider"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation(); /* delete logic */
                          }}
                          className="flex-1 sm:flex-none px-4 py-2 sm:px-6 sm:py-2.5 bg-transparent border border-[#0169FE]/30 text-[#0169FE] text-xs sm:text-sm font-normal hover:bg-[#0169FE] hover:text-white hover:border-[#0169FE] transition-all rounded-none uppercase tracking-wider"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Login Required Modal */}
        {showLoginPrompt && (
          <div className="fixed inset-0 bg-[#0169FE]/10 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-white border border-[#0169FE]/20 w-full max-w-sm shadow-2xl p-6 sm:p-10 text-center rounded-none">
              <div className="mx-auto flex items-center justify-center h-12 w-12 sm:h-16 sm:w-16 bg-[#0169FE]/10 mb-6 sm:mb-8 rounded-none border border-[#0169FE]/20">
                <svg
                  className="h-6 w-6 sm:h-8 sm:w-8 text-[#0169FE] font-light"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1"
                >
                  <path
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl font-normal text-[#0169FE] mb-2 sm:mb-3 tracking-wide">
                Login Required
              </h2>
              <p className="text-[#0169FE] mb-8 sm:mb-10 text-sm sm:text-base font-light leading-relaxed">
                Please log in to your account to view your work and start
                drafting documents.
              </p>
              <div className="flex flex-col gap-3 sm:gap-4">
                <button
                  onClick={() => navigate("/login")}
                  className="w-full px-4 py-3 sm:px-6 sm:py-4 text-sm sm:text-base font-normal tracking-widest uppercase text-white bg-[#0169FE] hover:bg-[#0153CB] rounded-none transition-colors"
                >
                  Go to Login
                </button>
                <button
                  onClick={() => setShowLoginPrompt(false)}
                  className="w-full px-4 py-3 sm:px-6 sm:py-4 text-sm sm:text-base font-normal tracking-widest uppercase text-[#0169FE] bg-transparent border border-[#0169FE]/20 hover:bg-[#0169FE]/5 rounded-none transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Dashboard;
