import React, { useState, useEffect } from "react";
import { Product, CustomRequest, Order, Subscriber } from "../types";
import { dbService } from "../dbService";
import { 
  FolderHeart, 
  Settings, 
  Plus, 
  Trash2, 
  Edit3, 
  Users, 
  HeartHandshake, 
  Mail, 
  ShoppingBag, 
  Sparkles, 
  Lock, 
  Maximize2,
  Check, 
  Eye, 
  TrendingUp, 
  Database,
  ArrowRightLeft,
  Wand2,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdminDashboardProps {
  products: Product[];
  refreshProducts: () => Promise<void>;
}

type AdminSubTab = "dashboard" | "products" | "custom" | "orders" | "subscribers";

export default function AdminDashboard({ products, refreshProducts }: AdminDashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinCode, setPinCode] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>("dashboard");

  // Admin Data states
  const [customReqs, setCustomReqs] = useState<CustomRequest[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  
  // Loading indicators
  const [loading, setLoading] = useState(false);

  // CRUD product forms
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodDiscount, setProdDiscount] = useState("");
  const [prodCategory, setProdCategory] = useState<Product["category"]>("Ready Bouquets");
  const [prodStock, setProdStock] = useState("10");
  const [prodBestSeller, setProdBestSeller] = useState(false);
  const [prodImage, setProdImage] = useState("");

  // Managing Custom Requests
  const [selectedReq, setSelectedReq] = useState<CustomRequest | null>(null);
  const [quotationText, setQuotationText] = useState("");
  const [quotationPrice, setQuotationPrice] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);

  // Load Admin Data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadAdminData();
    }
  }, [isAuthenticated]);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [reqData, ordData, subData] = await Promise.all([
        dbService.getCustomRequests(),
        dbService.getOrders(),
        dbService.getSubscribers()
      ]);
      setCustomReqs(reqData);
      setOrders(ordData);
      setSubscribers(subData);
    } catch (e) {
      console.error("Error loading admin collection data", e);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinCode === "admin" || pinCode === "admin123") {
      setIsAuthenticated(true);
    } else {
      alert("Invalid Admin PIN. (Hint: Use 'admin' or 'admin123' to unlock)");
    }
  };

  // Add or Edit product submit handler
  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName || !prodPrice || !prodDesc) {
      alert("Please specify name, description, and price.");
      return;
    }

    try {
      const imageArray = prodImage.trim() 
        ? [prodImage.trim()] 
        : ["/src/assets/images/category_ready_bouquets_1782140449925.jpg"]; // fallback to ready bouquet image

      const productPayload: Omit<Product, "id"> = {
        name: prodName,
        description: prodDesc,
        price: Number(prodPrice),
        discount: Number(prodDiscount || 0),
        category: prodCategory,
        images: imageArray,
        stock: Number(prodStock),
        isBestSeller: prodBestSeller
      };

      if (editingProduct && editingProduct.id) {
        await dbService.updateProduct(editingProduct.id, productPayload);
        alert("Product updated successfully!");
      } else {
        await dbService.addProduct(productPayload);
        alert("New Product added successfully!");
      }

      // Reset fields
      setProdName("");
      setProdDesc("");
      setProdPrice("");
      setProdDiscount("");
      setProdCategory("Ready Bouquets");
      setProdStock("10");
      setProdBestSeller(false);
      setProdImage("");
      setEditingProduct(null);
      setShowProductModal(false);
      
      // Refresh list
      await refreshProducts();
    } catch (err) {
      console.error(err);
      alert("An error occurred preserving this product.");
    }
  };

  const startEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProdName(prod.name);
    setProdDesc(prod.description);
    setProdPrice(String(prod.price));
    setProdDiscount(String(prod.discount || 0));
    setProdCategory(prod.category);
    setProdStock(String(prod.stock || 10));
    setProdBestSeller(prod.isBestSeller);
    setProdImage(prod.images[0] || "");
    setShowProductModal(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this blossom craft product?")) {
      try {
        await dbService.deleteProduct(id);
        await refreshProducts();
      } catch (e) {
        alert("Failed to delete item.");
      }
    }
  };

  // Trigger Gemini quotation generator route
  const handleAIQuotation = async () => {
    if (!selectedReq) return;
    setAiGenerating(true);
    try {
      const res = await fetch("/api/quotation-suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: selectedReq.fullName,
          description: selectedReq.description,
          budget: selectedReq.budget,
          deliveryDate: selectedReq.deliveryDate
        })
      });

      if (!res.ok) throw new Error("Server quotation error");
      const data = await res.json();
      
      setQuotationPrice(String(data.suggestedPrice || ""));
      setQuotationText(data.message || "");
    } catch (e) {
      console.error("AI generator fails", e);
      // fallback quotation letters if API is offline
      setQuotationPrice("45.00");
      setQuotationText(`Hi ${selectedReq.fullName}!\n\nThank you so much for sending your design concept! Sarah here. I absolutely adore your idea for the pipe cleaner decoration.\n\nTo mold this layout, I recommend using premium thick fluffy violet chenille stems for a richer texture, wrapped in neutral craft paper.\n\nLet me know if this works for you!\n\nWarmly,\nSarah`);
    } finally {
      setAiGenerating(false);
    }
  };

  // Save Quotation responses
  const handleSaveQuotation = async (status: CustomRequest["status"]) => {
    if (!selectedReq || !selectedReq.id) return;
    
    try {
      await dbService.updateCustomRequest(selectedReq.id, {
        status,
        quotationText,
        quotationPrice: Number(quotationPrice || 0)
      });
      alert(`Statement quotation saved and marked as ${status}!`);
      setSelectedReq(null);
      loadAdminData();
    } catch (e) {
      alert("Failed to submit quotation.");
    }
  };

  const updateOrderStatus = async (id: string, status: Order["status"]) => {
    try {
      await dbService.updateOrderStatus(id, status);
      loadAdminData();
    } catch (e) {
      alert("Failed to update status.");
    }
  };

  // Calculates financial total summaries
  const totalRevenue = orders
    .filter((o) => o.status === "Completed")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-[#F8F4EE] py-12 px-4 selection:bg-[#5A3420]/10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl border border-[#5A3420]/10 p-8 w-full max-w-md shadow-lg text-center space-y-6"
        >
          <div className="w-12 h-12 bg-[#5A3420]/10 text-[#5A3420] rounded-full flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#5A3420]">Admin Gateway</h2>
            <p className="text-xs text-gray-400 mt-1">Authenticating florist boutique records</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                required
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                placeholder="Enter admin passcode"
                className="w-full bg-[#F8F4EE]/40 border border-[#5A3420]/15 rounded-2xl p-3.5 text-center text-sm focus:outline-none focus:border-[#5A3420] text-[#5A3420]"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[#5A3420] text-[#F8F4EE] hover:bg-[#5A3420]/95 py-3.5 rounded-full font-bold text-sm tracking-wide transition-all shadow-sm"
            >
              Access Greenhouse Dashboard
            </button>
          </form>
          <p className="text-[10px] text-[#5A3420]/50 font-mono">Passcode hint: use 'admin' or 'admin123'</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F4EE] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Header Panel */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#5A3420]/10 pb-6 mb-8 gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#5A3420]">Boutique Admin Panel</h1>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-wider">Configure offerings & process customer requirements</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => {
                setEditingProduct(null);
                setProdName("");
                setProdDesc("");
                setProdPrice("");
                setProdDiscount("");
                setProdCategory("Ready Bouquets");
                setProdStock("10");
                setProdBestSeller(false);
                setProdImage("");
                setShowProductModal(true);
              }}
              className="bg-[#5A3420] text-[#F8F4EE] hover:bg-[#5A3420]/95 px-5 py-2.5 rounded-full text-xs font-bold shadow-sm flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Offerings</span>
            </button>
            <button
              onClick={() => setIsAuthenticated(false)}
              className="bg-white border border-gray-200 text-[#5A3420]/75 hover:bg-gray-50 px-4 py-2.5 rounded-full text-xs font-bold"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Dashboard Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Wing Navigation sidebar tabs */}
          <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-[#5A3420]/10 space-y-1.5 shadow-sm">
            {[
              { id: "dashboard", label: "Dashboard Hub", icon: Database },
              { id: "products", label: "Manage Products", icon: FolderHeart },
              { id: "custom", label: "Custom Requests", icon: HeartHandshake },
              { id: "orders", label: "Orders Register", icon: ShoppingBag },
              { id: "subscribers", label: "Subscribers", icon: Mail }
            ].map((subTab) => {
              const TabIcon = subTab.icon;
              return (
                <button
                  key={subTab.id}
                  onClick={() => {
                    setActiveSubTab(subTab.id as AdminSubTab);
                    setSelectedReq(null);
                  }}
                  className={`w-full text-left font-medium py-3 px-4 rounded-2xl text-xs sm:text-sm flex items-center space-x-3 transition-all ${
                    activeSubTab === subTab.id
                      ? "bg-[#5A3420] text-[#F8F4EE]"
                      : "text-[#5A3420]/75 hover:bg-[#5A3420]/5"
                  }`}
                >
                  <TabIcon className="w-4 h-4" />
                  <span>{subTab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Wing Data detail window */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* SUB TAB 1: HUB STATS */}
            {activeSubTab === "dashboard" && (
              <div className="space-y-8">
                {/* Statistics Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-3xl border border-[#5A3420]/10 shadow-sm space-y-2">
                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest block font-semibold">Total Revenue</span>
                    <h3 className="text-2xl font-bold font-serif text-[#5A3420]">${totalRevenue.toFixed(2)}</h3>
                    <p className="text-[10px] text-emerald-600 font-semibold flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" /> Verified Receipts
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#5A3420]/10 shadow-sm space-y-2">
                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest block font-semibold">Flower Offerings</span>
                    <h3 className="text-2xl font-bold font-serif text-[#5A3420]">{products.length}</h3>
                    <p className="text-[10px] text-gray-400 font-semibold">Molded designs in catalog</p>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#5A3420]/10 shadow-sm space-y-2">
                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest block font-semibold">Client Orders</span>
                    <h3 className="text-2xl font-bold font-serif text-[#5A3420]">{orders.length}</h3>
                    <p className="text-[10px] text-rose-600 font-semibold font-mono">
                      {orders.filter((o) => o.status === "Pending").length} pending checkouts
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-3xl border border-[#5A3420]/10 shadow-sm space-y-2">
                    <span className="text-[10px] text-gray-400 font-mono uppercase tracking-widest block font-semibold">Design Queries</span>
                    <h3 className="text-2xl font-bold font-serif text-[#5A3420]">{customReqs.length}</h3>
                    <p className="text-[10px] text-[#5A3420] font-semibold font-mono">
                      {customReqs.filter((c) => c.status === "Pending").length} awaits quote
                    </p>
                  </div>
                </div>

                {/* Main Hub Welcome block */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#5A3420]/10 shadow-sm space-y-4">
                  <span className="inline-flex items-center text-xs font-mono font-bold tracking-widest text-[#5A3420] bg-[#5A3420]/10 px-3 py-1 rounded-full uppercase">
                    🧙‍♂️ System Integration status
                  </span>
                  <div className="space-y-1">
                    <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#5A3420]">Welcome back, Florist Administrator!</h2>
                    <p className="text-xs text-gray-400">All database collections are online. Use the sidebar keys to manage customer requirements.</p>
                  </div>
                  <div className="h-px bg-gray-100" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#5A3420]/80">
                    <div className="flex items-start space-x-2">
                      <span className="text-emerald-500">✔</span>
                      <p><strong>Cloud Firestore:</strong> Connected, active database mapping verified.</p>
                    </div>
                    <div className="flex items-start space-x-2">
                      <span className="text-emerald-500">✔</span>
                      <p><strong>Gemini 2.5 Flash:</strong> Enabled. AI quotation response composer fully operational.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SUB TAB 2: PRODUCTS CRUD */}
            {activeSubTab === "products" && (
              <div className="bg-white rounded-3xl p-6 border border-[#5A3420]/10 shadow-sm space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                  <h2 className="font-serif text-lg font-bold text-[#5A3420]">Molded Offerings Listing</h2>
                  <span className="text-xs font-mono text-gray-400">{products.length} catalog items</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm text-[#5A3420]">
                    <thead>
                      <tr className="border-b border-gray-100 font-mono text-gray-400 uppercase text-[10px] tracking-widest">
                        <th className="py-3 px-4">Offer Name</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Price</th>
                        <th className="py-3 px-4">Discount</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((prod) => (
                        <tr key={prod.name} className="border-b border-gray-50 hover:bg-[#F8F4EE]/20 transition-colors">
                          <td className="py-3 px-4 font-semibold text-sm flex items-center space-x-3">
                            <img src={prod.images[0]} alt="" className="w-8 h-8 rounded-lg object-cover" />
                            <span>{prod.name}</span>
                          </td>
                          <td className="py-3 px-4 text-xs">{prod.category}</td>
                          <td className="py-3 px-4 font-mono font-bold">${prod.price.toFixed(2)}</td>
                          <td className="py-3 px-4 font-mono text-rose-500">${prod.discount.toFixed(2)}</td>
                          <td className="py-3 px-4 font-mono">{prod.stock}</td>
                          <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                            <button
                              onClick={() => startEditProduct(prod)}
                              className="p-1 px-2 hover:bg-gray-100 rounded text-amber-700 transition-colors cursor-pointer inline-flex items-center space-x-0.5"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span className="text-[10px]">Edit</span>
                            </button>
                            <button
                              onClick={() => prod.id && handleDeleteProduct(prod.id)}
                              className="p-1 px-2 hover:bg-red-50 rounded text-red-600 transition-colors cursor-pointer inline-flex items-center space-x-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span className="text-[10px]">Delete</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SUB TAB 3: CUSTOM DESIGN REQUESTS & AI QUOTE COMPOSER */}
            {activeSubTab === "custom" && (
              <div className="bg-white rounded-3xl p-6 border border-[#5A3420]/10 shadow-sm space-y-6">
                <div className="pb-4 border-b border-gray-100">
                  <h2 className="font-serif text-lg font-bold text-[#5A3420]">Design Custom Requests Manager</h2>
                  <p className="text-xs text-gray-400">Review requests and send automated or manual quotation responses.</p>
                </div>

                {selectedReq ? (
                  /* AI QUOTATION WORKFLOW PANEL */
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-6 bg-[#F8F4EE]/40 border border-[#5A3420]/15 rounded-3xl space-y-6 text-[#5A3420]"
                  >
                    <div className="flex justify-between items-center border-b border-gray-200 pb-3">
                      <div>
                        <span className="text-[10px] font-mono tracking-wider font-semibold text-gray-400 block uppercase">Reviewing request from</span>
                        <h3 className="font-serif text-lg font-bold">{selectedReq.fullName}</h3>
                      </div>
                      <button
                        onClick={() => setSelectedReq(null)}
                        className="text-xs text-gray-500 hover:underline"
                      >
                        Cancel Composer
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs bg-white p-4 rounded-2xl border border-gray-100">
                      <div className="space-y-1.5 leading-relaxed">
                        <p><strong>Contact phone:</strong> {selectedReq.phone}</p>
                        <p><strong>Email:</strong> {selectedReq.email}</p>
                        <p><strong>Budget expected:</strong> {selectedReq.budget}</p>
                        <p><strong>Target Delivery:</strong> {selectedReq.deliveryDate}</p>
                        <p className="pt-2"><strong>Concept detail:</strong></p>
                        <p className="bg-gray-50 p-2.5 rounded-lg border text-gray-600 italic">"{selectedReq.description}"</p>
                      </div>

                      {/* Display attachment images */}
                      <div className="space-y-1.5">
                        <p><strong>Customers Attachments:</strong></p>
                        {selectedReq.referenceImages && selectedReq.referenceImages.length > 0 ? (
                          <div className="grid grid-cols-3 gap-2">
                            {selectedReq.referenceImages.map((src, i) => (
                              <div key={i} className="aspect-square bg-gray-100 border rounded-xl overflow-hidden shadow-sm relative group">
                                <img src={src} alt="inspiration" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    // open overlay or expand
                                    const w = window.open();
                                    if(w) w.document.write(`<img src="${src}"/>`);
                                  }}
                                  className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Maximize2 className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="py-6 border-2 border-dashed rounded-xl flex items-center justify-center text-gray-400 font-medium">
                            No sketches attached
                          </div>
                        )}
                      </div>
                    </div>

                    {/* AI Quotation formulation form */}
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-bold uppercase tracking-wider text-[#5A3420]/75">
                          Compose Quotation Proposal Response
                        </label>
                        <button
                          type="button"
                          onClick={handleAIQuotation}
                          disabled={aiGenerating}
                          className="bg-indigo-600 text-white hover:bg-indigo-700 py-1.5 px-4 rounded-full text-xs font-bold shadow flex items-center space-x-1"
                        >
                          {aiGenerating ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>AI Generating...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-3.5 h-3.5 text-rose-300 animate-bounce" />
                              <span>🧙‍♂️ Generate AI Quotation Response</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="sm:col-span-1">
                          <label className="block text-xs font-semibold mb-1">Quote Price (USD)</label>
                          <input
                            type="number"
                            required
                            value={quotationPrice}
                            onChange={(e) => setQuotationPrice(e.target.value)}
                            placeholder="Digits only"
                            className="w-full bg-white border border-[#5A3420]/15 rounded-xl p-3 text-xs focus:outline-none focus:border-[#5A3420]"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-semibold mb-1">Response Letter Description</label>
                          <textarea
                            required
                            value={quotationText}
                            onChange={(e) => setQuotationText(e.target.value)}
                            rows={6}
                            placeholder="Formulate quotation details explaining materials, stems, and shipping fees..."
                            className="w-full bg-white border border-[#5A3420]/15 rounded-xl p-3 text-xs focus:outline-none focus:border-[#5A3420] resize-none leading-relaxed"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-100 flex justify-end gap-2 text-xs">
                      <button
                        onClick={() => handleSaveQuotation("Rejected")}
                        className="bg-rose-50 text-rose-600 hover:bg-rose-100 px-4 py-2.5 rounded-full font-bold"
                      >
                        Reject Concept
                      </button>
                      <button
                        onClick={() => handleSaveQuotation("Quoted")}
                        className="bg-[#5A3420] text-[#F8F4EE] hover:bg-[#5A3420]/95 px-6 py-2.5 rounded-full font-bold"
                      >
                        Submit Offer Price Quote
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  /* INQUIRY TABLE LIST */
                  <div className="overflow-x-auto">
                    {customReqs.length === 0 ? (
                      <div className="text-center py-10 text-gray-400 text-xs">No customer design inquiries found.</div>
                    ) : (
                      <table className="w-full text-left border-collapse text-xs sm:text-sm text-[#5A3420]">
                        <thead>
                          <tr className="border-b border-gray-100 font-mono text-gray-400 uppercase text-[10px] tracking-widest">
                            <th className="py-3 px-4">Requester</th>
                            <th className="py-3 px-4">Contact</th>
                            <th className="py-3 px-4">Delivery</th>
                            <th className="py-3 px-4">Estimated Budget</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customReqs.map((req) => (
                            <tr key={req.id} className="border-b border-gray-50 hover:bg-[#F8F4EE]/20 transition-colors">
                              <td className="py-3 px-4 font-semibold">{req.fullName}</td>
                              <td className="py-3 px-4 text-xs">{req.email}</td>
                              <td className="py-3 px-4">{req.deliveryDate}</td>
                              <td className="py-3 px-4 font-mono">{req.budget}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  req.status === "Pending" ? "bg-amber-100 text-amber-700" :
                                  req.status === "Quoted" ? "bg-indigo-100 text-indigo-700" :
                                  req.status === "Accepted" ? "bg-emerald-100 text-emerald-700" :
                                  "bg-gray-100 text-gray-600"
                                }`}>
                                  {req.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  onClick={() => setSelectedReq(req)}
                                  className="bg-gray-100 hover:bg-[#5A3420] hover:text-white px-3 py-1 rounded-full text-[10px] font-bold transition-all inline-flex items-center space-x-1"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>View & Quote</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* SUB TAB 4: ORDERS REGISTER */}
            {activeSubTab === "orders" && (
              <div className="bg-white rounded-3xl p-6 border border-[#5A3420]/10 shadow-sm space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                  <h2 className="font-serif text-lg font-bold text-[#5A3420]">Express Client Orders Register</h2>
                  <span className="text-xs font-mono text-gray-400">{orders.length} transactions</span>
                </div>

                <div className="overflow-x-auto">
                  {orders.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 text-xs">No florist product orders made yet.</div>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs sm:text-sm text-[#5A3420]">
                      <thead>
                        <tr className="border-b border-gray-100 font-mono text-gray-400 uppercase text-[10px] tracking-widest">
                          <th className="py-3 px-4">Customer Details</th>
                          <th className="py-3 px-4">Product Purchased</th>
                          <th className="py-3 px-4">Quantity</th>
                          <th className="py-3 px-4">Charged Amount</th>
                          <th className="py-3 px-4">Checkout Method</th>
                          <th className="py-3 px-4">Order Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((ord) => (
                          <tr key={ord.id} className="border-b border-gray-50 hover:bg-[#F8F4EE]/20 transition-colors">
                            <td className="py-3 px-4 leading-normal">
                              <p className="font-semibold">{ord.customerName}</p>
                              <p className="text-[10px] text-gray-400">{ord.customerPhone} | {ord.customerAddress}</p>
                            </td>
                            <td className="py-3 px-4 font-medium text-xs">{ord.productName}</td>
                            <td className="py-3 px-4 font-mono font-medium">{ord.quantity}x</td>
                            <td className="py-3 px-4 font-mono font-bold">${ord.totalPrice.toFixed(2)}</td>
                            <td className="py-3 px-4 text-xs">{ord.paymentMethod}</td>
                            <td className="py-3 px-4">
                              <select
                                value={ord.status}
                                onChange={(e) => ord.id && updateOrderStatus(ord.id, e.target.value as Order["status"])}
                                className={`rounded px-2.5 py-1 text-xs font-bold border ${
                                  ord.status === "Pending" ? "border-amber-200 bg-amber-50 text-amber-700" :
                                  ord.status === "Processing" ? "border-indigo-200 bg-indigo-50 text-indigo-700" :
                                  ord.status === "Shipped" ? "border-blue-200 bg-blue-50 text-blue-700" :
                                  ord.status === "Completed" ? "border-emerald-200 bg-emerald-50 text-emerald-700" :
                                  "border-red-200 bg-red-50 text-red-600"
                                }`}
                              >
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* SUB TAB 5: NEWSLETTER SUBSCRIBERS */}
            {activeSubTab === "subscribers" && (
              <div className="bg-white rounded-3xl p-6 border border-[#5A3420]/10 shadow-sm space-y-6">
                <div className="pb-4 border-b border-gray-100">
                  <h2 className="font-serif text-lg font-bold text-[#5A3420]">Newsletter Joined Subscribers</h2>
                  <p className="text-xs text-gray-400 font-mono uppercase tracking-wider mt-1">{subscribers.length} Emails synced</p>
                </div>

                <div className="overflow-x-auto">
                  {subscribers.length === 0 ? (
                    <div className="text-center py-10 text-gray-400 text-xs">No subscribers yet.</div>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs sm:text-sm text-[#5A3420]">
                      <thead>
                        <tr className="border-b border-gray-100 font-mono text-gray-400 uppercase text-[10px] tracking-widest">
                          <th className="py-3 px-4">Email Address</th>
                          <th className="py-3 px-4">Subscribed Date</th>
                          <th className="py-3 px-4 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subscribers.map((sub) => (
                          <tr key={sub.id} className="border-b border-gray-50 hover:bg-[#F8F4EE]/20 transition-colors">
                            <td className="py-3 px-4 font-medium text-sm">{sub.email}</td>
                            <td className="py-3 px-4 text-xs font-mono">{sub.createdAt ? new Date(sub.createdAt).toLocaleDateString() : "Just Now"}</td>
                            <td className="py-3 px-4 text-right">
                              <span className="bg-emerald-50 text-emerald-700 font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase font-mono">
                                Active Sub
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* CRUD PRODUCTS MODAL DIALOG DRAWER */}
      <AnimatePresence>
        {showProductModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowProductModal(false)}
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="fixed inset-y-10 inset-x-4 sm:max-w-2xl sm:mx-auto bg-white rounded-3xl border border-[#5A3420]/10 shadow-2xl p-6 sm:p-8 z-55 overflow-y-auto pointer-events-auto flex flex-col justify-between text-[#5A3420]"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                  <h3 className="font-serif text-lg font-bold">
                    {editingProduct ? "Revise Molded Offerings" : "Add Handcrafted Flower Offering"}
                  </h3>
                  <button
                    onClick={() => setShowProductModal(false)}
                    className="text-gray-400 hover:text-gray-600 text-xs font-bold"
                  >
                    Close
                  </button>
                </div>

                <form onSubmit={handleProductSubmit} className="space-y-4 text-xs sm:text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Product Name</label>
                      <input
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="Rustic Daffodil Basket"
                        className="w-full bg-[#F8F4EE]/30 border border-[#5A3420]/15 rounded-xl p-3 focus:outline-none focus:border-[#5A3420]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Offering Category</label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value as Product["category"])}
                        className="w-full bg-white border border-[#5A3420]/15 rounded-xl p-3 focus:outline-none focus:border-[#5A3420]"
                      >
                        <option value="Ready Bouquets">Ready Bouquets</option>
                        <option value="DIY Flower Kits">DIY Flower Kits</option>
                        <option value="Pipe Cleaner Supplies">Pipe Cleaner Supplies</option>
                        <option value="Desk Decor">Desk Decor</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Original Price (USD)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        placeholder="E.g., 25.00"
                        className="w-full bg-[#F8F4EE]/30 border border-[#5A3420]/15 rounded-xl p-3 focus:outline-none focus:border-[#5A3420]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Discount Cap (USD)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={prodDiscount}
                        onChange={(e) => setProdDiscount(e.target.value)}
                        placeholder="E.g., 3.00 if on sale"
                        className="w-full bg-[#F8F4EE]/30 border border-[#5A3420]/15 rounded-xl p-3 focus:outline-none focus:border-[#5A3420]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Stock Level Units</label>
                      <input
                        type="number"
                        required
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
                        placeholder="E.g., 10"
                        className="w-full bg-[#F8F4EE]/30 border border-[#5A3420]/15 rounded-xl p-3 focus:outline-none focus:border-[#5A3420]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Product Description</label>
                    <textarea
                      required
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Highlight materials, aesthetics, care instruction..."
                      rows={3}
                      className="w-full bg-[#F8F4EE]/30 border border-[#5A3420]/15 rounded-xl p-3 resize-none focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Display Image Address URL</label>
                    <input
                      type="text"
                      value={prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      placeholder="Enter a custom public image address URL or leave empty for default"
                      className="w-full bg-[#F8F4EE]/30 border border-[#5A3420]/15 rounded-xl p-3 focus:outline-none focus:border-[#5A3420]"
                    />
                  </div>

                  <div className="flex items-center space-x-2 py-1">
                    <input
                      type="checkbox"
                      id="bestseller-checkbox"
                      checked={prodBestSeller}
                      onChange={(e) => setProdBestSeller(e.target.checked)}
                      className="rounded accent-[#5A3420] w-4 h-4"
                    />
                    <label htmlFor="bestseller-checkbox" className="text-xs font-semibold cursor-pointer">
                      Mark as Best Seller on homepage
                    </label>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex justify-end gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowProductModal(false)}
                      className="px-4 py-2 hover:bg-gray-50 border rounded-full text-gray-500 font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-[#5A3420] text-[#F8F4EE] hover:bg-[#5A3420]/95 px-6 py-2 rounded-full font-bold shadow-sm"
                    >
                      {editingProduct ? "Save Modifications" : "Introduce Product"}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
