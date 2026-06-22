import React from "react";
import { TabType } from "../types";
import { motion } from "motion/react";

interface HeroProps {
  setTab: (tab: TabType) => void;
}

export default function Hero({ setTab }: HeroProps) {
  // Premium cover image path
  const heroImage = "/src/assets/images/hero_pipe_cleaner_flowers_1782140431382.jpg";

  return (
    <section className="relative w-full overflow-hidden bg-white border-b border-[#5A3420]/5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
        
        {/* Left Side: Refined copy & Minimalist CTA layout */}
        <div className="flex flex-col justify-center px-6 sm:px-16 py-12 lg:py-24 bg-white lg:border-r lg:border-[#5A3420]/5">
          <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 max-w-md"
          >
            <div className="inline-block px-3 py-1 bg-[#F8F4EE] text-[#5A3420] text-[10px] font-bold tracking-[0.15em] uppercase rounded-full">
              SUMMER COLLECTION 2026
            </div>
            
            <h1 className="font-sans text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] tracking-tight text-[#5A3420]">
              Handcrafted<br />Floral Art<br />
              <span className="italic font-serif">Made With Love</span>
            </h1>

            <p className="text-xs sm:text-sm text-[#5A3420]/75 leading-relaxed font-sans">
              Elevate your space with our premium pipe cleaner floral designs. Each petal is meticulously twisted by hand to create everlasting beauty for your desk, home, or special events.
            </p>

            <div className="flex items-center gap-4 pt-2">
              <button
                id="hero-shop-btn"
                onClick={() => setTab("collection")}
                className="bg-[#5A3420] text-[#F8F4EE] px-8 py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:opacity-90 cursor-pointer transition-opacity"
              >
                Shop Collection
              </button>
              <button
                id="hero-custom-btn"
                onClick={() => setTab("custom-request")}
                className="border border-[#5A3420] text-[#5A3420] px-8 py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:bg-[#F8F4EE] cursor-pointer transition-colors"
              >
                Custom Request
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Side: Showcase current Best Seller illustration detail */}
        <div className="bg-[#5A3420]/5 flex items-center justify-center p-8 sm:p-12 relative min-h-[380px] lg:min-h-[500px]">
          <div className="absolute inset-0 bg-gradient-to-tr from-[#5A3420]/10 to-transparent pointer-events-none" />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="w-full max-w-sm border border-[#5A3420]/10 rounded-2xl flex flex-col items-center justify-center overflow-hidden bg-white shadow-xl p-8 z-10 relative"
          >
            {/* Round dashed layout frame with image inside */}
            <div className="w-44 h-44 rounded-full border-2 border-dashed border-[#5A3420]/10 mb-6 flex items-center justify-center">
              <div className="w-32 h-32 rounded-full overflow-hidden bg-[#F8F4EE] flex items-center justify-center shadow-inner">
                <img
                  src={heroImage}
                  alt="Velvet Peony Bouquet"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="text-center space-y-1">
              <span className="text-[9px] font-semibold uppercase tracking-[0.2em] opacity-60 text-[#5A3420] block">
                Current Best Seller
              </span>
              <h2 className="text-lg font-serif italic text-[#5A3420] font-normal leading-tight">
                The Velvet Peony Bouquet
              </h2>
              <span className="text-xs font-mono font-bold text-[#5A3420] block pt-1">
                $42.00
              </span>
            </div>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
