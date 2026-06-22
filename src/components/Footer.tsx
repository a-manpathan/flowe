import React from "react";
import { TabType } from "../types";
import { Instagram, Youtube, Compass, Phone } from "lucide-react";

interface FooterProps {
  setTab: (tab: TabType) => void;
}

export default function Footer({ setTab }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-[#5A3420]/5 text-[#5A3420]">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-16 grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Col 1: About the boutique */}
        <div className="md:col-span-5 space-y-4">
          <h3 className="font-sans text-base font-light tracking-[0.25em] uppercase text-[#5A3420]">
            BLOOM & STEM
          </h3>
          <p className="text-xs text-[#5A3420]/70 leading-relaxed font-sans max-w-sm">
            Crafting botanic wonderlands out of premium fluffy chenille pipe cleaners. Hypoallergenic, eternally beautiful, and molded entirely by hand.
          </p>
          <div className="flex space-x-5 pt-2">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-[#5A3420]/60 hover:text-[#5A3420] transition-colors">
              <Instagram className="w-4 h-4 stroke-1.5" />
            </a>
            <a href="https://youtube.com" target="_blank" rel="noreferrer" className="text-[#5A3420]/60 hover:text-[#5A3420] transition-colors">
              <Youtube className="w-4 h-4 stroke-1.5" />
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="text-[#5A3420]/60 hover:text-[#5A3420] transition-colors">
              <Compass className="w-4 h-4 stroke-1.5" />
            </a>
            <a href="https://wa.me/xxxxxxxxxxxx" target="_blank" rel="noreferrer" className="text-[#5A3420]/60 hover:text-[#5A3420] transition-colors">
              <Phone className="w-4 h-4 stroke-1.5" />
            </a>
          </div>
        </div>

        {/* Col 2: Navigation Links */}
        <div className="md:col-span-3 space-y-4">
          <h4 className="text-[10px] uppercase font-mono tracking-[0.2em] text-[#5A3420]/50 font-bold">
            Explore
          </h4>
          <div className="flex flex-col space-y-2 text-xs font-sans text-[#5A3420]/80">
            <button onClick={() => setTab("home")} className="text-left hover:text-[#5A3420] transition-colors">Home</button>
            <button onClick={() => setTab("collection")} className="text-left hover:text-[#5A3420] transition-colors font-sans">Products Catalog</button>
            <button onClick={() => setTab("custom-request")} className="text-left hover:text-[#5A3420] transition-colors">Custom Designer</button>
            <button onClick={() => setTab("about-us")} className="text-left hover:text-[#5A3420] transition-colors">Our Story</button>
          </div>
        </div>

        {/* Col 3: Hours & Support */}
        <div className="md:col-span-4 space-y-4 text-xs font-sans">
          <h4 className="text-[10px] uppercase font-mono tracking-[0.2em] text-[#5A3420]/50 font-bold">
            Craft Studio
          </h4>
          <div className="space-y-2 text-[#5A3420]/80 leading-relaxed">
            <p>hello@bloomandstem.com</p>
            <p>Mon - Fri: 9am - 6pm (GMT+8)</p>
            <p>Handmade & Shipped Nationwide</p>
          </div>
        </div>

      </div>

      {/* Under copyright bar */}
      <div className="border-t border-[#5A3420]/5 bg-white py-8 text-center text-[10px] font-mono text-[#5A3420]/40 uppercase tracking-widest leading-loose">
        <p>&copy; {currentYear} Bloom & Stem. Created with Premium Chenille Pipes.</p>
      </div>
    </footer>
  );
}
