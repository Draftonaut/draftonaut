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

import ClientPayments from "./pages/ClientPayments";

import Mou from "./pages/MouInputForm";
import MouTemplate from "./templates/MouTemplate";

import CommonFormGiftDeedInput from "./pages/CommonFormGiftDeedInput";
import CommonFormTemplate from "./templates/CommonFormTemplate.jsx";

import NewHeirship from "./pages/heirship";
import NewWill from "./pages/NewWill";
import LeaveAndLicense from "./pages/LeaveAndLicense";
import Reconveyance from "./pages/Reconveyance";
import ReleaseDeedForm from "./pages/ReleaseDeedForm";

import SaleDeed from "./pages/SaleDeed";
import SaleDeedPreview from "./pages/SaleDeedPreview";

import RishiVohraSaleDeed from "./pages/rishivohrasaledeed";
import RishiVohraSaleDeedTemplate from "./templates/RishiVohraSaleDeedTemplate";

// CIDCO 12.5% Scheme Marathi Bundle
import Cidco125Generator from "./pages/Cidco125Generator";
// import Cidco125Preview from "./pages/Cidco125Preview"; // Uncomment after creating Cidco125Preview.jsx

import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsConditions from "./pages/TermsConditions";
import RefundPolicy from "./pages/RefundPolicy";

function ProtectedRoute({ user, children }) {
  const location = useLocation();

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
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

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
            <ProtectedRoute user={user}>
              <AllDocuments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/document-generator"
          element={
            <ProtectedRoute user={user}>
              <DocumentGenerator />
            </ProtectedRoute>
          }
        />

        {/* -----> CIDCO 12.5% SCHEME ROUTES <----- */}
        <Route
          path="/cidco-125-generator"
          element={
            <ProtectedRoute user={user}>
              <Cidco125Generator />
            </ProtectedRoute>
          }
        />
        {/* Uncomment after creating Cidco125Preview.jsx
        <Route
          path="/cidco-125-preview"
          element={
            <ProtectedRoute user={user}>
              <Cidco125Preview />
            </ProtectedRoute>
          }
        />
        */}

        <Route
          path="/client-payments"
          element={
            <ProtectedRoute user={user}>
              <ClientPayments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/new-agreement"
          element={
            <ProtectedRoute user={user}>
              <NewAgreement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/upload-document"
          element={
            <ProtectedRoute user={user}>
              <UploadDocument />
            </ProtectedRoute>
          }
        />
        <Route
          path="/review-data"
          element={
            <ProtectedRoute user={user}>
              <ReviewData />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ownership-history"
          element={
            <ProtectedRoute user={user}>
              <OwnershipHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/generate-agreement"
          element={
            <ProtectedRoute user={user}>
              <GenerateAgreement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/draft/:id"
          element={
            <ProtectedRoute user={user}>
              <GenerateAgreement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/document-preview"
          element={
            <ProtectedRoute user={user}>
              <DocumentPreview />
            </ProtectedRoute>
          }
        />

        <Route
          path="/sale-deed"
          element={
            <ProtectedRoute user={user}>
              <SaleDeed />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sale-deed-preview"
          element={
            <ProtectedRoute user={user}>
              <SaleDeedPreview />
            </ProtectedRoute>
          }
        />

        {/* -----> THE NEW ROUTES <----- */}
        <Route
          path="/new-sale-deed-format"
          element={
            <ProtectedRoute user={user}>
              <RishiVohraSaleDeed />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rishi-vohra-sale-deed-preview"
          element={
            <ProtectedRoute user={user}>
              <RishiVohraSaleDeedTemplate />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mou"
          element={
            <ProtectedRoute user={user}>
              <Mou />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mou-preview"
          element={
            <ProtectedRoute user={user}>
              <MouTemplate />
            </ProtectedRoute>
          }
        />

        <Route
          path="/new-common-form-gift-deed"
          element={
            <ProtectedRoute user={user}>
              <CommonFormGiftDeedInput />
            </ProtectedRoute>
          }
        />
        <Route
          path="/common-form-gift-deed-preview"
          element={
            <ProtectedRoute user={user}>
              <CommonFormTemplate />
            </ProtectedRoute>
          }
        />

        <Route
          path="/heirship"
          element={
            <ProtectedRoute user={user}>
              <NewHeirship />
            </ProtectedRoute>
          }
        />
        <Route
          path="/new-will"
          element={
            <ProtectedRoute user={user}>
              <NewWill />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leave-and-license"
          element={
            <ProtectedRoute user={user}>
              <LeaveAndLicense />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reconveyance"
          element={
            <ProtectedRoute user={user}>
              <Reconveyance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/release-deed"
          element={
            <ProtectedRoute user={user}>
              <ReleaseDeedForm />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
