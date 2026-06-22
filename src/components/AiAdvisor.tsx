import React, { useState, useRef, useEffect } from "react";
import { X, Send, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  role: "user" | "model";
  text: string;
}

interface AiAdvisorProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AiAdvisor({ isOpen, onClose }: AiAdvisorProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "Hello! I am Flora, your custom flower guide. 🌸 I can help you learn how to craft beautiful blooms using pipe cleaners (chenille stems), or choose the perfect DIY kit. What would you like to build today?"
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    "How to bend a daisy petal?",
    "How do I craft a rose?",
    "What comes in DIY Kits?",
    "Tips for beginners"
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    const userMsg: Message = { role: "user", text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInputVal("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          chatHistory: messages
        })
      });

      if (!res.ok) throw new Error("API route error");
      const data = await res.json();
      
      setMessages((prev) => [
        ...prev,
        { role: "model", text: data.text || "I was unable to formulate a response. Please ask me about flower bending!" }
      ]);
    } catch (e: any) {
      console.error("Failed to connect to Gemma/Gemini advisor endpoint", e);
      // Friendly mockup response in case API key is missing (graceful degradation)
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "I am having a slight server connection glitch! But here is a quick tip: When crafting flowers with pipe cleaners, always use two-ply stems for extra fluffiness and bend a tiny 5mm footer on floral tape to keep wraps from sliding off!"
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 15, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.98 }}
          className="fixed bottom-6 right-6 w-80 sm:w-96 h-[500px] bg-white rounded-2xl border border-[#5A3420]/15 shadow-xl z-50 flex flex-col overflow-hidden pointer-events-auto"
        >
          {/* Header Panel */}
          <div className="bg-[#F8F4EE] border-b border-[#5A3420]/10 text-[#5A3420] py-4 px-5 flex items-center justify-between select-none">
            <div className="flex items-center space-x-3">
              <span className="text-base">🌸</span>
              <div>
                <h3 className="font-sans font-bold text-xs uppercase tracking-widest text-[#5A3420]">FLORA ADVISOR</h3>
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#5A3420]/60 mt-0.5">
                  Artisan Floral Guide
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-[#5A3420]/65 hover:text-[#5A3420] hover:bg-[#5A3420]/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-[#5A3420]" />
            </button>
          </div>

          {/* Messages Area */}
          <div 
            ref={scrollRef}
            className="flex-1 p-4 overflow-y-auto space-y-4 bg-white/50"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed font-sans ${
                    msg.role === "user"
                      ? "bg-[#5A3420] text-[#F8F4EE]"
                      : "bg-[#F8F4EE]/40 text-[#5A3420] border border-[#5A3420]/5"
                  }`}
                >
                  <p>{msg.text}</p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-[#F8F4EE]/20 rounded-2xl px-4 py-3 border border-[#5A3420]/5 flex items-center space-x-2 font-sans">
                  <Loader2 className="w-3.5 h-3.5 text-[#5A3420]/75 animate-spin" />
                  <span className="text-[11px] text-[#5A3420]/60">Flora is bending stems...</span>
                </div>
              </div>
            )}
          </div>

          {/* Suggestions footer */}
          {messages.length < 3 && !isLoading && (
            <div className="px-4 py-2 bg-[#F8F4EE]/10 border-t border-[#5A3420]/5 flex flex-wrap gap-2 justify-start font-sans select-none">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleSendMessage(q)}
                  className="bg-white hover:bg-gray-50 border border-[#5A3420]/10 text-[#5A3420]/70 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Prompt Entry Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputVal);
            }}
            className="p-3 border-t border-[#5A3420]/10 bg-white flex items-center space-x-2 font-sans"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask how to craft daisy petals..."
              className="flex-1 bg-[#F8F4EE]/20 border border-[#5A3420]/10 rounded-full py-2.5 px-4 text-xs text-[#5A3420] focus:outline-none focus:border-[#5A3420]"
            />
            <button
              type="submit"
              disabled={isLoading || !inputVal.trim()}
              className="bg-[#5A3420] text-white p-2.5 rounded-full shadow-sm hover:opacity-90 transition-opacity disabled:opacity-30 cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
