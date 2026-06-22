import React from "react";
import { CategoryType, TabType } from "../types";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface FeaturedCategoriesProps {
  setTab: (tab: TabType) => void;
  onSelectCategory: (category: CategoryType) => void;
}

export default function FeaturedCategories({ setTab, onSelectCategory }: FeaturedCategoriesProps) {
  const categoriesList = [
    {
      name: "Ready Bouquets" as CategoryType,
      description: "Tied premium bouquets, fully arranged",
      image: "/src/assets/images/category_ready_bouquets_1782140449925.jpg",
      cols: "md:col-span-1"
    },
    {
      name: "DIY Flower Kits" as CategoryType,
      description: "Everything you need to bloom your crafts",
      image: "/src/assets/images/category_diy_kits_1782140465141.jpg",
      cols: "md:col-span-1"
    },
    {
      name: "Pipe Cleaner Supplies" as CategoryType,
      description: "Thick fluffy wire chenille stems & tool bundles",
      image: "/src/assets/images/category_supplies_1782140480237.jpg",
      cols: "md:col-span-1"
    },
    {
      name: "Desk Decor" as CategoryType,
      description: "Charming potted succulents and flower pots",
      image: "/src/assets/images/category_desk_decor_1782140495011.jpg",
      cols: "md:col-span-1"
    }
  ];

  const handleCategoryClick = (categoryName: CategoryType) => {
    onSelectCategory(categoryName);
    setTab("collection");
  };

  return (
    <section className="py-20 bg-white border-t border-b border-[#5A3420]/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-10">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.25em] font-mono block">
            ARTISANAL OFFERINGS
          </span>
          <h2 className="font-sans font-light text-3xl sm:text-4xl text-[#5A3420] tracking-tight mt-2">
            Featured <span className="italic font-serif">Collections</span>
          </h2>
          <div className="h-px w-8 bg-[#5A3420]/15 mx-auto mt-6" />
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border border-[#5A3420]/5 divide-y sm:divide-y-0 sm:divide-x divide-[#5A3420]/5">
          {categoriesList.map((cat, idx) => (
            <div
              key={cat.name}
              onClick={() => handleCategoryClick(cat.name)}
              className="group cursor-pointer bg-white hover:bg-[#F8F4EE]/30 p-8 transition-colors duration-300 flex flex-col justify-between min-h-[340px] pointer-events-auto"
            >
              {/* Category Counter Indicator */}
              <div className="space-y-4">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#5A3420]/40 group-hover:text-[#5A3420] block transition-colors duration-300">
                  COLLECTION 0{idx + 1}
                </span>

                <div className="aspect-square w-full rounded-2xl overflow-hidden bg-gray-50 border border-[#5A3420]/5 mb-4 select-none">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <h3 className="font-sans text-lg font-light text-[#5A3420]">
                  {cat.name}
                </h3>
                <p className="text-[#5A3420]/60 text-xs leading-relaxed font-sans max-w-[200px]">
                  {cat.description}
                </p>
              </div>

              {/* Minimalist text button link */}
              <div className="pt-6">
                <span className="inline-flex items-center text-[10px] uppercase font-semibold tracking-widest text-[#5A3420]/80 group-hover:text-[#5A3420] transition-colors">
                  EXPLORE COLLECT &rarr;
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
