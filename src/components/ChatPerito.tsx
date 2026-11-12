import React, { useState, useRef, useEffect } from 'react';
import { Send, Camera, User, Bot, Sparkles, X, Minus, RotateCcw } from 'lucide-react';
import { ChatMessage, AppraisalDossier, MediaFile } from '../types/peritaje.ts';
import { Language, TRANSLATIONS } from '../i18n/translations.ts';
import { optimizeImageForAnalysis } from '../utils/imageOptimizer.ts';
import { calculateUnifiedPricing } from '../utils/workshopCalculationEngine.ts';

interface ChatPeritoProps {
  language: Language;
  currentDossier?: AppraisalDossier | null;
  externalQuery?: string | null;
  onClearExternalQuery?: () => void;
  onClose?: () => void;
  onMinimize?: () => void;
}

export const ChatPerito: React.FC<ChatPeritoProps> = ({
  language,
  currentDossier,
  externalQuery,
  onClearExternalQuery,
  onClose,
  onMinimize
}) => {
  const t = TRANSLATIONS[language];

  const getWelcomeMessage = () => {
    if (language === 'ca') {
      return currentDossier
        ? `Hola! He carregat les dades de "${currentDossier.identificacion.nombre}". Pregunta'm el que vulguis: viabilitat econòmica, hores de taller, marge calculat, com tractar la persiana/carcoma o consells de venda.`
        : 'Hola! Sóc el teu assessor en compra i restauració de mobles antics. Tens fotos d\'alguna peça que estiguis pensant comprar o restaurar?';
    } else if (language === 'es') {
      return currentDossier
        ? `¡Hola! He cargado los datos de "${currentDossier.identificacion.nombre}". Pregúntame lo que quieras: viabilidad económica, horas de taller, margen calculado, cómo tratar la carcoma o consejos de venta.`
        : '¡Hola! Soy tu asesor en compra y restauración de muebles antiguos. ¿Tienes dudas sobre alguna pieza que estés pensando adquirir?';
    } else {
      return currentDossier
        ? `Hello! I have loaded the appraisal for "${currentDossier.identificacion.nombre}". Ask me anything about purchase viability, workshop hours, calculated margin or proper waxing.`
        : 'Hello! I am your antique furniture and restoration investment advisor. Ask me anything!';
    }
  };

  const storageKey = `ebanista_chat_v6_${currentDossier?.id || currentDossier?.expedienteNumero || 'global'}`;

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [
      {
        id: 'welcome',
        sender: 'perito',
        text: getWelcomeMessage(),
        timestamp: 'Ara'
      }
    ];
  });

  // Persist conversation across minimizes / reopens
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    } catch (_) {}
  }, [messages, storageKey]);

  // When dossier changes, reload corresponding dossier chat history if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch (_) {}
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'perito',
        text: getWelcomeMessage(),
        timestamp: 'Ara'
      }
    ]);
  }, [currentDossier?.id, currentDossier?.expedienteNumero]);

  const [input, setInput] = useState('');
  const [pendingImages, setPendingImages] = useState<MediaFile[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (externalQuery) {
      setInput(externalQuery);
      onClearExternalQuery?.();
    }
  }, [externalQuery, onClearExternalQuery]);

  const handleResetChat = () => {
    const welcome = [
      {
        id: `welcome-${Date.now()}`,
        sender: 'perito' as const,
        text: getWelcomeMessage(),
        timestamp: 'Ara'
      }
    ];
    setMessages(welcome);
    try {
      localStorage.removeItem(storageKey);
    } catch (_) {}
  };

  const handleImageSelect = async (files: FileList | null) => {
    if (!files) return;
    for (let i = 0; i < files.length; i++) {
      try {
        const optimized = await optimizeImageForAnalysis(files[i]);
        const newMedia: MediaFile = {
          id: `chat-${Date.now()}-${i}`,
          url: optimized.dataUrl,
          data: optimized.dataUrl,
          mimeType: optimized.mimeType,
          name: files[i].name,
          size: optimized.sizeBytes,
          label: 'Detall addicional aportat al xat'
        };
        setPendingImages((prev) => [...prev, newMedia]);
      } catch (e) {
        console.error('Error handling chat image:', e);
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() && pendingImages.length === 0) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      attachedImages: [...pendingImages]
    };

    const newMessagesList = [...messages, userMsg];
    setMessages(newMessagesList);
    setInput('');
    const currentImages = [...pendingImages];
    setPendingImages([]);
    setIsTyping(true);

    // Compute live viability figures from current dossier
    let viabilityContext: any = undefined;
    if (currentDossier) {
      const ti = currentDossier.technicalIntervention;
      const inv = currentDossier.analisisInversion;
      const purchaseCost = Number(currentDossier.clientMetadata?.purchasePrice) || Number(inv?.costesRestauracionEstimados) || 65;
      const hoursDedicated = typeof (currentDossier as any).actualHoursWorked === 'number' && (currentDossier as any).actualHoursWorked > 0
        ? (currentDossier as any).actualHoursWorked
        : (ti?.diagnosis?.totalEstimatedHours || 8.5);
      const hourlyRate = 32;
      const plannedMat = currentDossier.plannedExpenses?.reduce((s: number, e: any) => s + Number(e.amount || 0), 0) || (ti?.diagnosis?.totalEstimatedCost || 45);
      const realMat = currentDossier.realExpenses?.reduce((s: number, e: any) => s + Number(e.amount || 0), 0) || 0;
      const materialsCost = realMat > 0 ? realMat : plannedMat;
      const shippingExpense = currentDossier.shippingCalculation?.selectedOption === 'comarcal' ? 35 : (currentDossier.shippingCalculation?.selectedOption === 'nacional_palet' ? 110 : 0);
      const shippingPaidByBuyer = true;
      const rawBase = inv?.precioVentaRealista || currentDossier.valoracionEconomica?.valorEstimadoAnticuario || 450;

      const pricing = calculateUnifiedPricing({
        purchaseCost,
        hoursDedicated,
        hourlyRate,
        materialsCost,
        shippingExpense: shippingPaidByBuyer ? 0 : shippingExpense,
        baseValuation: rawBase,
        savedSuggestedPriceConservation: currentDossier.advertisingKit?.suggestedPriceConservation,
        savedSuggestedPriceUpcycling: currentDossier.advertisingKit?.suggestedPriceUpcycling,
        approach: ti?.approach || 'conservation'
      });

      viabilityContext = {
        purchaseCost,
        hourlyRate,
        hoursDedicated,
        laborCost: pricing.laborCost,
        materialsCost,
        shippingExpense,
        shippingPaidByBuyer,
        totalCostOfProject: pricing.totalCostOfProject,
        suggestedSalePrice: pricing.suggestedSalePrice,
        suggestedPriceConservation: pricing.suggestedPriceConservation,
        suggestedPriceUpcycling: pricing.suggestedPriceUpcycling,
        netMarginEur: pricing.netMarginEur,
        roiPercent: pricing.roiPercent,
        approach: ti?.approach || 'conservation'
      };
    }

    try {
      const res = await fetch('/api/peritaje/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          chatHistory: newMessagesList.slice(-10).map((m) => ({
            role: m.sender === 'user' ? 'user' : 'model',
            text: m.text
          })),
          currentDossier: currentDossier || null,
          viabilityContext,
          newImages: currentImages.map((img) => ({
            data: img.data,
            mimeType: img.mimeType,
            label: img.label
          })),
          language
        })
      });

      const data = await res.json();
      const peritoMsg: ChatMessage = {
        id: `perito-${Date.now()}`,
        sender: 'perito',
        text: data.reply || 'He pres nota de la teva consulta.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, peritoMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'perito',
        text: 'Error en connectar amb el servidor. Si us plau, torna-ho a intentar.',
        timestamp: 'Error'
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const QUICK_QUESTIONS_MAP: Record<Language, string[]> = {
    ca: [
      'Val la pena pagar el que em demanen?',
      'Com sé si el marbre és l\'original?',
      'Com puc treure la carcoma sense gastar massa?',
      'Quin marge de benefici puc esperar a Wallapop?'
    ],
    es: [
      '¿Merece la pena pagar lo que piden?',
      '¿Cómo sé si el mármol es original?',
      '¿Cómo puedo tratar la carcoma sin gastar mucho?',
      '¿Qué margen puedo esperar en reventa?'
    ],
    en: [
      'Is the asking price worth it?',
      'How to tell if the top is original?',
      'How to treat woodworm on a budget?',
      'What resale profit can I expect?'
    ]
  };

  const quickQuestions = QUICK_QUESTIONS_MAP[language] || QUICK_QUESTIONS_MAP.ca;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col h-full overflow-hidden shadow-xs font-sans">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white">
              {t.chatTitle}
            </h4>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {t.chatOnline}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleResetChat}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Reiniciar conversa"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onMinimize && (
            <button
              type="button"
              onClick={onMinimize}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Minimitzar xat"
            >
              <Minus className="w-4 h-4" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Tancar xat"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-2 ${
              m.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] flex-shrink-0 ${
                m.sender === 'user'
                  ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                  : 'bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 font-bold'
              }`}
            >
              {m.sender === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
            </div>

            <div
              className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-tr-none'
                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/60 rounded-tl-none'
              }`}
            >
              {m.attachedImages && m.attachedImages.length > 0 && (
                <div className="flex flex-wrap gap-1 pb-1.5">
                  {m.attachedImages.map((img) => (
                    <img
                      key={img.id}
                      src={img.url}
                      alt="Adjunt"
                      className="w-14 h-14 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                    />
                  ))}
                </div>
              )}
              <p className="whitespace-pre-wrap">{m.text}</p>
              <div
                className={`text-[9px] mt-1 ${
                  m.sender === 'user' ? 'text-slate-400 text-right' : 'text-slate-400'
                }`}
              >
                {m.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400 pl-8 italic">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]"></div>
            <span>Escrivint...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions */}
      <div className="px-3 py-2 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 overflow-x-auto flex items-center gap-1.5 scrollbar-none">
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="text-[11px] whitespace-nowrap bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 px-2.5 py-1 rounded-full transition-colors flex-shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Pending image preview */}
      {pendingImages.length > 0 && (
        <div className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
          {pendingImages.map((img) => (
            <div key={img.id} className="relative w-10 h-10 rounded overflow-hidden border border-slate-300 dark:border-slate-600">
              <img src={img.url} alt="Previa" className="w-full h-full object-cover" />
              <button
                onClick={() => setPendingImages((prev) => prev.filter((i) => i.id !== img.id))}
                className="absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-black/80 text-white flex items-center justify-center text-[8px]"
              >
                ×
              </button>
            </div>
          ))}
          <span className="text-[11px] text-slate-500 dark:text-slate-400">Foto adjunta</span>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors"
          title="Adjuntar foto de detall"
        >
          <Camera className="w-4 h-4" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleImageSelect(e.target.files)}
        />

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.chatPlaceholder}
          className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white dark:focus:bg-slate-800"
        />

        <button
          type="submit"
          disabled={!input.trim() && pendingImages.length === 0}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 rounded-xl font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
