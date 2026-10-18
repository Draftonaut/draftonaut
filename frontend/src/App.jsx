import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import logo from "./assets/logoblue.png";
import { auth } from "./firebase";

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

// --- NEW CLIENT PAYMENTS IMPORT ---
import ClientPayments from "./pages/ClientPayments";

import Mou from "./pages/MouInputForm";
import MouTemplate from "./templates/MouTemplate";

import CommonFormGiftDeedInput from "./pages/CommonFormGiftDeedInput";
import CommonFormTemplate from "./templates/CommonFormTemplate.jsx";

import NewHeirship from "./pages/heirship";
import NewWill from "./pages/NewWill";
import LeaveAndLicense from "./pages/LeaveAndLicense";
import Reconveyance from "./pages/Reconveyance";

import SaleDeed from "./pages/SaleDeed";
import SaleDeedPreview from "./pages/SaleDeedPreview";

import RishiVohraSaleDeed from "./pages/rishivohrasaledeed";
import RishiVohraSaleDeedTemplate from "./templates/RishiVohraSaleDeedTemplate";

import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import RefundPolicy from "./pages/RefundPolicy";

function ProtectedRoute({ children }) {
  const [user, setUser] = useState(undefined);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <style>
          {`
            @keyframes glow-fade { 0%, 100% { opacity: 0.5; filter: drop-shadow(0 0 5px rgba(59, 130, 246, 0.4)); transform: scale(0.95); } 50% { opacity: 1; filter: drop-shadow(0 0 25px rgba(59, 130, 246, 0.9)); transform: scale(1.05); } }
            .animate-glow-fade { animation: glow-fade 2s ease-in-out infinite; }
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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/" element={<Dashboard />} />

        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsConditions />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />

        {/* -----> PROTECTED ROUTES <----- */}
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

        {/* NEW: Client Payments Route */}
        <Route
          path="/client-payments"
          element={
            <ProtectedRoute>
              <ClientPayments />
            </ProtectedRoute>
          }
        />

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
          path="/document-preview"
          element={
            <ProtectedRoute>
              <DocumentPreview />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sale-deed"
          element={
            <ProtectedRoute>
              <SaleDeed />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sale-deed-preview"
          element={
            <ProtectedRoute>
              <SaleDeedPreview />
            </ProtectedRoute>
          }
        />

        {/* -----> THE NEW ROUTES <----- */}
        <Route
          path="/new-sale-deed-format"
          element={
            <ProtectedRoute>
              <RishiVohraSaleDeed />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rishi-vohra-sale-deed-preview"
          element={
            <ProtectedRoute>
              <RishiVohraSaleDeedTemplate />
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

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
