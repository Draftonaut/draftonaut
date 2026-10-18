import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import bgImage from "../assets/pcbg.png";
import logo from "../assets/logoblue.png";

function ClientPayments() {
  const navigate = useNavigate();

  // 1. STRICT LOCAL STORAGE
  const [clients, setClients] = useState(() => {
    try {
      const savedClients = localStorage.getItem("draftonaut_clients");
      return savedClients ? JSON.parse(savedClients) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("draftonaut_clients", JSON.stringify(clients));
  }, [clients]);

  // UI State
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSending, setIsSending] = useState(false);

  // NEW: Mobile Sidebar State
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Input States
  const [newClient, setNewClient] = useState({
    name: "",
    workName: "",
    phone: "",
    dealAmount: "",
  });
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const buttonStyle = {
    backgroundColor: "#9B90F4",
    boxShadow: "0 4px 10px 0 rgba(155, 144, 244, 0.3)",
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

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  // ==========================================
  // 1. SAVE CLIENT
  // ==========================================
  const handleSaveClient = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!newClient.name || !newClient.dealAmount || !newClient.phone) {
      alert("Please fill in Name, Phone, and Deal Amount.");
      return;
    }

    const dealAmt = Number(newClient.dealAmount);
    const clientData = {
      id: Date.now().toString(),
      name: newClient.name,
      workName: newClient.workName,
      phone: newClient.phone,
      total: dealAmt,
      paid: 0,
      balance: dealAmt,
      history: [],
    };

    const updatedClients = [clientData, ...clients];
    setClients(updatedClients);
    localStorage.setItem("draftonaut_clients", JSON.stringify(updatedClients));

    setNewClient({ name: "", workName: "", phone: "", dealAmount: "" });
    setSelectedClientId(clientData.id);
    setShowAddForm(false);
    setIsMobileSidebarOpen(false); // Close sidebar on mobile after saving
  };

  // ==========================================
  // 2. SAVE PAYMENT & SEND WHATSAPP
  // ==========================================
  const handleAddPayment = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!paymentAmount || Number(paymentAmount) <= 0 || !selectedClient) return;

    setIsSending(true);
    setPaymentStatus("Processing payment & contacting server...");

    const amt = Number(paymentAmount);
    const newBalance = selectedClient.balance - amt;

    // A. INSTANT UI & STORAGE UPDATE
    const updatedClients = clients.map((client) => {
      if (client.id === selectedClientId) {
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
    localStorage.setItem("draftonaut_clients", JSON.stringify(updatedClients));
    setPaymentAmount("");

    // B. SEND TO PRODUCTION BACKEND
    try {
      const response = await fetch(
        "https://draftonaut.onrender.com/api/send-receipt",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            clientPhone: selectedClient.phone,
            clientName: selectedClient.name,
            amountPaid: amt,
            balance: newBalance,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        setPaymentStatus("✅ Payment Saved & WhatsApp Sent!");
      } else {
        setPaymentStatus("❌ Server error: Message not sent");
      }
    } catch (error) {
      console.error("Backend Connection Error:", error);
      setPaymentStatus("❌ Error: Is your Node.js backend running?");
    }

    setIsSending(false);
    setTimeout(() => setPaymentStatus(""), 4000);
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
          .animate-toast { animation: slide-in-top 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        `}
      </style>

      <div className="fixed inset-0 w-full h-full overflow-hidden font-futura flex bg-white">
        {/* ================= MOBILE OVERLAY ================= */}
        {isMobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
          />
        )}

        {/* ================= LEFT SIDEBAR (Slide Bar on Mobile) ================= */}
        <div
          className={`fixed lg:relative z-50 lg:z-20 w-[85%] sm:w-87.5 lg:w-87.5 xl:w-100 h-full bg-white border-r border-slate-200 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
            isMobileSidebarOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="p-6 border-b border-slate-100 relative">
            {/* Close Button for Mobile */}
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
              className="w-full text-white py-2 rounded-sm text-[10px] font-medium tracking-widest uppercase transition-all hover:opacity-95 active:scale-[0.98] mb-5 flex justify-center items-center gap-2"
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
                className="font-poppins block w-full p-2.5 pl-9 text-xs text-slate-900 border-[0.5px] border-slate-200 rounded-sm bg-slate-50 focus:ring-[#9B90F4] focus:border-[#9B90F4] outline-none transition-all placeholder-slate-400"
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
                  key={client.id}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedClientId(client.id);
                    setShowAddForm(false);
                    setPaymentStatus("");
                    setIsMobileSidebarOpen(false); // Close sidebar on mobile
                  }}
                  className={`cursor-pointer group flex flex-col p-4 transition-all duration-200 border-[0.5px] rounded-sm ${
                    selectedClientId === client.id && !showAddForm
                      ? "border-[#9B90F4] bg-[#9B90F4]/5 shadow-sm scale-[0.99]"
                      : "bg-white border-slate-200 hover:border-[#9B90F4]/40 hover:bg-slate-50"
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

        {/* ================= RIGHT SIDE (Main Content) ================= */}
        <div className="relative z-10 flex-1 h-full flex flex-col bg-white overflow-hidden">
          {/* MOBILE HEADER FOR SIDEBAR TOGGLE */}
          <div className="lg:hidden flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b border-slate-100 z-20">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="text-slate-600 hover:text-[#9B90F4] transition-colors p-1"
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
                      <label className="block text-[10px] font-medium text-[#9B90F4] uppercase tracking-wider mb-1.5">
                        Client Name
                      </label>
                      <input
                        type="text"
                        value={newClient.name}
                        onChange={(e) =>
                          setNewClient({ ...newClient, name: e.target.value })
                        }
                        className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#9B90F4] focus:border-[#9B90F4] outline-none transition-all rounded-sm placeholder-slate-300"
                        placeholder="e.g. Acme Corp"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-medium text-[#9B90F4] uppercase tracking-wider mb-1.5">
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
                        className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#9B90F4] focus:border-[#9B90F4] outline-none transition-all rounded-sm placeholder-slate-300"
                        placeholder="e.g. Leave and License Agreement"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-[10px] font-medium text-[#9B90F4] uppercase tracking-wider mb-1.5">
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
                          className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#9B90F4] focus:border-[#9B90F4] outline-none transition-all rounded-sm placeholder-slate-300"
                          placeholder="e.g. 9876543210"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-medium text-[#9B90F4] uppercase tracking-wider mb-1.5">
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
                          className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#9B90F4] focus:border-[#9B90F4] outline-none transition-all rounded-sm placeholder-slate-300"
                          placeholder="e.g. 15000"
                        />
                      </div>
                    </div>

                    <div className="pt-4">
                      <button
                        type="button"
                        onClick={handleSaveClient}
                        style={buttonStyle}
                        className="font-pp-agrandir w-full text-white py-2 rounded-sm text-[10px] font-medium transition-all hover:opacity-95 active:scale-[0.98] flex justify-center items-center gap-2 uppercase tracking-widest"
                      >
                        Save Client & Deal
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-toast flex flex-col xl:flex-row gap-8 xl:gap-12">
                  <div className="flex-1 space-y-6">
                    <div className="bg-white p-6 rounded-sm shadow-xl border border-slate-100">
                      <h1 className="font-['Barlow_Condensed',sans-serif] text-4xl font-medium text-[#0169fe] tracking-wide mb-2 uppercase">
                        {selectedClient.name}
                      </h1>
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
                      <div className="bg-white border-[0.5px] border-[#9B90F4]/30 p-6 shadow-xl relative rounded-sm">
                        <div className="absolute top-0 left-0 w-1 h-full bg-[#9B90F4]"></div>
                        <h2 className="font-pp-agrandir text-base font-medium text-[#9B90F4] uppercase tracking-wider mb-4">
                          Record New Payment
                        </h2>

                        <div className="space-y-4 font-poppins">
                          <div>
                            <label className="block text-[10px] font-medium text-slate-500 uppercase tracking-wider mb-1.5">
                              Amount Received (₹)
                            </label>
                            <input
                              type="number"
                              max={selectedClient.balance}
                              value={paymentAmount}
                              onChange={(e) => setPaymentAmount(e.target.value)}
                              className="w-full p-3 text-xs text-slate-900 border-[0.5px] border-slate-200 bg-slate-50 focus:bg-white focus:ring-[#9B90F4] focus:border-[#9B90F4] outline-none transition-all placeholder-slate-300 rounded-sm"
                              placeholder="Enter amount"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={handleAddPayment}
                            disabled={isSending}
                            style={buttonStyle}
                            className="font-pp-agrandir w-full text-white py-2 rounded-sm text-[10px] font-medium transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-80 flex items-center justify-center gap-2 uppercase tracking-widest"
                          >
                            <svg
                              className="w-3.5 h-3.5"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M12.031 21.059h-.005a8.91 8.91 0 01-4.55-1.246l-.326-.193-3.385.888.905-3.298-.212-.338a8.887 8.887 0 01-1.354-4.733C3.104 7.197 7.108 3.2 12.036 3.2a8.917 8.917 0 016.326 2.617 8.906 8.906 0 012.618 6.325c-.001 4.935-4.004 8.917-8.949 8.917zm0-16.146C7.994 4.913 4.717 8.191 4.717 12.14c0 1.294.339 2.558.981 3.667l.03.053-1.042 3.801 3.888-1.02.053.031a7.35 7.35 0 003.411.834h.004c3.953 0 7.18-3.235 7.182-7.195a7.324 7.324 0 00-2.106-5.187 7.323 7.323 0 00-5.188-2.111zm3.896 9.534c-.214-.107-1.266-.625-1.463-.697-.197-.071-.341-.107-.484.107-.143.214-.555.697-.68.841-.125.143-.25.161-.464.053-.214-.107-.905-.333-1.724-1.062-.638-.568-1.067-1.272-1.192-1.486-.125-.214-.013-.331.094-.438.096-.096.214-.251.321-.376.107-.125.143-.214.214-.358.071-.143.035-.268-.018-.376-.053-.107-.484-1.168-.663-1.6-.174-.42-.351-.362-.484-.368h-.412c-.143 0-.376.053-.573.268-.197.214-.752.735-.752 1.792s.77 2.078.877 2.221c.107.143 1.516 2.316 3.673 3.245.513.22 913.332 1.208.484 1.341.697.107 2.146-.877 2.449-1.724.303-.847.303-1.571.214-1.724-.089-.153-.321-.242-.535-.349z" />
                            </svg>
                            {paymentStatus || "SAVE & SEND WHATSAPP"}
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
                              <div className="absolute left-px top-1.5 w-2 h-2 rounded-full bg-[#9B90F4] ring-4 ring-white"></div>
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
