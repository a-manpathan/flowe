import React, { useState, useEffect } from "react";
import { Star, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { dbService } from "../dbService";
import { Review } from "../types";
import { motion, AnimatePresence } from "motion/react";

const INITIAL_REVIEWS: Review[] = [
  {
    customerName: "Amelia Chen",
    rating: 5,
    comment: "I was super skeptical about 'pipe cleaner' flowers but they are gorgeous! They look so incredibly fluffy and premium. Safe packaging and they look perfect on my work desk!",
    productId: "ready-bouquet-rose-lavender"
  },
  {
    customerName: "George Higgins",
    rating: 5,
    comment: "The DIY tulip kit is brilliant! The instructions are so easy to follow and the chenille is amazingly dense and soft. My daughter and I spent hours crafting ours. 10/10 recommended!",
    productId: "diy-kit-tulip"
  },
  {
    customerName: "Maria Santos",
    rating: 5,
    comment: "This small business is magic. I submitted a custom request for a lavender flower desk arrangement for an anniversary, and Sarah drafted a design that was spot-on. Delivered right on schedule, stunning work!",
    productId: "custom-potted-lavender"
  }
];

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [addSuccess, setAddSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // If we have any added reviews in localStorage/db, merge them
    const fetchCustomReviews = async () => {
      try {
        const dbReviews = await dbService.getReviews("storewide");
        if (dbReviews && dbReviews.length > 0) {
          setReviews([...INITIAL_REVIEWS, ...dbReviews]);
        }
      } catch (e) {
        // ignore
      }
    };
    fetchCustomReviews();
  }, []);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setIsSubmitting(true);
    try {
      const payload: Omit<Review, "id"> = {
        productId: "storewide",
        customerName: name.trim(),
        rating,
        comment: comment.trim()
      };

      const newRev = await dbService.addReview(payload);
      setReviews((prev) => [...prev, newRev]);
      setAddSuccess(true);
      setName("");
      setComment("");
      setRating(5);
      
      // Auto close success notify
      setTimeout(() => {
        setAddSuccess(false);
        setShowAddForm(false);
      }, 3000);
    } catch (e: any) {
      console.error(e);
      alert("Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentReview = reviews[currentIndex];

  if (!currentReview) return null;

  return (
    <section className="py-20 bg-white border-t border-b border-[#5A3420]/5 overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 sm:px-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.25em] font-mono block">
            PATRON VOICES
          </span>
          <h2 className="font-sans font-light text-2xl sm:text-3xl text-[#5A3420] tracking-tight mt-2">
            Loved By <span className="italic font-serif">Crafters</span>
          </h2>
          <div className="h-px w-8 bg-[#5A3420]/15 mx-auto mt-6" />
        </div>

        {/* Swipe Carousel */}
        <div className="relative bg-[#F8F4EE]/10 rounded-2xl p-8 sm:p-12 border border-[#5A3420]/5 min-h-[220px] flex flex-col justify-between">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="space-y-5"
            >
              <div className="flex items-center space-x-1 text-[#5A3420]/80">
                {Array.from({ length: currentReview.rating }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>

              <p className="text-base sm:text-lg text-[#5A3420]/90 font-serif leading-relaxed italic">
                "{currentReview.comment}"
              </p>

              <div>
                <h4 className="font-sans text-xs uppercase tracking-wider text-[#5A3420] font-semibold">
                  {currentReview.customerName}
                </h4>
                <p className="text-[9px] uppercase font-mono text-[#5A3420]/45 mt-0.5">Verified Patron</p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controls */}
          <div className="flex justify-between items-center mt-10 pt-6 border-t border-[#5A3420]/5">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="text-[10px] uppercase tracking-widest text-[#5A3420] font-bold decoration-solid underline hover:opacity-80 transition-all cursor-pointer"
            >
              Share Review
            </button>
            <div className="flex space-x-2">
              <button
                id="testimonial-prev-btn"
                onClick={handlePrev}
                className="p-2 border border-[#5A3420]/10 rounded-full hover:bg-[#5A3420]/5 text-[#5A3420] transition-colors cursor-pointer"
                aria-label="Previous review"
              >
                <ChevronLeft className="w-3.5 h-3.5 stroke-1.5" />
              </button>
              <button
                id="testimonial-next-btn"
                onClick={handleNext}
                className="p-2 border border-[#5A3420]/10 rounded-full hover:bg-[#5A3420]/5 text-[#5A3420] transition-colors cursor-pointer"
                aria-label="Next review"
              >
                <ChevronRight className="w-3.5 h-3.5 stroke-1.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Share Review form dropdown box */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mt-6 bg-white border border-[#5A3420]/10 rounded-2xl p-6"
            >
              {addSuccess ? (
                <div className="text-center py-4 space-y-2">
                  <div className="w-10 h-10 bg-[#5A3420]/5 text-[#5A3420] rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-4 h-4" />
                  </div>
                  <h3 className="font-serif italic text-[#5A3420] text-lg">Thank You!</h3>
                  <p className="text-[10px] uppercase font-mono text-gray-400">Your feedback inspires our flower crafts.</p>
                </div>
              ) : (
                <form onSubmit={handleAddReview} className="space-y-5">
                  <div className="border-b border-[#5A3420]/5 pb-3">
                    <span className="text-[9px] tracking-widest uppercase font-mono text-gray-400">patron experience</span>
                    <h3 className="font-serif italic text-lg text-[#5A3420] font-normal leading-none mt-1">Leave a Review</h3>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Your Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="E.g., Clara Oswald"
                        className="w-full bg-transparent border-b border-[#5A3420]/15 py-2 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Rating Score</label>
                      <div className="flex items-center space-x-1.5 h-10">
                        {[1, 2, 3, 4, 5].map((stars) => (
                          <button
                            key={stars}
                            type="button"
                            onClick={() => setRating(stars)}
                            className="text-[#5A3420] cursor-pointer"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                stars <= rating ? "fill-[#5A3420] text-[#5A3420]" : "text-gray-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Your Review comment</label>
                    <textarea
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="What did you love about our blooms or kits?"
                      rows={3}
                      className="w-full bg-transparent border-b border-[#5A3420]/15 py-2 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] resize-none leading-relaxed placeholder-[#5A3420]/30 font-sans"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-3 border-t border-gray-50">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-4 py-2.5 text-[10px] tracking-widest uppercase font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-[#5A3420] text-[#F8F4EE] hover:opacity-90 px-6 py-2.5 rounded-full font-bold text-[10px] tracking-widest uppercase shadow-sm transition-opacity cursor-pointer disabled:opacity-50"
                    >
                      {isSubmitting ? "Posting..." : "Post Review"}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
