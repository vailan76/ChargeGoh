'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useEV } from '@/lib/context/ev-context';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  Bot,
  Sparkles,
  Send,
  X,
  MessageSquare,
  ShieldCheck,
  ChevronDown,
  RotateCcw,
  Zap,
  Car,
  Bike,
  Info,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  source?: string;
  timestamp: string;
}

export const FloatingAiAssistant: React.FC = () => {
  const pathname = usePathname();
  const { activeVehicle, performanceRecords } = useEV();
  const healthSummary = buildEVHealthSummary(performanceRecords);

  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initial welcome message grounded in active vehicle context
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello! I am your ChargeGoh AI Assistant. I have loaded your ${
        activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model} (${activeVehicle.batteryCapacityKwh} kWh, ${activeVehicle.connectorType})` : 'EV'
      } profile into active context. How can I help you understand your charging, range, or vehicle specifications today?`,
      source: 'ChargeGoh Context Engine',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Page-specific suggested prompt chips
  const pagePrompts = useMemoPagePrompts(pathname, activeVehicle);

  const handleSendMessage = async (queryText?: string) => {
    const textToSend = (queryText || inputMessage).trim();
    if (!textToSend || isLoading) return;

    if (textToSend.length > 500) {
      setErrorMessage('Please shorten your question to under 500 characters.');
      return;
    }

    setErrorMessage(null);
    setInputMessage('');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          context: {
            activeVehicle,
            currentBatteryPercent: 65,
            estimatedRemainingKm: healthSummary.estimatedRangeKm || activeVehicle?.claimedRangeKm || 140,
            healthSummary,
            destination: null,
          },
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'ChargeGoh AI is temporarily unavailable.');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: data.message,
        source: data.groundedSource,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setErrorMessage(err.message || 'ChargeGoh AI is temporarily unavailable. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* 1. Floating Trigger Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 p-3.5 sm:px-4 sm:py-3 rounded-2xl bg-[#00FF66] text-[#070709] font-extrabold shadow-[0_0_30px_rgba(0,255,102,0.4)] hover:shadow-[0_0_40px_rgba(0,255,102,0.6)] hover:bg-[#00E55C] transition-all flex items-center gap-2 group transform hover:scale-105 active:scale-95"
          aria-label="Ask ChargeGoh AI"
        >
          <Sparkles className="w-5 h-5 fill-current animate-pulse" />
          <span className="text-xs sm:text-sm font-bold tracking-tight hidden sm:inline">
            Ask ChargeGoh AI
          </span>
          <span className="px-1.5 py-0.5 rounded-full bg-black/20 text-[#070709] text-[9px] font-mono font-bold hidden sm:inline">
            Active
          </span>
        </button>
      )}

      {/* 2. Slide-Over Floating Chat Modal */}
      {isOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-[#070709] border-l border-white/15 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-4 border-b border-white/10 bg-[#0D0D14] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#00FF66] text-[#070709] flex items-center justify-center font-bold">
                <Bot className="w-4 h-4 fill-current stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-white">ChargeGoh AI</h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#00FF66]/10 text-[#00FF66] text-[9px] font-mono font-bold">
                    CONNECTED
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-mono">Your personal EV assistant</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Active Context Pill */}
          <div className="px-4 py-2 bg-[#12121A] border-b border-white/5 flex items-center justify-between text-[11px] text-gray-400 font-mono">
            <div className="flex items-center gap-1.5 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00FF66] shrink-0" />
              <span className="truncate text-gray-300">
                {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model} (${activeVehicle.connectorType})` : 'Generic EV Context'}
              </span>
            </div>
            <span className="text-[10px] text-[#00FF66] shrink-0">~{healthSummary.estimatedRangeKm || 140} km</span>
          </div>

          {/* Message Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`p-3.5 rounded-2xl max-w-[90%] leading-relaxed space-y-1 ${
                    msg.sender === 'user'
                      ? 'bg-[#00FF66] text-[#070709] font-medium rounded-tr-none'
                      : 'bg-[#12121A] text-gray-200 border border-white/10 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>

                <div className="flex items-center gap-1.5 text-[9px] text-gray-500 mt-1 px-1 font-mono">
                  {msg.source && <span>Sourced from: {msg.source} •</span>}
                  <span>{msg.timestamp}</span>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-gray-400 p-3 rounded-2xl bg-[#12121A] border border-white/10 w-fit">
                <div className="w-3.5 h-3.5 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin" />
                <span className="font-mono text-[11px]">Consulting EV physics engine...</span>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-xs text-red-300 space-y-1">
                <p>{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  className="text-[10px] text-[#00FF66] underline font-mono"
                >
                  Try again
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Prompt Chips */}
          <div className="p-3 bg-[#0D0D14] border-t border-white/10 space-y-1.5">
            <span className="text-[10px] font-mono text-gray-500 uppercase px-1 block">
              Suggested for this page:
            </span>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
              {pagePrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  disabled={isLoading}
                  className="px-2.5 py-1 rounded-xl bg-white/5 hover:bg-[#00FF66]/10 border border-white/10 hover:border-[#00FF66]/30 text-[11px] text-gray-300 hover:text-white transition-all text-left truncate max-w-full"
                >
                  &quot;{prompt}&quot;
                </button>
              ))}
            </div>
          </div>

          {/* Input Box & Cost Controls */}
          <div className="p-3 bg-[#0D0D14] border-t border-white/10 space-y-2">
            <div className="relative">
              <input
                type="text"
                value={inputMessage}
                maxLength={500}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about range, charging speed, or plugs..."
                className="w-full bg-[#12121A] border border-white/15 focus:border-[#00FF66] rounded-2xl pl-4 pr-12 py-3 text-xs text-white placeholder-gray-500 focus:outline-none transition-colors"
                autoFocus
              />
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={isLoading || !inputMessage.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-[#00FF66] text-[#070709] hover:bg-[#00E55C] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[9px] text-gray-500 font-mono px-1">
              <span>Grounded in active EV specs</span>
              <span>{inputMessage.length}/500 chars</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

function useMemoPagePrompts(pathname: string, vehicle: any) {
  if (pathname.includes('/health')) {
    return [
      'Explain my recent driving performance',
      'Is my battery healthy?',
      'How is my efficiency calculated?',
    ];
  }
  if (pathname.includes('/chargers')) {
    return [
      'Which charger is best for me?',
      'Why did you recommend this charger?',
      'Can I charge at 15A socket?',
    ];
  }
  if (pathname.includes('/smart-charging') || pathname.includes('/trips')) {
    return [
      'Should I charge before my trip to Margao?',
      'Why does charging slow down after 80%?',
      'What target battery should I use for daily driving?',
    ];
  }
  return [
    'How much range do I have?',
    'What charger does my EV use?',
    'How fast can my EV charge?',
    'What does CCS2 mean?',
  ];
}
