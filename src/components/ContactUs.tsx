import React from "react";
import { Mail, Phone, MapPin, Instagram, Youtube, Compass } from "lucide-react";

export default function ContactUs() {
  return (
    <div className="py-20 bg-white min-h-screen text-[#5A3420]">
      <div className="max-w-4xl mx-auto px-6 sm:px-10">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-16">
          <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.25em] font-mono block">
            GET IN TOUCH
          </span>
          <h1 className="font-sans font-light text-2xl sm:text-3xl text-[#5A3420] tracking-tight">
            Connect With Our <span className="italic font-serif">Boutique</span>
          </h1>
          <div className="h-px w-8 bg-[#5A3420]/15 mx-auto mt-6" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          
          {/* Contact Details Card */}
          <div className="md:col-span-5 bg-[#F8F4EE]/10 rounded-2xl p-8 border border-[#5A3420]/5 space-y-8">
            <h3 className="font-serif italic font-normal text-xl text-[#5A3420]">Florist Greenhouse</h3>
            
            <div className="space-y-6 text-xs sm:text-sm font-sans text-[#5A3420]/80">
              <div className="flex items-start space-x-3.5">
                <MapPin className="w-4 h-4 text-[#5A3420]/50 mt-0.5" />
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#5A3420]/45">Artisan Studio</p>
                  <p className="text-[#5A3420] mt-0.5">14 Florist Lane, Quezon City, Metro Manila, Philippines</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <Phone className="w-4 h-4 text-[#5A3420]/50 mt-0.5" />
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#5A3420]/45">WhatsApp Hotline</p>
                  <p className="text-[#5A3420] mt-0.5">+63 912 345 6789</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <Mail className="w-4 h-4 text-[#5A3420]/50 mt-0.5" />
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#5A3420]/45">E-mail Inquiries</p>
                  <p className="text-[#5A3420] mt-0.5">hello@bloomandstem.com</p>
                </div>
              </div>
            </div>

            <div className="border-t border-[#5A3420]/5 pt-6 space-y-3">
              <p className="text-[9px] font-bold uppercase tracking-widest text-[#5A3420]/40 font-mono">Socialize With Us</p>
              <div className="flex space-x-4">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-[#5A3420]/60 hover:text-[#5A3420] transition-colors">
                  <Instagram className="w-4 h-4 stroke-1.5" />
                </a>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" className="text-[#5A3420]/60 hover:text-[#5A3420] transition-colors">
                  <Youtube className="w-4 h-4 stroke-1.5" />
                </a>
                <a href="https://pinterest.com" target="_blank" rel="noreferrer" className="text-[#5A3420]/60 hover:text-[#5A3420] transition-colors">
                  <Compass className="w-4 h-4 stroke-1.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Quick Inquiry Form */}
          <div className="md:col-span-7 bg-white rounded-2xl p-8 border border-[#5A3420]/5 shadow-sm">
            <h3 className="font-serif italic font-normal text-xl text-[#5A3420] mb-6">Send a Friendly Note</h3>
            <form onSubmit={(e) => { e.preventDefault(); alert("Note submitted! Thank you."); }} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Your Email</label>
                  <input
                    type="email"
                    required
                    placeholder="yourname@gmail.com"
                    className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Your Message</label>
                <textarea
                  required
                  placeholder="What is on your mind?"
                  rows={4}
                  className="w-full bg-transparent border-b border-[#5A3420]/15 py-2 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] resize-none leading-relaxed placeholder-[#5A3420]/30 font-sans"
                />
              </div>
              <button
                type="submit"
                className="bg-[#5A3420] text-[#F8F4EE] hover:opacity-90 px-8 py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase shadow transition-all cursor-pointer block"
              >
                Send Letter &rarr;
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
