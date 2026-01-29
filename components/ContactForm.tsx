
import React, { useState, useMemo } from 'react';
import { storageService } from '../services/storageService';
import { analyzeFeedback } from '../services/geminiService';
import { Submission } from '../types';

interface ContactFormProps {
  onAdminClick: () => void;
}

const STORE_SECTIONS = [
  {
    id: "digital",
    title: "Simple Digital Designs",
    price: 2.99,
    priceLabel: "2.99 SAR",
    description: "Modern, clean, and ready to share.",
    items: [
      { id: "digit-1", img: "Simple Handmade Card.png", label: "Will You Bee Mine?" },
      { id: "digit-2", img: "input_file_1.png", label: "Uno Reverse Love" },
      { id: "digit-3", img: "input_file_2.png", label: "Cozy Cats" },
      { id: "digit-4", img: "input_file_3.png", label: "Hand Heart Stars" },
      { id: "digit-5", img: "input_file_4.png", label: "Cinnamoroll" },
      { id: "digit-6", img: "input_file_5.png", label: "Alien Stars" },
      { id: "digit-7", img: "input_file_6.png", label: "Love Meter" }
    ]
  },
  {
    id: "handmade-simple",
    title: "Simple Handmade Originals",
    price: 4.99,
    priceLabel: "4.99 SAR",
    description: "Traditional sketches full of warmth.",
    items: [
      { id: "simple-1", img: "input_file_7.png", label: "Watercolor Duo" },
      { id: "simple-2", img: "input_file_8.png", label: "Calligraphy Red" },
      { id: "simple-3", img: "input_file_9.png", label: "Berry Much" },
      { id: "simple-4", img: "input_file_10.png", label: "Minecraft Love" },
      { id: "simple-5", img: "input_file_11.png", label: "Apple Garden" },
      { id: "simple-6", img: "input_file_12.png", label: "Stamp Love" },
      { id: "simple-7", img: "input_file_13.png", label: "Jar of Hearts" }
    ]
  },
  {
    id: "handmade-premium",
    title: "Premium Handmade Collection",
    price: 9.99,
    priceLabel: "9.99 SAR",
    description: "Intricate details and premium materials.",
    items: [
      { id: "prem-1", img: "input_file_14.png", label: "Heart Balloon" },
      { id: "prem-2", img: "input_file_15.png", label: "Tic-Tac-Toe" },
      { id: "prem-3", img: "input_file_16.png", label: "Crayon Smiles" },
      { id: "prem-4", img: "input_file_17.png", label: "Infinity Stars" },
      { id: "prem-5", img: "input_file_18.png", label: "Pusheen Duo" },
      { id: "prem-6", img: "input_file_19.png", label: "Sketch Duo" }
    ]
  },
  {
    id: "custom-premium",
    title: "Fully Customized Premium Card",
    price: 14.99,
    priceLabel: "14.99 SAR",
    description: "Bespoke 1-of-1 creations.",
    items: [
      { id: "cust-1", img: "input_file_13.png", label: "Personalized Request" }
    ]
  }
];

type FormStep = 'WELCOME' | 'CONTACT' | 'SELECTION' | 'REQUESTS' | 'CART' | 'SUCCESS';

// Realistic Shadow constants for a "Soft Depth" look
const SHADOW_SOFT = "0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.04)";
const SHADOW_DEEP = "0 20px 40px -12px rgba(220, 38, 38, 0.3), 0 10px 20px -10px rgba(220, 38, 38, 0.2)";
const SHADOW_CARD = "0 10px 30px -5px rgba(0, 0, 0, 0.08), 0 4px 10px -4px rgba(0, 0, 0, 0.05)";

