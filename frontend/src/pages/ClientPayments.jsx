import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logoblue.png";

function ClientPayments() {
  const navigate = useNavigate();

  // PRODUCTION ENDPOINT CONFIGURATION
  const BACKEND_URL = import.meta.env.DEV
    ? "http://localhost:5000"
    : "https://draftonaut.onrender.com";

  // FIREBASE AUTH STATE
  const [userId, setUserId] = useState(null);

  const [clients, setClients] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // UI State
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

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

  // 1. Get the User ID safely (Handles both LocalStorage and Firebase)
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
      // Fallback to Firebase Auth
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

  // 2. Fetch clients ONLY when the userId is ready and valid
  useEffect(() => {
    const fetchClients = async () => {
      // STRICT CHECK: Prevent 400 errors by aborting if userId is missing or invalid
      if (!userId || userId === "undefined" || userId === "null") return;

      try {
        const response = await fetch(
          `${BACKEND_URL}/api/clients?userId=${userId}`,
        );
        const data = await response.json();

        if (data.success) {
          setClients(data.clients);
        }
      } catch (error) {
        console.error("Error fetching clients:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClients();
  }, [BACKEND_URL, userId]);

  // EXACT BUTTON STYLING: Blue Border, Blue Font, White Background
  const buttonStyle = {
    backgroundColor: "#FFFFFF",
    color: "#0169FE",
    border: "1.5px solid #0169FE",
    boxShadow: "0 4px 10px 0 rgba(1, 105, 254, 0.1)",
  };

  const rightSideBg = {
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.workName.toLowerCase().includes(searchQuery.toLowerCase()),
  );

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
    const clientData = {
      userId: userId,
      name: newClient.name,
      workName: newClient.workName,
      phone: newClient.phone,
      total: dealAmt,
      paid: 0,
      balance: dealAmt,
      history: [],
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
        const updatedClients = [data.client, ...clients];
        setClients(updatedClients);
        setNewClient({ name: "", workName: "", phone: "", dealAmount: "" });
        setSelectedClientId(data.client.id || data.client._id);
        setShowAddForm(false);
        setIsMobileSidebarOpen(false);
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

  // Add Payment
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
        setPaymentStatus("✅ Payment Saved & WhatsApp Sent!");
      } else {
        setPaymentStatus("❌ Failed to update backend");
      }
    } catch (error) {
      console.error("Payment API Error:", error);
      setPaymentStatus("❌ Network Error");
    }

    setIsSending(false);
    setTimeout(() => setPaymentStatus(""), 4000);
  };

  // Delete Client Function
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
          @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');
          .font-futura { font-family: "Futura PT", system-ui, -apple-system, sans-serif; }
          .font-poppins { font-family: 'Poppins', sans-serif; }
          .font-pp-agrandir { font-family: 'PP Agrandir', "Futura PT", system-ui, sans-serif; }
          .custom-slim-scroll::-webkit-scrollbar { width: 4px; }
          .custom-slim-scroll::-webkit-scrollbar-track { background: transparent; }
          .custom-slim-scroll::-webkit-scrollbar-thumb { background-color: rgba(203, 213, 225, 0.6); border-radius: 4px; }
          .custom-slim-scroll::-webkit-scrollbar-thumb:hover { background-color: rgba(148, 163, 184, 0.9); }
          @keyframes slide-in-top { 0% { transform: translateY(20px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
          @keyframes fade-in { 0% { opacity: 0; } 100% { opacity: 1; } }
          .animate-toast { animation: slide-in-top 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .animate-fade { animation: fade-in 0.2s ease-out forwards; }
        `}
      </style>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && selectedClient && (
        <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade">
          <div className="bg-white p-6 rounded-sm shadow-2xl max-w-sm w-full animate-toast">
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
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-5 py-2.5 font-poppins text-[11px] font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-sm transition-colors disabled:opacity-50"
              >
                CANCEL
              </button>
              <button
                onClick={handleDeleteClient}
                disabled={isDeleting}
                className="px-5 py-2.5 font-poppins text-[11px] font-medium text-white bg-red-500 hover:bg-red-600 rounded-sm transition-colors flex items-center gap-2 disabled:opacity-70"
              >
                {isDeleting ? "DELETING..." : "YES, DELETE"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-0 w-full h-full overflow-hidden font-futura flex bg-white">
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* LEFT SIDEBAR */}
        <div
          className={`fixed lg:relative z-50 lg:z-20 w-[85%] sm:w-87.5 lg:w-87.5 xl:w-100 h-full bg-white border-r border-slate-200 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
            isMobileSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="p-6 border-b border-slate-100 relative">
            <button
              className="lg:hidden absolute top-6 right-6 text-slate-400 hover:text-slate-600"
              onClick={() => setIsMobileSidebarOpen(false)}
            >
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
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>

            <img
              src={logo}
              alt="Logo"
              className="h-15 object-contain mb-6 cursor-pointer"
              onClick={() => navigate("/")}
            />

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setShowAddForm(true);
                setSelectedClientId(null);
                setIsMobileSidebarOpen(false);
              }}
              style={buttonStyle}
              className="w-full py-2.5 rounded-sm text-[10px] font-semibold tracking-widest uppercase transition-all hover:bg-[#0169FE]/5 active:scale-[0.98] mb-5 flex justify-center items-center gap-2"
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 4v16m8-8H4"
                ></path>
              </svg>
              ADD NEW CLIENT
            </button>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg
                  className="w-3.5 h-3.5 text-slate-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  ></path>
                </svg>
              </div>
              <input
                type="search"
                className="font-poppins block w-full p-2.5 pl-9 text-xs text-slate-900 border-[0.5px] border-slate-200 rounded-sm bg-slate-50 focus:ring-[#0169FE] focus:border-[#0169FE] outline-none transition-all placeholder-slate-400"
                placeholder="Search clients..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-slim-scroll p-4 space-y-2">
            {clients.length === 0 ? (
              <div className="text-center py-10 text-slate-400 font-poppins text-[11px]">
                No clients saved yet.
                <br />
                Click "Add New Client" to start.
              </div>
            ) : filteredClients.length === 0 ? (
              <div className="text-center py-10 text-slate-400 font-poppins text-[11px]">
                No matches found.
              </div>
            ) : (
              filteredClients.map((client) => (
                <div
                  key={client.id || client._id}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedClientId(client.id || client._id);
                    setShowAddForm(false);
                    setPaymentStatus("");
                    setIsMobileSidebarOpen(false);
                  }}
                  className={`cursor-pointer group flex flex-col p-4 transition-all duration-200 border-[0.5px] rounded-sm ${
                    (selectedClientId === client.id ||
                      selectedClientId === client._id) &&
                    !showAddForm
                      ? "border-[#0169FE] bg-[#0169FE]/5 shadow-sm scale-[0.99]"
                      : "bg-white border-slate-200 hover:border-[#0169FE]/40 hover:bg-slate-50"
                  }`}
                >
                  <h3 className="font-['Barlow_Condensed',sans-serif] font-medium text-xl text-[#0169fe] tracking-wide mb-1">
                    {client.name}
                  </h3>
                  <p className="font-poppins text-[10px] text-slate-500 mb-3 truncate">
                    {client.workName}
                  </p>
                  <div className="flex justify-between items-center border-t border-slate-100 pt-2 font-poppins text-[9px] uppercase tracking-wider font-medium">
                    <span className="text-slate-400">₹{client.total}</span>
                    <span
                      className={
                        client.balance > 0 ? "text-red-400" : "text-emerald-500"
                      }
                    >
                      {client.balance > 0 ? `DUE: ₹${client.balance}` : "PAID"}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT SIDE (Main Content) */}
        <div className="relative z-10 flex-1 h-full flex flex-col bg-white overflow-hidden">
          <div className="lg:hidden flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b border-slate-100 z-20">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="text-slate-600 hover:text-[#0169FE] transition-colors p-1"
              >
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
                    d="M4 6h16M4 12h16M4 18h7"
                  ></path>
                </svg>
              </button>
              <img src={logo} alt="Logo" className="h-10 object-contain" />
            </div>
          </div>

          <div
            className="flex-1 overflow-y-auto custom-slim-scroll"
            style={rightSideBg}
          >
            <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-0 pointer-events-none"></div>

            <div className="relative z-10 w-full flex flex-col px-4 sm:px-8 lg:px-12 max-w-5xl mx-auto py-8 lg:py-12">
              {showAddForm || !selectedClient ? (
                <div className="animate-toast max-w-2xl bg-white p-6 sm:p-10 rounded-sm shadow-xl border border-slate-100">
                  <h1 className="font-pp-agrandir text-2xl font-medium text-slate-900 tracking-tight mb-2">
                    Create Client Deal
                  </h1>
                  <p className="font-poppins text-xs text-slate-500 mb-8">
                    Enter the client's details below to start tracking their
                    payments.
                  </p>

                  <div className="space-y-5 font-poppins">
                    <div>
                      <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1.5">
                        Client Name
                      </label>
                      <input
                        type="text"
                        value={newClient.name}
                        onChange={(e) =>
                          setNewClient({ ...newClient, name: e.target.value })
                        }
                        className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#0169FE] focus:border-[#0169FE] outline-none transition-all rounded-sm placeholder-slate-300"
                        placeholder="e.g. Acme Corp"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1.5">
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
                        className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#0169FE] focus:border-[#0169FE] outline-none transition-all rounded-sm placeholder-slate-300"
                        placeholder="e.g. Leave and License Agreement"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1.5">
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
                          className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#0169FE] focus:border-[#0169FE] outline-none transition-all rounded-sm placeholder-slate-300"
                          placeholder="e.g. 9876543210"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-[#0169FE] uppercase tracking-wider mb-1.5">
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
                          className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#0169FE] focus:border-[#0169FE] outline-none transition-all rounded-sm placeholder-slate-300"
                          placeholder="e.g. 15000"
                        />
                      </div>
                    </div>
                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={handleSaveClient}
                        disabled={isSending}
                        style={buttonStyle}
                        className="font-pp-agrandir w-full py-3 rounded-sm text-[11px] font-semibold transition-all hover:bg-[#0169FE]/5 active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2 uppercase tracking-widest"
                      >
                        {isSending ? "Saving..." : "Save Client & Deal"}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-toast flex flex-col xl:flex-row gap-8 xl:gap-12">
                  <div className="flex-1 space-y-6">
                    <div className="bg-white p-6 rounded-sm shadow-xl border border-slate-100 group relative">
                      <div className="flex justify-between items-start mb-2">
                        <h1 className="font-['Barlow_Condensed',sans-serif] text-4xl font-medium text-[#0169fe] tracking-wide uppercase pr-10">
                          {selectedClient.name}
                        </h1>
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="absolute top-6 right-6 text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-all"
                          title="Delete Client"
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
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            ></path>
                          </svg>
                        </button>
                      </div>
                      <p className="font-poppins text-xs text-slate-500 flex items-center gap-2 mb-6">
                        <span className="bg-slate-100 px-2 py-1 text-slate-700 rounded-sm">
                          {selectedClient.workName}
                        </span>
                        <span>•</span>
                        <span>+91 {selectedClient.phone}</span>
                      </p>

                      <div className="grid grid-cols-3 gap-3 font-poppins">
                        <div className="bg-slate-50 border-[0.5px] border-slate-200 p-3 sm:p-4 rounded-sm">
                          <p className="text-[9px] sm:text-[10px] text-slate-500 uppercase tracking-wider font-medium mb-1">
                            Total
                          </p>
                          <p className="text-sm sm:text-lg font-semibold text-slate-800">
                            ₹{selectedClient.total}
                          </p>
                        </div>
                        <div className="bg-emerald-50 border-[0.5px] border-emerald-100 p-3 sm:p-4 rounded-sm">
                          <p className="text-[9px] sm:text-[10px] text-emerald-600 uppercase tracking-wider font-medium mb-1">
                            Paid
                          </p>
                          <p className="text-sm sm:text-lg font-semibold text-emerald-700">
                            ₹{selectedClient.paid}
                          </p>
                        </div>
                        <div className="bg-red-50 border-[0.5px] border-red-100 p-3 sm:p-4 rounded-sm">
                          <p className="text-[9px] sm:text-[10px] text-red-600 uppercase tracking-wider font-medium mb-1">
                            Balance
                          </p>
                          <p className="text-sm sm:text-lg font-semibold text-red-700">
                            ₹{selectedClient.balance}
                          </p>
                        </div>
                      </div>
                    </div>

                    {selectedClient.balance > 0 && (
                      <div className="bg-white border-[0.5px] border-[#0169FE]/30 p-6 shadow-xl relative rounded-sm">
                        <div className="absolute top-0 left-0 w-1 h-full bg-[#0169FE]"></div>
                        <h2 className="font-pp-agrandir text-base font-semibold text-[#0169FE] uppercase tracking-wider mb-4">
                          Record New Payment
                        </h2>
                        <div className="space-y-4 font-poppins">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                              Amount Received (₹)
                            </label>
                            <input
                              type="number"
                              max={selectedClient.balance}
                              value={paymentAmount}
                              onChange={(e) => setPaymentAmount(e.target.value)}
                              disabled={isSending}
                              className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#0169FE] focus:border-[#0169FE] outline-none transition-all rounded-sm placeholder-slate-300 disabled:opacity-50"
                              placeholder="Enter amount"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddPayment}
                            disabled={isSending}
                            style={buttonStyle}
                            className="font-pp-agrandir w-full py-3 rounded-sm text-[11px] font-semibold transition-all hover:bg-[#0169FE]/5 active:scale-[0.98] disabled:opacity-70 disabled:scale-100 flex items-center justify-center gap-2 uppercase tracking-widest"
                          >
                            {paymentStatus || "SAVE PAYMENT"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="w-full xl:w-80 bg-white p-6 rounded-sm shadow-xl border border-slate-100 h-fit">
                    <h2 className="font-pp-agrandir text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-5 border-b border-slate-100 pb-3">
                      Payment History
                    </h2>
                    <div className="space-y-5 font-poppins max-h-80 overflow-y-auto custom-slim-scroll pr-2">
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
                                <div className="absolute left-1 top-5 -bottom-5 w-px bg-slate-200"></div>
                              )}
                              <div className="absolute left-px top-1.5 w-2 h-2 rounded-full bg-[#0169FE] ring-4 ring-white"></div>
                              <div className="bg-slate-50 border-[0.5px] border-slate-200 p-3 rounded-sm">
                                <div className="flex justify-between items-center mb-1.5">
                                  <span className="text-sm font-semibold text-slate-800">
                                    ₹{payment.amount}
                                  </span>
                                  <span className="text-[9px] font-bold bg-emerald-100 text-emerald-700 px-1.5 py-0.5 uppercase tracking-wider rounded-sm">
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
          </div>
        </div>
      </div>
    </>
  );
}

export default ClientPayments;
