import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import bgImage from "../assets/pcbg.png";
import whiteLogo from "../assets/wlogo.png";
import blueLogo from "../assets/logoblue.png";

const DEFAULT_TEMPLATE = {
  id: "tpl-default",
  name: "Standard Workflow",
  steps: ["Documents Received", "Drafting Done", "Registration Complete"],
};

function ClientPayments() {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);

  // PRODUCTION ENDPOINT CONFIGURATION
  const BACKEND_URL = import.meta.env.DEV
    ? "http://localhost:5000"
    : "https://draftonaut.onrender.com";

  // FIREBASE AUTH STATE
  const [userId, setUserId] = useState(null);

  // USER SENDER NAME (For WhatsApp Notifications)
  const [senderName, setSenderName] = useState("");
  const [senderSaved, setSenderSaved] = useState(false);

  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sidebar State
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.innerWidth >= 768,
  );
  const [showSidebarSearch, setShowSidebarSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOldestFirst, setSortOldestFirst] = useState(false);

  // UI State
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(true);

  // Delete Confirmation State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Input States
  const [newClient, setNewClient] = useState({
    name: "",
    workName: "",
    phone: "",
    dealAmount: "",
  });
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [isSending, setIsSending] = useState(false);

  // Reusable Status Templates State (Chip / Tag Input)
  const [statusTemplates, setStatusTemplates] = useState([DEFAULT_TEMPLATE]);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [stepDraft, setStepDraft] = useState("");
  const [newTemplateSteps, setNewTemplateSteps] = useState([]);

  // Status Update Feedback
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState("");

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowTemplateModal(false);
        setShowDeleteConfirm(false);
      }
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (showSidebarSearch) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [showSidebarSearch]);

  // 1. Get the User ID safely
  useEffect(() => {
    const storedUserId =
      localStorage.getItem("userId") || localStorage.getItem("uid");

    if (
      storedUserId &&
      storedUserId !== "undefined" &&
      storedUserId !== "null"
    ) {
      setUserId(storedUserId);
    } else {
      const auth = getAuth();
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user && user.uid) {
          setUserId(user.uid);
        } else {
          setUserId(null);
          setIsLoading(false);
          console.error("User is not logged in. Cannot fetch clients.");
        }
      });
      return () => unsubscribe();
    }
  }, []);

  // Load saved status templates & sender name for this user
  useEffect(() => {
    if (!userId) return;
    try {
      const savedTemplates = localStorage.getItem(`statusTemplates_${userId}`);
      if (savedTemplates) {
        const parsed = JSON.parse(savedTemplates);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setStatusTemplates(parsed);
        }
      }

      const savedSender = localStorage.getItem(`senderName_${userId}`);
      if (savedSender) {
        setSenderName(savedSender);
      }
    } catch (err) {
      console.error("Error loading user settings:", err);
    }
  }, [userId]);

  const handleSenderNameChange = (value) => {
    setSenderName(value);
    if (userId) {
      localStorage.setItem(`senderName_${userId}`, value);
      setSenderSaved(true);
      setTimeout(() => setSenderSaved(false), 1500);
    }
  };

  const persistTemplates = (updatedTemplates) => {
    setStatusTemplates(updatedTemplates);
    if (userId) {
      localStorage.setItem(
        `statusTemplates_${userId}`,
        JSON.stringify(updatedTemplates),
      );
    }
  };

  const buildStepsFromTemplate = (template) =>
    template.steps.map((title, idx) => ({
      id: `${template.id}-${idx}-${Date.now()}`,
      title,
      completed: false,
      completedAt: null,
    }));

  // 2. Fetch clients ONLY when the userId is ready and valid
  useEffect(() => {
    const fetchClients = async () => {
      if (!userId || userId === "undefined" || userId === "null") return;

      try {
        const response = await fetch(
          `${BACKEND_URL}/api/clients?userId=${userId}`,
        );
        const data = await response.json();

        if (data.success) {
          const savedRaw = localStorage.getItem(`statusTemplates_${userId}`);
          const templates = savedRaw
            ? JSON.parse(savedRaw)
            : [DEFAULT_TEMPLATE];
          const primaryTemplate = templates[0] || DEFAULT_TEMPLATE;

          const hydrated = data.clients.map((c) => {
            if (c.statusSteps && c.statusSteps.length > 0) return c;
            return {
              ...c,
              statusTemplateId: c.statusTemplateId || primaryTemplate.id,
              statusSteps: buildStepsFromTemplate(primaryTemplate),
            };
          });

          setClients(hydrated);
        }
      } catch (error) {
        console.error("Error fetching clients:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClients();
  }, [BACKEND_URL, userId]);

  const visibleClients = clients
    .filter(
      (c) =>
        (c.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.workName || "").toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .slice();
  if (sortOldestFirst) visibleClients.reverse();

  const selectedClient = clients.find(
    (c) => (c.id || c._id) === selectedClientId,
  );

  // Save Client
  const handleSaveClient = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!userId || userId === "undefined" || userId === "null") {
      alert("You must be logged in to save a client.");
      return;
    }

    if (!newClient.name || !newClient.dealAmount || !newClient.phone) {
      alert("Please fill in Name, Phone, and Deal Amount.");
      return;
    }

    const dealAmt = Number(newClient.dealAmount);
    const primaryTemplate = statusTemplates[0] || DEFAULT_TEMPLATE;
    const initialSteps = buildStepsFromTemplate(primaryTemplate);

    const clientData = {
      userId,
      name: newClient.name,
      workName: newClient.workName,
      phone: newClient.phone,
      total: dealAmt,
      paid: 0,
      balance: dealAmt,
      history: [],
      statusTemplateId: primaryTemplate.id,
      statusSteps: initialSteps,
    };

    setIsSending(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/clients`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientData),
      });

      const data = await response.json();

      if (data.success) {
        const savedClient = {
          ...data.client,
          statusTemplateId: primaryTemplate.id,
          statusSteps:
            data.client.statusSteps && data.client.statusSteps.length > 0
              ? data.client.statusSteps
              : initialSteps,
        };
        setClients([savedClient, ...clients]);
        setNewClient({ name: "", workName: "", phone: "", dealAmount: "" });
        setSelectedClientId(savedClient.id || savedClient._id);
        setShowAddForm(false);
        if (isMobile) setSidebarOpen(false);
      } else {
        alert("Failed to save client to database.");
      }
    } catch (error) {
      console.error("Error saving client:", error);
      alert("Network Error - Could not save client.");
    } finally {
      setIsSending(false);
    }
  };

  // Add Payment & Send WhatsApp Notification
  const handleAddPayment = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!paymentAmount || Number(paymentAmount) <= 0 || !selectedClient) return;

    const amt = Number(paymentAmount);
    setIsSending(true);
    setPaymentStatus("Sending WhatsApp & Saving...");

    try {
      const response = await fetch(`${BACKEND_URL}/api/update-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: selectedClient.id || selectedClient._id,
          clientName: selectedClient.name,
          phone: selectedClient.phone,
          finalAmount: selectedClient.total,
          balanceAmountPaid: amt,
          senderName: senderName.trim(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        const newBalance = selectedClient.balance - amt;

        const updatedClients = clients.map((client) => {
          if ((client.id || client._id) === selectedClientId) {
            return {
              ...client,
              paid: client.paid + amt,
              balance: newBalance,
              history: [
                {
                  id: Date.now().toString(),
                  amount: amt,
                  date: new Date().toISOString(),
                },
                ...client.history,
              ],
            };
          }
          return client;
        });

        setClients(updatedClients);
        setPaymentAmount("");
        setPaymentStatus(
          data.whatsappSent
            ? "Payment Saved & WhatsApp Sent!"
            : "Payment Saved!",
        );
      } else {
        setPaymentStatus("Failed to update backend");
      }
    } catch (error) {
      console.error("Payment API Error:", error);
      setPaymentStatus("Network Error");
    }

    setIsSending(false);
    setTimeout(() => setPaymentStatus(""), 4000);
  };

  // Apply an existing template to the currently selected client
  const handleSelectTemplateForClient = async (templateId) => {
    if (!selectedClient) return;
    const template = statusTemplates.find((t) => t.id === templateId);
    if (!template) return;

    const targetId = selectedClient.id || selectedClient._id;
    const newSteps = buildStepsFromTemplate(template);

    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId
          ? { ...c, statusTemplateId: template.id, statusSteps: newSteps }
          : c,
      ),
    );

    try {
      await fetch(`${BACKEND_URL}/api/clients/${targetId}/status-template`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          statusTemplateId: template.id,
          statusSteps: newSteps,
        }),
      });
    } catch (err) {
      console.error("Status template sync error:", err);
    }
  };

  const handleAddStepChip = () => {
    const cleaned = stepDraft.trim();
    if (!cleaned) return;
    setNewTemplateSteps((prev) => [...prev, cleaned]);
    setStepDraft("");
  };

  const handleStepKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddStepChip();
    } else if (
      e.key === "Backspace" &&
      !stepDraft &&
      newTemplateSteps.length > 0
    ) {
      setNewTemplateSteps((prev) => prev.slice(0, -1));
    }
  };

  const handleRemoveStepChip = (indexToRemove) => {
    setNewTemplateSteps((prev) =>
      prev.filter((_, idx) => idx !== indexToRemove),
    );
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    const trimmedName = newTemplateName.trim();
    const finalSteps = stepDraft.trim()
      ? [...newTemplateSteps, stepDraft.trim()]
      : [...newTemplateSteps];

    if (!trimmedName || finalSteps.length < 2) {
      alert("Enter a template name and add at least 2 status steps.");
      return;
    }

    const createdTemplate = {
      id: `tpl-${Date.now()}`,
      name: trimmedName,
      steps: finalSteps,
    };

    const updatedTemplates = [...statusTemplates, createdTemplate];
    persistTemplates(updatedTemplates);

    if (selectedClient) {
      const targetId = selectedClient.id || selectedClient._id;
      const newSteps = buildStepsFromTemplate(createdTemplate);

      setClients((prev) =>
        prev.map((c) =>
          (c.id || c._id) === targetId
            ? {
                ...c,
                statusTemplateId: createdTemplate.id,
                statusSteps: newSteps,
              }
            : c,
        ),
      );
    }

    setNewTemplateName("");
    setStepDraft("");
    setNewTemplateSteps([]);
    setShowTemplateModal(false);
    setStatusFeedback(`"${trimmedName}" saved`);
    setTimeout(() => setStatusFeedback(""), 3000);
  };

  const handleToggleStep = async (stepIndex) => {
    if (!selectedClient || isUpdatingStatus) return;

    const targetId = selectedClient.id || selectedClient._id;
    const currentSteps = selectedClient.statusSteps || [];
    const clickedStep = currentSteps[stepIndex];
    if (!clickedStep) return;

    const nextCompleted = !clickedStep.completed;
    const nowIso = new Date().toISOString();

    const updatedSteps = currentSteps.map((step, idx) => {
      if (idx === stepIndex) {
        return {
          ...step,
          completed: nextCompleted,
          completedAt: nextCompleted ? nowIso : null,
        };
      }
      return step;
    });

    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId ? { ...c, statusSteps: updatedSteps } : c,
      ),
    );

    setIsUpdatingStatus(true);
    setStatusFeedback(nextCompleted ? "Sending WhatsApp..." : "Marked pending");

    try {
      const stepId = clickedStep.id || clickedStep._id;
      const response = await fetch(
        `${BACKEND_URL}/api/clients/${targetId}/status/${stepId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            completed: nextCompleted,
            stepTitle: clickedStep.title,
            clientName: selectedClient.name,
            workName: selectedClient.workName,
            phone: selectedClient.phone,
            senderName: senderName.trim(),
            statusSteps: updatedSteps,
          }),
        },
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setStatusFeedback(
          nextCompleted
            ? data.whatsappSent
              ? "Updated & WhatsApp Sent!"
              : "Status Updated"
            : "Marked pending",
        );
      } else {
        setStatusFeedback(nextCompleted ? "Status Updated" : "Marked pending");
      }
    } catch {
      setStatusFeedback(nextCompleted ? "Status Updated" : "Marked pending");
    } finally {
      setIsUpdatingStatus(false);
      setTimeout(() => setStatusFeedback(""), 3000);
    }
  };

  const handleDeleteClient = async () => {
    if (!selectedClient) return;

    setIsDeleting(true);
    const targetId = selectedClient.id || selectedClient._id;

    try {
      const response = await fetch(`${BACKEND_URL}/api/clients/${targetId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        const updatedClients = clients.filter(
          (c) => (c.id || c._id) !== targetId,
        );
        setClients(updatedClients);
        setShowDeleteConfirm(false);
        setSelectedClientId(null);
        setShowAddForm(true);
      } else {
        alert("Failed to delete client.");
      }
    } catch (error) {
      console.error("Delete API Error:", error);
      alert("Network Error - Could not delete client.");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDateTime = (isoString) => {
    const d = new Date(isoString);
    return {
      date: d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      time: d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    };
  };

  const statusSteps = selectedClient?.statusSteps || [];
  const completedCount = statusSteps.filter((s) => s.completed).length;
  const firstPendingIndex = statusSteps.findIndex((s) => !s.completed);

  const totalDealPortfolio = clients.reduce(
    (sum, c) => sum + (Number(c.total) || 0),
    0,
  );
  const totalCollected = clients.reduce(
    (sum, c) => sum + (Number(c.paid) || 0),
    0,
  );
  const totalPending = clients.reduce(
    (sum, c) => sum + (Number(c.balance) || 0),
    0,
  );

  if (isLoading) {
    return (
      <div className="h-dvh w-full flex flex-col items-center justify-center bg-[#061229] font-questrial">
        <img
          src={whiteLogo}
          alt="Draftonaut"
          className="h-12 object-contain mb-3 animate-pulse"
        />
        <p className="text-xs tracking-widest text-white/60 uppercase">
          Loading Workspace...
        </p>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Questrial&display=swap');

          body { overflow: hidden; margin: 0; padding: 0; }
          .font-questrial {
            font-family: "Questrial", system-ui, -apple-system, sans-serif;
            font-weight: 400;
          }
          * {
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          .chat-scrollbar::-webkit-scrollbar { width: 5px; }
          .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .chat-scrollbar::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.45); border-radius: 9999px; }
          .chat-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(100, 116, 139, 0.7); }

          @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-enter {
            animation: fadeSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
          }

          @keyframes chipPop {
            0% { transform: scale(0.92); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
          .animate-chip { animation: chipPop 0.16s ease-out forwards; }

          @keyframes softPulseRing {
            0%, 100% { box-shadow: 0 0 0 0 rgba(11, 18, 33, 0.25); }
            50% { box-shadow: 0 0 0 6px rgba(11, 18, 33, 0); }
          }
          .active-step-ring { animation: softPulseRing 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }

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
          .btn-premium:hover:not(:disabled) {
            background: linear-gradient(180deg, #1d2d4a 0%, #0f1a2e 100%);
            box-shadow:
              inset 0 1px 0 rgba(255, 255, 255, 0.18),
              0 10px 22px -6px rgba(11, 18, 33, 0.42);
            transform: translateY(-1px);
          }
          .btn-premium:hover:not(:disabled)::after {
            transform: translateX(120%);
          }
          .btn-premium:active:not(:disabled) {
            transform: translateY(0) scale(0.98);
          }
        `}
      </style>

      {/* ========================================================= */}
      {/* CREATE NEW STATUS TEMPLATE MODAL                          */}
      {/* ========================================================= */}
      {showTemplateModal && (
        <div
          onClick={() => setShowTemplateModal(false)}
          className="fixed inset-0 bg-black/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-enter font-questrial"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200/90 p-6 rounded-2xl shadow-2xl max-w-md w-full"
          >
            <div className="flex items-start justify-between mb-1">
              <h3 className="text-xl text-[#0F172A] tracking-tight">
                Create Status Path Template
              </h3>
              <button
                type="button"
                onClick={() => setShowTemplateModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Type each step and press <strong>Enter</strong>. Once saved, it
              will be available for every client.
            </p>

            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div>
                <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
                  Template Name
                </label>
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="e.g. CIDCO Transfer / Sale Deed"
                  className="w-full px-3.5 py-2 text-[13.5px] text-[#0F172A] border border-slate-200/90 bg-slate-50/70 focus:bg-white focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 outline-none rounded-xl transition-all"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
                  Status Steps ({newTemplateSteps.length})
                </label>

                <div className="w-full min-h-24 p-2.5 border border-slate-200/90 bg-slate-50/70 focus-within:bg-white focus-within:border-[#0B1221] focus-within:ring-2 focus-within:ring-[#0B1221]/10 rounded-xl transition-all flex flex-wrap items-start content-start gap-2">
                  {newTemplateSteps.map((step, idx) => (
                    <span
                      key={`${step}-${idx}`}
                      className="animate-chip inline-flex items-center gap-2 bg-slate-200/80 text-[#0F172A] text-xs pl-3 pr-1.5 py-1 rounded-full select-none"
                    >
                      <span>{step}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStepChip(idx)}
                        className="w-4 h-4 rounded-full bg-slate-600 hover:bg-[#0B1221] text-white flex items-center justify-center transition-colors cursor-pointer"
                        title="Remove step"
                      >
                        <svg
                          className="w-2.5 h-2.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="3"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </span>
                  ))}

                  <div className="flex items-center flex-1 min-w-36 gap-1.5">
                    <input
                      type="text"
                      value={stepDraft}
                      onChange={(e) => setStepDraft(e.target.value)}
                      onKeyDown={handleStepKeyDown}
                      placeholder={
                        newTemplateSteps.length === 0
                          ? "Type a step & press Enter..."
                          : "Add next step..."
                      }
                      className="flex-1 bg-transparent text-xs text-[#0F172A] outline-none py-1.5 px-1 placeholder:text-slate-400"
                    />
                    {stepDraft.trim() && (
                      <button
                        type="button"
                        onClick={handleAddStepChip}
                        className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#0B1221] text-white hover:bg-[#162238] transition-colors shrink-0 cursor-pointer"
                      >
                        + Add
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowTemplateModal(false);
                    setStepDraft("");
                  }}
                  className="px-4 py-2 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium px-5 py-2 text-xs uppercase tracking-wider rounded-xl text-white cursor-pointer"
                >
                  <span className="relative z-10">Save &amp; Apply</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DELETE CONFIRMATION MODAL                                 */}
      {/* ========================================================= */}
      {showDeleteConfirm && selectedClient && (
        <div
          onClick={() => setShowDeleteConfirm(false)}
          className="fixed inset-0 bg-black/55 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-enter font-questrial"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200/90 p-6 rounded-2xl shadow-2xl max-w-sm w-full"
          >
            <div className="flex items-center gap-3 mb-2.5 text-red-600">
              <svg
                className="w-5 h-5 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <h3 className="text-lg text-[#0F172A]">Delete Client?</h3>
            </div>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Permanently delete{" "}
              <strong className="text-[#0F172A]">{selectedClient.name}</strong>{" "}
              and all payment history? This cannot be undone.
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteClient}
                disabled={isDeleting}
                className="px-4 py-2 text-xs text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors flex items-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MAIN SPLIT SCREEN CONTAINER                               */}
      {/* ========================================================= */}
      <div className="h-dvh w-full flex relative font-questrial overflow-hidden bg-black">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 25% 40%, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.32) 100%)",
          }}
        />

        {/* Mobile Sidebar Backdrop */}
        <div
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 bg-black/55 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ease-in-out ${
            sidebarOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        />

        {/* ========================================================= */}
        {/* LEFT SIDEBAR (OBSIDIAN / FROSTED MATCHED TO DESIGN SYSTEM) */}
        {/* ========================================================= */}
        <aside
          className={`fixed md:relative z-50 md:z-20 top-0 left-0 h-full shrink-0 bg-[#071124]/88 backdrop-blur-2xl border-r border-white/12 flex flex-col overflow-hidden transition-all duration-300 ease-in-out ${
            sidebarOpen
              ? "w-4/5 sm:w-72 md:w-72 translate-x-0 opacity-100"
              : "w-4/5 sm:w-72 md:w-0 -translate-x-full md:translate-x-0 opacity-0 border-r-0 pointer-events-none"
          }`}
        >
          <div className="w-72 max-w-full h-full flex flex-col">
            {/* Top Header Row */}
            <div className="h-20 px-4 flex items-center justify-between shrink-0 border-b border-white/10">
              <button
                type="button"
                onClick={() => navigate("/")}
                title="Back to Dashboard"
                className="flex items-center cursor-pointer hover:opacity-85 transition-opacity"
              >
                <img
                  src={whiteLogo}
                  alt="Draftonaut"
                  className="h-9 w-auto max-w-43.75 object-contain object-left select-none"
                />
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowSidebarSearch((prev) => !prev);
                    if (showSidebarSearch) setSearchQuery("");
                  }}
                  title="Search clients"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    showSidebarSearch
                      ? "bg-white text-[#0B1221]"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M20 20l-3.5-3.5"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  title="Close sidebar"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/75 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2.5" />
                    <path strokeLinecap="round" d="M9 4v16" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Expandable Search Bar */}
            {showSidebarSearch && (
              <div className="px-3.5 pt-3 pb-1 shrink-0 animate-enter">
                <div className="flex items-center bg-white/10 rounded-xl px-3 py-1.5 border border-white/15 focus-within:border-white/40">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clients..."
                    className="flex-1 bg-transparent text-xs text-white placeholder:text-white/45 outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="text-white/60 hover:text-white text-xs pl-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Add New Client Button */}
            <div className="px-3.5 pt-3 pb-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(true);
                  setSelectedClientId(null);
                  if (isMobile) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs transition-all cursor-pointer text-left ${
                  showAddForm
                    ? "bg-white text-[#0B1221] shadow-sm"
                    : "bg-white/10 hover:bg-white/15 text-white border border-white/10"
                }`}
              >
                <svg
                  className="w-4 h-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                <span>Add New Client</span>
              </button>
            </div>

            {/* Clients Header */}
            <div className="px-4 pt-2 pb-1.5 flex items-center justify-between shrink-0">
              <span className="text-[10.5px] uppercase tracking-widest text-white/50">
                Clients ({visibleClients.length})
              </span>
              <button
                type="button"
                onClick={() => setSortOldestFirst((prev) => !prev)}
                title={
                  sortOldestFirst
                    ? "Showing oldest first"
                    : "Showing newest first"
                }
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  sortOldestFirst
                    ? "bg-white text-[#0B1221]"
                    : "text-white/55 hover:bg-white/10 hover:text-white"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 5h18l-7 8v5l-4 2v-7L3 5z"
                  />
                </svg>
              </button>
            </div>

            {/* Client List */}
            <div className="flex-1 overflow-y-auto px-3.5 pb-3 space-y-1.5 chat-scrollbar">
              {visibleClients.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs bg-white/6 rounded-xl text-white/55 border border-white/10">
                  {searchQuery
                    ? "No matching clients found."
                    : "No clients saved yet."}
                </div>
              ) : (
                visibleClients.map((client) => {
                  const id = client.id || client._id;
                  const isSelected = selectedClientId === id && !showAddForm;
                  return (
                    <div
                      key={id}
                      onClick={() => {
                        setSelectedClientId(id);
                        setShowAddForm(false);
                        setPaymentStatus("");
                        setStatusFeedback("");
                        if (isMobile) setSidebarOpen(false);
                      }}
                      className={`group flex flex-col px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? "bg-white text-[#0F172A] shadow-sm"
                          : "bg-white/6 hover:bg-white/12 text-white border border-white/8"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className={`text-xs truncate ${
                            isSelected ? "text-[#0B1221]" : "text-white"
                          }`}
                        >
                          {client.name}
                        </p>
                        <span
                          className={`text-[10px] uppercase tracking-wider shrink-0 ${
                            client.balance > 0
                              ? isSelected
                                ? "text-red-600"
                                : "text-red-300"
                              : isSelected
                                ? "text-emerald-600"
                                : "text-emerald-300"
                          }`}
                        >
                          {client.balance > 0
                            ? `DUE ₹${client.balance}`
                            : "PAID"}
                        </span>
                      </div>
                      <div
                        className={`flex items-center justify-between mt-0.5 text-[11px] ${
                          isSelected ? "text-slate-500" : "text-white/55"
                        }`}
                      >
                        <span className="truncate pr-2">
                          {client.workName || "General Work"}
                        </span>
                        <span className="shrink-0">₹{client.total}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* PINNED SENDER NAME BOX */}
            <div className="p-3.5 border-t border-white/10 bg-black/25 shrink-0 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] uppercase tracking-wider text-white/60">
                  Your Name (WhatsApp)
                </label>
                {senderSaved && (
                  <span className="text-[10px] text-emerald-300">Saved</span>
                )}
              </div>
              <input
                type="text"
                value={senderName}
                onChange={(e) => handleSenderNameChange(e.target.value)}
                placeholder="e.g. Adv. your name"
                className="w-full px-3 py-2 text-xs text-white bg-white/10 border border-white/15 focus:border-white/40 rounded-xl outline-none placeholder:text-white/40 transition-all"
              />
              <button
                type="button"
                onClick={() => navigate("/")}
                className="w-full py-1.5 text-[11px] text-white/75 hover:text-white bg-white/6 hover:bg-white/12 rounded-lg transition-colors cursor-pointer"
              >
                ← Back to Dashboard
              </button>
            </div>
          </div>
        </aside>

        {/* ========================================================= */}
        {/* RIGHT MAIN WORKSPACE                                      */}
        {/* ========================================================= */}
        <div className="flex-1 h-full flex flex-col relative z-10 overflow-hidden bg-white lg:rounded-l-2xl shadow-2xl">
          {/* Top Bar (Collapsed Sidebar Trigger + Portfolio Metrics) */}
          <header className="px-4 sm:px-6 lg:px-8 py-3.5 border-b border-slate-100 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              {!sidebarOpen && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  title="Open Sidebar"
                  className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4 h-4 text-[#0B1221]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2.5" />
                    <path strokeLinecap="round" d="M9 4v16" />
                  </svg>
                  <img
                    src={blueLogo}
                    alt="Draftonaut"
                    className="h-5 object-contain"
                  />
                </button>
              )}
              <div>
                <h2 className="text-base sm:text-lg text-[#0F172A] tracking-tight leading-none">
                  Client Payments &amp; Tracker
                </h2>
                <p className="text-[11px] text-slate-500 mt-1">
                  Manage deals, payment receipts, and WhatsApp workflow alerts
                </p>
              </div>
            </div>

            {/* Compact Portfolio Pills */}
            <div className="flex items-center gap-2 text-xs">
              <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700">
                <span className="text-slate-400 mr-1.5">Deals</span>
                <span className="text-[#0F172A]">
                  ₹{totalDealPortfolio.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="hidden sm:block px-3 py-1.5 rounded-xl bg-emerald-50/80 border border-emerald-200/70 text-emerald-700">
                <span className="opacity-75 mr-1.5">Collected</span>
                <span>₹{totalCollected.toLocaleString("en-IN")}</span>
              </div>
              <div className="hidden md:block px-3 py-1.5 rounded-xl bg-red-50/80 border border-red-200/70 text-red-700">
                <span className="opacity-75 mr-1.5">Pending</span>
                <span>₹{totalPending.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </header>

          {/* MAIN CONTENT AREA */}
          <main className="flex-1 overflow-y-auto chat-scrollbar px-4 sm:px-6 lg:px-8 py-5 flex items-start lg:items-center justify-center">
            <div className="w-full max-w-6xl mx-auto">
              {showAddForm || !selectedClient ? (
                <div className="animate-enter max-w-2xl mx-auto w-full bg-slate-50/70 border border-slate-200/80 p-5 sm:p-7 rounded-2xl">
                  <h1 className="text-xl sm:text-2xl text-[#0F172A] tracking-tight mb-1">
                    Create Client Deal
                  </h1>
                  <p className="text-xs sm:text-[13px] text-slate-500 mb-5">
                    Enter client details below to start tracking payments and
                    workflow status.
                  </p>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
                        Client Name
                      </label>
                      <input
                        type="text"
                        value={newClient.name}
                        onChange={(e) =>
                          setNewClient({ ...newClient, name: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 text-[13.5px] text-[#0F172A] border border-slate-200/90 bg-white focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 outline-none transition-all rounded-xl placeholder:text-slate-400"
                        placeholder="e.g. Acme Corp"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
                        Work Description
                      </label>
                      <input
                        type="text"
                        value={newClient.workName}
                        onChange={(e) =>
                          setNewClient({
                            ...newClient,
                            workName: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 text-[13.5px] text-[#0F172A] border border-slate-200/90 bg-white focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 outline-none transition-all rounded-xl placeholder:text-slate-400"
                        placeholder="e.g. Leave and License Agreement"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
                          Client Mobile Number
                        </label>
                        <input
                          type="tel"
                          value={newClient.phone}
                          onChange={(e) =>
                            setNewClient({
                              ...newClient,
                              phone: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-[13.5px] text-[#0F172A] border border-slate-200/90 bg-white focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 outline-none transition-all rounded-xl placeholder:text-slate-400"
                          placeholder="e.g. 9876543210"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 uppercase tracking-wider mb-1">
                          Total Deal Amount (₹)
                        </label>
                        <input
                          type="number"
                          value={newClient.dealAmount}
                          onChange={(e) =>
                            setNewClient({
                              ...newClient,
                              dealAmount: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2.5 text-[13.5px] text-[#0F172A] border border-slate-200/90 bg-white focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 outline-none transition-all rounded-xl placeholder:text-slate-400"
                          placeholder="e.g. 15000"
                        />
                      </div>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleSaveClient}
                        disabled={isSending}
                        className="btn-premium w-full py-3 rounded-xl border border-slate-800/80 text-xs sm:text-[13.5px] text-white tracking-wider uppercase flex justify-center items-center gap-2 cursor-pointer disabled:opacity-70"
                      >
                        <span className="relative z-10">
                          {isSending ? "Saving..." : "Save Client & Deal"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-enter w-full flex flex-col xl:flex-row gap-4 xl:gap-5 items-stretch">
                  {/* LEFT COLUMN: HEADER + RECORD PAYMENT + STATUS BAR */}
                  <div className="flex-1 flex flex-col gap-4">
                    {/* 1. CLIENT HEADER CARD */}
                    <div className="bg-slate-50/70 border border-slate-200/80 p-5 rounded-2xl relative">
                      <div className="flex justify-between items-start mb-1">
                        <h1 className="text-2xl sm:text-3xl text-[#0F172A] tracking-tight pr-10 leading-none">
                          {selectedClient.name}
                        </h1>
                        <button
                          type="button"
                          onClick={() => setShowDeleteConfirm(true)}
                          className="absolute top-4 right-4 text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-all cursor-pointer"
                          title="Delete Client"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mb-4 mt-1.5">
                        <span className="bg-white border border-slate-200/80 px-2.5 py-0.5 text-slate-700 rounded-md">
                          {selectedClient.workName || "General Work"}
                        </span>
                        <span>•</span>
                        <span>+91 {selectedClient.phone}</span>
                      </p>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="bg-white border border-slate-200/80 p-3 rounded-xl">
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-0.5">
                            Total
                          </p>
                          <p className="text-base font-semibold text-[#0F172A]">
                            ₹{selectedClient.total}
                          </p>
                        </div>
                        <div className="bg-emerald-50/70 border border-emerald-200/70 p-3 rounded-xl">
                          <p className="text-[10px] text-emerald-600 uppercase tracking-wider mb-0.5">
                            Paid
                          </p>
                          <p className="text-base font-semibold text-emerald-700">
                            ₹{selectedClient.paid}
                          </p>
                        </div>
                        <div className="bg-red-50/70 border border-red-200/70 p-3 rounded-xl">
                          <p className="text-[10px] text-red-600 uppercase tracking-wider mb-0.5">
                            Balance
                          </p>
                          <p className="text-base font-semibold text-red-700">
                            ₹{selectedClient.balance}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* 2. RECORD NEW PAYMENT */}
                    {selectedClient.balance > 0 && (
                      <div className="bg-slate-50/70 border border-slate-200/80 p-5 rounded-2xl">
                        <h2 className="text-xs uppercase tracking-wider text-[#0F172A] mb-3">
                          Record New Payment
                        </h2>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="number"
                            max={selectedClient.balance}
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                            disabled={isSending}
                            className="flex-1 px-3.5 py-2.5 text-[13.5px] text-[#0F172A] border border-slate-200/90 bg-white focus:border-[#0B1221] focus:ring-2 focus:ring-[#0B1221]/10 outline-none transition-all rounded-xl placeholder:text-slate-400 disabled:opacity-50"
                            placeholder="Amount received (₹)"
                          />
                          <button
                            type="button"
                            onClick={handleAddPayment}
                            disabled={isSending}
                            className="btn-premium px-6 py-2.5 rounded-xl border border-slate-800/80 text-xs text-white uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 shrink-0"
                          >
                            <span className="relative z-10">
                              {paymentStatus || "Save Payment"}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 3. WORK STATUS BAR */}
                    <div className="bg-slate-50/70 border border-slate-200/80 p-5 rounded-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                        <div className="flex items-center gap-2.5">
                          <h2 className="text-xs uppercase tracking-wider text-[#0F172A]">
                            Work Status
                          </h2>
                          <span className="text-[10.5px] text-[#0B1221] bg-white border border-slate-200/80 px-2.5 py-0.5 rounded-full">
                            {completedCount}/{statusSteps.length} Done
                          </span>
                          {statusFeedback && (
                            <span className="text-[10.5px] text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full animate-enter">
                              {statusFeedback}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <select
                            value={
                              selectedClient.statusTemplateId ||
                              statusTemplates[0]?.id ||
                              ""
                            }
                            onChange={(e) =>
                              handleSelectTemplateForClient(e.target.value)
                            }
                            className="text-xs text-slate-700 bg-white border border-slate-200/90 rounded-lg px-2.5 py-1 outline-none focus:border-[#0B1221] cursor-pointer"
                            title="Select Status Path Template"
                          >
                            {statusTemplates.map((tpl) => (
                              <option key={tpl.id} value={tpl.id}>
                                {tpl.name}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => setShowTemplateModal(true)}
                            className="text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white border border-slate-200/90 text-[#0B1221] hover:border-[#0B1221] transition-colors cursor-pointer"
                            title="Create New Reusable Status Path"
                          >
                            + New
                          </button>
                        </div>
                      </div>

                      {/* SMOOTH HORIZONTAL STEPPER */}
                      <div className="w-full px-1 pt-1 pb-1">
                        <div className="flex items-center w-full">
                          {statusSteps.map((step, index) => {
                            const isCompleted = Boolean(step.completed);
                            const isCurrent = index === firstPendingIndex;
                            const nextStep = statusSteps[index + 1];
                            const isNextCompleted = Boolean(
                              nextStep?.completed,
                            );

                            return (
                              <div
                                key={step.id || step._id || index}
                                className={`flex items-center ${
                                  index !== statusSteps.length - 1
                                    ? "flex-1"
                                    : ""
                                }`}
                              >
                                <button
                                  type="button"
                                  disabled={isUpdatingStatus}
                                  onClick={() => handleToggleStep(index)}
                                  className="relative flex items-center justify-center group focus:outline-none shrink-0 cursor-pointer"
                                  title={`Click to mark "${step.title}" as ${
                                    isCompleted ? "pending" : "completed"
                                  }`}
                                >
                                  {isCompleted ? (
                                    <div className="w-9 h-9 rounded-full bg-[#0B1221] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-all duration-300 ease-out">
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        strokeWidth="2.6"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                    </div>
                                  ) : isCurrent ? (
                                    <div className="w-9 h-9 rounded-full bg-white border-2 border-[#0B1221] text-[#0B1221] flex items-center justify-center active-step-ring group-hover:scale-105 transition-all duration-300 ease-out">
                                      <div className="w-2.5 h-2.5 rounded-full bg-[#0B1221]" />
                                    </div>
                                  ) : (
                                    <div className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-400 text-xs flex items-center justify-center group-hover:border-[#0B1221] group-hover:text-[#0B1221] transition-all duration-300 ease-out">
                                      {index + 1}
                                    </div>
                                  )}
                                </button>

                                {index !== statusSteps.length - 1 && (
                                  <div className="flex-1 h-1 mx-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#0B1221] rounded-full transition-all duration-500 ease-out"
                                      style={{
                                        width:
                                          isCompleted && isNextCompleted
                                            ? "100%"
                                            : isCompleted
                                              ? "50%"
                                              : "0%",
                                      }}
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex justify-between mt-3">
                          {statusSteps.map((step, index) => {
                            const isCompleted = Boolean(step.completed);
                            const isCurrent = index === firstPendingIndex;
                            return (
                              <div
                                key={`lbl-${step.id || index}`}
                                className={`text-[11px] leading-snug max-w-28 transition-colors duration-300 ${
                                  index === 0
                                    ? "text-left"
                                    : index === statusSteps.length - 1
                                      ? "text-right"
                                      : "text-center"
                                } ${
                                  isCompleted
                                    ? "text-[#0B1221]"
                                    : isCurrent
                                      ? "text-slate-800"
                                      : "text-slate-400"
                                }`}
                              >
                                {step.title}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: PAYMENT HISTORY */}
                  <div className="w-full xl:w-80 bg-slate-50/70 border border-slate-200/80 p-5 rounded-2xl flex flex-col max-h-135">
                    <h2 className="text-[11px] text-slate-500 uppercase tracking-widest mb-4 border-b border-slate-200/70 pb-2.5 shrink-0">
                      Payment History
                    </h2>
                    <div className="space-y-3.5 flex-1 overflow-y-auto chat-scrollbar pr-1">
                      {!selectedClient.history ||
                      selectedClient.history.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">
                          No payments recorded.
                        </p>
                      ) : (
                        selectedClient.history.map((payment, i) => {
                          const { date, time } = formatDateTime(payment.date);
                          return (
                            <div key={payment.id} className="relative pl-5">
                              {i !== selectedClient.history.length - 1 && (
                                <div className="absolute left-1.5 top-5 -bottom-3.5 w-px bg-slate-200" />
                              )}
                              <div className="absolute left-0.5 top-1.5 w-2.5 h-2.5 rounded-full bg-[#0B1221] ring-4 ring-slate-50" />
                              <div className="bg-white border border-slate-200/80 p-3 rounded-xl">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="text-sm font-semibold text-[#0F172A]">
                                    ₹{payment.amount}
                                  </span>
                                  <span className="text-[10px] bg-emerald-50 border border-emerald-200/70 text-emerald-700 px-2 py-0.5 uppercase tracking-wider rounded-full">
                                    Received
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-[10.5px] text-slate-500">
                                  <span>{date}</span>
                                  <span>•</span>
                                  <span>{time}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

export default ClientPayments;
