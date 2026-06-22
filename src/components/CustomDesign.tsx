import React, { useState } from "react";
import { dbService } from "../dbService";
import { CustomRequest } from "../types";
import { Upload, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function CustomDesign() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [budget, setBudget] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [description, setDescription] = useState("");
  const [referenceImages, setReferenceImages] = useState<string[]>([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // File uploader reader
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: any) => {
      // Check file size limit (keep it under 1MB for smooth DB storage)
      if (file.size > 1.2 * 1024 * 1024) {
        alert(`File ${file.name} exceeds 1MB limit for quick cloud requests. Please select a smaller photo.`);
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setReferenceImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (indexToRemove: number) => {
    setReferenceImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Drag and drop event handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      Array.from(e.dataTransfer.files).forEach((file: any) => {
        if (file.size > 1.2 * 1024 * 1024) {
          alert(`File ${file.name} is too large. Please keep images below 1MB.`);
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === "string") {
            setReferenceImages((prev) => [...prev, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone || !email || !budget || !deliveryDate || !description) {
      alert("Please fill in all details.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: Omit<CustomRequest, "id"> = {
        fullName,
        phone,
        email,
        budget,
        deliveryDate,
        description,
        referenceImages,
        status: "Pending"
      };

      await dbService.addCustomRequest(payload);
      setSubmitSuccess(true);
      
      // Reset form fields
      setFullName("");
      setPhone("");
      setEmail("");
      setBudget("");
      setDeliveryDate("");
      setDescription("");
      setReferenceImages([]);
    } catch (error) {
      console.error("Error submitting custom request:", error);
      alert("Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-20 bg-white min-h-screen text-[#5A3420]">
      <div className="max-w-4xl mx-auto px-6 sm:px-10">
        
        {/* Page Head info */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-[#5A3420]/50 text-[10px] uppercase tracking-[0.25em] font-mono block">
            BESPOKE WORKSHOP
          </span>
          <h1 className="font-sans font-light text-2xl sm:text-3xl text-[#5A3420] tracking-tight mt-2">
            Consult Our <span className="italic font-serif">Florists</span>
          </h1>
          <div className="h-px w-8 bg-[#5A3420]/15 mx-auto mt-6" />
        </div>

        {submitSuccess ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl border border-[#5A3420]/10 p-8 sm:p-12 text-center space-y-6"
          >
            <div className="mx-auto w-12 h-12 bg-[#5A3420]/5 rounded-full flex items-center justify-center text-[#5A3420]/80">
              <Check className="w-5 h-5 stroke-1.5" />
            </div>
            <h2 className="font-serif text-2xl font-light text-[#5A3420]">Request Received Successfully</h2>
            <p className="text-[#5A3420]/75 text-xs sm:text-sm leading-relaxed max-w-lg mx-auto font-sans">
              Your flower concept has been shared with Sarah and our artisan makers. We will review your reference layouts and generate an elegant design quotation response in your mailbox <strong>within 24 hours</strong>.
            </p>
            <div className="pt-4">
              <button
                onClick={() => setSubmitSuccess(false)}
                className="bg-[#5A3420] text-[#F8F4EE] px-8 py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:opacity-90 transition-opacity cursor-pointer"
              >
                Submit Another Request
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="bg-white rounded-2xl p-0 flex flex-col md:grid md:grid-cols-12 gap-12 items-start">
            
            {/* Left Hand: Descriptive Details info columns */}
            <div className="md:col-span-4 space-y-6 text-[#5A3420]">
              <div className="space-y-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#5A3420]/40 font-bold block">CONCEPT DESIGNS</span>
                <h2 className="font-serif italic text-xl font-normal leading-snug">Have a unique flower vision?</h2>
                <p className="text-xs text-[#5A3420]/75 leading-relaxed font-sans">
                  Whether it is a custom wedding bouquet, miniature potted models representing natural states, or corporate gift bundles, we will mold your vision to life!
                </p>
              </div>

              <div className="space-y-4 pt-6 border-t border-[#5A3420]/5 text-xs text-[#5A3420]/80">
                <div className="flex items-start space-x-3">
                  <div className="text-[10px] p-1.5 bg-[#5A3420]/5 text-[#5A3420] rounded-sm font-mono font-bold leading-none">01</div>
                  <p className="flex-1 text-xs">
                    <strong>Flexible Budgets:</strong> Tell us your cost cap, and we will formulate options—like choosing simpler flower clusters or denser florist paper wrapping.
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="text-[10px] p-1.5 bg-[#5A3420]/5 text-[#5A3420] rounded-sm font-mono font-bold leading-none">02</div>
                  <p className="flex-1 text-xs">
                    <strong>Express Schedule:</strong> Need items under 5 days? Mark the target calendar, and our florists will prioritize your batch.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Hand: Main Form */}
            <form onSubmit={handleSubmit} className="md:col-span-8 space-y-6 w-full border border-[#5A3420]/5 rounded-2xl p-8">
              
              {/* Contact info Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g., Sarah Jenkins"
                    className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="E.g., +63 912 345 6789"
                    className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                />
              </div>

              {/* Budget & delivery row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Estimated Budget (USD)</label>
                  <input
                    type="text"
                    required
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="E.g., $30 - $50"
                    className="w-full bg-transparent border-b border-[#5A3420]/15 py-2.5 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Required Delivery Date</label>
                  <input
                    type="date"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full bg-transparent border-b border-[#5A3420]/15 py-2 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] placeholder-[#5A3420]/30 font-sans"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Describe your flower vision</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell us what you have in mind! (e.g. 'I want a bridal layout arrangement...')"
                  rows={3}
                  className="w-full bg-transparent border-b border-[#5A3420]/15 py-2 text-xs focus:outline-none focus:border-[#5A3420] text-[#5A3420] resize-none leading-relaxed placeholder-[#5A3420]/30 font-sans"
                />
              </div>

              {/* File Drag and Drop */}
              <div className="space-y-2">
                <label className="block text-[10px] font-bold uppercase tracking-widest text-[#5A3420]/60">Reference sketches or inspirations (Optional)</label>
                
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border border-dashed rounded-xl p-6 text-center transition-all ${
                    dragActive 
                      ? "border-[#5A3420] bg-[#5A3420]/5" 
                      : "border-[#5A3420]/15 hover:border-[#5A3420]/30 bg-transparent"
                  }`}
                >
                  <input
                    type="file"
                    id="reference-uploads"
                    multiple
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden animate-none"
                  />
                  <label htmlFor="reference-uploads" className="cursor-pointer space-y-2 block select-none">
                    <Upload className="w-5 h-5 text-[#5A3420]/45 mx-auto" />
                    <p className="text-xs text-[#5A3420]/80">
                      Drag & Drop your designs, or <span className="text-[#5A3420] font-bold decoration-solid underline">browse files</span>
                    </p>
                    <p className="text-[9px] text-[#5A3420]/40 uppercase tracking-wider">Supported format: Image files under 1.2MB.</p>
                  </label>
                </div>

                {/* Attached Image Previews list */}
                {referenceImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-4 mt-4 bg-[#F8F4EE]/20 p-4 rounded-xl border border-[#5A3420]/5">
                    <AnimatePresence>
                      {referenceImages.map((srcUrl, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="relative aspect-square rounded-lg overflow-hidden border border-[#5A3420]/15 bg-white select-none"
                        >
                          <img src={srcUrl} alt={`Attached ${i}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="absolute top-1 right-1 bg-[#5A3420] text-white rounded-full p-1 shadow cursor-pointer hover:opacity-80"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Submit panel */}
              <div className="pt-4 border-t border-[#5A3420]/5 flex justify-end">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#5A3420] text-[#F8F4EE] px-8 py-4 rounded-full text-[10px] font-semibold tracking-widest uppercase hover:opacity-90 cursor-pointer transition-opacity disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting Inquiry..." : "Submit Inquiry \u2192"}
                </button>
              </div>

            </form>

          </div>
        )}

      </div>
    </div>
  );
}
