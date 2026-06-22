import React, { useState } from "react";
import { Menu, X, Search, User, MessageCircle, Instagram, Youtube, Compass, Phone } from "lucide-react";
import { TabType, CategoryType } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface HeaderProps {
  currentTab: TabType;
  setTab: (tab: TabType) => void;
  setSearchQuery: (query: string) => void;
  searchQuery: string;
  onFilterCategory: (cat: CategoryType) => void;
  openAdvisor: () => void;
}

export default function Header({
  currentTab,
  setTab,
  setSearchQuery,
  searchQuery,
  onFilterCategory,
  openAdvisor
}: HeaderProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  const handleMenuClick = (category: CategoryType) => {
    onFilterCategory(category);
    setTab("collection");
    setIsDrawerOpen(false);
  };

  const navItems = [
    { label: "Home", action: () => { setTab("home"); setIsDrawerOpen(false); } },
    { label: "Ready Bouquets", action: () => handleMenuClick("Ready Bouquets") },
    { label: "DIY Flower Kits", action: () => handleMenuClick("DIY Flower Kits") },
    { label: "Pipe Cleaner Supplies", action: () => handleMenuClick("Pipe Cleaner Supplies") },
    { label: "Desk Decor", action: () => handleMenuClick("Desk Decor") },
    { label: "Custom Design Request", action: () => { setTab("custom-request"); setIsDrawerOpen(false); } },
    { label: "Contact Us", action: () => { setTab("contact-us"); setIsDrawerOpen(false); } },
    { label: "About Us", action: () => { setTab("about-us"); setIsDrawerOpen(false); } }
  ];

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[#5A3420] text-[#F8F4EE] py-2 text-center text-[10px] font-semibold tracking-[0.2em] uppercase select-none">
        Bulk Order Discount Available — Shop Handmade Now
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#5A3420]/5 shadow-none">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between">
          
          {/* Left: Hamburger & Menu Text */}
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              id="header-drawer-btn"
              onClick={() => setIsDrawerOpen(true)}
              className="flex flex-col gap-1.5 w-6 pointer-events-auto group cursor-pointer"
              aria-label="Open side menu"
            >
              <span className="block h-0.5 w-6 bg-[#5A3420]"></span>
              <span className="block h-0.5 w-4 bg-[#5A3420]"></span>
              <span className="block h-0.5 w-6 bg-[#5A3420]"></span>
            </button>
            <div className="text-xs font-mono tracking-[0.2em] uppercase hidden md:block text-[#5A3420]/80">
              MENU
            </div>
          </div>

          {/* Center: Brand Logo in tracked minimalist style */}
          <div 
            onClick={() => setTab("home")} 
            className="cursor-pointer text-center select-none"
          >
            <h1 className="font-sans text-xl sm:text-2xl font-light tracking-[0.3em] uppercase text-[#5A3420]">
              BLOOM & STEM
            </h1>
            <p className="text-[8px] uppercase tracking-[0.15em] text-[#5A3420]/50 font-mono -mt-0.5 hidden sm:block">
              HANDCRAFTED FLORET COMPOSITIONS
            </p>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center space-x-2">
            {/* Search Input toggle */}
            <div className="relative">
              <AnimatePresence>
                {showSearch && (
                  <motion.input
                    key="search-input"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 150, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search blooms..."
                    className="absolute right-9 top-1/2 -translate-y-1/2 bg-[#F8F4EE] border border-[#5A3420]/10 rounded-full px-4 py-1 text-xs text-[#5A3420] focus:outline-none focus:border-[#5A3420]/40"
                  />
                )}
              </AnimatePresence>
              <button
                id="search-toggle-btn"
                onClick={() => setShowSearch(!showSearch)}
                className="p-2 text-[#5A3420] hover:bg-[#5A3420]/5 rounded-full transition-colors"
                aria-label="Search products"
              >
                <Search className="w-5 h-5 stroke-1.5" />
              </button>
            </div>

            {/* AI Custom floral advisor button */}
            <button
              id="flora-advisor-btn"
              onClick={openAdvisor}
              className="p-2 text-[#5A3420]/80 hover:text-[#5A3420] hover:bg-[#5A3420]/5 rounded-full transition-colors relative"
              title="Ask Flora, DIY Flower Guide"
            >
              <MessageCircle className="w-5 h-5 stroke-1.5" />
              <span className="absolute -top-1 -right-1 bg-[#5A3420] text-[7px] text-white rounded-full px-1 py-0.5 tracking-wider font-mono">AI</span>
            </button>

            {/* Admin link button */}
            <button
              id="admin-dashboard-btn"
              onClick={() => setTab("admin")}
              className={`p-2 rounded-full transition-colors ${
                currentTab === "admin" 
                  ? "bg-[#5A3420] text-[#F8F4EE]" 
                  : "text-[#5A3420] hover:bg-[#5A3420]/5"
              }`}
              title="Admin Dashboard"
            >
              <User className="w-5 h-5 stroke-1.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Side Slider Menu Drawer */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-black z-50 pointer-events-auto"
            />

            {/* Side Drawer Body */}
            <motion.div
              key="drawer-body"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 max-w-xs w-full bg-[#F8F4EE] shadow-2xl z-55 flex flex-col p-6 overflow-y-auto pointer-events-auto border-r border-[#5A3420]/10"
            >
              {/* Header inside drawer */}
              <div className="flex items-center justify-between border-b border-[#5A3420]/10 pb-5 mb-6">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#5A3420]">BLOOM & STEM</h2>
                  <p className="text-[9px] uppercase tracking-widest text-[#5A3420]/60">Handcrafted floral art</p>
                </div>
                <button
                  id="close-drawer-btn"
                  onClick={() => setIsDrawerOpen(false)}
                  className="p-2 rounded-full hover:bg-[#5A3420]/5 text-[#5A3420]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Items */}
              <nav className="flex-1 space-y-1 pt-4">
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={item.action}
                    className="w-full text-left py-3 px-4 text-[#5A3420]/80 hover:text-[#5A3420] hover:translate-x-1.5 transition-all duration-200 text-xs font-mono uppercase tracking-widest border-b border-[#5A3420]/5"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>

              {/* Drawer Footer socials */}
              <div className="border-t border-[#5A3420]/10 pt-6 mt-6 space-y-4">
                <p className="text-[10px] uppercase tracking-widest text-[#5A3420]/40 text-center font-semibold">
                  SAY HELLO
                </p>
                <div className="flex justify-center space-x-6">
                  <a
                    href="https://www.instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5A3420] hover:text-rose-700 transition-colors"
                  >
                    <Instagram className="w-5 h-5" />
                  </a>
                  <a
                    href="https://www.youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5A3420] hover:text-red-700 transition-colors"
                  >
                    <Youtube className="w-5 h-5" />
                  </a>
                  <a
                    href="https://www.pinterest.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5A3420] hover:text-red-600 transition-colors"
                  >
                    <Compass className="w-5 h-5" />
                  </a>
                  <a
                    href="https://wa.me/xxxxxxxxxxxx"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5A3420] hover:text-emerald-600 transition-colors"
                  >
                    <Phone className="w-5 h-5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
