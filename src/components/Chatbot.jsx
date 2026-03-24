import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! How can I help you skip the queue today?", sender: 'bot' }
  ]);
  const scrollRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // 1. Add User Message
    const userMsg = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // 2. Simple Logic Bot Reply
    setTimeout(() => {
      let botResponse = "I'm still learning! You can ask me about 'Booking', 'Status', or 'Emergency'.";
      
      const lowerInput = input.toLowerCase();
      if (lowerInput.includes('book')) botResponse = "To book a slot, click the 'Book Now' button in your navbar!";
      if (lowerInput.includes('status')) botResponse = "You can check your live position in the 'My Queue' section.";
      if (lowerInput.includes('emergency')) botResponse = "If it's a medical emergency, use the SOS button on your dashboard.";

      setMessages(prev => [...prev, { id: Date.now() + 1, text: botResponse, sender: 'bot' }]);
    }, 800);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[1000]">
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            className="bg-white w-80 md:w-96 h-[500px] rounded-[35px] shadow-2xl border border-slate-100 mb-6 flex flex-col overflow-hidden"
          >
            {/* HEADER */}
            <div className="bg-blue-600 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-xl"><Bot size={20} /></div>
                <div>
                  <p className="font-black text-sm tracking-tight">QuickQ Assistant</p>
                  <p className="text-[10px] opacity-70 font-bold uppercase">Online Now</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="hover:rotate-90 transition-transform bg-white/10 p-2 rounded-full">
                <X size={18} />
              </button>
            </div>

            {/* MESSAGES AREA */}
            <div ref={scrollRef} className="flex-grow p-5 overflow-y-auto bg-slate-50 space-y-4 custom-scrollbar">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-[25px] text-sm font-medium shadow-sm leading-relaxed ${
                    msg.sender === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* INPUT AREA */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything..." 
                className="flex-grow text-sm outline-none px-4 py-3 bg-slate-50 rounded-2xl font-bold text-slate-700 focus:bg-white focus:ring-2 focus:ring-blue-100 transition-all" 
              />
              <button type="submit" className="bg-blue-600 text-white p-3 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                <Send size={18}/>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="bg-blue-600 text-white p-5 rounded-[25px] shadow-2xl hover:scale-105 transition-all active:scale-95 flex items-center gap-3 group"
      >
        <MessageCircle size={28} className="group-hover:rotate-12 transition-transform" />
        
      </button>
    </div>
  );
};

export default Chatbot;