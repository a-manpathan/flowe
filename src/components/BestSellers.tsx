import React from "react";
import { Product } from "../types";
import { motion } from "motion/react";

interface BestSellersProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

export default function BestSellers({ products, onSelectProduct }: BestSellersProps) {
  // Filter bestsellers or just top promotional items
  const bestSellersList = products.filter((p) => p.isBestSeller).slice(0, 4);

  if (bestSellersList.length === 0) return null;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 border-b border-[#5A3420]/5 pb-6">
          <div>
            <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.25em] font-mono block">
              PATRONS' CHOICES
            </span>
            <h2 className="font-sans font-light text-2xl sm:text-3xl text-[#5A3420] tracking-tight mt-2">
              Best Selling <span className="italic font-serif">Products</span>
            </h2>
          </div>
        </div>

        {/* Product Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellersList.map((p, index) => {
            const originalPrice = p.price;
            const discountAmount = p.discount || 0;
            const finalPrice = originalPrice - discountAmount;
            const discountPercent = Math.round((discountAmount / originalPrice) * 100);

            return (
              <motion.div
                key={p.name}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                viewport={{ once: true }}
                onClick={() => onSelectProduct(p)}
                className="group relative flex flex-col justify-between bg-[#F8F4EE]/10 hover:bg-[#F8F4EE]/30 rounded-2xl overflow-hidden cursor-pointer border border-[#5A3420]/5 transition-all duration-300 pointer-events-auto"
              >
                {/* Image Container */}
                <div className="aspect-square relative overflow-hidden bg-[#F8F4EE]/40 border-b border-[#5A3420]/5 select-none">
                  <img
                    src={p.images[0] || "/placeholder.jpg"}
                    alt={p.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Discount percent tag badge - clean minimalist styling */}
                  {discountAmount > 0 && (
                    <span className="absolute top-3 left-3 bg-[#5A3420] text-[#F8F4EE] text-[8px] font-mono tracking-widest font-semibold uppercase py-1 px-2 rounded-full shadow-sm">
                      {discountPercent}% OFF
                    </span>
                  )}
                </div>

                {/* Details Container */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[9px] uppercase font-mono tracking-widest text-[#5A3420]/40 block">
                      {p.category}
                    </span>
                    <h3 className="font-sans font-normal text-sm text-[#5A3420] group-hover:text-[#5A3420]/80 transition-colors line-clamp-2 leading-snug">
                      {p.name}
                    </h3>
                  </div>

                  <div className="flex items-baseline justify-between pt-3 border-t border-[#5A3420]/5">
                    <div className="space-x-1.5 flex items-baseline">
                      <span className="font-serif italic font-medium text-base text-[#5A3420]">
                        ${finalPrice.toFixed(2)}
                      </span>
                      {discountAmount > 0 && (
                        <span className="text-[10px] font-mono text-gray-400 line-through">
                          ${originalPrice.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#5A3420]/80 group-hover:text-[#5A3420] transition-colors flex items-center pr-1">
                      VIEW &rarr;
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
