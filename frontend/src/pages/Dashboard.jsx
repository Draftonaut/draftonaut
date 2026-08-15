import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import logo from "../assets/logoblue.png";
import mobileLogo from "../assets/logo.png";
import bgImage from "../assets/bg.webp";
import mobileBgImage from "../assets/mobilebg.webp";

function Navbar({ onMyWorkClick }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [companyDropdownOpen, setCompanyDropdownOpen] = useState(false);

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
    <div
      className="fixed top-0 left-0 right-0 z-50 px-6"
      style={{
        background:
          "linear-gradient(180deg, rgba(2, 105, 255, 0.25) 0%, rgba(255, 255, 255, 0) 100%)",
      }}
    >
      <nav className="w-full h-20 flex items-center justify-between md:px-17">
        {/* Desktop Logo */}
        <img
          src={logo}
          alt="Draftonaut"
          className="hidden md:block h-10 md:h-15 object-contain cursor-pointer"
          onClick={() => navigate("/")}
        />

        {/* Mobile Logo */}
        <img
          src={mobileLogo}
          alt="Draftonaut"
          className="block md:hidden h-12 object-contain cursor-pointer"
          onClick={() => navigate("/")}
        />

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 ml-auto mr-8">
          <button
            onClick={onMyWorkClick}
            className="font-sans text-white hover:text-blue-600 transition rounded-none"
          >
            My Work
          </button>
          <button
            onClick={() => navigate("/pricing")}
            className="font-sans text-white hover:text-blue-600 transition rounded-none"
          >
            Pricing
          </button>

          {/* Desktop "Company" Dropdown for Compliance Pages */}
          <div
            className="relative"
            onMouseEnter={() => setCompanyDropdownOpen(true)}
            onMouseLeave={() => setCompanyDropdownOpen(false)}
          >
            <button className="font-sans text-white hover:text-blue-600 transition flex items-center gap-1.5 rounded-none py-2">
              Company
              <svg
                className={`w-4 h-4 transition-transform duration-200 ${companyDropdownOpen ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {companyDropdownOpen && (
              <div className="absolute top-full left-0 w-56 bg-white shadow-xl border border-slate-200 py-2 rounded-none animate-in fade-in slide-in-from-top-2 duration-200">
                <button
                  onClick={() => navigate("/about-us")}
                  className="w-full text-left px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  About Us
                </button>
                <button
                  onClick={() => navigate("/contact-us")}
                  className="w-full text-left px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  Contact Us
                </button>
                <button
                  onClick={() => navigate("/privacy-policy")}
                  className="w-full text-left px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => navigate("/terms-and-conditions")}
                  className="w-full text-left px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  Terms & Conditions
                </button>
                <button
                  onClick={() => navigate("/refund-policy")}
                  className="w-full text-left px-5 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  Refund Policy
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Desktop Auth */}
          <div className="hidden md:block relative">
            {userEmail ? (
              <>
                <button
                  onClick={() => setOpen(!open)}
                  className="w-10 h-10 bg-blue-600 text-white font-semibold shadow-md hover:bg-blue-700 transition rounded-full"
                >
                  {firstLetter}
                </button>
                {open && (
                  <div className="absolute right-0 top-14 w-72 bg-white shadow-xl border border-slate-200 overflow-hidden rounded-none">
                    <div className="p-4 border-b border-slate-100 bg-slate-50">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {userEmail}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-red-600 font-medium hover:bg-red-50 transition rounded-none"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={handleLogin}
                className="group flex items-center gap-3 bg-linear-to-r from-blue-500 to-indigo-500 text-white pl-6 pr-1.5 py-1.5 font-medium hover:from-blue-600 hover:to-indigo-600 transition-all duration-300 shadow-md hover:shadow-lg rounded-full"
              >
                <span>Login</span>
                <div className="bg-white text-gray-800 w-8 h-8 flex items-center justify-center shadow-sm group-hover:translate-x-1 transition-transform duration-300 rounded-full">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </div>
              </button>
            )}
          </div>

          {/* Slim Mobile Menu Icon */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1 text-white focus:outline-none hover:opacity-80 transition-opacity rounded-none"
          >
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Modern Glassmorphism Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-4 right-4 max-h-[80vh] overflow-y-auto bg-white/95 backdrop-blur-xl shadow-2xl border border-slate-200/50 flex flex-col transition-all duration-300 rounded-none">
          <button
            onClick={() => {
              onMyWorkClick();
              setMobileMenuOpen(false);
            }}
            className="p-4 border-b border-slate-100 text-left font-semibold text-slate-800 hover:bg-slate-50 active:bg-slate-100 transition-colors rounded-none"
          >
            My Work
          </button>
          <button
            onClick={() => {
              navigate("/pricing");
              setMobileMenuOpen(false);
            }}
            className="p-4 border-b border-slate-100 text-left font-semibold text-slate-800 hover:bg-slate-50 active:bg-slate-100 transition-colors rounded-none"
          >
            Pricing
          </button>

          {/* Mobile Compliance Links */}
          <div className="bg-slate-50 py-2">
            <p className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              Company
            </p>
            <button
              onClick={() => {
                navigate("/about-us");
                setMobileMenuOpen(false);
              }}
              className="w-full p-4 border-b border-slate-100 text-left text-sm text-slate-600 hover:bg-white transition-colors"
            >
              About Us
            </button>
            <button
              onClick={() => {
                navigate("/contact-us");
                setMobileMenuOpen(false);
              }}
              className="w-full p-4 border-b border-slate-100 text-left text-sm text-slate-600 hover:bg-white transition-colors"
            >
              Contact Us
            </button>
            <button
              onClick={() => {
                navigate("/privacy-policy");
                setMobileMenuOpen(false);
              }}
              className="w-full p-4 border-b border-slate-100 text-left text-sm text-slate-600 hover:bg-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => {
                navigate("/terms-and-conditions");
                setMobileMenuOpen(false);
              }}
              className="w-full p-4 border-b border-slate-100 text-left text-sm text-slate-600 hover:bg-white transition-colors"
            >
              Terms & Conditions
            </button>
            <button
              onClick={() => {
                navigate("/refund-policy");
                setMobileMenuOpen(false);
              }}
              className="w-full p-4 border-b border-slate-100 text-left text-sm text-slate-600 hover:bg-white transition-colors"
            >
              Refund Policy
            </button>
          </div>

          {userEmail ? (
            <button
              onClick={handleLogout}
              className="p-4 text-left font-semibold text-red-500 hover:bg-red-50 active:bg-red-100 transition-colors truncate rounded-none mt-2"
            >
              Logout ({userEmail})
            </button>
          ) : (
            <div className="p-4 mt-2">
              <button
                onClick={() => {
                  handleLogin();
                  setMobileMenuOpen(false);
                }}
                className="group flex w-full justify-between items-center bg-linear-to-r from-blue-500 to-indigo-500 text-white pl-6 pr-1.5 py-1.5 font-medium hover:from-blue-600 hover:to-indigo-600 transition-all duration-300 shadow-md rounded-full"
              >
                <span>Login</span>
                <div className="bg-white text-gray-800 w-8 h-8 flex items-center justify-center shadow-sm rounded-full">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2.5"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </div>
              </button>
            </div>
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

  useEffect(() => {
    const user = auth.currentUser;
    if (user) getDrafts(user.uid);

    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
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

  const deleteDraft = async (e, draftId) => {
    e.stopPropagation();
    try {
      await axios.delete(
        `https://draftonaut.onrender.com/api/drafts/${draftId}`,
      );
      setDrafts(drafts.filter((draft) => draft._id !== draftId));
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
          {
            title: draft.title || "Saved Document Bundle",
            html: documentHtml,
          },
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
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}
      </style>

      <div className="h-screen w-full overflow-y-auto hide-scrollbar relative">
        <div
          className="fixed inset-0 z-[-1]"
          style={{
            backgroundImage: `url(${isMobile ? mobileBgImage : bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        <div className="min-h-screen">
          <Navbar
            onMyWorkClick={() =>
              handleProtectedAction(() => setShowPopup(true))
            }
          />

          <div className="fixed bottom-32 left-4 md:bottom-45 md:left-21 flex gap-2 md:gap-4 z-40">
            <button
              onClick={() =>
                handleProtectedAction(() => navigate("/all-documents"))
              }
              className="bg-white/10 backdrop-blur-md border border-white/60 text-white md:border-blue-600 md:text-blue-600 px-4 py-2 text-xs md:text-base md:px-8 md:py-3 font-semibold shadow-lg hover:bg-white/20 md:hover:bg-blue-600 md:hover:text-white transition-all duration-300 rounded-none"
            >
              Start Drafting
            </button>
          </div>
        </div>

        {/* 1. Login Required Modal */}
        {showLoginPrompt && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-60 flex items-center justify-center p-4 transition-opacity rounded-none">
            <div className="bg-white w-full max-w-sm shadow-2xl p-6 md:p-8 text-center animate-in fade-in zoom-in-95 duration-200 rounded-none">
              <div className="mx-auto flex items-center justify-center h-16 w-16 bg-blue-100 mb-6 rounded-none border border-blue-200">
                <svg
                  className="h-8 w-8 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">
                Login Required
              </h2>
              <p className="text-slate-500 mb-8">
                Please log in to your account to view your work and start
                drafting documents.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                <button
                  onClick={() => setShowLoginPrompt(false)}
                  className="w-full sm:w-auto px-6 py-2.5 font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors rounded-none"
                >
                  Cancel
                </button>
                <button
                  onClick={() => navigate("/login")}
                  className="w-full sm:w-auto px-6 py-2.5 font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg transition-all rounded-none"
                >
                  Go to Login
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. Document History (My Work) Modal */}
        {showPopup && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-60 flex items-center justify-center p-4 transition-opacity">
            <div className="bg-white w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 rounded-none">
              {/* Header */}
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center rounded-none">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">My Work</h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage and edit your saved drafts
                  </p>
                </div>
                <button
                  onClick={() => setShowPopup(false)}
                  className="p-2 bg-white text-slate-400 border border-slate-200 hover:text-slate-700 hover:bg-slate-50 transition-colors rounded-full"
                >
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* List */}
              <div className="p-6 overflow-y-auto grow space-y-3 hide-scrollbar bg-slate-50/30">
                {drafts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-center">
                    <div className="h-16 w-16 bg-slate-100 flex items-center justify-center mb-4 border border-slate-200 rounded-none">
                      <svg
                        className="w-8 h-8 text-slate-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.5"
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <p className="text-slate-800 font-medium">
                      No documents yet
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Start drafting to see your work here.
                    </p>
                  </div>
                ) : (
                  drafts.map((draft) => (
                    <div
                      key={draft._id}
                      className="group flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white border border-slate-200 p-4 sm:p-5 hover:border-blue-300 hover:shadow-md transition-all gap-4 rounded-none"
                    >
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-800 truncate text-lg">
                          {draft.title || "Untitled Document"}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-blue-50 text-blue-700 rounded-none">
                            {draft.status || "Draft"}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 w-full sm:w-auto">
                        <button
                          onClick={() => handleEditDraft(draft)}
                          className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition shadow-sm rounded-none"
                        >
                          Edit
                        </button>
                        <button
                          onClick={(e) => deleteDraft(e, draft._id)}
                          className="flex-1 sm:flex-none px-4 py-2 bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition rounded-none"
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
      </div>
    </>
  );
}

export default Dashboard;
