import React, { useState } from "react";
import { dbService } from "../dbService";
import { Check } from "lucide-react";
import { motion } from "motion/react";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsSubmitting(true);
    try {
      await dbService.addSubscriber(email.trim());
      setSuccess(true);
      setEmail("");
    } catch (e: any) {
      console.error(e);
      alert("Failed to subscribe. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-[#5A3420] text-white py-24 text-center px-10">
      <div className="max-w-xl mx-auto space-y-6">
        
        {/* Header Title */}
        <div className="space-y-3">
          <span className="text-[10px] uppercase tracking-[0.3em] text-[#F8F4EE]/60 font-semibold block">
            JOIN THE BOUQUET CLUB
          </span>
          <h2 className="font-serif text-3.5xl font-light tracking-tight">
            Stay <span className="italic font-serif">Updated</span>
          </h2>
          <p className="text-xs text-[#F8F4EE]/70 leading-relaxed max-w-sm mx-auto">
            Subscribe for exclusive designs, free pipe-cleaner guides, and handcrafted catalog updates.
          </p>
        </div>

        {/* Custom Underlined input form */}
        <div className="max-w-sm mx-auto pt-4">
          {success ? (
            <motion.div
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white/10 border border-white/20 p-4 rounded-xl flex items-center justify-center space-x-2 text-[#F8F4EE] mx-auto"
            >
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] uppercase tracking-wider font-semibold">Successfully subscribed!</span>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex border-b border-white/20 pb-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="YOUR EMAIL ADDRESS"
                className="bg-transparent border-none text-white text-xs tracking-widest placeholder-white/30 focus:outline-none flex-1 py-2 uppercase font-sans"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="text-xs uppercase tracking-[0.2em] font-semibold hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50 text-[#F8F4EE]"
              >
                {isSubmitting ? "Subscribing..." : "Subscribe \u2192"}
              </button>
            </form>
          )}
        </div>

      </div>
    </section>
  );
}
