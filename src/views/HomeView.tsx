import { motion, AnimatePresence } from 'motion/react';
import { Search, Mic, Wrench, Clock, Bot, Send, CheckCircle2, Sparkles, ChevronDown, X, Grid } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { extractIntent, isPlaceholder, i18nResponses } from '../lib/intent';
import { SERVICE_CATALOG, SERVICE_CATEGORIES, ServiceCatalogItem } from '../lib/services';
import { AppLanguage } from '../App';
import { getUserProfile } from '../lib/profile';
import { getApiUrl } from '../lib/api';
import { useVoiceInput } from '../lib/speech';
import { authHeaders } from '../lib/session';

interface HomeViewProps {
  onServiceTriggered: (data: any) => void;
  appLanguage: AppLanguage;
}

interface IntentState {
  serviceType: string | null;
  serviceTypes: string[];
  city: string | null;
  area: string | null;
  detectedLanguage: AppLanguage;
  confidence?: number;
  priceSensitivity?: 'high' | 'medium' | 'low';
  budgetLimitPkr?: number | null;
  preferredDate?: string | null;
  preferredTimeWindow?: string | null;
  preferredSlot?: string | null;
  urgency?: 'high' | 'normal';
}

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

export function HomeView({ onServiceTriggered, appLanguage }: HomeViewProps) {
  const [requestText, setRequestText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAITyping, setIsAITyping] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [intent, setIntent] = useState<IntentState>({
    serviceType: null,
    serviceTypes: [],
    city: null,
    area: null,
    detectedLanguage: appLanguage,
  });

  useEffect(() => {
    setIntent(prev => ({ ...prev, detectedLanguage: appLanguage }));
  }, [appLanguage]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pendingTranscript, setPendingTranscript] = useState<string | null>(null);
  const [showServiceDropdown, setShowServiceDropdown] = useState(false);
  const [serviceQuery, setServiceQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAllServices, setShowAllServices] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowServiceDropdown(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowServiceDropdown(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAITyping]);

  const { isListening, isTranscribing, micMode, toggleListening } = useVoiceInput({
    language: appLanguage,
    onTranscript: (transcript) => {
      setMicError(null);
      setPendingTranscript(transcript);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 5).toString(),
        text: `I heard: "${transcript}"\n\nIs this correct?`,
        sender: 'ai',
      };
      setMessages(prev => [...prev, aiMsg]);
    },
    onError: (msg) => {
      setMicError(msg);
    },
  });

  const confirmTranscript = () => {
    if (pendingTranscript) {
      handleServiceRequest(pendingTranscript);
      setPendingTranscript(null);
    }
  };

  const rejectTranscript = () => {
    setPendingTranscript(null);
    const lang = (intent.detectedLanguage as keyof typeof i18nResponses) || 'english';
    const aiMsg: ChatMessage = { 
      id: (Date.now() + 6).toString(), 
      text: lang === 'urdu' ? "کوئی مسئلہ نہیں! براہ کرم دوبارہ بولیں یا اپنی درخواست ٹائپ کریں۔" : 
            lang === 'roman_urdu' ? "Koi masla nahi! Please dobara bolen ya type karein." :
            "No problem! Please try speaking again or type your request.", 
      sender: 'ai' 
    };
    setMessages(prev => [...prev, aiMsg]);
  };

  const handleServiceRequest = async (overrideText?: string) => {
    let text = overrideText || requestText;
    console.log('handleServiceRequest called with text:', text);
    
    if (!text.trim() && intent.serviceType) {
      text = `Find matches for ${intent.serviceType}${intent.city ? ` in ${intent.city}` : ''}${intent.area ? ` (${intent.area})` : ''}`;
      console.log('Synthesized text:', text);
    }

    if (!text.trim()) {
      console.log('Empty text, ignoring request');
      return;
    }

    const newUserMsg: ChatMessage = { id: Date.now().toString(), text, sender: 'user' };
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setRequestText('');

    const hasSvc = !isPlaceholder(intent.serviceType) && intent.serviceTypes.length > 0;
    const hasCity = !isPlaceholder(intent.city);
    const hasArea = !isPlaceholder(intent.area);
    const expectingField = !hasSvc ? undefined : !hasCity ? 'city' : !hasArea ? 'area' : undefined;

    const extracted = extractIntent(text, {
      expectingField,
      knownCity: hasCity ? intent.city : null,
    });
    
    const updatedIntent: IntentState = {
      serviceType: !isPlaceholder(extracted.serviceType) ? extracted.serviceType : intent.serviceType,
      serviceTypes: extracted.serviceTypes && extracted.serviceTypes.length > 0 && !isPlaceholder(extracted.serviceTypes[0]) ? extracted.serviceTypes : intent.serviceTypes,
      city: !isPlaceholder(extracted.city) ? extracted.city : intent.city,
      area: !isPlaceholder(extracted.area) ? extracted.area : intent.area,
      detectedLanguage: (extracted.detectedLanguage as AppLanguage) || intent.detectedLanguage,
      confidence: extracted.confidence ?? intent.confidence,
      priceSensitivity: extracted.priceSensitivity !== 'low' ? extracted.priceSensitivity : (intent.priceSensitivity || extracted.priceSensitivity),
      budgetLimitPkr: extracted.budgetLimitPkr ?? intent.budgetLimitPkr ?? null,
      preferredDate: extracted.preferredDate ?? intent.preferredDate ?? null,
      preferredTimeWindow: extracted.preferredTimeWindow ?? intent.preferredTimeWindow ?? null,
      preferredSlot: extracted.preferredSlot ?? intent.preferredSlot ?? null,
      urgency: extracted.urgency === 'high' ? 'high' : (intent.urgency || extracted.urgency),
    };
    
    setIntent(updatedIntent);
    setIsAITyping(true);

    setTimeout(async () => {
      let aiResponseText = '';
      let isComplete = false;
      
      const lang = (updatedIntent.detectedLanguage as keyof typeof i18nResponses) || 'english';
      const responses = i18nResponses[lang];

      if (isPlaceholder(updatedIntent.serviceType) || updatedIntent.serviceTypes.length === 0) {
        aiResponseText = responses.askService;
      } else if (isPlaceholder(updatedIntent.city)) {
        aiResponseText = responses.askCity;
      } else if (isPlaceholder(updatedIntent.area)) {
        aiResponseText = responses.askArea(updatedIntent.city!);
      } else {
        aiResponseText = responses.ready;
        isComplete = true;
      }

      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), text: aiResponseText, sender: 'ai' };
      setMessages(prev => [...prev, aiMsg]);
      setIsAITyping(false);

      if (isComplete) {
        await triggerWebhook(text, updatedIntent, updatedMessages);
      }
    }, 1000);
  };

  const triggerWebhook = async (originalInput: string, finalIntent: IntentState, allMessages: ChatMessage[]) => {
    setIsLoading(true);
    setHasError(false);

    const userMessages = allMessages
      .filter(m => m.sender === 'user')
      .map(m => m.text);
    
    const compiledRawMessage = userMessages.join(' | ');

    console.log('Triggering Webhook with:', { compiledRawMessage, finalIntent });
    try {
      const response = await fetch(getApiUrl('/api/proxy'), {
        method: 'POST',
        headers: await authHeaders(),
        body: JSON.stringify({
          endpoint: 'khadmat-intent',
          raw_message: compiledRawMessage,
          service_type: finalIntent.serviceType,
          service_types: finalIntent.serviceTypes,
          city: finalIntent.city,
          area: finalIntent.area,
          detected_language: finalIntent.detectedLanguage,
          confidence: finalIntent.confidence,
          price_sensitivity: finalIntent.priceSensitivity,
          budget_limit_pkr: finalIntent.budgetLimitPkr,
          preferred_date: finalIntent.preferredDate,
          preferred_time_window: finalIntent.preferredTimeWindow,
          preferred_slot: finalIntent.preferredSlot,
          urgency: finalIntent.urgency,
          user_email: getUserProfile()?.email || ''
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      }

      const resText = await response.text();
      console.log('Webhook Raw Response:', resText);
      let data: any = {};
      if (resText) {
        try {
          let parsed = JSON.parse(resText);
          data = Array.isArray(parsed) && parsed.length === 1 ? parsed[0] : parsed;
          console.log('Webhook Parsed Data:', data);
        } catch (e) {
          data = { text: resText };
          console.log('Webhook Fallback (Non-JSON):', data);
        }
      }

      if (data && data.status === 'no_provider') {
        // No real provider in or near that place: say so and ask for another city.
        setIntent((prev: any) => ({ ...prev, city: null, area: null }));
        data = {
          status: 'clarification_needed',
          clarification_question: `${data.message} ${(data.alternatives || []).join(' · ')}. Which other city should I search?`,
        };
      }
      if (data && data.status === 'clarification_needed') {
        const lang = (finalIntent.detectedLanguage as keyof typeof i18nResponses) || 'english';
        const responses = i18nResponses[lang];
        const clarificationMsg: ChatMessage = {
          id: (Date.now() + 3).toString(),
          text: data.clarification_question || responses.error,
          sender: 'ai'
        };
        setMessages(prev => [...prev, clarificationMsg]);
      } else {
        onServiceTriggered(data);
      }
    } catch (error) {
      console.error('Webhook Error Details:', error);
      setHasError(true);
      const lang = (finalIntent.detectedLanguage as keyof typeof i18nResponses) || 'english';
      const responses = i18nResponses[lang];
      const errorMsg: ChatMessage = { 
        id: (Date.now() + 2).toString(), 
        text: responses.error, 
        sender: 'ai' 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const featuredCategories = SERVICE_CATALOG.filter((s) => s.featured);
  const visibleGridServices = showAllServices ? SERVICE_CATALOG : featuredCategories;

  const filteredDropdownServices = SERVICE_CATALOG.filter((svc) => {
    const matchesCat = selectedCategory === 'All' || svc.category === selectedCategory;
    if (!matchesCat) return false;
    const q = serviceQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      svc.label.toLowerCase().includes(q) ||
      svc.urdu.includes(serviceQuery.trim()) ||
      svc.category.toLowerCase().includes(q)
    );
  });

  const handleSelectDropdownService = (svc: ServiceCatalogItem) => {
    setShowServiceDropdown(false);
    setServiceQuery('');
    handleServiceRequest(svc.label);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-10"
    >
      {/* AI Assistant Section */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2 px-1">
          <Bot className="w-5 h-5 text-primary" />
          <h2 className="text-sm font-bold text-on-surface flex items-center gap-2">
            GharFix Assistant
            <span className="text-[10px] bg-secondary/10 text-secondary px-1.5 py-0.5 rounded uppercase tracking-wider font-extrabold animate-pulse">Live</span>
          </h2>
        </div>

        <div className="glass-card rounded-[2rem] border border-outline-variant/30 overflow-hidden shadow-lg bg-white/60 backdrop-blur-md">
          {/* Conversational Area */}
          <div className="max-h-[300px] overflow-y-auto px-5 py-3 space-y-4 no-scrollbar">
            {messages.length === 0 ? (
              <div className="text-center py-2">
                <p className="text-sm text-on-surface-variant/70 italic">"Asalam-o-Alaikum! Tell me what service you need today."</p>
              </div>
            ) : (
              messages.map((msg) => (
                <motion.div 
                  key={msg.id} 
                  initial={{ opacity: 0, x: msg.sender === 'user' ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${
                    msg.sender === 'user' 
                      ? 'bg-secondary text-white rounded-tr-none' 
                      : 'bg-surface-container-low text-on-surface border border-outline-variant/30 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))
            )}
            {isAITyping && (
              <div className="flex justify-start">
                <div className="bg-surface-container-low px-4 py-3 rounded-2xl rounded-tl-none border border-outline-variant/30 flex gap-1">
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8 }} className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-primary" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>



          {/* Input Area */}
          <div className="p-3 bg-white/40 border-t border-outline-variant/20">
            {pendingTranscript ? (
              <div className="flex flex-col gap-3">
                <div className="flex gap-2">
                  <button 
                    onClick={confirmTranscript}
                    className="flex-1 bg-primary text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Yes, Correct
                  </button>
                  <button 
                    onClick={rejectTranscript}
                    className="flex-1 bg-surface-container text-on-surface py-3 rounded-xl font-bold border border-outline-variant/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
                  >
                    <Clock className="w-5 h-5" />
                    No, Retry
                  </button>
                </div>
                <p className="text-[10px] text-center text-on-surface-variant/60 font-medium italic">Click "Yes" to find matches for your request</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className={`relative flex items-center bg-white rounded-2xl p-1 shadow-sm border ${isListening ? 'border-secondary ring-2 ring-secondary/20' : 'border-outline-variant/50 focus-within:ring-2 focus-within:ring-primary/20'} transition-all`}>
                  <button
                    type="button"
                    onClick={() => { if (!isListening) setMicError(null); toggleListening(); }}
                    disabled={isTranscribing}
                    className={`p-3 rounded-xl transition-all ${isListening ? 'bg-secondary text-white animate-pulse' : 'text-on-surface-variant hover:bg-surface-container'} disabled:opacity-50`}
                    title={isListening ? 'Stop Listening' : 'Voice Input'}
                  >
                    <Mic className="w-5 h-5" />
                  </button>
                  <input
                    type="text"
                    value={requestText}
                    onChange={(e) => setRequestText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleServiceRequest()}
                    placeholder={
                      isTranscribing
                        ? 'Transcribing voice...'
                        : isListening
                        ? (micMode === 'recorder' ? 'Recording... tap mic to stop' : 'Listening...')
                        : 'AC repair in Johar Town?'
                    }
                    className="w-full bg-transparent border-none focus:ring-0 text-sm placeholder:text-on-surface-variant/50 px-2 outline-none font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => handleServiceRequest()}
                    disabled={!requestText.trim() || isLoading}
                    className="bg-primary text-white p-3 rounded-xl hover:opacity-90 active:scale-95 disabled:opacity-30 transition-all shadow-md flex items-center justify-center min-w-[48px]"
                    title="Send Message"
                  >
                    {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full"></div> : <Send className="w-5 h-5" />}
                  </button>
                </div>
                {micError && (
                  <p className="text-[11px] text-error font-semibold px-2">{micError}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Intent Progress Indicator */}
        <AnimatePresence>
          {(intent.serviceType || intent.city || intent.area) && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex gap-2 overflow-x-auto no-scrollbar pt-1"
            >
              {[
                { label: intent.serviceType, icon: Sparkles, color: 'text-primary', active: !isPlaceholder(intent.serviceType) },
                { label: intent.city, icon: Search, color: 'text-secondary', active: !isPlaceholder(intent.city) },
                { label: intent.area, icon: Wrench, color: 'text-tertiary', active: !isPlaceholder(intent.area) }
              ].map((item, i) => item.label && (
                <div key={i} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shadow-sm shrink-0 border transition-all ${item.active ? 'bg-white border-outline-variant/30' : 'bg-surface-container/50 border-outline-variant/10 opacity-60'}`}>
                  <item.icon className={`w-3 h-3 ${item.active ? item.color : 'text-on-surface-variant/40'}`} />
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${item.active ? 'text-on-surface-variant' : 'text-on-surface-variant/40'}`}>{item.label}</span>
                  {item.active && <CheckCircle2 className="w-3 h-3 text-secondary" />}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Categories Grid + Searchable All-Services Dropdown */}
      <section className="space-y-4">
        <div className="flex justify-between items-end px-1">
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            Services <span className="text-sm font-normal text-on-surface-variant/60 font-urdu">خدمات</span>
            <span className="text-[10px] font-black bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {SERVICE_CATALOG.length}
            </span>
          </h2>
          <button
            type="button"
            onClick={() => setShowAllServices((v) => !v)}
            className="text-secondary text-xs font-bold hover:underline"
          >
            {showAllServices ? 'Show Featured (12)' : `View All (${SERVICE_CATALOG.length})`}
          </button>
        </div>

        {/* Searchable Services Dropdown */}
        <div ref={dropdownRef} className="relative z-30">
          <button
            type="button"
            onClick={() => setShowServiceDropdown((v) => !v)}
            aria-expanded={showServiceDropdown}
            className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white/90 border-2 shadow-sm transition-all text-left ${
              showServiceDropdown
                ? 'border-primary ring-2 ring-primary/15'
                : 'border-outline-variant/30 hover:border-primary/50'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Grid className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-on-surface truncate">
                  {!isPlaceholder(intent.serviceType) && intent.serviceType
                    ? `Selected: ${intent.serviceType}`
                    : `Browse & Search All ${SERVICE_CATALOG.length} Services`}
                </p>
                <p className="text-[11px] text-on-surface-variant/70 truncate">
                  Tap to search Electrician, CCTV, Geyser, Maid, Doctor, Mechanic...
                </p>
              </div>
            </div>
            <ChevronDown
              className={`w-5 h-5 text-primary shrink-0 transition-transform duration-200 ${
                showServiceDropdown ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {showServiceDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="mt-2 bg-white rounded-2xl border border-outline-variant/30 shadow-2xl overflow-hidden"
              >
                {/* Search input inside dropdown */}
                <div className="p-3 border-b border-outline-variant/20 bg-surface-container-lowest">
                  <div className="flex items-center gap-2 bg-white border border-outline-variant/40 rounded-xl px-3 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
                    <Search className="w-4 h-4 text-outline shrink-0" />
                    <input
                      type="text"
                      value={serviceQuery}
                      onChange={(e) => setServiceQuery(e.target.value)}
                      placeholder="Search any service (e.g. CCTV, Geyser, Maid, Tiler)..."
                      autoFocus
                      className="w-full bg-transparent text-sm text-on-surface placeholder:text-outline/60 outline-none"
                    />
                    {serviceQuery && (
                      <button
                        type="button"
                        onClick={() => setServiceQuery('')}
                        className="text-outline hover:text-on-surface"
                        aria-label="Clear service search"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Category filter pills */}
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-2.5">
                    {['All', ...SERVICE_CATEGORIES].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-all ${
                          selectedCategory === cat
                            ? 'bg-primary text-white shadow-sm'
                            : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Scrollable list of services */}
                <div className="max-h-72 overflow-y-auto divide-y divide-outline-variant/10">
                  {filteredDropdownServices.length === 0 ? (
                    <div className="p-6 text-center text-xs text-outline">
                      No matching service found for "{serviceQuery}". Try typing your request in the assistant above!
                    </div>
                  ) : (
                    filteredDropdownServices.map((svc) => {
                      const Icon = svc.icon;
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => handleSelectDropdownService(svc)}
                          className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-primary/5 active:bg-primary/10 transition-colors text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-xl ${svc.color} flex items-center justify-center shrink-0`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-on-surface truncate">{svc.label}</p>
                              <p className="text-[10px] text-outline truncate">
                                {svc.urdu} · {svc.category}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] font-black text-primary uppercase tracking-wider shrink-0">
                            Select →
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Service Cards Grid */}
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-6">
          {visibleGridServices.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleServiceRequest(cat.label)}
                className="glass-card rounded-2xl flex flex-col items-center justify-center gap-2 py-4 hover:bg-surface transition-colors active:scale-95 group border-white/50"
              >
                <div className={`w-11 h-11 rounded-full ${cat.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-center px-1">
                  <p className="text-xs font-bold text-on-surface leading-tight">{cat.label}</p>
                  <p className="text-[9px] text-on-surface-variant/70 mt-0.5">{cat.urdu}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </motion.div>
  );
}