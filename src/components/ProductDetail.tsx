import React, { useState } from "react";
import { Product, Order } from "../types";
import { ArrowLeft, Phone, ShieldCheck, Truck, Sparkles, Check, ChevronRight } from "lucide-react";
import { dbService } from "../dbService";
import { motion } from "motion/react";

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
}

export default function ProductDetail({
  product,
  onBack,
  allProducts,
  onSelectProduct
}: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // Form Fields
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<Order["paymentMethod"]>("Cash On Delivery");

  const originalPrice = product.price;
  const discountAmount = product.discount || 0;
  const finalPrice = originalPrice - discountAmount;
  const subtotal = finalPrice * quantity;
  const shippingCost = subtotal >= 40 ? 0 : 5.0;
  const totalAmount = subtotal + shippingCost;

  // Build a beautiful WhatsApp prompt URL
  const whatsappNumber = "1234567890"; // Mock shop contact
  const messageText = `Hi Bloom & Stem! 🌸 I am interested in inquiring about "${product.name}" (${product.category}).\nPrice: $${finalPrice.toFixed(2)} USD\nCould you please help me with the ordering process?`;
  const encodedMessage = encodeURIComponent(messageText);
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

  // Handle direct order checkout submission
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !customerPhone || !customerEmail || !customerAddress) {
      alert("Please fill in all checkout fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const orderPayload: Omit<Order, "id"> = {
        productId: product.id || `temp-id-${Date.now()}`,
        productName: product.name,
        productImage: product.images[0] || "",
        quantity,
        totalPrice: totalAmount,
        customerName,
        customerPhone,
        customerEmail,
        customerAddress,
        paymentMethod,
        status: "Pending"
      };

      await dbService.addOrder(orderPayload);
      setOrderSuccess(true);
    } catch (e: any) {
      console.error("Failed to place direct order", e);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Find related products (same category, excluding the current one)
  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p.name !== product.name)
    .slice(0, 3);

  return (
    <div className="py-12 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        
        {/* Back navigation */}
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-[#5A3420]/80 hover:text-[#5A3420] text-[10px] font-mono uppercase tracking-widest mb-10 hover:-translate-x-1.5 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to catalog</span>
        </button>

        {/* Success Modal/Panel */}
        {orderSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-[#5A3420]/10 rounded-2xl p-8 max-w-xl mx-auto text-center space-y-6"
          >
            <div className="mx-auto w-12 h-12 bg-[#5A3420]/5 rounded-full flex items-center justify-center text-[#5A3420]/80">
              <Check className="w-5 h-5 stroke-1.5" />
            </div>
            <h2 className="font-serif text-2xl font-light text-[#5A3420]">Order Shared</h2>
            <p className="text-[#5A3420]/75 text-xs leading-relaxed font-sans max-w-md mx-auto">
              Thank you for supporting hand-made pipe cleaner floral art! Your purchase order for <strong>{quantity}x {product.name}</strong> has been received cleanly.
            </p>
            <div className="bg-[#F8F4EE]/40 p-5 rounded-xl text-left border border-[#5A3420]/5 space-y-3 font-sans text-xs">
              <div className="flex justify-between items-baseline text-[#5A3420]/70">
                <span>Shipping To:</span>
                <span className="text-[#5A3420] font-medium">{customerAddress}</span>
              </div>
              <div className="flex justify-between items-baseline text-[#5A3420]/70">
                <span>Total bill:</span>
                <span className="text-[#5A3420] font-bold">${totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-baseline text-[#5A3420]/70">
                <span>Payment Mode:</span>
                <span className="text-[#5A3420]">{paymentMethod}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <button
                onClick={() => {
                  setOrderSuccess(false);
                  setShowOrderForm(false);
                  onBack();
                }}
                className="flex-1 bg-[#5A3420] text-white py-3.5 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:opacity-90 transition-opacity cursor-pointer"
              >
                Return to Gallery
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 border border-[#5A3420] text-[#5A3420] py-3.5 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:bg-[#F8F4EE] transition-colors inline-block text-center"
              >
                Express Chat Help
              </a>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            {/* Product Images Box */}
            <div className="lg:col-span-6 space-y-4">
              <div className="aspect-square bg-[#F8F4EE]/20 rounded-2xl overflow-hidden border border-[#5A3420]/5 relative select-none">
                <img
                  src={product.images[0] || "/placeholder.jpg"}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {discountAmount > 0 && (
                  <span className="absolute top-4 left-4 bg-[#5A3420] text-[#F8F4EE] text-[9px] font-mono tracking-widest font-semibold px-2.5 py-1 rounded-full shadow-sm">
                    {Math.round((discountAmount / originalPrice) * 100)}% OFF
                  </span>
                )}
              </div>
            </div>

            {/* Product Meta details */}
            <div className="lg:col-span-6 space-y-8">
              <div className="space-y-4 pb-6 border-b border-[#5A3420]/15">
                <span className="inline-block text-[#5A3420]/45 text-[10px] font-mono tracking-[0.25em] uppercase">
                  {product.category}
                </span>
                
                <h1 className="font-sans font-light text-3xl sm:text-4xl text-[#5A3420] tracking-tight leading-tight">
                  {product.name}
                </h1>
                
                {/* Pricing tags */}
                <div className="flex items-baseline space-x-3 pt-1">
                  <span className="text-3xl font-serif italic text-[#5A3420]">
                    ${finalPrice.toFixed(2)}
                  </span>
                  {discountAmount > 0 && (
                    <>
                      <span className="text-base text-gray-400 line-through font-mono">
                        ${originalPrice.toFixed(2)}
                      </span>
                      <span className="text-[9px] font-mono uppercase tracking-widest text-[#5A3420] bg-[#F8F4EE] border border-[#5A3420]/5 px-2 py-0.5 rounded-full">
                        Save ${discountAmount.toFixed(2)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Action tabs details */}
              <div className="space-y-4">
                <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-[#5A3420]/50 font-bold">
                  QTY Select
                </label>
                <div className="flex items-center space-x-6">
                  <div className="inline-flex items-center border border-[#5A3420]/10 rounded-full bg-white p-1">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-sm text-[#5A3420] hover:bg-[#5A3420]/5 rounded-full font-medium transition-colors"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-mono font-medium text-xs text-[#5A3420]">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center text-sm text-[#5A3420] hover:bg-[#5A3420]/5 rounded-full font-medium transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-[#5A3420]/50">
                    {product.stock ? `${product.stock} pieces ready to ship` : "Crafted to order (2-3 days process)"}
                  </span>
                </div>
              </div>

              {/* Main Actions */}
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <button
                  id="buy-now-btn"
                  onClick={() => setShowOrderForm(!showOrderForm)}
                  className="flex-1 bg-[#5A3420] text-[#F8F4EE] py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:opacity-90 cursor-pointer transition-opacity text-center"
                >
                  {showOrderForm ? "Hide Details Form" : "Buy It Now"}
                </button>
                <a
                  id="whatsapp-inquiry-btn"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 border border-[#5A3420] text-[#5A3420] py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:bg-[#F8F4EE] cursor-pointer transition-colors inline-flex items-center justify-center space-x-1.5"
                >
                  <Phone className="w-3.5 h-3.5 stroke-1.5 text-emerald-700" />
                  <span>Ask Direct Help</span>
                </a>
              </div>

              {/* Quick Checkout Form Drawer */}
              {showOrderForm && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-2xl border border-[#5A3420]/10 space-y-6"
                >
                  <div className="border-b border-[#5A3420]/5 pb-4">
                    <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.2em] font-mono block">DELIVERY DISPATCH FORM</span>
                    <h3 className="font-serif italic font-normal text-xl text-[#5A3420] mt-1">Direct Express Checkout</h3>
                  </div>

                  <form onSubmit={handleSubmitOrder} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Full Name</label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Juan Dela Cruz"
                          className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Mobile Number</label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="+63 912 345 6789"
                          className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Email Address</label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="yourname@gmail.com"
                        className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Delivery Street Address</label>
                      <textarea
                        required
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="Street Name, Barangay, City, Postal Code"
                        rows={2}
                        className="w-full bg-transparent border-b border-[#5A3420]/15 py-2 text-xs focus:outline-none focus:border-[#5A3420] resize-none text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                      />
                    </div>

                    <div className="space-y-3">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Payment Method</label>
                      <div className="grid grid-cols-3 gap-3">
                        {(["Cash On Delivery", "UPI", "Razorpay"] as const).map((method) => (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPaymentMethod(method)}
                            className={`py-3.5 rounded-lg text-[10px] font-mono tracking-wider uppercase text-center border transition-colors cursor-pointer ${
                              paymentMethod === method
                                ? "border-[#5A3420] bg-[#5A3420]/5 text-[#5A3420] font-bold"
                                : "border-[#5A3420]/10 text-gray-500 hover:bg-gray-50"
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Cost summary billing */}
                    <div className="bg-[#F8F4EE]/40 p-4 rounded-xl space-y-1.5 text-xs text-[#5A3420]/90 font-sans">
                      <div className="flex justify-between">
                        <span className="text-[#5A3420]/60">Subtotal:</span>
                        <span className="font-mono">${subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#5A3420]/60">Artisanal Craft & Shipping:</span>
                        <span className="font-mono">
                          {shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}
                        </span>
                      </div>
                      <div className="h-px bg-[#5A3420]/10 my-2.5" />
                      <div className="flex justify-between font-bold text-sm">
                        <span>Total Payable:</span>
                        <span className="font-mono">${totalAmount.toFixed(2)}</span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#5A3420] text-white py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:opacity-90 transition-opacity text-center disabled:opacity-50 cursor-pointer"
                    >
                      {isSubmitting ? "Processing Details..." : `Confirm Order ($${totalAmount.toFixed(2)})`}
                    </button>
                  </form>
                </motion.div>
              )}

              {/* Informational Tabs panel wrapper */}
              <div className="border-t border-[#5A3420]/5 pt-8 space-y-6 text-[#5A3420] font-sans">
                {/* Description */}
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase font-bold tracking-widest text-[#5A3420]/55 flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#5A3420]/80 stroke-1.5" />
                    <span>Product Story</span>
                  </h3>
                  <p className="text-xs text-[#5A3420]/80 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Materials used */}
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase font-bold tracking-widest text-[#5A3420]/55 flex items-center space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#5A3420]/80 stroke-1.5" />
                    <span>ARTISANAL COMPOSITION</span>
                  </h3>
                  <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-[#5A3420]/75 list-disc list-inside">
                    <li>Ultra-dense velvet micro chenille</li>
                    <li>Surgically clean, non-hazardous core</li>
                    <li>Textured weave florist wrapping</li>
                    <li>Bendable galvanized flower stems</li>
                    <li>Biodegradable flower adhesives</li>
                    <li>Assembled entirely by hand</li>
                  </ul>
                </div>

                {/* Shipping & Handling */}
                <div className="space-y-2">
                  <h3 className="text-[10px] uppercase font-bold tracking-widest text-[#5A3420]/55 flex items-center space-x-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#5A3420]/80 stroke-1.5" />
                    <span>STUDIO DISPATCH</span>
                  </h3>
                  <p className="text-[11px] text-[#5A3420]/75 leading-relaxed">
                    This selection is beautifully hand-assembled to order by florist artisans. Setup takes 2-3 business days before secure shipping with nationwide tracking.
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Related Products Section */}
        {relatedProducts.length > 0 && !orderSuccess && (
          <div className="border-t border-[#5A3420]/10 pt-16 mt-16 font-sans">
            <div className="mb-8">
              <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.25em] font-mono block">SUSTAINABLE HARMONY</span>
              <h2 className="font-sans font-light text-2xl text-[#5A3420] tracking-tight mt-1">Complete the <span className="italic font-serif">Collection</span></h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedProducts.map((relProduct) => {
                const relPrice = relProduct.price;
                const relFinal = relPrice - (relProduct.discount || 0);

                return (
                  <div
                    key={relProduct.name}
                    onClick={() => {
                      onSelectProduct(relProduct);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="group bg-white rounded-xl border border-[#5A3420]/5 overflow-hidden cursor-pointer transition-all duration-300 hover:bg-[#F8F4EE]/10 flex flex-col"
                  >
                    <div className="aspect-square bg-gray-50 overflow-hidden relative border-b border-[#5A3420]/5 select-none">
                      <img
                        src={relProduct.images[0] || "/placeholder.jpg"}
                        alt={relProduct.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                      />
                    </div>
                    <div className="p-4 flex flex-col justify-between flex-1">
                      <div>
                        <span className="text-[8px] font-mono uppercase tracking-widest text-[#5A3420]/45 block mb-1">
                          {relProduct.category}
                        </span>
                        <h3 className="font-sans text-sm text-[#5A3420] group-hover:text-[#5A3420]/80 transition-colors line-clamp-1">
                          {relProduct.name}
                        </h3>
                      </div>
                      <div className="flex justify-between items-baseline mt-4 pt-3 border-t border-[#5A3420]/5">
                        <span className="font-serif italic font-medium text-sm text-[#5A3420]">
                          ${relFinal.toFixed(2)}
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-[#5A3420]/80 group-hover:text-[#5A3420] transition-colors leading-none">
                          VIEW &rarr;
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
