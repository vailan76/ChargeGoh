'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useEV } from '@/lib/context/ev-context';
import {
  CopilotMessage,
  generateCopilotResponse,
} from '@/lib/services/ai-copilot-engine';
import { buildEVHealthSummary } from '@/lib/services/performance-engine';
import { isTwoWheeler } from '@/lib/services/compatibility-engine';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import {
  Bot,
  User,
  Send,
  Sparkles,
  Zap,
  Car,
  Bike,
  RotateCcw,
  Clock,
  Compass,
  BatteryCharging,
  ShieldCheck,
  ChevronRight,
  Info,
} from 'lucide-react';

export const AiChatInterface: React.FC = () => {
  const { activeVehicle, performanceRecords } = useEV();
  const summary = buildEVHealthSummary(performanceRecords);
  const isBike = isTwoWheeler(activeVehicle);

  const initialWelcome = generateCopilotResponse('hello', activeVehicle, performanceRecords);

  const [messages, setMessages] = useState<CopilotMessage[]>([initialWelcome]);
  const [inputText, setInputText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    const userMsg: CopilotMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Realistic smart response latency
    setTimeout(() => {
      const reply = generateCopilotResponse(query, activeVehicle, performanceRecords);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 450);
  };

  const handleClearChat = () => {
    const resetMsg = generateCopilotResponse('hello', activeVehicle, performanceRecords);
    setMessages([resetMsg]);
  };

  const quickPrompts = [
    { label: '⚡ 20% to 80% Fast Charging Time', query: 'How long to charge 20% to 80% on a 50 kW charger?' },
    { label: '🛣️ Real Highway Range with AC', query: 'What is my real highway range with AC on at 100 km/h?' },
    { label: '🏨 Hotel 15A Socket Safety', query: 'Can I safely charge at a hotel 15A socket overnight?' },
    { label: '🔋 Why Charging Slows After 80%', query: 'Why does fast charging slow down after 80%?' },
    { label: '🌧️ Monsoon & Rain Driving Tips', query: 'Best charging and driving tips for heavy rain?' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-13rem)] sm:h-[calc(100vh-10rem)] max-w-5xl mx-auto space-y-3 sm:space-y-4">
      {/* 1. Context Banner */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[#0D0D14] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#00FF66]/10 text-[#00FF66] flex items-center justify-center font-bold shrink-0">
            {isBike ? <Bike className="w-5 h-5" /> : <Car className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#00FF66] font-bold">
                GROUNDED COPILOT CONTEXT
              </span>
              <Badge variant="compatible" size="sm">
                {isBike ? 'Electric 2-Wheeler' : 'Electric Car'}
              </Badge>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-white font-extrabold text-sm">
                {activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'Generic EV Profile'}
              </span>
              {activeVehicle && (
                <>
                  <span className="text-gray-500">•</span>
                  <span className="text-gray-300 font-mono">
                    {activeVehicle.batteryCapacityKwh} kWh Pack
                  </span>
                  <span className="text-gray-500">•</span>
                  <span className="text-[#00FF66] font-mono font-semibold">
                    {summary.avgDistancePerPercent ? `${summary.avgDistancePerPercent} km/% avg` : 'Factory Baseline'}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearChat}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            className="text-xs text-gray-400 hover:text-white"
          >
            Clear Chat
          </Button>
          <Link
            href="/dashboard/health"
            className="text-xs text-[#00FF66] hover:underline font-semibold font-mono"
          >
            View EV Health →
          </Link>
        </div>
      </div>

      {/* 2. Chat Stream Box */}
      <Card className="flex-1 p-4 sm:p-6 bg-[#09090D] border-white/10 overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/20 flex items-center justify-center font-bold shrink-0 mt-1">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-[#00FF66] text-[#070709] font-medium rounded-br-none shadow-[0_0_20px_rgba(0,255,102,0.15)]'
                  : 'bg-[#12121A] text-gray-200 border border-white/10 rounded-bl-none space-y-2'
              }`}
            >
              {/* Message Content */}
              <div className="space-y-2 whitespace-pre-line prose-invert">
                {msg.text}
              </div>

              {/* Quick Follow-up Chips for Assistant */}
              {msg.metadata?.quickFollowUps && msg.metadata.quickFollowUps.length > 0 && (
                <div className="pt-3 border-t border-white/10 mt-3 space-y-1.5">
                  <span className="text-[10px] font-mono uppercase text-gray-400 block font-semibold">
                    Suggested Follow-ups:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.metadata.quickFollowUps.map((fu, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSendMessage(fu)}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-[#00FF66]/15 hover:text-[#00FF66] border border-white/10 hover:border-[#00FF66]/30 text-[11px] text-gray-300 transition-colors text-left flex items-center gap-1"
                      >
                        <span>{fu}</span>
                        <ChevronRight className="w-3 h-3 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div
                className={`text-[10px] font-mono pt-1 text-right ${
                  msg.sender === 'user' ? 'text-[#070709]/70' : 'text-gray-500'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>

            {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-white/10 text-white flex items-center justify-center font-bold shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 items-center text-xs text-[#00FF66] font-mono">
            <div className="w-8 h-8 rounded-xl bg-[#00FF66]/10 text-[#00FF66] border border-[#00FF66]/20 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-[#12121A] border border-white/10 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#00FF66] animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full bg-[#00FF66] animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full bg-[#00FF66] animate-bounce" style={{ animationDelay: '300ms' }} />
              <span className="text-gray-400 text-xs pl-2">Analyzing {activeVehicle ? activeVehicle.model : 'EV'} telemetry & charging curve...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </Card>

      {/* 3. Quick Suggestion Prompt Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs shrink-0">
        <span className="text-[10px] font-mono text-gray-500 uppercase shrink-0">
          Ask:
        </span>
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(p.query)}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-colors shrink-0 text-xs flex items-center gap-1.5"
          >
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {/* 4. Chat Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2 shrink-0"
      >
        <div className="relative flex-1">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Ask ChargeGoh AI about ${activeVehicle ? `${activeVehicle.brand} ${activeVehicle.model}` : 'your EV'} charging, range, or battery care...`}
            className="w-full bg-[#0D0D14] border border-white/15 focus:border-[#00FF66] rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#00FF66] transition-colors pr-10"
          />
          <Sparkles className="w-4 h-4 text-[#00FF66] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
        </div>

        <Button
          type="submit"
          variant="neon"
          size="md"
          disabled={!inputText.trim() || isTyping}
          className="rounded-2xl shrink-0 px-5"
          leftIcon={<Send className="w-4 h-4" />}
        >
          Send
        </Button>
      </form>
    </div>
  );
};
