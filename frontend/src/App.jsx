import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";

// Import your logo from the assets folder here
import logo from "./assets/logoblue.png";

// Firebase setup
import { auth } from "./firebase";

// Pages
import Dashboard from "./pages/Dashboard";
import NewAgreement from "./pages/NewAgreement";
import UploadDocument from "./pages/UploadDocument";
import ReviewData from "./pages/ReviewData";
import OwnershipHistory from "./pages/OwnershipHistory";
import GenerateAgreement from "./pages/GenerateAgreement";
import AllDocuments from "./pages/alldocument";
import DocumentGenerator from "./pages/DocumentGenerator";
import DocumentPreview from "./pages/DocumentPreview";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Pricing from "./pages/Pricing";

// MOU Form and MOU Template
import Mou from "./pages/MouInputForm";
import MouTemplate from "./templates/MouTemplate";

// =========================================================
// ---> ADDED: COMMON FORM GIFT DEED <---
// =========================================================
import CommonFormGiftDeedInput from "./pages/CommonFormGiftDeedInput";
import CommonFormTemplate from "./templates/CommonFormTemplate.jsx";
// Heirship Form
import NewHeirship from "./pages/heirship";

// Will Form
import NewWill from "./pages/NewWill";

// Leave and License
import LeaveAndLicense from "./pages/LeaveAndLicense";

// Reconveyance
import Reconveyance from "./pages/Reconveyance";

// =========================================================
// COMPLIANCE PAGES
// =========================================================
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import RefundPolicy from "./pages/RefundPolicy";

// =====================================
// PROTECTED ROUTE COMPONENT
// =====================================

function ProtectedRoute({ children }) {
  const [user, setUser] = useState(undefined);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <style>
          {`
            @keyframes glow-fade {
              0%, 100% {
                opacity: 0.5;
                filter: drop-shadow(0 0 5px rgba(59, 130, 246, 0.4));
                transform: scale(0.95);
              }
              50% {
                opacity: 1;
                filter: drop-shadow(0 0 25px rgba(59, 130, 246, 0.9));
                transform: scale(1.05);
              }
            }
            .animate-glow-fade {
              animation: glow-fade 2s ease-in-out infinite;
            }
          `}
        </style>
        <img
          src={logo}
          alt="Loading App..."
          className="h-25 object-contain animate-glow-fade"
        />
      </div>
    );
  }

  return user ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
}

// =====================================
// MAIN APP COMPONENT
// =====================================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ---------------- Public Routes ---------------- */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/" element={<Dashboard />} />

        {/* ========================================================= */}
        {/* COMPLIANCE PAGES                                          */}
        {/* ========================================================= */}
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsConditions />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />

        {/* ---------------- Protected Routes ---------------- */}
        <Route
          path="/new-agreement"
          element={
            <ProtectedRoute>
              <NewAgreement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upload-document"
          element={
            <ProtectedRoute>
              <UploadDocument />
            </ProtectedRoute>
          }
        />

        <Route
          path="/review-data"
          element={
            <ProtectedRoute>
              <ReviewData />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ownership-history"
          element={
            <ProtectedRoute>
              <OwnershipHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/generate-agreement"
          element={
            <ProtectedRoute>
              <GenerateAgreement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/draft/:id"
          element={
            <ProtectedRoute>
              <GenerateAgreement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/all-documents"
          element={
            <ProtectedRoute>
              <AllDocuments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/document-generator"
          element={
            <ProtectedRoute>
              <DocumentGenerator />
            </ProtectedRoute>
          }
        />

        <Route
          path="/document-preview"
          element={
            <ProtectedRoute>
              <DocumentPreview />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mou"
          element={
            <ProtectedRoute>
              <Mou />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mou-preview"
          element={
            <ProtectedRoute>
              <MouTemplate />
            </ProtectedRoute>
          }
        />

        {/* ========================================================= */}
        {/* ---> ADDED: COMMON FORM GIFT DEED ROUTES <---             */}
        {/* ========================================================= */}
        <Route
          path="/new-common-form-gift-deed"
          element={
            <ProtectedRoute>
              <CommonFormGiftDeedInput />
            </ProtectedRoute>
          }
        />

        <Route
          path="/common-form-gift-deed-preview"
          element={
            <ProtectedRoute>
              <CommonFormTemplate />
            </ProtectedRoute>
          }
        />

        <Route
          path="/heirship"
          element={
            <ProtectedRoute>
              <NewHeirship />
            </ProtectedRoute>
          }
        />

        <Route
          path="/new-will"
          element={
            <ProtectedRoute>
              <NewWill />
            </ProtectedRoute>
          }
        />

        <Route
          path="/leave-and-license"
          element={
            <ProtectedRoute>
              <LeaveAndLicense />
            </ProtectedRoute>
          }
        />

        <Route
          path="/reconveyance"
          element={
            <ProtectedRoute>
              <Reconveyance />
            </ProtectedRoute>
          }
        />

        {/* ---------------- Catch-All Invalid Route ---------------- */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
