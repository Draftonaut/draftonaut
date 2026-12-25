import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import whiteLogo from "../assets/wlogo.png";
import blueLogo from "../assets/logoblue.png";

const DEFAULT_TEMPLATE = {
  id: "tpl-default",
  name: "Standard Workflow",
  steps: ["Documents Received", "Drafting Done", "Registration Complete"],
};

const DEFAULT_CHARGE_TEMPLATE = {
  id: "ctpl-default",
  name: "Standard Legal Charges",
  items: ["Stamp Duty", "Registration Fee", "Drafting & Legal Fee"],
};

const PAYMENT_MODES = ["UPI", "Cash", "NEFT", "RTGS", "Cheque"];

const getTodayDateInput = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const getReferencePlaceholder = (mode) => {
  if (mode === "UPI") return "e.g. UPI Ref / UTR No.";
  if (mode === "NEFT" || mode === "RTGS")
    return "e.g. UTR / Transaction Ref No.";
  if (mode === "Cheque") return "e.g. Cheque No. / Bank Name";
  return "e.g. Receipt No. (Optional)";
};

function ClientPayments() {
  const navigate = useNavigate();
  const searchInputRef = useRef(null);
  const chargeLabelRef = useRef(null);
  const dealInputRef = useRef(null);

  const BACKEND_URL = import.meta.env.DEV
    ? "http://localhost:5000"
    : "https://draftonaut.onrender.com";

  // Auth & Sender Name
  const [userId, setUserId] = useState(null);
  const [senderName, setSenderName] = useState("");
  const [senderSaved, setSenderSaved] = useState(false);

  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Sidebar State
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.innerWidth >= 1024,
  );
  const [showSidebarSearch, setShowSidebarSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOldestFirst, setSortOldestFirst] = useState(false);

  // Workspace State
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(true);
  const [activeTab, setActiveTab] = useState("payments"); // payments | charges | status | info

  // Modals
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Create Client Form
  const [newClient, setNewClient] = useState({
    name: "",
    workName: "",
    phone: "",
    dealAmount: "",
    email: "",
    occupation: "",
    address: "",
  });

  // Editable Deal Amount
  const [isEditingDeal, setIsEditingDeal] = useState(false);
  const [editDealValue, setEditDealValue] = useState("");
  const [dealFeedback, setDealFeedback] = useState("");

  // Client Info Tab
  const [editDetails, setEditDetails] = useState({
    email: "",
    occupation: "",
    address: "",
  });
  const [detailsFeedback, setDetailsFeedback] = useState("");

  // Payments + Date + Mode + Reference + WhatsApp
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState(() => getTodayDateInput());
  const [paymentMode, setPaymentMode] = useState("UPI");
  const [paymentRef, setPaymentRef] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendPaymentWhatsApp, setSendPaymentWhatsApp] = useState(true);

  // Charges Breakup & Templates
  const [chargeTemplates, setChargeTemplates] = useState([
    DEFAULT_CHARGE_TEMPLATE,
  ]);
  const [showChargeTemplateModal, setShowChargeTemplateModal] = useState(false);
  const [newChargeTemplateName, setNewChargeTemplateName] = useState("");
  const [chargeItemDraft, setChargeItemDraft] = useState("");
  const [newChargeTemplateItems, setNewChargeTemplateItems] = useState([]);
  const [chargeLabel, setChargeLabel] = useState("");
  const [chargeAmount, setChargeAmount] = useState("");
  const [chargeFeedback, setChargeFeedback] = useState("");

  // Work Status & Templates
  const [statusTemplates, setStatusTemplates] = useState([DEFAULT_TEMPLATE]);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState("");
  const [stepDraft, setStepDraft] = useState("");
  const [newTemplateSteps, setNewTemplateSteps] = useState([]);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState("");
  const [sendStatusWhatsApp, setSendStatusWhatsApp] = useState(true);

  const getLocalExtras = (uid) => {
    if (!uid) return {};
    try {
      return JSON.parse(localStorage.getItem(`clientExtras_${uid}`) || "{}");
    } catch {
      return {};
    }
  };

  const saveLocalExtra = (uid, clientId, patch) => {
    if (!uid || !clientId) return;
    try {
      const existing = getLocalExtras(uid);
      existing[clientId] = { ...(existing[clientId] || {}), ...patch };
      localStorage.setItem(`clientExtras_${uid}`, JSON.stringify(existing));
    } catch (err) {
      console.error("Error saving local client extras:", err);
    }
  };

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(true);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowTemplateModal(false);
        setShowChargeTemplateModal(false);
        setShowDeleteConfirm(false);
        setShowPendingModal(false);
        setIsEditingDeal(false);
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
    if (showSidebarSearch)
      setTimeout(() => searchInputRef.current?.focus(), 60);
  }, [showSidebarSearch]);

  useEffect(() => {
    if (isEditingDeal) setTimeout(() => dealInputRef.current?.focus(), 40);
  }, [isEditingDeal]);

  // 1. Resolve User ID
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
        if (user?.uid) setUserId(user.uid);
        else {
          setUserId(null);
          setIsLoading(false);
        }
      });
      return () => unsubscribe();
    }
  }, []);

  // Load saved templates & sender name
  useEffect(() => {
    if (!userId) return;
    try {
      const savedTemplates = localStorage.getItem(`statusTemplates_${userId}`);
      if (savedTemplates) {
        const parsed = JSON.parse(savedTemplates);
        if (Array.isArray(parsed) && parsed.length > 0)
          setStatusTemplates(parsed);
      }
      const savedChargeTemplates = localStorage.getItem(
        `chargeTemplates_${userId}`,
      );
      if (savedChargeTemplates) {
        const parsedCharges = JSON.parse(savedChargeTemplates);
        if (Array.isArray(parsedCharges) && parsedCharges.length > 0)
          setChargeTemplates(parsedCharges);
      }
      const savedSender = localStorage.getItem(`senderName_${userId}`);
      if (savedSender) setSenderName(savedSender);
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

  const persistTemplates = (updated) => {
    setStatusTemplates(updated);
    if (userId)
      localStorage.setItem(
        `statusTemplates_${userId}`,
        JSON.stringify(updated),
      );
  };

  const persistChargeTemplates = (updated) => {
    setChargeTemplates(updated);
    if (userId)
      localStorage.setItem(
        `chargeTemplates_${userId}`,
        JSON.stringify(updated),
      );
  };

  const buildStepsFromTemplate = (template) =>
    template.steps.map((title, idx) => ({
      id: `${template.id}-${idx}-${Date.now()}`,
      title,
      completed: false,
      completedAt: null,
    }));

  const buildChargesFromTemplate = (template) =>
    template.items.map((label, idx) => ({
      id: `${template.id}-${idx}-${Date.now()}`,
      label,
      amount: "",
    }));

  // 2. Fetch clients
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
          const localExtras = getLocalExtras(userId);

          const hydrated = data.clients.map((c) => {
            const cid = c.id || c._id;
            const extra = localExtras[cid] || {};
            const savedMeta = extra.paymentMeta || {};

            const hydratedHistory = (c.history || []).map((item, idx) => {
              const itemId = item.id || item._id || String(idx);
              const meta = savedMeta[itemId] || {};
              return {
                ...item,
                id: itemId,
                paymentDate: item.paymentDate || meta.paymentDate || "",
                mode: item.mode || item.paymentMode || meta.mode || "",
                referenceNumber:
                  item.referenceNumber ||
                  item.refNumber ||
                  meta.referenceNumber ||
                  "",
              };
            });

            const resolvedTotal =
              extra.total !== undefined ? Number(extra.total) : Number(c.total);
            const resolvedPaid = Number(c.paid) || 0;
            const resolvedBalance =
              extra.total !== undefined
                ? Math.max(0, resolvedTotal - resolvedPaid)
                : Number(c.balance);

            return {
              ...c,
              total: resolvedTotal,
              paid: resolvedPaid,
              balance: resolvedBalance,
              history: hydratedHistory,
              email: c.email || extra.email || "",
              occupation: c.occupation || extra.occupation || "",
              address: c.address || extra.address || "",
              chargeTemplateId:
                c.chargeTemplateId || extra.chargeTemplateId || "",
              charges:
                Array.isArray(c.charges) && c.charges.length > 0
                  ? c.charges
                  : Array.isArray(extra.charges)
                    ? extra.charges
                    : [],
              statusTemplateId: c.statusTemplateId || primaryTemplate.id,
              statusSteps:
                c.statusSteps && c.statusSteps.length > 0
                  ? c.statusSteps
                  : buildStepsFromTemplate(primaryTemplate),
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
        (c.workName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.occupation || "")
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        (c.email || "").toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .slice();
  if (sortOldestFirst) visibleClients.reverse();

  const selectedClient = clients.find(
    (c) => (c.id || c._id) === selectedClientId,
  );
  const pendingClients = clients.filter((c) => (Number(c.balance) || 0) > 0);

  useEffect(() => {
    setIsEditingDeal(false);
    setDealFeedback("");
    if (selectedClient) {
      setEditDetails({
        email: selectedClient.email || "",
        occupation: selectedClient.occupation || "",
        address: selectedClient.address || "",
      });
    }
  }, [
    selectedClientId,
    selectedClient?.email,
    selectedClient?.occupation,
    selectedClient?.address,
  ]);

  const syncClientExtras = async (targetId, payload) => {
    saveLocalExtra(userId, targetId, payload);
    try {
      await fetch(`${BACKEND_URL}/api/clients/${targetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.error("Client update sync error:", err);
    }
  };

  // Edit Total Deal Amount
  const handleStartEditDeal = () => {
    if (!selectedClient) return;
    setEditDealValue(String(selectedClient.total || 0));
    setIsEditingDeal(true);
  };

  const handleSaveDealAmount = async (e) => {
    if (e) e.preventDefault();
    if (!selectedClient) return;
    const newTotal = Number(editDealValue);
    if (Number.isNaN(newTotal) || newTotal < 0) {
      alert("Please enter a valid deal amount.");
      return;
    }
    const paidSoFar = Number(selectedClient.paid) || 0;
    if (newTotal < paidSoFar) {
      alert(
        `Deal amount cannot be less than already received amount (₹${paidSoFar.toLocaleString("en-IN")}).`,
      );
      return;
    }
    const targetId = selectedClient.id || selectedClient._id;
    const newBalance = Math.max(0, newTotal - paidSoFar);
    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId
          ? { ...c, total: newTotal, balance: newBalance }
          : c,
      ),
    );
    setIsEditingDeal(false);
    setDealFeedback("Deal updated");
    setTimeout(() => setDealFeedback(""), 2200);
    await syncClientExtras(targetId, { total: newTotal, balance: newBalance });
  };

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
      alert("Please fill in Client Name, Mobile Number, and Deal Amount.");
      return;
    }
    const dealAmt = Number(newClient.dealAmount);
    const primaryTemplate = statusTemplates[0] || DEFAULT_TEMPLATE;
    const initialSteps = buildStepsFromTemplate(primaryTemplate);

    const clientData = {
      userId,
      name: newClient.name.trim(),
      workName: newClient.workName.trim(),
      phone: newClient.phone.trim(),
      email: newClient.email.trim(),
      occupation: newClient.occupation.trim(),
      address: newClient.address.trim(),
      total: dealAmt,
      paid: 0,
      balance: dealAmt,
      history: [],
      charges: [],
      chargeTemplateId: "",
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
        const savedId = data.client.id || data.client._id;
        const savedClient = {
          ...data.client,
          email: data.client.email ?? clientData.email,
          occupation: data.client.occupation ?? clientData.occupation,
          address: data.client.address ?? clientData.address,
          charges: Array.isArray(data.client.charges)
            ? data.client.charges
            : [],
          chargeTemplateId: "",
          statusTemplateId: primaryTemplate.id,
          statusSteps:
            data.client.statusSteps && data.client.statusSteps.length > 0
              ? data.client.statusSteps
              : initialSteps,
        };
        saveLocalExtra(userId, savedId, {
          email: savedClient.email,
          occupation: savedClient.occupation,
          address: savedClient.address,
          charges: savedClient.charges,
          chargeTemplateId: "",
        });
        setClients([savedClient, ...clients]);
        setNewClient({
          name: "",
          workName: "",
          phone: "",
          dealAmount: "",
          email: "",
          occupation: "",
          address: "",
        });
        setSelectedClientId(savedId);
        setShowAddForm(false);
        setActiveTab("payments");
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

  // Save Client Info
  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!selectedClient) return;
    const targetId = selectedClient.id || selectedClient._id;
    const patch = {
      email: editDetails.email.trim(),
      occupation: editDetails.occupation.trim(),
      address: editDetails.address.trim(),
    };
    setClients((prev) =>
      prev.map((c) => ((c.id || c._id) === targetId ? { ...c, ...patch } : c)),
    );
    setDetailsFeedback("Saved");
    setTimeout(() => setDetailsFeedback(""), 2200);
    await syncClientExtras(targetId, patch);
  };

  // Charges Breakup Handlers
  const handleAddChargeTemplateChip = () => {
    const cleaned = chargeItemDraft.trim();
    if (!cleaned) return;
    setNewChargeTemplateItems((prev) => [...prev, cleaned]);
    setChargeItemDraft("");
  };

  const handleChargeItemKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddChargeTemplateChip();
    } else if (
      e.key === "Backspace" &&
      !chargeItemDraft &&
      newChargeTemplateItems.length > 0
    ) {
      setNewChargeTemplateItems((prev) => prev.slice(0, -1));
    }
  };

  const handleRemoveChargeTemplateChip = (idxToRemove) => {
    setNewChargeTemplateItems((prev) =>
      prev.filter((_, idx) => idx !== idxToRemove),
    );
  };

  const handleCreateChargeTemplate = async (e) => {
    e.preventDefault();
    const trimmedName = newChargeTemplateName.trim();
    const finalItems = chargeItemDraft.trim()
      ? [...newChargeTemplateItems, chargeItemDraft.trim()]
      : [...newChargeTemplateItems];
    if (!trimmedName || finalItems.length < 1) {
      alert("Enter a template name and add at least 1 charge item.");
      return;
    }
    const createdTemplate = {
      id: `ctpl-${Date.now()}`,
      name: trimmedName,
      items: finalItems,
    };
    persistChargeTemplates([...chargeTemplates, createdTemplate]);
    if (selectedClient) {
      const targetId = selectedClient.id || selectedClient._id;
      const newCharges = buildChargesFromTemplate(createdTemplate);
      setClients((prev) =>
        prev.map((c) =>
          (c.id || c._id) === targetId
            ? {
                ...c,
                chargeTemplateId: createdTemplate.id,
                charges: newCharges,
              }
            : c,
        ),
      );
      await syncClientExtras(targetId, {
        chargeTemplateId: createdTemplate.id,
        charges: newCharges,
      });
    }
    setNewChargeTemplateName("");
    setChargeItemDraft("");
    setNewChargeTemplateItems([]);
    setShowChargeTemplateModal(false);
    setChargeFeedback(`Applied "${trimmedName}"`);
    setTimeout(() => setChargeFeedback(""), 2800);
  };

  const handleApplyChargeTemplate = async (templateId) => {
    if (!selectedClient || !templateId) return;
    const template = chargeTemplates.find((t) => t.id === templateId);
    if (!template) return;
    const targetId = selectedClient.id || selectedClient._id;
    const newCharges = buildChargesFromTemplate(template);
    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId
          ? { ...c, chargeTemplateId: template.id, charges: newCharges }
          : c,
      ),
    );
    setChargeFeedback(`Applied "${template.name}"`);
    setTimeout(() => setChargeFeedback(""), 2400);
    await syncClientExtras(targetId, {
      chargeTemplateId: template.id,
      charges: newCharges,
    });
  };

  const handleAddChargeItem = async (e) => {
    if (e) e.preventDefault();
    if (!selectedClient) return;
    const label = chargeLabel.trim();
    if (!label) return;
    const amtValue =
      chargeAmount === "" ? "" : Math.max(0, Number(chargeAmount) || 0);
    const targetId = selectedClient.id || selectedClient._id;
    const updatedCharges = [
      ...(selectedClient.charges || []),
      { id: `chg-${Date.now()}`, label, amount: amtValue },
    ];
    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId ? { ...c, charges: updatedCharges } : c,
      ),
    );
    setChargeLabel("");
    setChargeAmount("");
    setChargeFeedback("Added");
    setTimeout(() => setChargeFeedback(""), 1800);
    chargeLabelRef.current?.focus();
    await syncClientExtras(targetId, { charges: updatedCharges });
  };

  const handleChargeAmountChange = (chargeId, value) => {
    if (!selectedClient) return;
    const targetId = selectedClient.id || selectedClient._id;
    const updatedCharges = (selectedClient.charges || []).map((item) =>
      item.id === chargeId ? { ...item, amount: value } : item,
    );
    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId ? { ...c, charges: updatedCharges } : c,
      ),
    );
    saveLocalExtra(userId, targetId, { charges: updatedCharges });
  };

  const handleChargeAmountBlur = async () => {
    if (!selectedClient) return;
    await syncClientExtras(selectedClient.id || selectedClient._id, {
      charges: selectedClient.charges || [],
    });
  };

  const handleRemoveChargeItem = async (chargeId) => {
    if (!selectedClient) return;
    const targetId = selectedClient.id || selectedClient._id;
    const updatedCharges = (selectedClient.charges || []).filter(
      (item) => item.id !== chargeId,
    );
    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId ? { ...c, charges: updatedCharges } : c,
      ),
    );
    await syncClientExtras(targetId, { charges: updatedCharges });
  };

  // Record Payment
  const handleAddPayment = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!paymentAmount || Number(paymentAmount) <= 0 || !selectedClient) return;

    const amt = Number(paymentAmount);
    const chosenDate = paymentDate || getTodayDateInput();
    const isoDate =
      chosenDate === getTodayDateInput()
        ? new Date().toISOString()
        : new Date(`${chosenDate}T12:00:00`).toISOString();
    const trimmedRef = paymentRef.trim();
    const selectedMode = paymentMode || "UPI";

    setIsSending(true);
    setPaymentStatus(sendPaymentWhatsApp ? "Sending WhatsApp..." : "Saving...");

    try {
      const targetId = selectedClient.id || selectedClient._id;
      const response = await fetch(`${BACKEND_URL}/api/update-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: targetId,
          clientName: selectedClient.name,
          phone: sendPaymentWhatsApp ? selectedClient.phone : "",
          finalAmount: selectedClient.total,
          balanceAmountPaid: amt,
          paymentDate: chosenDate,
          date: isoDate,
          paymentMode: selectedMode,
          mode: selectedMode,
          referenceNumber: trimmedRef,
          senderName: sendPaymentWhatsApp ? senderName.trim() : "",
          sendWhatsApp: sendPaymentWhatsApp,
          skipWhatsApp: !sendPaymentWhatsApp,
        }),
      });
      const data = await response.json();

      if (data.success) {
        const paymentId =
          data.payment?.id || data.payment?._id || Date.now().toString();
        const newPaymentEntry = {
          id: paymentId,
          amount: amt,
          date: isoDate,
          paymentDate: chosenDate,
          mode: selectedMode,
          referenceNumber: trimmedRef,
        };
        const existingExtras = getLocalExtras(userId)[targetId] || {};
        saveLocalExtra(userId, targetId, {
          paymentMeta: {
            ...(existingExtras.paymentMeta || {}),
            [paymentId]: {
              paymentDate: chosenDate,
              mode: selectedMode,
              referenceNumber: trimmedRef,
            },
          },
        });
        const newBalance = Math.max(0, selectedClient.balance - amt);
        setClients((prev) =>
          prev.map((client) =>
            (client.id || client._id) === selectedClientId
              ? {
                  ...client,
                  paid: client.paid + amt,
                  balance: newBalance,
                  history: [newPaymentEntry, ...(client.history || [])],
                }
              : client,
          ),
        );
        setPaymentAmount("");
        setPaymentDate(getTodayDateInput());
        setPaymentMode("UPI");
        setPaymentRef("");
        setPaymentStatus(
          sendPaymentWhatsApp && data.whatsappSent
            ? "Saved & WhatsApp Sent"
            : "Payment Saved",
        );
      } else {
        setPaymentStatus("Update failed");
      }
    } catch (error) {
      console.error("Payment API Error:", error);
      setPaymentStatus("Network Error");
    }

    setIsSending(false);
    setTimeout(() => setPaymentStatus(""), 3200);
  };

  // Status Templates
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

  const handleRemoveStepChip = (idxToRemove) => {
    setNewTemplateSteps((prev) => prev.filter((_, idx) => idx !== idxToRemove));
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
    persistTemplates([...statusTemplates, createdTemplate]);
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
    setTimeout(() => setStatusFeedback(""), 2800);
  };

  // Toggle Work Status Step
  const handleToggleStep = async (stepIndex) => {
    if (!selectedClient || isUpdatingStatus) return;
    const targetId = selectedClient.id || selectedClient._id;
    const currentSteps = selectedClient.statusSteps || [];
    const clickedStep = currentSteps[stepIndex];
    if (!clickedStep) return;

    const nextCompleted = !clickedStep.completed;
    const nowIso = new Date().toISOString();
    const updatedSteps = currentSteps.map((step, idx) =>
      idx === stepIndex
        ? {
            ...step,
            completed: nextCompleted,
            completedAt: nextCompleted ? nowIso : null,
          }
        : step,
    );

    setClients((prev) =>
      prev.map((c) =>
        (c.id || c._id) === targetId ? { ...c, statusSteps: updatedSteps } : c,
      ),
    );
    setIsUpdatingStatus(true);
    setStatusFeedback(
      nextCompleted
        ? sendStatusWhatsApp
          ? "Sending WhatsApp..."
          : "Updating..."
        : "Marked pending",
    );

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
            phone: sendStatusWhatsApp ? selectedClient.phone : "",
            senderName: sendStatusWhatsApp ? senderName.trim() : "",
            sendWhatsApp: sendStatusWhatsApp,
            skipWhatsApp: !sendStatusWhatsApp,
            statusSteps: updatedSteps,
          }),
        },
      );
      const data = await response.json();
      setStatusFeedback(
        response.ok &&
          data.success &&
          nextCompleted &&
          sendStatusWhatsApp &&
          data.whatsappSent
          ? "Updated & WhatsApp Sent"
          : nextCompleted
            ? "Status Updated"
            : "Marked pending",
      );
    } catch {
      setStatusFeedback(nextCompleted ? "Status Updated" : "Marked pending");
    } finally {
      setIsUpdatingStatus(false);
      setTimeout(() => setStatusFeedback(""), 2800);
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
        setClients((prev) => prev.filter((c) => (c.id || c._id) !== targetId));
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

  const formatPaymentDate = (payment) => {
    if (payment.paymentDate) {
      const parsed = new Date(`${payment.paymentDate}T12:00:00`);
      if (!Number.isNaN(parsed.getTime())) {
        const formattedDate = parsed.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
        if (payment.date) {
          const ts = new Date(payment.date);
          const sameDay =
            !Number.isNaN(ts.getTime()) &&
            ts.getFullYear() === parsed.getFullYear() &&
            ts.getMonth() === parsed.getMonth() &&
            ts.getDate() === parsed.getDate() &&
            !(
              ts.getHours() === 12 &&
              ts.getMinutes() === 0 &&
              ts.getSeconds() === 0
            );
          if (sameDay) {
            return `${formattedDate} • ${ts.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}`;
          }
        }
        return formattedDate;
      }
    }
    const d = new Date(payment.date);
    if (Number.isNaN(d.getTime())) return "—";
    return `${d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} • ${d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })}`;
  };

  const statusSteps = selectedClient?.statusSteps || [];
  const completedCount = statusSteps.filter((s) => s.completed).length;
  const firstPendingIndex = statusSteps.findIndex((s) => !s.completed);
  const clientCharges = selectedClient?.charges || [];
  const breakupTotal = clientCharges.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );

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

  const isViewingClient = !showAddForm && Boolean(selectedClient);
  const summaryTotal = isViewingClient
    ? Number(selectedClient.total) || 0
    : totalDealPortfolio;
  const summaryPaid = isViewingClient
    ? Number(selectedClient.paid) || 0
    : totalCollected;
  const summaryBalance = isViewingClient
    ? Number(selectedClient.balance) || 0
    : totalPending;
  const paidPercent =
    isViewingClient && selectedClient.total > 0
      ? Math.min(
          100,
          Math.round(
            (Number(selectedClient.paid) / Number(selectedClient.total)) * 100,
          ),
        )
      : 0;

  if (isLoading) {
    return (
      <div className="h-dvh w-full flex flex-col items-center justify-center bg-[#040914] font-questrial">
        <img
          src={whiteLogo}
          alt="Draftonaut"
          className="w-60 h-16 object-contain mb-3 animate-pulse select-none"
        />
        <p className="text-xs tracking-widest text-white/55 uppercase">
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
          .font-questrial { font-family: "Questrial", system-ui, -apple-system, sans-serif; font-weight: 400; }
          * { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
          .sidebar-gradient {
            background: linear-gradient(180deg, #02040a 0%, #040c1a 30%, #0d316b 66%, #265eb0 88%, #4f86d0 100%);
          }
          .chat-scrollbar::-webkit-scrollbar { width: 5px; }
          .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .chat-scrollbar::-webkit-scrollbar-thumb { background: rgba(100, 116, 139, 0.35); border-radius: 9999px; }
          .chat-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(71, 85, 105, 0.6); }
          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }

          @keyframes fadeSlideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
          .animate-enter { animation: fadeSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) both; }
          @keyframes modalSpring { from { opacity: 0; transform: scale(0.95) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
          .animate-modal { animation: modalSpring 0.24s cubic-bezier(0.16, 1, 0.3, 1) both; }
          @keyframes backdropFade { from { opacity: 0; } to { opacity: 1; } }
          .animate-backdrop { animation: backdropFade 0.2s ease-out both; }
          @keyframes chipPop { 0% { opacity: 0; transform: scale(0.9); } 100% { opacity: 1; transform: scale(1); } }
          .animate-chip { animation: chipPop 0.18s cubic-bezier(0.16, 1, 0.3, 1) both; }
          @keyframes pulseRing {
            0%, 100% { box-shadow: 0 0 0 0 rgba(11, 18, 33, 0.22); }
            50% { box-shadow: 0 0 0 6px rgba(11, 18, 33, 0); }
          }
          .active-step-ring { animation: pulseRing 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }

          .card-surface {
            background: rgba(255, 255, 255, 0.96);
            border: 1px solid #e2e8f0;
            box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03), 0 8px 24px -12px rgba(15, 23, 42, 0.08);
            transition: border-color 0.2s ease, box-shadow 0.25s ease;
          }
          .card-surface:hover { border-color: #cbd5e1; }

          .btn-premium {
            position: relative;
            overflow: hidden;
            background: linear-gradient(135deg, #09101f 0%, #132347 55%, #1d3a73 100%);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 10px 24px -8px rgba(11, 18, 33, 0.45), 0 2px 6px rgba(11, 18, 33, 0.2);
            transition: transform 0.18s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.24s ease;
          }
          .btn-premium::before {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(110deg, transparent 18%, rgba(255, 255, 255, 0.16) 50%, transparent 82%);
            transform: translateX(-110%);
            transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1);
          }
          .btn-premium:hover:not(:disabled) {
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 16px 30px -8px rgba(13, 49, 107, 0.5), 0 4px 10px rgba(11, 18, 33, 0.22);
            transform: translateY(-1px);
          }
          .btn-premium:hover:not(:disabled)::before { transform: translateX(110%); }
          .btn-premium:active:not(:disabled) { transform: translateY(0) scale(0.985); }

          .field-input {
            width: 100%;
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            color: #0b1221;
            border-radius: 0.75rem;
            outline: none;
            transition: background-color 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
          }
          .field-input:focus {
            background: #ffffff;
            border-color: #0b1221;
            box-shadow: 0 0 0 3px rgba(11, 18, 33, 0.08);
          }
        `}
      </style>

      {/* PENDING PAYMENTS MODAL */}
      {showPendingModal && (
        <div
          onClick={() => setShowPendingModal(false)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-backdrop font-questrial"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal bg-white border border-slate-200 p-6 rounded-2xl shadow-2xl max-w-lg w-full max-h-[82vh] flex flex-col"
          >
            <div className="flex items-start justify-between mb-1 shrink-0">
              <div>
                <h3 className="text-lg font-semibold text-[#0B1221] tracking-tight">
                  Pending Payments ({pendingClients.length})
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Total Pending:{" "}
                  <strong className="text-red-600 tabular-nums">
                    ₹{totalPending.toLocaleString("en-IN")}
                  </strong>{" "}
                  — Select a client to record payment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowPendingModal(false)}
                className="w-7 h-7 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto chat-scrollbar mt-4 space-y-2 pr-1">
              {pendingClients.length === 0 ? (
                <div className="py-8 text-center text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl">
                  All client payments are settled.
                </div>
              ) : (
                pendingClients.map((client) => {
                  const id = client.id || client._id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setSelectedClientId(id);
                        setShowAddForm(false);
                        setActiveTab("payments");
                        setShowPendingModal(false);
                        if (isMobile) setSidebarOpen(false);
                      }}
                      className="w-full text-left p-3.5 rounded-xl border border-slate-200 bg-white hover:border-[#0B1221] hover:bg-slate-50/80 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B1221] truncate">
                          {client.name}
                        </p>
                        <p className="text-xs text-slate-600 truncate mt-0.5">
                          {client.workName || "General Work"} • +91{" "}
                          {client.phone}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                          Deal: ₹{Number(client.total).toLocaleString("en-IN")}{" "}
                          • Received: ₹
                          {Number(client.paid).toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-block text-xs font-semibold text-red-700 bg-red-50 border border-red-200 px-3 py-1 rounded-full tabular-nums">
                          ₹{Number(client.balance).toLocaleString("en-IN")} Due
                        </span>
                        <p className="text-[10.5px] text-slate-500 group-hover:text-[#0B1221] mt-1">
                          Open →
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* CREATE CHARGES TEMPLATE MODAL */}
      {showChargeTemplateModal && (
        <div
          onClick={() => setShowChargeTemplateModal(false)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-backdrop font-questrial"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal bg-white border border-slate-200 p-6 rounded-2xl shadow-2xl max-w-md w-full"
          >
            <div className="flex items-start justify-between mb-1">
              <h3 className="text-lg font-semibold text-[#0B1221] tracking-tight">
                Create Charges Template
              </h3>
              <button
                type="button"
                onClick={() => setShowChargeTemplateModal(false)}
                className="w-7 h-7 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Type each charge item and press <strong>Enter</strong>. Amounts
              stay blank so you can fill them per client.
            </p>
            <form onSubmit={handleCreateChargeTemplate} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                  Template Name
                </label>
                <input
                  type="text"
                  value={newChargeTemplateName}
                  onChange={(e) => setNewChargeTemplateName(e.target.value)}
                  placeholder="e.g. CIDCO Transfer Charges"
                  className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                  Charge Items ({newChargeTemplateItems.length})
                </label>
                <div className="w-full min-h-24 p-2.5 border border-slate-300 bg-slate-50 focus-within:bg-white focus-within:border-[#0B1221] focus-within:ring-3 focus-within:ring-[#0B1221]/8 rounded-xl transition-all flex flex-wrap items-start content-start gap-2">
                  {newChargeTemplateItems.map((item, idx) => (
                    <span
                      key={`${item}-${idx}`}
                      className="animate-chip inline-flex items-center gap-2 bg-slate-200/80 border border-slate-300 text-[#0B1221] text-xs font-medium pl-3 pr-1.5 py-1 rounded-full"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveChargeTemplateChip(idx)}
                        className="w-4 h-4 rounded-full bg-slate-600 hover:bg-[#0B1221] text-white flex items-center justify-center cursor-pointer"
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                  <div className="flex items-center flex-1 min-w-36 gap-1.5">
                    <input
                      type="text"
                      value={chargeItemDraft}
                      onChange={(e) => setChargeItemDraft(e.target.value)}
                      onKeyDown={handleChargeItemKeyDown}
                      placeholder={
                        newChargeTemplateItems.length === 0
                          ? "e.g. Stamp Duty & press Enter..."
                          : "Add next charge item..."
                      }
                      className="flex-1 bg-transparent text-xs text-[#0B1221] outline-none py-1.5 px-1 placeholder:text-slate-400"
                    />
                    {chargeItemDraft.trim() && (
                      <button
                        type="button"
                        onClick={handleAddChargeTemplateChip}
                        className="btn-premium text-[11px] px-2.5 py-1 rounded-lg text-white cursor-pointer"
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
                    setShowChargeTemplateModal(false);
                    setChargeItemDraft("");
                  }}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium border border-slate-800/80 px-5 py-2 text-xs font-medium text-white rounded-xl cursor-pointer"
                >
                  Save &amp; Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE STATUS TEMPLATE MODAL */}
      {showTemplateModal && (
        <div
          onClick={() => setShowTemplateModal(false)}
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-backdrop font-questrial"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal bg-white border border-slate-200 p-6 rounded-2xl shadow-2xl max-w-md w-full"
          >
            <div className="flex items-start justify-between mb-1">
              <h3 className="text-lg font-semibold text-[#0B1221] tracking-tight">
                Create Status Path Template
              </h3>
              <button
                type="button"
                onClick={() => setShowTemplateModal(false)}
                className="w-7 h-7 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Type each step and press <strong>Enter</strong>. Once saved, it
              will be available for every client.
            </p>
            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                  Template Name
                </label>
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="e.g. CIDCO Transfer / Sale Deed"
                  className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                  Status Steps ({newTemplateSteps.length})
                </label>
                <div className="w-full min-h-24 p-2.5 border border-slate-300 bg-slate-50 focus-within:bg-white focus-within:border-[#0B1221] focus-within:ring-3 focus-within:ring-[#0B1221]/8 rounded-xl transition-all flex flex-wrap items-start content-start gap-2">
                  {newTemplateSteps.map((step, idx) => (
                    <span
                      key={`${step}-${idx}`}
                      className="animate-chip inline-flex items-center gap-2 bg-slate-200/80 border border-slate-300 text-[#0B1221] text-xs font-medium pl-3 pr-1.5 py-1 rounded-full"
                    >
                      <span>{step}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStepChip(idx)}
                        className="w-4 h-4 rounded-full bg-slate-600 hover:bg-[#0B1221] text-white flex items-center justify-center cursor-pointer"
                      >
                        ✕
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
                      className="flex-1 bg-transparent text-xs text-[#0B1221] outline-none py-1.5 px-1 placeholder:text-slate-400"
                    />
                    {stepDraft.trim() && (
                      <button
                        type="button"
                        onClick={handleAddStepChip}
                        className="btn-premium text-[11px] px-2.5 py-1 rounded-lg text-white cursor-pointer"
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
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-premium border border-slate-800/80 px-5 py-2 text-xs font-medium text-white rounded-xl cursor-pointer"
                >
                  Save &amp; Apply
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
          className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-backdrop font-questrial"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal bg-white border border-slate-200 p-6 rounded-2xl shadow-2xl max-w-sm w-full"
          >
            <h3 className="text-lg font-semibold text-[#0B1221] mb-2">
              Delete Client?
            </h3>
            <p className="text-xs text-slate-600 mb-6 leading-relaxed">
              Permanently delete{" "}
              <strong className="text-[#0B1221]">{selectedClient.name}</strong>{" "}
              and all payment history? This cannot be undone.
            </p>
            <div className="flex gap-2.5 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteClient}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-white bg-red-600 hover:bg-red-700 active:scale-[0.98] rounded-xl transition-all cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN SPLIT-SCREEN SHELL */}
      <div className="h-dvh w-full flex relative font-questrial overflow-hidden sidebar-gradient">
        {isMobile && sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 animate-backdrop"
          />
        )}

        {/* LEFT GRADIENT PANEL */}
        <aside
          className={`fixed lg:relative z-50 lg:z-20 top-0 left-0 h-full w-80 shrink-0 flex flex-col px-6 py-6 text-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          } ${isMobile ? "sidebar-gradient shadow-2xl" : ""}`}
        >
          {/* BRAND LOGO (Width-driven so transparent padding never shrinks the wordmark) */}
          <div className="flex items-center justify-between mb-5 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="cursor-pointer hover:opacity-90 transition-opacity block"
            >
              <img
                src={whiteLogo}
                alt="Draftonaut"
                className="w-52 h-14 object-contain object-left select-none"
              />
            </button>
            {isMobile && (
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="w-8 h-8 rounded-lg bg-white/10 text-white/80 flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <div className="mb-5 shrink-0">
            <h1 className="text-[26px] leading-tight tracking-tight text-white mb-1.5">
              Client Payments
            </h1>
            <p className="text-xs leading-relaxed text-white/70">
              Manage client deals, charge breakups, payment receipts, and
              workflow status.
            </p>
          </div>

          <div className="flex items-center gap-2 mb-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowAddForm(true);
                setSelectedClientId(null);
                if (isMobile) setSidebarOpen(false);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                showAddForm
                  ? "bg-white text-[#0B1221] shadow-sm"
                  : "bg-white/12 hover:bg-white/20 text-white border border-white/15"
              }`}
            >
              <span>+</span>
              <span>New Client</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowSidebarSearch((prev) => !prev);
                if (showSidebarSearch) setSearchQuery("");
              }}
              title="Search clients"
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                showSidebarSearch
                  ? "bg-white text-[#0B1221] border-white"
                  : "bg-white/10 text-white/85 border-white/15 hover:bg-white/20"
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setSortOldestFirst((prev) => !prev)}
              title={sortOldestFirst ? "Oldest first" : "Newest first"}
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                sortOldestFirst
                  ? "bg-white text-[#0B1221] border-white"
                  : "bg-white/10 text-white/85 border-white/15 hover:bg-white/20"
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 5h18l-7 8v5l-4 2v-7L3 5z"
                />
              </svg>
            </button>
          </div>

          {showSidebarSearch && (
            <div className="mb-3 shrink-0 animate-enter">
              <div className="flex items-center bg-white/10 rounded-xl px-3 py-1.5 border border-white/20 focus-within:border-white/50">
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clients..."
                  className="flex-1 bg-transparent text-xs text-white placeholder:text-white/55 outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-white/70 hover:text-white text-xs pl-1 cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Client List */}
          <div className="flex-1 overflow-y-auto chat-scrollbar pr-1 space-y-1.5 mb-4">
            {visibleClients.length === 0 ? (
              <div className="py-5 text-center text-xs text-white/60 bg-white/6 rounded-xl border border-white/10">
                {searchQuery ? "No matching clients." : "No clients saved yet."}
              </div>
            ) : (
              visibleClients.map((client, idx) => {
                const id = client.id || client._id;
                const isSelected = selectedClientId === id && !showAddForm;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedClientId(id);
                      setShowAddForm(false);
                      setActiveTab("payments");
                      setPaymentStatus("");
                      setStatusFeedback("");
                      setChargeFeedback("");
                      setDetailsFeedback("");
                      if (isMobile) setSidebarOpen(false);
                    }}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-white text-[#0B1221] shadow-md translate-x-0.5"
                        : "hover:bg-white/12 text-white/95"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-medium flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? "bg-[#0B1221] text-white border-[#0B1221]"
                          : "border-white/30 text-white/80"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-medium truncate">
                          {client.name}
                        </p>
                        <span
                          className={`text-[10.5px] font-medium shrink-0 tabular-nums ${
                            client.balance > 0
                              ? isSelected
                                ? "text-red-600"
                                : "text-red-200"
                              : isSelected
                                ? "text-emerald-600"
                                : "text-emerald-200"
                          }`}
                        >
                          {client.balance > 0 ? `₹${client.balance}` : "Paid"}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] truncate ${isSelected ? "text-slate-600" : "text-white/65"}`}
                      >
                        {client.workName || "General Work"}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Live Summary */}
          <div className="border-t border-white/15 pt-4 mb-4 shrink-0">
            <p className="text-[10px] uppercase tracking-widest text-white/70 mb-2.5">
              {isViewingClient ? "Client Live Summary" : "Portfolio Summary"}
            </p>
            <div className="bg-white/10 backdrop-blur-md border border-white/18 rounded-2xl p-4 space-y-2 text-xs tabular-nums">
              <div className="flex items-center justify-between text-white/90">
                <span>{isViewingClient ? "Deal Amount" : "Total Deals"}</span>
                <span className="font-medium">
                  ₹{summaryTotal.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between text-emerald-200">
                <span>Received</span>
                <span className="font-medium">
                  ₹{summaryPaid.toLocaleString("en-IN")}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPendingModal(true)}
                className="w-full border-t border-white/20 pt-2 mt-2 flex items-center justify-between text-white  hover:text-amber-200 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span>Pending</span>
                  <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-white/15">
                    View
                  </span>
                </span>
                <span>₹{summaryBalance.toLocaleString("en-IN")}</span>
              </button>
            </div>
          </div>

          {/* Sender Name + Back Button */}
          <div className="space-y-2.5 shrink-0">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] uppercase tracking-wider text-white/75">
                  WhatsApp Sender Name
                </label>
                {senderSaved && (
                  <span className="text-[10px] text-emerald-200 animate-enter">
                    Saved
                  </span>
                )}
              </div>
              <input
                type="text"
                value={senderName}
                onChange={(e) => handleSenderNameChange(e.target.value)}
                placeholder="e.g. Adv. Rajesh Sharma"
                className="w-full px-3 py-2 text-xs text-white bg-white/12 border border-white/25 focus:border-white/55 rounded-xl outline-none placeholder:text-white/55"
              />
            </div>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/14 hover:bg-white/22 border border-white/22 text-xs text-white transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>←</span>
              <span>Back to Dashboard</span>
            </button>
          </div>
        </aside>

        {/* RIGHT CLEAN WHITE WORKSPACE */}
        <div className="flex-1 h-full flex flex-col bg-[#F6F8FB] lg:rounded-l-3xl shadow-2xl overflow-hidden relative z-10">
          {/* TOP HEADER */}
          <header className="px-6 sm:px-9 py-4 border-b border-slate-200/90 flex flex-wrap items-center justify-between gap-4 shrink-0 bg-white">
            <div className="flex items-center gap-3 min-w-0">
              {isMobile && (
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 rounded-xl border border-slate-300 text-[#0B1221] hover:bg-slate-100 cursor-pointer shrink-0 bg-white"
                >
                  <img
                    src={blueLogo}
                    alt="Menu"
                    className="h-7 w-auto max-w-32 object-contain select-none"
                  />
                </button>
              )}
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-semibold text-[#0B1221] tracking-tight truncate">
                  {isViewingClient ? selectedClient.name : "Create Client Deal"}
                </h2>
                <p className="text-xs text-slate-600 mt-0.5 truncate">
                  {isViewingClient
                    ? `${selectedClient.workName || "General Work"} • +91 ${selectedClient.phone}${selectedClient.occupation ? ` • ${selectedClient.occupation}` : ""}`
                    : "Enter client details below to start tracking payments, charges, and workflow."}
                </p>
              </div>
            </div>

            {/* Portfolio Totals Pills */}
            <div className="flex flex-wrap items-center gap-2 shrink-0 tabular-nums">
              <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-500 mr-1.5">Total Deals</span>
                <span className="font-semibold text-[#0B1221]">
                  ₹{totalDealPortfolio.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-emerald-50/90 border border-emerald-200 text-xs">
                <span className="text-emerald-700 mr-1.5">Received</span>
                <span className="font-semibold text-emerald-800">
                  ₹{totalCollected.toLocaleString("en-IN")}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPendingModal(true)}
                className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 hover:border-red-300 text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 active:scale-[0.98]"
              >
                <span className="text-red-700">Pending</span>
                <span className="font-semibold text-red-800">
                  ₹{totalPending.toLocaleString("en-IN")}
                </span>
                <span className="text-[10px] font-semibold bg-red-200/80 text-red-900 px-1.5 py-0.5 rounded-full">
                  {pendingClients.length}
                </span>
              </button>
              {isViewingClient && (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 hover:border-red-300 hover:bg-red-50 text-xs font-medium text-slate-700 hover:text-red-700 transition-colors cursor-pointer bg-white"
                >
                  Delete
                </button>
              )}
            </div>
          </header>

          {/* SEGMENTED TAB BAR */}
          {isViewingClient && (
            <div className="px-6 sm:px-9 py-3 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shrink-0">
              <div className="max-w-5xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
                {[
                  {
                    id: "payments",
                    label: "Payments",
                    badge:
                      selectedClient.balance > 0
                        ? `₹${selectedClient.balance.toLocaleString("en-IN")} Due`
                        : "Paid",
                  },
                  {
                    id: "charges",
                    label: "Charges Breakup",
                    badge: `${clientCharges.length}`,
                  },
                  {
                    id: "status",
                    label: "Work Status",
                    badge: `${completedCount}/${statusSteps.length}`,
                  },
                  { id: "info", label: "Client Info", badge: null },
                ].map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-4 py-2 rounded-xl text-[13px] tracking-wide font-medium inline-flex items-center gap-2 transition-all duration-200 cursor-pointer shrink-0 select-none ${
                        isActive
                          ? "btn-premium border border-slate-800/80 text-white"
                          : "text-slate-600 border border-transparent hover:text-[#0B1221] hover:bg-slate-100/90"
                      }`}
                    >
                      <span className="relative z-10">{tab.label}</span>
                      {tab.badge && (
                        <span
                          className={`relative z-10 text-[11px] font-medium px-2 py-0.5 rounded-full tabular-nums ${
                            isActive
                              ? "bg-white/15 text-white border border-white/10"
                              : "bg-slate-100 text-slate-600 border border-slate-200/80"
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCROLLABLE MAIN WORKSPACE */}
          <main className="flex-1 overflow-y-auto chat-scrollbar px-6 sm:px-9 py-6">
            <div className="max-w-5xl mx-auto pb-8">
              {!isViewingClient ? (
                /* CREATE CLIENT VIEW */
                <form
                  onSubmit={handleSaveClient}
                  className="animate-enter space-y-6"
                >
                  <section>
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="w-6 h-6 rounded-full bg-[#0B1221] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        1
                      </span>
                      <h3 className="text-[15px] font-semibold text-[#0B1221]">
                        Client &amp; Deal Details
                      </h3>
                    </div>
                    <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Client Name *
                          </label>
                          <input
                            type="text"
                            value={newClient.name}
                            onChange={(e) =>
                              setNewClient({
                                ...newClient,
                                name: e.target.value,
                              })
                            }
                            placeholder="e.g. Rajesh Sharma"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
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
                            placeholder="e.g. Agreement for Sale / Leave & License"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Mobile Number *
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
                            placeholder="e.g. 9876543210"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Total Deal Amount (₹) *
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
                            placeholder="e.g. 15000"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <div className="flex items-center gap-2.5 mb-3">
                      <span className="w-6 h-6 rounded-full bg-[#0B1221] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                        2
                      </span>
                      <h3 className="text-[15px] font-semibold text-[#0B1221]">
                        Additional Contact Details{" "}
                        <span className="text-xs font-normal text-slate-500">
                          (Optional)
                        </span>
                      </h3>
                    </div>
                    <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Client Gmail / Email
                          </label>
                          <input
                            type="email"
                            value={newClient.email}
                            onChange={(e) =>
                              setNewClient({
                                ...newClient,
                                email: e.target.value,
                              })
                            }
                            placeholder="e.g. client@gmail.com"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Client Occupation
                          </label>
                          <input
                            type="text"
                            value={newClient.occupation}
                            onChange={(e) =>
                              setNewClient({
                                ...newClient,
                                occupation: e.target.value,
                              })
                            }
                            placeholder="e.g. Business, Engineer, Doctor"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                          Residential / Office Address
                        </label>
                        <input
                          type="text"
                          value={newClient.address}
                          onChange={(e) =>
                            setNewClient({
                              ...newClient,
                              address: e.target.value,
                            })
                          }
                          placeholder="Enter client address..."
                          className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                        />
                      </div>
                    </div>
                  </section>

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={
                        isSending ||
                        !newClient.name ||
                        !newClient.phone ||
                        !newClient.dealAmount
                      }
                      className={`group w-full py-3.5 sm:py-4 rounded-xl text-sm sm:text-base tracking-wide transition-all flex justify-center items-center gap-2.5 cursor-pointer select-none ${
                        newClient.name &&
                        newClient.phone &&
                        newClient.dealAmount &&
                        !isSending
                          ? "btn-premium border border-slate-800/80 text-white"
                          : "bg-slate-100 text-slate-400 border border-slate-200 hover:bg-slate-200/70 disabled:cursor-not-allowed"
                      }`}
                    >
                      <span className="relative z-10">
                        {isSending ? "Saving Client..." : "Save Client & Deal"}
                      </span>
                      <svg
                        className="relative z-10 w-4.5 h-4.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12h14M13 6l6 6-6 6"
                        />
                      </svg>
                    </button>
                  </div>
                </form>
              ) : (
                /* TABBED CLIENT WORKSPACE */
                <div
                  key={`${selectedClientId}-${activeTab}`}
                  className="animate-enter"
                >
                  {/* TAB 1: PAYMENTS */}
                  {activeTab === "payments" && (
                    <div className="space-y-5">
                      {/* EDITABLE DEAL OVERVIEW CARD */}
                      <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                          <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                                Total Deal Amount
                              </span>
                              {dealFeedback ? (
                                <span className="animate-chip text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                  {dealFeedback}
                                </span>
                              ) : (
                                !isEditingDeal && (
                                  <button
                                    type="button"
                                    onClick={handleStartEditDeal}
                                    className="text-[11px] font-medium text-slate-600 hover:text-[#0B1221] inline-flex items-center gap-1 px-2 py-0.5 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
                                  >
                                    <svg
                                      className="w-3 h-3"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                      strokeWidth="2"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                                      />
                                    </svg>
                                    <span>Edit</span>
                                  </button>
                                )
                              )}
                            </div>
                            {isEditingDeal ? (
                              <form
                                onSubmit={handleSaveDealAmount}
                                className="flex items-center gap-1.5 mt-1"
                              >
                                <input
                                  ref={dealInputRef}
                                  type="number"
                                  min={selectedClient.paid || 0}
                                  value={editDealValue}
                                  onChange={(e) =>
                                    setEditDealValue(e.target.value)
                                  }
                                  className="field-input px-2.5 py-1.5 text-sm font-semibold tabular-nums"
                                />
                                <button
                                  type="submit"
                                  className="btn-premium border border-slate-800/80 px-3 py-1.5 rounded-lg text-white text-xs font-medium cursor-pointer shrink-0"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setIsEditingDeal(false)}
                                  className="px-2 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs hover:bg-slate-300 cursor-pointer shrink-0"
                                >
                                  ✕
                                </button>
                              </form>
                            ) : (
                              <p className="text-lg font-semibold text-[#0B1221] tabular-nums">
                                ₹
                                {Number(selectedClient.total).toLocaleString(
                                  "en-IN",
                                )}
                              </p>
                            )}
                          </div>

                          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/70">
                            <span className="block text-[11px] font-medium text-emerald-700 uppercase tracking-wider mb-1">
                              Received
                            </span>
                            <p className="text-lg font-semibold text-emerald-800 tabular-nums">
                              ₹
                              {Number(selectedClient.paid).toLocaleString(
                                "en-IN",
                              )}
                            </p>
                          </div>

                          <div
                            className={`p-3.5 rounded-xl border ${
                              selectedClient.balance > 0
                                ? "bg-red-50/60 border-red-200/70"
                                : "bg-emerald-50/60 border-emerald-200/70"
                            }`}
                          >
                            <span
                              className={`block text-[11px] font-medium uppercase tracking-wider mb-1 ${
                                selectedClient.balance > 0
                                  ? "text-red-700"
                                  : "text-emerald-700"
                              }`}
                            >
                              {selectedClient.balance > 0
                                ? "Pending Balance"
                                : "Status"}
                            </span>
                            <p
                              className={`text-lg font-semibold tabular-nums ${
                                selectedClient.balance > 0
                                  ? "text-red-700"
                                  : "text-emerald-800"
                              }`}
                            >
                              {selectedClient.balance > 0
                                ? `₹${Number(selectedClient.balance).toLocaleString("en-IN")}`
                                : "Fully Settled"}
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                            <span>Payment Progress</span>
                            <span className="font-semibold text-[#0B1221] tabular-nums">
                              {paidPercent}%
                            </span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
                            <div
                              className="h-full rounded-full bg-linear-to-r from-[#0B1221] via-[#13326b] to-[#265eb0] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                              style={{ width: `${paidPercent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* RECORD NEW PAYMENT CARD */}
                      {selectedClient.balance > 0 && (
                        <div className="card-surface rounded-2xl overflow-hidden">
                          <div className="p-5 sm:p-6 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h3 className="text-[15px] font-semibold text-[#0B1221]">
                                  Record New Payment
                                </h3>
                                <p className="text-xs text-slate-600 mt-0.5">
                                  Enter amount, date, payment mode, and
                                  reference number.
                                </p>
                              </div>
                              <label className="inline-flex items-center gap-2 cursor-pointer select-none group">
                                <input
                                  type="checkbox"
                                  checked={sendPaymentWhatsApp}
                                  onChange={(e) =>
                                    setSendPaymentWhatsApp(e.target.checked)
                                  }
                                  className="sr-only"
                                />
                                <span
                                  className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                    sendPaymentWhatsApp
                                      ? "bg-[#0B1221] border-[#0B1221] text-white"
                                      : "bg-white border-slate-400 text-transparent group-hover:border-[#0B1221]"
                                  }`}
                                >
                                  <svg
                                    className="w-2.5 h-2.5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    strokeWidth="3"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                </span>
                                <span className="text-xs font-medium text-slate-700 group-hover:text-[#0B1221]">
                                  Send WhatsApp message to client
                                </span>
                              </label>
                            </div>

                            <form
                              id="record-payment-form"
                              onSubmit={handleAddPayment}
                              className="space-y-4"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                                    Amount Received (₹) *
                                  </label>
                                  <input
                                    type="number"
                                    min="1"
                                    max={selectedClient.balance}
                                    value={paymentAmount}
                                    onChange={(e) =>
                                      setPaymentAmount(e.target.value)
                                    }
                                    disabled={isSending}
                                    placeholder={`Max ₹${selectedClient.balance.toLocaleString("en-IN")}`}
                                    className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400 disabled:opacity-50"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                                    Payment Date *
                                  </label>
                                  <input
                                    type="date"
                                    value={paymentDate}
                                    onChange={(e) =>
                                      setPaymentDate(e.target.value)
                                    }
                                    disabled={isSending}
                                    className="field-input px-3.5 py-2.5 text-sm disabled:opacity-50"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                                    Mode of Payment *
                                  </label>
                                  <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200/90">
                                    {PAYMENT_MODES.map((mode) => {
                                      const isActive = paymentMode === mode;
                                      return (
                                        <button
                                          key={mode}
                                          type="button"
                                          disabled={isSending}
                                          onClick={() => setPaymentMode(mode)}
                                          className={`py-2 rounded-lg text-[12.5px] tracking-wide font-medium transition-all duration-200 cursor-pointer select-none ${
                                            isActive
                                              ? "btn-premium border border-slate-800/80 text-white"
                                              : "text-slate-600 hover:text-[#0B1221] hover:bg-white/80"
                                          }`}
                                        >
                                          <span className="relative z-10">
                                            {mode}
                                          </span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                                    Reference Number{" "}
                                    <span className="text-slate-500 normal-case">
                                      (Optional)
                                    </span>
                                  </label>
                                  <input
                                    type="text"
                                    value={paymentRef}
                                    onChange={(e) =>
                                      setPaymentRef(e.target.value)
                                    }
                                    disabled={isSending}
                                    placeholder={getReferencePlaceholder(
                                      paymentMode,
                                    )}
                                    className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400 disabled:opacity-50"
                                  />
                                </div>
                              </div>
                            </form>
                          </div>

                          <div className="px-5 sm:px-6 py-4 border-t border-slate-100 bg-white/95 backdrop-blur-xl shrink-0">
                            <button
                              type="submit"
                              form="record-payment-form"
                              disabled={
                                isSending ||
                                !paymentAmount ||
                                Number(paymentAmount) <= 0
                              }
                              className={`group w-full py-3.5 sm:py-4 rounded-xl text-sm sm:text-base tracking-wide transition-all flex justify-center items-center gap-2.5 cursor-pointer select-none ${
                                Number(paymentAmount) > 0 && !isSending
                                  ? "btn-premium border border-slate-800/80 text-white"
                                  : "bg-slate-100 text-slate-400 border border-slate-200 hover:bg-slate-200/70 disabled:cursor-not-allowed"
                              }`}
                            >
                              <span className="relative z-10">
                                {paymentStatus ||
                                  (Number(paymentAmount) > 0
                                    ? `Record ₹${Number(paymentAmount).toLocaleString("en-IN")} via ${paymentMode}`
                                    : "Record Payment")}
                              </span>
                              <svg
                                className="relative z-10 w-4.5 h-4.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                strokeWidth="2"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M5 12h14M13 6l6 6-6 6"
                                />
                              </svg>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* PAYMENT HISTORY */}
                      <div className="card-surface rounded-2xl p-5 sm:p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-[15px] font-semibold text-[#0B1221]">
                              Payment History
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Recorded receipts for {selectedClient.name}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full tabular-nums">
                            {(selectedClient.history || []).length} receipt
                            {(selectedClient.history || []).length === 1
                              ? ""
                              : "s"}
                          </span>
                        </div>

                        {!selectedClient.history ||
                        selectedClient.history.length === 0 ? (
                          <p className="text-xs text-slate-500 py-8 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/70">
                            No payments recorded yet.
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {selectedClient.history.map((payment) => (
                              <div
                                key={payment.id}
                                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-xl border border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-xs transition-all"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0">
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                      strokeWidth="2.2"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <p className="text-[15px] font-semibold text-[#0B1221] tabular-nums">
                                        ₹
                                        {Number(payment.amount).toLocaleString(
                                          "en-IN",
                                        )}
                                      </p>
                                      {payment.mode && (
                                        <span className="text-[10.5px] font-medium text-[#0B1221] bg-slate-100 border border-slate-200/90 px-2 py-0.5 rounded-md">
                                          {payment.mode}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                      {formatPaymentDate(payment)}
                                      {payment.referenceNumber && (
                                        <span className="text-slate-600">
                                          {" "}
                                          • Ref:{" "}
                                          <span className="font-medium text-[#0B1221]">
                                            {payment.referenceNumber}
                                          </span>
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shrink-0">
                                  Received
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: CHARGES BREAKUP */}
                  {activeTab === "charges" && (
                    <div className="card-surface rounded-2xl p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h3 className="text-[15px] font-semibold text-[#0B1221]">
                              Charges Breakup
                            </h3>
                            {chargeFeedback && (
                              <span className="animate-chip text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                {chargeFeedback}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">
                            Pick a saved template to load items with blank
                            amounts, or add custom charges below.
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={selectedClient.chargeTemplateId || ""}
                            onChange={(e) =>
                              handleApplyChargeTemplate(e.target.value)
                            }
                            className="text-xs font-medium text-[#0B1221] bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 outline-none focus:border-[#0B1221] cursor-pointer"
                          >
                            <option value="" disabled>
                              Apply Saved Template...
                            </option>
                            {chargeTemplates.map((tpl) => (
                              <option key={tpl.id} value={tpl.id}>
                                {tpl.name} ({tpl.items.length})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => setShowChargeTemplateModal(true)}
                            className="text-xs font-medium px-3.5 py-2 rounded-xl border border-slate-300 hover:border-[#0B1221] text-[#0B1221] bg-white transition-colors cursor-pointer"
                          >
                            + New Template
                          </button>
                        </div>
                      </div>

                      <form
                        onSubmit={handleAddChargeItem}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                      >
                        <div className="sm:col-span-7">
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Add Charge Item
                          </label>
                          <input
                            ref={chargeLabelRef}
                            type="text"
                            value={chargeLabel}
                            onChange={(e) => setChargeLabel(e.target.value)}
                            placeholder="e.g. Stamp Duty, Registration, Drafting Fee"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Amount (₹){" "}
                            <span className="text-slate-500 normal-case">
                              (Optional)
                            </span>
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={chargeAmount}
                            onChange={(e) => setChargeAmount(e.target.value)}
                            placeholder="Leave blank"
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <button
                            type="submit"
                            className="btn-premium border border-slate-800/80 text-white w-full py-2.5 px-3 rounded-xl text-xs tracking-wide font-medium cursor-pointer"
                          >
                            + Add
                          </button>
                        </div>
                      </form>

                      {clientCharges.length === 0 ? (
                        <p className="text-xs text-slate-500 py-6 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50/70">
                          No charges added yet. Apply a saved template above or
                          add a charge item.
                        </p>
                      ) : (
                        <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
                          {clientCharges.map((item, idx) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-3 px-4 py-3 bg-white hover:bg-slate-50/80 transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <span className="text-[11px] font-medium text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md shrink-0 tabular-nums">
                                  #{idx + 1}
                                </span>
                                <span className="text-sm font-medium text-[#0B1221] truncate">
                                  {item.label}
                                </span>
                              </div>
                              <div className="flex items-center gap-2.5 shrink-0">
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                                    ₹
                                  </span>
                                  <input
                                    type="number"
                                    min="0"
                                    value={item.amount}
                                    onChange={(e) =>
                                      handleChargeAmountChange(
                                        item.id,
                                        e.target.value,
                                      )
                                    }
                                    onBlur={handleChargeAmountBlur}
                                    placeholder="0"
                                    className="field-input w-32 pl-7 pr-3 py-1.5 text-sm font-semibold text-right tabular-nums placeholder:text-slate-400"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveChargeItem(item.id)
                                  }
                                  className="w-7 h-7 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          ))}
                          <div className="flex items-center justify-between px-4 py-3.5 bg-slate-50">
                            <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                              Total Breakup
                            </span>
                            <span className="text-sm font-semibold text-[#0B1221] tabular-nums">
                              ₹{breakupTotal.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 3: WORK STATUS */}
                  {activeTab === "status" && (
                    <div className="card-surface rounded-2xl p-6 space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2.5">
                            <h3 className="text-[15px] font-semibold text-[#0B1221]">
                              Work Status
                            </h3>
                            {statusFeedback && (
                              <span className="animate-chip text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                {statusFeedback}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">
                            Click any step to mark it completed or pending.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <label className="inline-flex items-center gap-2 cursor-pointer select-none group">
                            <input
                              type="checkbox"
                              checked={sendStatusWhatsApp}
                              onChange={(e) =>
                                setSendStatusWhatsApp(e.target.checked)
                              }
                              className="sr-only"
                            />
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                sendStatusWhatsApp
                                  ? "bg-[#0B1221] border-[#0B1221] text-white"
                                  : "bg-white border-slate-400 text-transparent group-hover:border-[#0B1221]"
                              }`}
                            >
                              <svg
                                className="w-2.5 h-2.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                                strokeWidth="3"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            </span>
                            <span className="text-xs font-medium text-slate-700 group-hover:text-[#0B1221]">
                              Send WhatsApp
                            </span>
                          </label>

                          <select
                            value={
                              selectedClient.statusTemplateId ||
                              statusTemplates[0]?.id ||
                              ""
                            }
                            onChange={(e) =>
                              handleSelectTemplateForClient(e.target.value)
                            }
                            className="text-xs font-medium text-[#0B1221] bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 outline-none focus:border-[#0B1221] cursor-pointer"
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
                            className="text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-300 hover:border-[#0B1221] text-[#0B1221] bg-white transition-colors cursor-pointer"
                          >
                            + New Path
                          </button>
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="flex items-center w-full">
                          {statusSteps.map((step, index) => {
                            const isCompleted = Boolean(step.completed);
                            const isCurrent = index === firstPendingIndex;
                            const isNextCompleted = Boolean(
                              statusSteps[index + 1]?.completed,
                            );
                            return (
                              <div
                                key={step.id || step._id || index}
                                className={`flex items-center ${index !== statusSteps.length - 1 ? "flex-1" : ""}`}
                              >
                                <button
                                  type="button"
                                  disabled={isUpdatingStatus}
                                  onClick={() => handleToggleStep(index)}
                                  className="relative flex items-center justify-center shrink-0 cursor-pointer group"
                                >
                                  {isCompleted ? (
                                    <div className="w-9 h-9 rounded-full bg-[#0B1221] text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        strokeWidth="2.5"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                    </div>
                                  ) : isCurrent ? (
                                    <div className="w-9 h-9 rounded-full bg-white border-2 border-[#0B1221] flex items-center justify-center active-step-ring group-hover:scale-105 transition-transform">
                                      <div className="w-2.5 h-2.5 rounded-full bg-[#0B1221]" />
                                    </div>
                                  ) : (
                                    <div className="w-9 h-9 rounded-full bg-slate-50 border border-slate-300 text-slate-600 text-xs font-medium flex items-center justify-center group-hover:border-[#0B1221] group-hover:text-[#0B1221] transition-all">
                                      {index + 1}
                                    </div>
                                  )}
                                </button>
                                {index !== statusSteps.length - 1 && (
                                  <div className="flex-1 h-1 mx-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                      className="h-full bg-[#0B1221] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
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
                          {statusSteps.map((step, index) => (
                            <div
                              key={`lbl-${step.id || index}`}
                              className={`text-xs max-w-28 ${
                                index === 0
                                  ? "text-left"
                                  : index === statusSteps.length - 1
                                    ? "text-right"
                                    : "text-center"
                              } ${
                                step.completed
                                  ? "text-[#0B1221] font-semibold"
                                  : index === firstPendingIndex
                                    ? "text-slate-800 font-medium"
                                    : "text-slate-500"
                              }`}
                            >
                              {step.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: CLIENT INFO */}
                  {activeTab === "info" && (
                    <form
                      onSubmit={handleSaveDetails}
                      className="card-surface rounded-2xl overflow-hidden"
                    >
                      <div className="p-6 space-y-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-[15px] font-semibold text-[#0B1221]">
                              Client Contact Info
                            </h3>
                            <p className="text-xs text-slate-600 mt-0.5">
                              Optional Gmail, occupation, and address details
                              for this client.
                            </p>
                          </div>
                          {detailsFeedback && (
                            <span className="animate-chip text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                              {detailsFeedback}
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                              Gmail / Email (Optional)
                            </label>
                            <input
                              type="email"
                              value={editDetails.email}
                              onChange={(e) =>
                                setEditDetails({
                                  ...editDetails,
                                  email: e.target.value,
                                })
                              }
                              placeholder="client@gmail.com"
                              className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                              Occupation (Optional)
                            </label>
                            <input
                              type="text"
                              value={editDetails.occupation}
                              onChange={(e) =>
                                setEditDetails({
                                  ...editDetails,
                                  occupation: e.target.value,
                                })
                              }
                              placeholder="e.g. Business, Engineer"
                              className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                              Mobile Number
                            </label>
                            <input
                              type="text"
                              value={`+91 ${selectedClient.phone}`}
                              disabled
                              className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-600 border border-slate-200 bg-slate-100 rounded-xl cursor-not-allowed"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-700 uppercase tracking-wider mb-1.5">
                            Residential / Office Address (Optional)
                          </label>
                          <textarea
                            rows={3}
                            value={editDetails.address}
                            onChange={(e) =>
                              setEditDetails({
                                ...editDetails,
                                address: e.target.value,
                              })
                            }
                            placeholder="Enter residential or office address..."
                            className="field-input px-3.5 py-2.5 text-sm placeholder:text-slate-400 resize-none"
                          />
                        </div>
                      </div>
                      <div className="px-6 py-4 border-t border-slate-100 bg-white/95 backdrop-blur-xl">
                        <button
                          type="submit"
                          className="group w-full py-3.5 rounded-xl text-sm tracking-wide transition-all flex justify-center items-center gap-2.5 cursor-pointer select-none btn-premium border border-slate-800/80 text-white"
                        >
                          <span className="relative z-10">
                            Save Contact Info
                          </span>
                          <svg
                            className="relative z-10 w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-1"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M5 12h14M13 6l6 6-6 6"
                            />
                          </svg>
                        </button>
                      </div>
                    </form>
                  )}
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