const ContactForm: React.FC<ContactFormProps> = ({ onAdminClick }) => {
  const [step, setStep] = useState<FormStep>('WELCOME');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    selectedCards: [] as { id: string; label: string; price: number }[],
    message: '',
    customDescription: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState('');

  const totalPrice = useMemo(() => {
    const sum = formData.selectedCards.reduce((acc, curr) => acc + curr.price, 0);
    return parseFloat(sum.toFixed(2));
  }, [formData.selectedCards]);

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(/^[a-zA-Z0-9.!#$%&'*+/=?^_`{1,2}|~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/);
  };

  // Fix: Added missing handleStart function to transition from the welcome screen
  const handleStart = () => {
    setStep('CONTACT');
  };

  const handleNextToStore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(formData.email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setStep('SELECTION');
  };

  const toggleSelection = (id: string, label: string, price: number) => {
    const exists = formData.selectedCards.find(c => c.id === id);
    if (exists) {
      setFormData({ ...formData, selectedCards: formData.selectedCards.filter(c => c.id !== id) });
    } else {
      setFormData({ ...formData, selectedCards: [...formData.selectedCards, { id, label, price }] });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const cardListString = formData.selectedCards.map(c => `${c.label} (${c.price} SAR)`).join(', ');
    const analysis = await analyzeFeedback(`Cards: ${cardListString}. Message: ${formData.message}. Custom: ${formData.customDescription}`);

    const submission: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name,
      email: formData.email,
      selectedCards: formData.selectedCards.map(c => `${c.label} (${c.price} SAR)`),
      totalPrice: totalPrice,
      message: formData.message,
      customDescription: formData.customDescription,
      timestamp: Date.now(),
      sentiment: analysis.sentiment,
      summary: analysis.summary
    };

    await storageService.saveSubmission(submission);
    
    setIsSubmitting(false);
    setStep('SUCCESS');
    setFormData({ name: '', email: '', selectedCards: [], message: '', customDescription: '' });
  };

  const renderStep = () => {
    switch (step) {
      case 'WELCOME':
        return (
          <div className="text-center py-10 animate-in fade-in zoom-in duration-1000 h-full flex flex-col justify-center items-center">
            <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center text-red-500 mb-8 border border-red-50 p-4 transform hover:scale-110 transition-all duration-700 shadow-[0_25px_50px_-15px_rgba(220,38,38,0.2)]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.5 3c1.557 0 3.046.727 4 2.015C12.454 3.727 13.943 3 15.5 3c2.786 0 5.25 2.322 5.25 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001Z" />
              </svg>
            </div>
            <h1 className="text-5xl sm:text-6xl font-black font-jakarta text-slate-900 mb-6 tracking-tight leading-none">Compassion Club</h1>
            <p className="text-xl text-slate-500 font-light mb-10 max-w-lg mx-auto">Spread love this year. 100% of proceeds go to our community missions.</p>
            <button onClick={handleStart} style={{ boxShadow: SHADOW_DEEP }} className="group px-12 py-5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-all duration-500 font-bold text-xl active:scale-95 transform flex items-center space-x-3">
              <span>Start Order</span>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </div>
        );

      case 'CONTACT':
        return (
          <form onSubmit={handleNextToStore} className="space-y-8 animate-in slide-in-from-bottom duration-700 h-full flex flex-col justify-center max-w-md mx-auto">
            <div className="text-center mb-4">
              <h2 className="text-4xl font-bold text-slate-900 font-jakarta">Details</h2>
              <p className="text-slate-500 mt-2 text-lg">Who is placing this order?</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-2 group">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Full Name</label>
                <input required autoFocus type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Your Name" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-red-50 focus:border-red-500 transition-all duration-500 outline-none text-slate-900 text-xl shadow-inner" />
              </div>
              <div className="space-y-2 group">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Email Address</label>
                <input required type="text" value={formData.email} onChange={(e) => { setFormData({ ...formData, email: e.target.value }); if (emailError) setEmailError(''); }} placeholder="email@example.com" className={`w-full px-6 py-4 bg-slate-50 border ${emailError ? 'border-red-300 ring-red-50 ring-4' : 'border-slate-100 focus:ring-red-50 focus:ring-4'} rounded-2xl transition-all duration-500 outline-none text-slate-900 text-xl shadow-inner`} />
                {emailError && <p className="text-red-500 text-xs mt-2 font-bold animate-in slide-in-from-top-1 duration-300">{emailError}</p>}
              </div>
            </div>
            <button type="submit" style={{ boxShadow: SHADOW_DEEP }} className="w-full py-5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl transition-all duration-500 text-xl active:scale-95 transform">Browse Collection</button>
          </form>
        );

      case 'SELECTION':
        return (
          <div className="flex flex-col h-full animate-in fade-in duration-700">
            <div className="shrink-0 mb-6 flex justify-between items-end">
              <div><h2 className="text-4xl font-black text-slate-900 font-jakarta leading-tight">Collection</h2><p className="text-slate-400 font-medium">Select your favorites.</p></div>
              <div style={{ boxShadow: SHADOW_DEEP }} className="px-6 py-2 rounded-full text-xl font-black bg-red-600 text-white">{totalPrice.toFixed(2)} SAR</div>
            </div>
            <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar space-y-12 pb-8">
              {STORE_SECTIONS.map((section) => (
                <div key={section.id} className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 sticky top-0 bg-white/95 backdrop-blur-md z-10">
                    <h3 className="text-2xl font-bold text-slate-800">{section.title}</h3>
                    <div className="bg-red-50 text-red-600 font-black px-4 py-1.5 rounded-xl text-sm border border-red-100 shadow-sm">{section.priceLabel}</div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {section.items.map((item) => {
                      const isSelected = formData.selectedCards.some(c => c.id === item.id);
                      return (
                        <div key={item.id} onClick={() => toggleSelection(item.id, item.label, section.price)} style={{ boxShadow: isSelected ? SHADOW_DEEP : SHADOW_CARD }} className={`group cursor-pointer relative bg-white rounded-3xl overflow-hidden transition-all duration-500 border-2 ${isSelected ? 'border-red-600 scale-[0.98]' : 'border-white hover:border-red-100 hover:scale-[1.02]'}`}>
                          <div className="aspect-[4/5] overflow-hidden bg-slate-50"><img src={item.img} alt={item.label} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" /></div>
                          <div className="p-4 text-center"><h4 className={`text-[11px] font-black uppercase tracking-widest ${isSelected ? 'text-red-700' : 'text-slate-500'}`}>{item.label}</h4></div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="shrink-0 pt-6 mt-4 border-t border-slate-100 flex justify-between items-center pb-4">
              <button onClick={() => setStep('CONTACT')} className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">← Back</button>
              <button disabled={formData.selectedCards.length === 0} onClick={() => setStep('REQUESTS')} style={{ boxShadow: formData.selectedCards.length > 0 ? SHADOW_DEEP : '' }} className="px-12 py-5 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl transition-all duration-500 disabled:opacity-30 disabled:shadow-none text-lg">Next Step</button>
            </div>
          </div>
        );

      case 'REQUESTS':
        return (
          <form className="flex flex-col h-full animate-in slide-in-from-right duration-700 max-w-2xl mx-auto justify-center w-full">
            <div className="mb-10 text-center"><h2 className="text-4xl font-black text-slate-900 font-jakarta tracking-tight">Special Requests</h2><p className="text-slate-500 mt-2">Personalize your message.</p></div>
            <div className="space-y-8">
              <div className="space-y-3">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest">Message Inside</label>
                <textarea rows={4} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder="Optional dedication..." className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-50 rounded-[2rem] focus:ring-8 focus:ring-red-50 focus:border-red-500 transition-all duration-500 outline-none shadow-inner resize-none" />
              </div>
              {formData.selectedCards.some(c => c.label.includes("Personalized")) && (
                <div className="space-y-3 animate-in fade-in zoom-in duration-500">
                  <label className="block text-xs font-black text-red-500 uppercase tracking-widest">Bespoke Design Details</label>
                  <textarea required rows={4} value={formData.customDescription} onChange={(e) => setFormData({ ...formData, customDescription: e.target.value })} placeholder="Describe your dream card..." className="w-full px-6 py-5 bg-red-50/30 border-2 border-red-100 rounded-[2rem] focus:ring-8 focus:ring-red-100 outline-none shadow-inner resize-none" />
                </div>
              )}
            </div>
            <button type="button" onClick={() => setStep('CART')} style={{ boxShadow: SHADOW_DEEP }} className="mt-12 w-full py-6 bg-red-600 hover:bg-red-700 text-white font-black rounded-full transition-all duration-500 text-2xl active:scale-95 transform">Go to Checkout</button>
          </form>
        );

      case 'CART':
        return (
          <div className="flex flex-col h-full animate-in slide-in-from-bottom duration-700 max-w-2xl mx-auto justify-center w-full">
            <h2 className="text-4xl font-black text-slate-900 font-jakarta text-center mb-8">Review Order</h2>
            <div style={{ boxShadow: SHADOW_SOFT }} className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden mb-8">
              <div className="p-8 space-y-4">
                {formData.selectedCards.map((card, i) => (
                  <div key={i} className="flex justify-between font-bold text-lg"><span className="text-slate-800">{card.label}</span><span className="text-slate-400">{card.price.toFixed(2)} SAR</span></div>
                ))}
                <div className="pt-6 border-t-2 border-dashed border-slate-100 flex justify-between items-center"><span className="text-slate-500 font-black uppercase tracking-widest text-sm">Total</span><span className="text-4xl font-black text-red-600">{totalPrice.toFixed(2)} SAR</span></div>
              </div>
              <div className="bg-slate-50 p-8">
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Payment Method</label>
                <div style={{ boxShadow: SHADOW_SOFT }} className="flex items-center p-5 bg-white border-2 border-red-500 rounded-2xl relative">
                  <div className="absolute right-0 top-0 bg-red-500 text-white text-[9px] font-black px-3 py-1 rounded-bl-xl uppercase">Default</div>
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 mr-4"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg></div>
                  <div className="font-bold text-slate-900 text-lg">Pay cash on delivery</div>
                </div>
              </div>
            </div>
            <button disabled={isSubmitting} onClick={handleSubmit} style={{ boxShadow: SHADOW_DEEP }} className="w-full py-6 bg-red-600 hover:bg-red-700 text-white font-black rounded-full transition-all duration-500 text-2xl active:scale-95 transform">
              {isSubmitting ? 'Syncing...' : 'Place Order Now'}
            </button>
          </div>
        );

      case 'SUCCESS':
        return (
          <div className="flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in zoom-in duration-1000 h-full">
            <div style={{ boxShadow: SHADOW_DEEP }} className="w-40 h-40 bg-white rounded-[2.5rem] flex items-center justify-center text-red-600 mb-2 border-8 border-red-50 p-2 transform hover:rotate-6 transition-all duration-700">
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24"><path d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.5 3c1.557 0 3.046.727 4 2.015C12.454 3.727 13.943 3 15.5 3c2.786 0 5.25 2.322 5.25 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001Z" /></svg>
            </div>
            <h2 className="text-6xl font-black text-slate-900 font-jakarta tracking-tighter">Ordered!</h2>
            <button onClick={() => { setFormData({ name: '', email: '', selectedCards: [], message: '', customDescription: '' }); setStep('WELCOME'); }} style={{ boxShadow: SHADOW_DEEP }} className="px-14 py-6 bg-red-600 text-white rounded-full hover:bg-red-700 font-bold text-2xl transform active:scale-95">Main Menu</button>
          </div>
        );
    }
  };

  return (
    <div className="w-full flex flex-col h-full max-h-[85vh]">
      <div style={{ boxShadow: "0 50px 100px -20px rgba(0,0,0,0.1), 0 30px 60px -30px rgba(0,0,0,0.15)" }} className="bg-white/95 backdrop-blur-3xl border border-white rounded-[3.5rem] p-8 sm:p-14 relative flex-grow flex flex-col transition-all duration-700 overflow-hidden">
        {renderStep()}
      </div>
    </div>
  );
};

export default ContactForm;
