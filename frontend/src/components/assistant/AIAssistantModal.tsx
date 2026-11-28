import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  ShieldCheck,
  Compass,
  ArrowRight,
} from 'lucide-react';
import { queryAssistant } from '../../services/api';
import { LocationItem, AssistantResponse } from '../../types/weather';

interface AIAssistantModalProps {
  location: LocationItem;
  isOpen: boolean;
  onClose: () => void;
  contextWeather?: any;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  facts?: string[];
  citations?: string[];
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  location,
  isOpen,
  onClose,
  contextWeather,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Good day. I am your Meteo Intelligence Operational Assistant for ${location.name}. Every analysis is strictly grounded in verified meteorological models and ECMWF reanalysis. How can I assist your operations?`,
      facts: [
        `Target Station: ${location.name} (${location.latitude.toFixed(2)}°, ${location.longitude.toFixed(2)}°)`,
        'Model Core: ECMWF IFS & ERA5 Climatological Baseline',
      ],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const quickQuestions = [
    'Will it rain tomorrow?',
    'Which day will be the hottest this week?',
    'How has rainfall changed this month?',
    'Is the current temperature above the historical average?',
    "Explain this month's climate report",
  ];

  const handleSend = async (questionToSend?: string) => {
    const q = (questionToSend || inputText).trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setLoading(true);

    try {
      const resp = await queryAssistant(
        q,
        location.name,
        location.latitude,
        location.longitude,
        contextWeather
      );
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: resp.answer,
        facts: resp.grounded_facts,
        citations: resp.citations,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: `Operational query could not be completed: ${err.message || 'API error'}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[95vw] h-[540px] meteo-panel rounded-2xl flex flex-col border border-[#9A65F5]/40 shadow-[0_12px_40px_rgba(0,0,0,0.8)] overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-[#081426] border-b border-[#18324B] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#9A65F5]/30 to-[#20D9E8]/30 border border-[#9A65F5]/50 flex items-center justify-center">
            <Sparkles size={14} className="text-[#9A65F5] animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#EDF5FF]">AI Operational Assistant</h3>
            <p className="text-[10px] text-[#20D9E8] font-mono">STATION: {location.name}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-[#91A5BB] hover:text-[#EDF5FF] p-1 rounded-lg hover:bg-[#12243C] transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Message History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl p-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-[#20D9E8]/20 to-[#299CFF]/20 text-[#EDF5FF] border border-[#20D9E8]/40'
                  : 'bg-[#0B192B] text-[#EDF5FF] border border-[#18324B]'
              }`}
            >
              <div className="whitespace-pre-line">{msg.text}</div>

              {/* Grounded Facts List */}
              {msg.facts && msg.facts.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-[#18324B] space-y-1">
                  <div className="text-[10px] font-mono text-[#20D9E8] uppercase tracking-wider flex items-center gap-1">
                    <ShieldCheck size={11} /> Grounded Metrics
                  </div>
                  {msg.facts.map((fact, i) => (
                    <div key={i} className="text-[10px] text-[#91A5BB] pl-2 border-l border-[#20D9E8]/40">
                      {fact}
                    </div>
                  ))}
                </div>
              )}

              {/* Citations */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-2 text-[9px] font-mono text-[#57708C]">
                  Sources: {msg.citations.join(' • ')}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center space-x-2 text-xs text-[#20D9E8] font-mono bg-[#0B192B] p-2.5 rounded-xl border border-[#18324B] w-fit">
            <span className="w-2 h-2 rounded-full bg-[#20D9E8] animate-ping" />
            <span>Evaluating meteorological parameters...</span>
          </div>
        )}
      </div>

      {/* Suggested Quick Question Chips */}
      <div className="px-3 py-2 bg-[#081426]/70 border-t border-[#18324B] flex space-x-2 overflow-x-auto scrollbar-none">
        {quickQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="flex-shrink-0 text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#0B192B] border border-[#18324B] text-[#91A5BB] hover:text-[#20D9E8] hover:border-[#20D9E8]/40 transition-colors whitespace-nowrap"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Input */}
      <div className="p-3 bg-[#081426] border-t border-[#18324B] flex items-center space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask anything about current data or forecasts..."
          className="flex-1 bg-[#0B192B] border border-[#18324B] focus:border-[#20D9E8] text-xs text-[#EDF5FF] placeholder-[#57708C] rounded-lg px-3 py-2 outline-none"
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputText.trim() || loading}
          className="p-2 rounded-lg bg-[#20D9E8]/20 border border-[#20D9E8]/40 text-[#20D9E8] hover:bg-[#20D9E8]/30 disabled:opacity-40 transition-colors"
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
};
