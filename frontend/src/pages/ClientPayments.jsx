import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logoblue.png";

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

  // Compact Dashboard-Size Sidebar State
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

  // Resize & Escape Key Listener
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

  // Helper: Build status step objects from a template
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

  // Save Client (auto-applies first created status template)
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
      userId: userId,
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

  // Add a single chip/pill step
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

  // Create a new reusable status template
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

  // Toggle status step & send WhatsApp notification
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

  // Delete Client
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

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white font-futura">
        <img
          src={logo}
          alt="Draftonaut"
          className="h-14 object-contain mb-4 animate-pulse"
        />
        <p className="font-poppins text-xs tracking-widest text-slate-400 uppercase">
          Loading Workspace...
        </p>
      </div>
    );
  }

  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600&family=Nunito:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');

          body { overflow: hidden; margin: 0; padding: 0; }
          .font-futura { font-family: "Futura PT", "Futura", "Poppins", system-ui, -apple-system, sans-serif; }
          .font-sidebar { font-family: "Nunito", system-ui, -apple-system, sans-serif; }
          .font-poppins { font-family: 'Poppins', sans-serif; }
          .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; }

          .chat-scrollbar::-webkit-scrollbar { width: 0.35rem; }
          .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .chat-scrollbar::-webkit-scrollbar-thumb { background: rgba(1, 105, 254, 0.22); border-radius: 0.5rem; }
          .chat-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(1, 105, 254, 0.45); }

          @keyframes fadeInUp {
            0% { opacity: 0; transform: translateY(0.6rem); }
            100% { opacity: 1; transform: translateY(0); }
          }
          @keyframes backdropIn {
            0% { opacity: 0; }
            100% { opacity: 1; }
          }
          @keyframes modalPopIn {
            0% { opacity: 0; transform: translateY(0.85rem) scale(0.96); }
            100% { opacity: 1; transform: translateY(0) scale(1); }
          }
          @keyframes chipPop {
            0% { transform: scale(0.9); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
          @keyframes softPulseRing {
            0%, 100% { box-shadow: 0 0 0 0 rgba(1, 105, 254, 0.28); }
            50% { box-shadow: 0 0 0 6px rgba(1, 105, 254, 0); }
          }
          .animate-fade-in-up { animation: fadeInUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .animate-backdrop-in { animation: backdropIn 0.22s ease-out forwards; }
          .animate-modal-pop { animation: modalPopIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .animate-chip { animation: chipPop 0.16s ease-out forwards; }
          .active-step-ring { animation: softPulseRing 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
        `}
      </style>

      {/* CREATE NEW STATUS TEMPLATE MODAL (CHIP / PILL INPUT) */}
      {showTemplateModal && (
        <div
          onClick={() => setShowTemplateModal(false)}
          className="fixed inset-0 bg-[#0169FE]/12 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/95 backdrop-blur-2xl border border-white/80 p-6 rounded-xl shadow-2xl max-w-md w-full animate-modal-pop font-poppins"
          >
            <h3 className="font-pp-agrandir text-lg font-medium text-[#0169FE] mb-1">
              Create Status Path Template
            </h3>
            <p className="text-[11px] text-slate-500 mb-5">
              Type each step and press <strong>Enter</strong>. Once saved, it
              will be available for every client.
            </p>

            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1.5">
                  Template Name
                </label>
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="e.g. CIDCO Transfer / Sale Deed"
                  className="w-full p-2.5 text-xs text-slate-900 border border-black/10 bg-slate-50 focus:bg-white focus:border-[#0169FE] outline-none rounded-lg transition-all"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1.5">
                  Status Steps ({newTemplateSteps.length})
                </label>

                <div className="w-full min-h-22 p-2.5 border border-black/10 bg-slate-50 focus-within:bg-white focus-within:border-[#0169FE] rounded-lg transition-all flex flex-wrap items-start content-start gap-2">
                  {newTemplateSteps.map((step, idx) => (
                    <span
                      key={`${step}-${idx}`}
                      className="animate-chip inline-flex items-center gap-2 bg-[#EBEBEB] text-slate-800 text-xs font-medium pl-3 pr-1.5 py-1.5 rounded-full select-none"
                    >
                      <span>{step}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStepChip(idx)}
                        className="w-4 h-4 rounded-full bg-slate-500 hover:bg-slate-700 text-white flex items-center justify-center transition-colors cursor-pointer"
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

                  <div className="flex items-center flex-1 min-w-35 gap-1.5">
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
                      className="flex-1 bg-transparent text-xs text-slate-900 outline-none py-1.5 px-1 placeholder-slate-400"
                    />
                    {stepDraft.trim() && (
                      <button
                        type="button"
                        onClick={handleAddStepChip}
                        className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#0169FE] text-white hover:bg-[#0153CB] transition-colors shrink-0 cursor-pointer"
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
                  className="px-4 py-2 text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider rounded-lg bg-[#0169FE] text-white hover:bg-[#0153CB] transition-all cursor-pointer"
                >
                  SAVE & APPLY
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && selectedClient && (
        <div
          onClick={() => setShowDeleteConfirm(false)}
          className="fixed inset-0 bg-[#0169FE]/12 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white/95 backdrop-blur-2xl border border-white/80 p-6 rounded-xl shadow-2xl max-w-sm w-full animate-modal-pop"
          >
            <div className="flex items-center gap-3 mb-3 text-red-500">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                ></path>
              </svg>
              <h3 className="font-pp-agrandir text-lg font-medium text-slate-900">
                Delete Client?
              </h3>
            </div>
            <p className="font-poppins text-xs text-slate-500 mb-6 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-slate-800">{selectedClient.name}</strong>?
              This will also remove all their payment history. This action
              cannot be undone.
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-4 py-2 font-poppins text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
              >
                CANCEL
              </button>
              <button
                onClick={handleDeleteClient}
                disabled={isDeleting}
                className="px-4 py-2 font-poppins text-[11px] font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors flex items-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {isDeleting ? "DELETING..." : "YES, DELETE"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN SPLIT SCREEN CONTAINER */}
      <div className="h-screen w-full flex relative font-futura overflow-hidden bg-white">
        {/* Background Image */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />

        {/* Mobile Sidebar Backdrop */}
        <div
          onClick={() => setSidebarOpen(false)}
          className={`fixed inset-0 bg-[#0169FE]/10 backdrop-blur-xs z-40 md:hidden transition-opacity duration-300 ease-in-out ${
            sidebarOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        />

        {/* COMPACT FROSTED SIDEBAR */}
        <aside
          className={`fixed md:relative z-50 md:z-20 top-0 left-0 h-full shrink-0 bg-white/40 backdrop-blur-xl border-r border-white/45 flex flex-col overflow-hidden transition-all duration-300 ease-in-out font-sidebar ${
            sidebarOpen
              ? "w-4/5 sm:w-68 md:w-68 translate-x-0 opacity-100"
              : "w-4/5 sm:w-68 md:w-0 -translate-x-full md:translate-x-0 opacity-0 border-r-0 pointer-events-none"
          }`}
        >
          <div className="w-68 max-w-full h-full flex flex-col">
            {/* Top Header Row */}
            <div className="h-20 md:h-24 px-4 flex items-center justify-between shrink-0 border-b border-white/40">
              <div
                onClick={() => navigate("/")}
                className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
              >
                <img
                  src={logo}
                  alt="Draftonaut"
                  className="h-10 md:h-12 object-contain object-left"
                />
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setShowSidebarSearch((prev) => !prev);
                    if (showSidebarSearch) setSearchQuery("");
                  }}
                  title="Search clients"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                    showSidebarSearch
                      ? "bg-white text-[#0169FE]"
                      : "text-[#111111]/75 hover:bg-white/60 hover:text-[#111111]"
                  }`}
                >
                  <svg
                    className="w-4.5 h-4.5"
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
                  onClick={() => setSidebarOpen(false)}
                  title="Close sidebar"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#111111]/75 hover:bg-white/60 hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <svg
                    className="w-4.5 h-4.5"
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

            {/* Expandable Inline Search Bar */}
            {showSidebarSearch && (
              <div className="px-3 pt-3 pb-1 shrink-0 animate-fade-in-up">
                <div className="flex items-center bg-white/85 backdrop-blur-md rounded-lg px-3 py-1.5 border border-white/70 focus-within:border-[#0169FE]/45">
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clients..."
                    className="flex-1 bg-transparent text-sm text-[#111111] placeholder:text-[#5f6368] outline-none font-normal"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="text-[#5f6368] hover:text-black text-xs pl-1 cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Primary Action: Add New Client */}
            <div className="px-3 pt-3 pb-2 shrink-0">
              <button
                onClick={() => {
                  setShowAddForm(true);
                  setSelectedClientId(null);
                  if (isMobile) setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all cursor-pointer text-left ${
                  showAddForm
                    ? "bg-white text-[#0169FE] font-semibold border border-[#0169FE]/30"
                    : "bg-white/65 hover:bg-white text-[#111111] font-medium border border-white/60"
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

            {/* Subtle Section Divider */}
            <div className="mx-4 my-1 border-t border-white/45 shrink-0" />

            {/* Clients Header */}
            <div className="px-4 pt-2 pb-1.5 flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#111111]/65">
                Clients ({visibleClients.length})
              </span>
              <button
                onClick={() => setSortOldestFirst((prev) => !prev)}
                title={
                  sortOldestFirst
                    ? "Showing oldest first"
                    : "Showing newest first"
                }
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  sortOldestFirst
                    ? "bg-white text-[#0169FE]"
                    : "text-[#111111]/65 hover:bg-white/60 hover:text-[#111111]"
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

            {/* Frosted Client List */}
            <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5 chat-scrollbar">
              {visibleClients.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs bg-white/70 rounded-lg text-[#111111]/70 border border-white/60">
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
                      className={`group flex flex-col px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? "bg-white text-[#000000] border border-[#0169FE]/40"
                          : "bg-white/65 hover:bg-white/90 text-[#111111] border border-white/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0169FE] truncate">
                          {client.name}
                        </p>
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider shrink-0 ${
                            client.balance > 0
                              ? "text-red-500"
                              : "text-emerald-600"
                          }`}
                        >
                          {client.balance > 0
                            ? `DUE ₹${client.balance}`
                            : "PAID"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-0.5 text-[11px] text-[#111111]/60">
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

            {/* PINNED SENDER NAME BOX (FOR WHATSAPP MESSAGES) */}
            <div className="p-3 border-t border-white/45 bg-white/50 backdrop-blur-md shrink-0">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#0169FE]">
                  Your Name (WhatsApp)
                </label>
                {senderSaved && (
                  <span className="text-[10px] font-semibold text-emerald-600">
                    Saved
                  </span>
                )}
              </div>
              <input
                type="text"
                value={senderName}
                onChange={(e) => handleSenderNameChange(e.target.value)}
                placeholder="e.g. Adv. Ramesh Damale"
                className="w-full px-2.5 py-2 text-xs text-[#111111] bg-white/90 border border-white/80 focus:border-[#0169FE]/60 rounded-lg outline-none placeholder:text-slate-400 transition-all"
              />
            </div>
          </div>
        </aside>

        {/* --- RIGHT MAIN WORKSPACE --- */}
        <div className="flex-1 h-full flex flex-col relative z-10 overflow-hidden transition-all duration-300 ease-in-out">
          {!sidebarOpen && (
            <div className="absolute top-4 left-4 z-30">
              <button
                onClick={() => setSidebarOpen(true)}
                title="Open Sidebar"
                className="flex items-center gap-2 bg-white/85 backdrop-blur-md border border-black/10 px-3 py-2 rounded-lg hover:bg-white transition-all cursor-pointer"
              >
                <svg
                  className="w-4 h-4 text-[#0169FE]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2.5" />
                  <path strokeLinecap="round" d="M9 4v16" />
                </svg>
                <img
                  src={logo}
                  alt="Draftonaut"
                  className="h-6 object-contain"
                />
              </button>
            </div>
          )}

          {/* MAIN CONTENT AREA (NO SCROLL ON DESKTOP) */}
          <main className="flex-1 overflow-y-auto lg:overflow-hidden flex items-center justify-center px-4 sm:px-6 lg:px-10 py-6">
            <div className="w-full max-w-6xl mx-auto">
              {showAddForm || !selectedClient ? (
                <div className="animate-fade-in-up max-w-2xl mx-auto w-full bg-white/95 backdrop-blur-md p-6 sm:p-8 rounded-xl border border-black/10">
                  <h1 className="font-pp-agrandir text-2xl font-medium text-[#0169FE] tracking-tight mb-1.5">
                    Create Client Deal
                  </h1>
                  <p className="font-poppins text-xs text-slate-500 mb-6">
                    Enter the client's details below to start tracking their
                    payments and status.
                  </p>

                  <div className="space-y-4 font-poppins">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1">
                        Client Name
                      </label>
                      <input
                        type="text"
                        value={newClient.name}
                        onChange={(e) =>
                          setNewClient({ ...newClient, name: e.target.value })
                        }
                        className="w-full p-2.5 text-xs text-slate-900 border border-black/10 bg-slate-50 focus:bg-white focus:border-[#0169FE] outline-none transition-all rounded-lg placeholder-slate-400"
                        placeholder="e.g. Acme Corp"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1">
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
                        className="w-full p-2.5 text-xs text-slate-900 border border-black/10 bg-slate-50 focus:bg-white focus:border-[#0169FE] outline-none transition-all rounded-lg placeholder-slate-400"
                        placeholder="e.g. Leave and License Agreement"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1">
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
                          className="w-full p-2.5 text-xs text-slate-900 border border-black/10 bg-slate-50 focus:bg-white focus:border-[#0169FE] outline-none transition-all rounded-lg placeholder-slate-400"
                          placeholder="e.g. 9876543210"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1">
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
                          className="w-full p-2.5 text-xs text-slate-900 border border-black/10 bg-slate-50 focus:bg-white focus:border-[#0169FE] outline-none transition-all rounded-lg placeholder-slate-400"
                          placeholder="e.g. 15000"
                        />
                      </div>
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleSaveClient}
                        disabled={isSending}
                        className="font-pp-agrandir w-full py-3 rounded-lg text-[11px] font-semibold bg-[#0169FE] text-white hover:bg-[#0153CB] transition-all active:scale-[0.99] disabled:opacity-70 flex justify-center items-center gap-2 uppercase tracking-widest cursor-pointer"
                      >
                        {isSending ? "Saving..." : "Save Client & Deal"}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-fade-in-up w-full flex flex-col xl:flex-row gap-5 xl:gap-6 items-stretch">
                  {/* LEFT COLUMN: HEADER + RECORD PAYMENT + STATUS BAR */}
                  <div className="flex-1 flex flex-col justify-between gap-4">
                    {/* 1. CLIENT HEADER CARD */}
                    <div className="bg-white/95 backdrop-blur-md p-5 rounded-xl border border-black/10 relative">
                      <div className="flex justify-between items-start mb-1">
                        <h1 className="font-['Barlow_Condensed',sans-serif] text-3xl font-medium text-[#0169fe] tracking-wide uppercase pr-10 leading-none">
                          {selectedClient.name}
                        </h1>
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="absolute top-4 right-4 text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-all cursor-pointer"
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
                            ></path>
                          </svg>
                        </button>
                      </div>
                      <p className="font-poppins text-[11px] text-slate-500 flex items-center gap-2 mb-4">
                        <span className="bg-slate-100 px-2.5 py-0.5 text-slate-700 rounded-md">
                          {selectedClient.workName || "General Work"}
                        </span>
                        <span>•</span>
                        <span>+91 {selectedClient.phone}</span>
                      </p>

                      <div className="grid grid-cols-3 gap-3 font-poppins">
                        <div className="bg-slate-50 border border-black/6 p-3 rounded-lg">
                          <p className="text-[9px] text-slate-500 uppercase tracking-wider font-medium mb-0.5">
                            Total
                          </p>
                          <p className="text-base font-semibold text-slate-800">
                            ₹{selectedClient.total}
                          </p>
                        </div>
                        <div className="bg-emerald-50/80 border border-emerald-200/60 p-3 rounded-lg">
                          <p className="text-[9px] text-emerald-600 uppercase tracking-wider font-medium mb-0.5">
                            Paid
                          </p>
                          <p className="text-base font-semibold text-emerald-700">
                            ₹{selectedClient.paid}
                          </p>
                        </div>
                        <div className="bg-red-50/80 border border-red-200/60 p-3 rounded-lg">
                          <p className="text-[9px] text-red-600 uppercase tracking-wider font-medium mb-0.5">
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
                      <div className="bg-white/95 backdrop-blur-md border border-black/10 p-5 rounded-xl">
                        <h2 className="font-pp-agrandir text-sm font-semibold text-[#0169FE] uppercase tracking-wider mb-3">
                          Record New Payment
                        </h2>
                        <div className="space-y-3 font-poppins">
                          <div>
                            <label className="block text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                              Amount Received (₹)
                            </label>
                            <input
                              type="number"
                              max={selectedClient.balance}
                              value={paymentAmount}
                              onChange={(e) => setPaymentAmount(e.target.value)}
                              disabled={isSending}
                              className="w-full p-2.5 text-xs text-slate-900 border border-black/10 bg-slate-50 focus:bg-white focus:border-[#0169FE] outline-none transition-all rounded-lg placeholder-slate-400 disabled:opacity-50"
                              placeholder="Enter amount"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddPayment}
                            disabled={isSending}
                            className="font-pp-agrandir w-full py-2.5 rounded-lg text-[11px] font-semibold bg-[#0169FE] text-white hover:bg-[#0153CB] transition-all active:scale-[0.99] disabled:opacity-70 flex items-center justify-center gap-2 uppercase tracking-widest cursor-pointer"
                          >
                            {paymentStatus || "SAVE PAYMENT"}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 3. WORK STATUS BAR (WHATSAPP NOTIFICATION ONLY) */}
                    <div className="bg-white/95 backdrop-blur-md border border-black/10 p-5 rounded-xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-5 font-poppins">
                        <div className="flex items-center gap-2.5">
                          <h2 className="font-pp-agrandir text-sm font-semibold text-[#0169FE] uppercase tracking-wider">
                            Work Status
                          </h2>
                          <span className="text-[10px] font-semibold text-[#0169FE] bg-[#0169FE]/8 px-2 py-0.5 rounded-full">
                            {completedCount}/{statusSteps.length} Done
                          </span>
                          {statusFeedback && (
                            <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 rounded-full animate-fade-in-up">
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
                            className="text-[10px] font-medium text-slate-700 bg-slate-50 border border-black/10 rounded-md px-2 py-1 outline-none focus:border-[#0169FE] cursor-pointer"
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
                            className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-md border border-black/15 text-slate-700 hover:border-[#0169FE] hover:text-[#0169FE] transition-colors cursor-pointer"
                            title="Create New Reusable Status Path"
                          >
                            + NEW
                          </button>
                        </div>
                      </div>

                      {/* SMOOTH HORIZONTAL STEPPER */}
                      <div className="w-full px-2 pt-1 pb-1">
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
                                    <div className="w-9 h-9 rounded-full bg-[#0169FE] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(1,105,254,0.28)] group-hover:scale-105 transition-all duration-300 ease-out">
                                      <svg
                                        className="w-4.5 h-4.5"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        strokeWidth="2.8"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                    </div>
                                  ) : isCurrent ? (
                                    <div className="w-9 h-9 rounded-full bg-white border-2 border-[#0169FE] text-[#0169FE] flex items-center justify-center active-step-ring group-hover:scale-105 transition-all duration-300 ease-out">
                                      <div className="w-2.5 h-2.5 rounded-full bg-[#0169FE]" />
                                    </div>
                                  ) : (
                                    <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 text-slate-400 text-[11px] font-semibold flex items-center justify-center group-hover:border-[#0169FE]/50 group-hover:text-[#0169FE] transition-all duration-300 ease-out">
                                      {index + 1}
                                    </div>
                                  )}
                                </button>

                                {index !== statusSteps.length - 1 && (
                                  <div className="flex-1 h-1 mx-2 bg-slate-200/80 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-linear-to-r from-[#0169FE] to-[#3B8BFF] rounded-full transition-all duration-500 ease-out"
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

                        {/* Step Labels Row */}
                        <div className="flex justify-between mt-3 font-poppins">
                          {statusSteps.map((step, index) => {
                            const isCompleted = Boolean(step.completed);
                            const isCurrent = index === firstPendingIndex;
                            return (
                              <div
                                key={`lbl-${step.id || index}`}
                                className={`text-[10px] leading-snug max-w-28 transition-colors duration-300 ${
                                  index === 0
                                    ? "text-left"
                                    : index === statusSteps.length - 1
                                      ? "text-right"
                                      : "text-center"
                                } ${
                                  isCompleted
                                    ? "text-[#0169FE] font-semibold"
                                    : isCurrent
                                      ? "text-slate-900 font-semibold"
                                      : "text-slate-400 font-medium"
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
                  <div className="w-full xl:w-76 bg-white/95 backdrop-blur-md p-5 rounded-xl border border-black/10 flex flex-col max-h-135">
                    <h2 className="font-pp-agrandir text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-4 border-b border-black/6 pb-2.5 shrink-0">
                      Payment History
                    </h2>
                    <div className="space-y-4 font-poppins flex-1 overflow-y-auto chat-scrollbar pr-1.5">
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
                                <div className="absolute left-1 top-5 -bottom-4 w-px bg-slate-200"></div>
                              )}
                              <div className="absolute left-px top-1.5 w-2 h-2 rounded-full bg-[#0169FE] ring-4 ring-white"></div>
                              <div className="bg-slate-50 border border-black/6 p-2.5 rounded-lg">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="text-sm font-semibold text-slate-800">
                                    ₹{payment.amount}
                                  </span>
                                  <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 uppercase tracking-wider rounded-md">
                                    Received
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 text-[9px] text-slate-500 font-medium">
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
