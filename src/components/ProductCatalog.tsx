import React, { useState, useMemo } from "react";
import { Product, CategoryType, TabType } from "../types";
import { SlidersHorizontal, ArrowUpDown, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProductCatalogProps {
  products: Product[];
  selectedCategory: CategoryType;
  setSelectedCategory: (cat: CategoryType) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectProduct: (product: Product) => void;
  setTab: (tab: TabType) => void;
}

type SortType = "best" | "low-high" | "high-low" | "newest";

export default function ProductCatalog({
  products,
  selectedCategory,
  setSelectedCategory,
  searchQuery,
  setSearchQuery,
  onSelectProduct,
  setTab
}: ProductCatalogProps) {
  const [maxPrice, setMaxPrice] = useState<number>(50);
  const [sortBy, setSortBy] = useState<SortType>("best");
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);

  const categories: CategoryType[] = ["All", "Ready Bouquets", "DIY Flower Kits", "Pipe Cleaner Supplies", "Desk Decor"];

  // Filter and sort products reactively
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // 1. Search Query filter
    if (searchQuery.trim()) {
      const queryStr = searchQuery.toLowerCase();
      result = result.filter(
        (p) => 
          p.name.toLowerCase().includes(queryStr) || 
          p.description.toLowerCase().includes(queryStr)
      );
    }

    // 2. Category Filter
    if (selectedCategory !== "All") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // 3. Price Filter
    result = result.filter((p) => {
      const finalPrice = p.price - (p.discount || 0);
      return finalPrice <= maxPrice;
    });

    // 4. Availability Filter
    if (onlyInStock) {
      result = result.filter((p) => p.stock && p.stock > 0);
    }

    // 5. Dynamic Sorting
    if (sortBy === "low-high") {
      result.sort((a, b) => {
        const pA = a.price - (a.discount || 0);
        const pB = b.price - (b.discount || 0);
        return pA - pB;
      });
    } else if (sortBy === "high-low") {
      result.sort((a, b) => {
        const pA = a.price - (a.discount || 0);
        const pB = b.price - (b.discount || 0);
        return pB - pA;
      });
    } else if (sortBy === "newest") {
      result.sort((a, b) => {
        const idB = b.id || "";
        const idA = a.id || "";
        return idB.localeCompare(idA);
      });
    } else {
      // Default: best seller / custom priority
      result.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
    }

    return result;
  }, [products, searchQuery, selectedCategory, maxPrice, onlyInStock, sortBy]);

  return (
    <div className="py-12 bg-[#F8F4EE]/30 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        
        {/* Banner Section Info */}
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#5A3420]/10 pb-8 mb-10 gap-6">
          <div>
            <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.2em] font-mono block">
              COLLECTION DIRECTORY / {selectedCategory.toUpperCase()}
            </span>
            <h1 className="font-sans font-light text-3xl sm:text-4xl text-[#5A3420] mt-2">
              {selectedCategory === "All" ? "Shop The Store" : selectedCategory}
            </h1>
            <p className="text-[#5A3420]/50 text-[10px] font-mono uppercase tracking-widest mt-1">
              {filteredProducts.length} premium unique compositions ready to bloom
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              className={`px-4 py-2.5 rounded-full border text-[10px] font-semibold tracking-widest uppercase flex items-center space-x-1.5 transition-all ${
                showFiltersPanel || onlyInStock || maxPrice < 50
                  ? "bg-[#5A3420] border-[#5A3420] text-[#F8F4EE]"
                  : "bg-white border-[#5A3420]/10 text-[#5A3420] hover:bg-[#5A3420]/5"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters {maxPrice < 50 || onlyInStock ? "• Custom" : ""}</span>
            </button>

            {/* Sort Dropdown select */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortType)}
                className="bg-white border border-[#5A3420]/10 text-[#5A3420] rounded-full px-5 py-2.5 text-[10px] font-semibold tracking-widest uppercase focus:outline-none focus:border-[#5A3420] appearance-none pr-8 cursor-pointer"
              >
                <option value="best">Best Selling</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
                <option value="newest">Newest Blooms</option>
              </select>
              <ArrowUpDown className="w-3 h-3 absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5A3420]/50 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Dynamic Filters panel drawer dropdown */}
        <AnimatePresence>
          {showFiltersPanel && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-white rounded-2xl p-6 border border-[#5A3420]/5 mb-8 max-w-4xl"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-[#5A3420]">
                {/* Max Price filter range slider */}
                <div className="space-y-3">
                  <h3 className="font-sans text-[11px] uppercase tracking-widest text-[#5A3420]/50 font-bold">Price Limit</h3>
                  <div className="space-y-1">
                    <input
                      type="range"
                      min="5"
                      max="50"
                      step="2"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full h-1 bg-[#F8F4EE] rounded-lg appearance-none cursor-pointer accent-[#5A3420]"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-gray-400">
                      <span>$5.00</span>
                      <span className="text-[#5A3420] font-bold">Under ${maxPrice.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Stock availability */}
                <div className="space-y-3">
                  <h3 className="font-sans text-[11px] uppercase tracking-widest text-[#5A3420]/50 font-bold">Availability</h3>
                  <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={onlyInStock}
                      onChange={(e) => setOnlyInStock(e.target.checked)}
                      className="rounded border-[#5A3420]/20 text-[#5A3420] focus:ring-0 accent-[#5A3420] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-xs text-[#5A3420]/75">Only show items in stock</span>
                  </label>
                </div>

                {/* Clear all filters */}
                <div className="flex items-end justify-start md:justify-end">
                  <button
                    onClick={() => {
                      setMaxPrice(50);
                      setOnlyInStock(false);
                      setSelectedCategory("All");
                      setSearchQuery("");
                    }}
                    className="text-[10px] uppercase tracking-wider text-[#5A3420] bg-[#F8F4EE] border border-[#5A3420]/5 px-4 py-2.5 rounded-full font-bold hover:bg-[#5A3420]/5 transition-colors flex items-center space-x-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset Filters</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category horizontal pills selection */}
        <div className="flex space-x-2 overflow-x-auto pb-6 mb-8 scrollbar-none select-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-5 py-2.5 text-[10px] font-semibold tracking-widest uppercase whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                selectedCategory === cat
                  ? "bg-[#5A3420] text-[#F8F4EE] border-[#5A3420]"
                  : "bg-white border-[#5A3420]/5 text-[#5A3420]/80 hover:bg-[#5A3420]/5"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Catalog Query Grid */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 space-y-4">
            <div className="text-4xl">🥀</div>
            <h2 className="font-sans font-light text-xl text-[#5A3420]">No Flower Products Found</h2>
            <p className="text-[#5A3420]/60 text-xs max-w-sm mx-auto leading-relaxed font-sans">
              We couldn't find any items matching your filters or search of "<strong>{searchQuery}</strong>". Reset your criteria to explore more pipe-cleaner crafts!
            </p>
            <button
              onClick={() => {
                setMaxPrice(50);
                setSelectedCategory("All");
                setOnlyInStock(false);
                setSearchQuery("");
              }}
              className="bg-[#5A3420] text-[#F8F4EE] py-3 px-6 rounded-full text-[10px] tracking-widest uppercase font-bold"
            >
              Clear Current Filter Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((p, index) => {
              const originalPrice = p.price;
              const discountAmount = p.discount || 0;
              const finalPrice = originalPrice - discountAmount;

              return (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04, duration: 0.3 }}
                  onClick={() => onSelectProduct(p)}
                  className="group relative bg-white border border-[#5A3420]/5 rounded-2xl overflow-hidden cursor-pointer hover:bg-[#F8F4EE]/10 transition-all duration-300 flex flex-col pointer-events-auto"
                >
                  {/* Photo Container */}
                  <div className="aspect-square w-full bg-[#F8F4EE]/10 overflow-hidden relative border-b border-[#5A3420]/5 select-none">
                    <img
                      src={p.images[0] || "/placeholder.jpg"}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Tags */}
                    {p.isBestSeller && (
                      <span className="absolute top-3 left-3 bg-[#5A3420] text-[#F8F4EE] text-[8px] font-mono tracking-widest font-bold uppercase px-2 py-1 rounded-full shadow-sm">
                        Best Seller
                      </span>
                    )}

                    {discountAmount > 0 && (
                      <span className="absolute top-3 right-3 bg-red-800 text-white text-[8px] font-mono tracking-widest font-bold uppercase px-2 py-1 rounded-full shadow-sm">
                        Sale
                      </span>
                    )}
                  </div>

                  {/* Body Info */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <span className="text-[9px] text-[#5A3420]/40 font-mono uppercase tracking-[0.15em] block">
                        {p.category}
                      </span>
                      <h3 className="font-sans font-normal text-[#5A3420] text-sm group-hover:text-[#5A3420]/80 transition-colors line-clamp-1 leading-snug">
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
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#5A3420]/80 group-hover:text-[#5A3420] transition-colors">
                        VIEW &rarr;
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
