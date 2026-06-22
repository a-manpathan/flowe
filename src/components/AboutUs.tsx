import React from "react";

export default function AboutUs() {
  return (
    <div className="py-20 bg-white min-h-screen text-[#5A3420]">
      <div className="max-w-4xl mx-auto px-6 sm:px-10">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-16">
          <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.25em] font-mono block">
            OUR ARTISAN CHRONICLE
          </span>
          <h1 className="font-sans font-light text-2xl sm:text-3xl text-[#5A3420] tracking-tight">
            Our Story & <span className="italic font-serif">Philosophy</span>
          </h1>
          <div className="h-px w-8 bg-[#5A3420]/15 mx-auto mt-6" />
        </div>

        {/* Narrative Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="aspect-[4/5] bg-[#F8F4EE]/20 rounded-2xl overflow-hidden border border-[#5A3420]/5 select-none shadow-sm">
            <img
              src="/src/assets/images/hero_pipe_cleaner_flowers_1782140431382.jpg"
              alt="Boutique studio workspace"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="space-y-6 text-xs sm:text-sm leading-relaxed text-[#5A3420]/80 font-sans">
            <h2 className="font-sans font-light text-2xl text-[#5A3420] leading-snug">
              Molded by Hand, <br />
              <span className="italic font-serif">Born in Manila</span>
            </h2>
            <p>
              Welcome to Bloom & Stem! Founded by artisan florist Sarah in the cozy neighborhoods of Manila, our boutique flower company began with a single pack of pipe cleaners and a curious experiment: how to forge everlasting natural replicas that stay soft, colorful, and vibrant forever.
            </p>
            <p>
              Every bouquet, desk succulent, and DIY crafting kit is assembled individually in our design greenhouse. We use tightly-coiled high-density chenille stems, sturdy zinc cores, and premium neutral paper wraps. No plastics, no allergens—just cozy, elegant botanical treasures made to bloom forever inside your home.
            </p>
            
            <p className="font-serif italic text-sm text-[#5A3420] border-l-2 border-[#5A3420]/10 pl-4 py-1 block">
              "Because flowers represent love, and love shouldn't have an expiration date." — Sarah
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
