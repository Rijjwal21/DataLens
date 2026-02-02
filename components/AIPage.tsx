
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Plus, Check, Database, Table, BarChart4, ChevronRight, Info } from 'lucide-react';
import { getAIClient } from '../services/geminiService';
import { Dataset, AnalysisAddition } from '../types';
import { Type } from '@google/genai';

interface AIPageProps {
  dataset: Dataset;
  onAddAddition: (addition: AnalysisAddition) => void;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  additionCandidate?: AnalysisAddition;
  isAdded?: boolean;
}

const AIPage: React.FC<AIPageProps> = ({ dataset, onAddAddition }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: `Welcome to the DataLens Neural Explorer. I've finished indexing **${dataset.name}**. \n\nI can help you dive deep into the numbers. Try asking:\n- "What are the top 5 correlations in this data?"\n- "Can you show me a distribution of categorical features?"\n- "Create a scatter plot comparing numeric columns."`
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = getAIClient();
      const prompt = `
        User Question: "${userMessage}"
        Dataset Context: "${dataset.name}" with ${dataset.rows.length} records.
        Schema: ${JSON.stringify(dataset.columns.map(c => ({ name: c.name, type: c.type, summary: c.summary })))}
        
        CRITICAL:
        1. Always format your answer as a professional data science response using Markdown (bolding, lists).
        2. Break answers into readable blocks. Avoid single long paragraphs.
        3. If your answer contains a significant insight or suggests a visualization, ALWAYS provide an actionable "suggestedAddition".

        Return JSON matching:
        {
          "answerMarkdown": "Your structured markdown response...",
          "suggestedAddition": {
             "type": "insight" | "chart",
             "title": "Clear Dashboard Heading",
             "content": "A high-impact summary for the analysis page.",
             "chartConfig": { // REQUIRED if type is 'chart'
                "type": "bar" | "line" | "scatter" | "pie",
                "xKey": "exact_column_name",
                "yKey": "optional_column_name"
             }
          } or null
        }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              answerMarkdown: { type: Type.STRING },
              suggestedAddition: {
                type: Type.OBJECT,
                nullable: true,
                properties: {
                  type: { type: Type.STRING, enum: ['insight', 'chart'] },
                  title: { type: Type.STRING },
                  content: { type: Type.STRING },
                  chartConfig: {
                    type: Type.OBJECT,
                    nullable: true,
                    properties: {
                      type: { type: Type.STRING, enum: ['bar', 'line', 'scatter', 'pie'] },
                      xKey: { type: Type.STRING },
                      yKey: { type: Type.STRING }
                    },
                    required: ['type', 'xKey']
                  }
                },
                required: ['type', 'title', 'content']
              }
            },
            required: ['answerMarkdown']
          }
        }
      });

      const result = JSON.parse(response.text);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        text: result.answerMarkdown,
        additionCandidate: result.suggestedAddition ? {
          id: Math.random().toString(36).substr(2, 9),
          ...result.suggestedAddition
        } : undefined
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', text: "Systems reported an anomaly. I couldn't process that request. Please refine your query." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAddAddition = (msgIndex: number, addition: AnalysisAddition) => {
    onAddAddition(addition);
    setMessages(prev => prev.map((m, i) => i === msgIndex ? { ...m, isAdded: true } : m));
  };

  return (
    <div className="flex h-[80vh] bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-700">
      {/* Knowledge Sidebar */}
      <aside className="hidden lg:flex w-80 bg-slate-50 border-r border-slate-100 flex-col p-10">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200">
            <Bot className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-black text-slate-900 leading-tight">Neural Explorer</h3>
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Context Active</p>
          </div>
        </div>
        
        <div className="space-y-8 flex-1">
          <div>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Active Repository</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-200/60 shadow-sm transition-transform hover:scale-105">
                <Database className="w-5 h-5 text-blue-500" />
                <span className="text-xs font-black text-slate-700 truncate">{dataset.name}</span>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white rounded-2xl border border-slate-200/60 shadow-sm">
                <Table className="w-5 h-5 text-blue-500" />
                <span className="text-xs font-black text-slate-700">{dataset.rows.length.toLocaleString()} Samples</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] text-white shadow-xl shadow-blue-100">
            <Sparkles className="w-6 h-6 mb-4" />
            <h5 className="font-black text-sm mb-2 uppercase tracking-wide">AI Recommendation</h5>
            <p className="text-xs font-bold leading-relaxed text-blue-50">
              Ask for correlations between variables to uncover hidden business drivers.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200">
          <div className="flex items-center gap-2 text-slate-400 font-black text-[10px] uppercase tracking-widest">
            <Info className="w-4 h-4" />
            Analysis Synchronized
          </div>
        </div>
      </aside>

      {/* Exploration Interface */}
      <div className="flex-1 flex flex-col bg-white">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-12 space-y-12 custom-scrollbar bg-slate-50/30">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-lg ${
                msg.role === 'user' ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-blue-600'
              }`}>
                {msg.role === 'user' ? <User className="w-7 h-7" /> : <Bot className="w-7 h-7" />}
              </div>
              
              <div className="flex flex-col gap-4 max-w-[85%]">
                <div className={`p-8 rounded-[2.5rem] shadow-xl font-medium leading-[1.7] ${
                  msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none shadow-blue-100' 
                  : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none prose prose-slate max-w-none'
                }`}>
                  <div className={`${msg.role === 'assistant' ? 'whitespace-pre-wrap' : ''}`}>
                    {msg.text.split('\n\n').map((para, pIdx) => (
                      <p key={pIdx} className="mb-4 last:mb-0">
                        {para.startsWith('-') || para.startsWith('*') ? (
                          <span className="block pl-4 border-l-2 border-blue-200">{para}</span>
                        ) : para}
                      </p>
                    ))}
                  </div>
                </div>

                {msg.additionCandidate && (
                  <div className="bg-indigo-50 border border-indigo-100 rounded-[2.5rem] p-8 shadow-inner animate-in slide-in-from-top-4 duration-500">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm">
                           {msg.additionCandidate.type === 'chart' ? <BarChart4 className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                        </div>
                        <div>
                          <p className="text-[11px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-1">Discovery Recommendation</p>
                          <h5 className="text-xl font-black text-indigo-900">{msg.additionCandidate.title}</h5>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2">
                        <p className="text-[10px] font-black text-indigo-400 uppercase">Wanna add this to your Analysis Page?</p>
                        {!msg.isAdded ? (
                          <button 
                            onClick={() => handleAddAddition(idx, msg.additionCandidate!)}
                            className="bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-black text-sm flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95 group"
                          >
                            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
                            Pin to Dashboard
                          </button>
                        ) : (
                          <div className="flex items-center gap-3 text-emerald-600 bg-white px-8 py-3.5 rounded-2xl border border-emerald-200 font-black text-sm shadow-sm">
                            <Check className="w-5 h-5" />
                            Insight Pinned
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="p-6 bg-white/40 rounded-3xl border border-indigo-200/50">
                      <p className="text-sm text-indigo-800 font-bold leading-relaxed italic">
                        {msg.additionCandidate.content}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex items-center gap-4 animate-in fade-in duration-300">
              <div className="w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center">
                <Bot className="w-6 h-6 text-blue-600" />
              </div>
              <div className="bg-white border border-slate-100 px-6 py-4 rounded-[1.5rem] rounded-tl-none shadow-sm flex gap-2">
                <div className="w-2.5 h-2.5 bg-blue-200 rounded-full animate-bounce" />
                <div className="w-2.5 h-2.5 bg-blue-400 rounded-full animate-bounce delay-100" />
                <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce delay-200" />
              </div>
            </div>
          )}
        </div>

        {/* Input Dock */}
        <div className="p-10 bg-white border-t border-slate-100">
          <div className="max-w-5xl mx-auto flex items-center gap-4">
            <div className="relative flex-1 group">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2rem] blur-xl opacity-0 group-focus-within:opacity-20 transition-opacity duration-500"></div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Probe the data... (e.g. 'Compare price against sales volume')"
                className="relative w-full pl-8 pr-16 py-6 bg-slate-50 border border-slate-200 rounded-[2rem] text-base font-bold text-slate-800 placeholder:text-slate-400 focus:ring-0 focus:border-blue-500 focus:bg-white transition-all outline-none"
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest hidden md:block">Press Enter</span>
                <ChevronRight className="w-5 h-5 text-slate-300" />
              </div>
            </div>
            <button 
              onClick={handleSend}
              disabled={isTyping}
              className="bg-slate-900 text-white p-6 rounded-[2rem] hover:bg-slate-800 transition-all shadow-2xl shadow-slate-200 disabled:opacity-50 active:scale-95 group shrink-0"
            >
              <Send className="w-7 h-7 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIPage;
