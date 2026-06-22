import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import FeaturedCategories from "./components/FeaturedCategories";
import BestSellers from "./components/BestSellers";
import CustomDesign from "./components/CustomDesign";
import Reviews from "./components/Reviews";
import Newsletter from "./components/Newsletter";
import ProductCatalog from "./components/ProductCatalog";
import ProductDetail from "./components/ProductDetail";
import AdminDashboard from "./components/AdminDashboard";
import AiAdvisor from "./components/AiAdvisor";
import AboutUs from "./components/AboutUs";
import ContactUs from "./components/ContactUs";
import Footer from "./components/Footer";
import { dbService } from "./dbService";
import { Product, TabType, CategoryType } from "./types";
import { Phone, MessageCircle } from "lucide-react";
import { SAMPLE_PRODUCTS } from "./seedData";

export default function App() {
  const [currentTab, setTab] = useState<TabType>("home");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);

  // Seed on App Mount and fetch Firestore records
  useEffect(() => {
    const initApp = async () => {
      try {
        await dbService.seedDatabase();
        const items = await dbService.getProducts();
        if (items && items.length > 0) {
          setProducts(items);
        }
      } catch (err) {
        console.warn("Could not load database records dynamically. Using local fallback.", err);
      }
    };
    initApp();
  }, []);

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setTab("product");
  };

  const handleFilterCategory = (category: CategoryType) => {
    setSelectedCategory(category);
    setTab("collection");
  };

  const refreshProductsList = async () => {
    try {
      const items = await dbService.getProducts();
      if (items && items.length > 0) {
        setProducts(items);
      }
    } catch (e) {
      console.warn("Could not refetch products", e);
    }
  };

  // Precomposed WhatsApp Shop hotline link
  const fbWhatsappUrl = "https://wa.me/+919503229108?text=Hello%21%20I%20am%20interested%20in%20your%20handmade%20flowers%20and%20floral%20designs.%20🌸";

  return (
    <div className="bg-[#F8F4EE] min-h-screen flex flex-col font-sans antialiased text-[#5A3420] selection:bg-[#5A3420]/10 selection:text-[#5A3420]">
      
      {/* Dynamic Header Component */}
      <Header
        currentTab={currentTab}
        setTab={(tab) => {
          setTab(tab);
          setSelectedProduct(null);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        searchQuery={searchQuery}
        setSearchQuery={(query) => {
          setSearchQuery(query);
          if (query.trim() && currentTab !== "collection") {
            setTab("collection");
          }
        }}
        onFilterCategory={handleFilterCategory}
        openAdvisor={() => setIsAdvisorOpen(true)}
      />

      {/* Main Sections Body Router wrapper */}
      <main className="flex-grow">
        {currentTab === "home" && (
          <div className="animate-fade-in">
            {/* 1. Hero Block */}
            <Hero setTab={setTab} />

            {/* 2. Featured Grid Categories */}
            <FeaturedCategories 
              setTab={setTab} 
              onSelectCategory={handleFilterCategory} 
            />

            {/* 3. BestSellers Row */}
            <BestSellers 
              products={products} 
              onSelectProduct={handleSelectProduct} 
            />

            {/* 4. Large Custom Concept callout block */}
            <section className="py-20 bg-[#5A3420]/5 border-t border-b border-[#5A3420]/10 select-none">
              <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#5A3420]/60">CONCIERGE DESIGN IDEAS</span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#5A3420]">Have a unique flower design in mind?</h2>
                <p className="text-sm text-[#5A3420]/75 max-w-lg mx-auto leading-relaxed">
                  Discuss with our design florists to mold a completely bespoke bouquet or potted arrangement tailored specifically to your home styling.
                </p>
                <div className="pt-2">
                  <button
                    id="cta-custom-request-btn"
                    onClick={() => {
                      setTab("custom-request");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="bg-[#5A3420] text-[#F8F4EE] hover:bg-[#5A3420]/95 px-8 py-3.5 rounded-full font-bold text-sm tracking-wide shadow transition-all"
                  >
                    Request Custom Design
                  </button>
                </div>
              </div>
            </section>

            {/* 5. Loved by patrons carousel reviews */}
            <Reviews />

            {/* 6. Mail Newsletter signup */}
            <Newsletter />
          </div>
        )}

        {currentTab === "collection" && (
          <ProductCatalog
            products={products}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onSelectProduct={handleSelectProduct}
            setTab={setTab}
          />
        )}

        {currentTab === "product" && selectedProduct && (
          <ProductDetail
            product={selectedProduct}
            onBack={() => {
              setTab("collection");
              setSelectedProduct(null);
            }}
            allProducts={products}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentTab === "custom-request" && (
          <CustomDesign />
        )}

        {currentTab === "admin" && (
          <AdminDashboard 
            products={products} 
            refreshProducts={refreshProductsList} 
          />
        )}

        {currentTab === "about-us" && (
          <AboutUs />
        )}

        {currentTab === "contact-us" && (
          <ContactUs />
        )}
      </main>

      {/* Footer Component */}
      <Footer setTab={(tab) => {
        setTab(tab);
        setSelectedProduct(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }} />

      {/* Floating AI Agent Advisor chat drawer */}
      <AiAdvisor 
        isOpen={isAdvisorOpen} 
        onClose={() => setIsAdvisorOpen(false)} 
      />

      {/* Absolute floating WhatsApp Inquiry button */}
      <a
        href={fbWhatsappUrl}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 left-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full p-4 shadow-2xl transition-all hover:scale-105 active:scale-95 flex items-center justify-center pointer-events-auto"
        title="Inquire on WhatsApp"
      >
        <Phone className="w-6 h-6" />
      </a>

    </div>
  );
}
