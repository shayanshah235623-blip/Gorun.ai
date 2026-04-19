import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Send, Calculator, X, Sparkles } from 'lucide-react';
import { interpretQuickCalculate } from '../lib/gemini';

interface QuickCalculatorProps {
  onClose: () => void;
}

export const QuickCalculator: React.FC<QuickCalculatorProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'gogi'; text: string }[]>([
    { role: 'gogi', text: 'Salam! Gorun haazir hai. Aap kya calculate karna chahte hain? (e.g., "calculate my CPC" or "what is my ROI")' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [calcState, setCalcState] = useState<{ type: string; missing: string[]; data: any } | null>(null);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    if (!calcState) {
      const resp = await interpretQuickCalculate(userMsg);
      if (resp.calculationType !== 'unknown') {
        setCalcState({ type: resp.calculationType, missing: resp.missingFields, data: {} });
        setMessages(prev => [...prev, { role: 'gogi', text: resp.response }]);
      } else {
        setMessages(prev => [...prev, { role: 'gogi', text: "Main ye nahi samajh paya. Aap CPC, ROI, ROAS ya Leads calculate karwa sakte hain." }]);
      }
    } else {
      // Process missing fields (this is a simplified logic)
      // In a real app, I'd parse the numbers from user input
      const numbers = userMsg.match(/\d+(\.\d+)?/g);
      if (numbers && numbers.length > 0) {
        const value = Number(numbers[0]);
        const nextMissing = calcState.missing.slice(1);
        const nextData = { ...calcState.data, [calcState.missing[0]]: value };

        if (nextMissing.length === 0) {
          // Calculate final result
          let resultText = '';
          if (calcState.type === 'cpc') {
             const spend = nextData['spend'] || nextData['budget'] || 0;
             const clicks = nextData['clicks'] || 0;
             const cpc = clicks > 0 ? spend / clicks : 0;
             resultText = `📊 Aapka CPC **${cpc.toFixed(2)}** hai.`;
          } else if (calcState.type === 'roi') {
             const spend = nextData['spend'] || nextData['budget'] || 0;
             const revenue = nextData['revenue'] || 0;
             const roi = spend > 0 ? ((revenue - spend) / spend) * 100 : 0;
             resultText = `📊 Aapka ROI **${roi.toFixed(1)}%** hai.`;
          } else if (calcState.type === 'roas') {
             const spend = nextData['spend'] || nextData['budget'] || 0;
             const revenue = nextData['revenue'] || 0;
             const roas = spend > 0 ? revenue / spend : 0;
             resultText = `📊 Aapka ROAS **${roas.toFixed(2)}x** hai.`;
          } else if (calcState.type === 'leads') {
             const spend = nextData['spend'] || nextData['budget'] || 0;
             const cpl = nextData['cpl'] || 0;
             const leads = cpl > 0 ? spend / cpl : 0;
             resultText = `📊 Aapko takreeban **${Math.round(leads)} leads** mil sakti hain.`;
          }
          
          setMessages(prev => [...prev, { role: 'gogi', text: `${resultText}\n\nKoi aur calculation chahiye? Gogi hamesha haazir hai! 🚀` }]);
          setCalcState(null);
        } else {
          setCalcState({ ...calcState, missing: nextMissing, data: nextData });
          setMessages(prev => [...prev, { role: 'gogi', text: `Shukriya! Ab please ${nextMissing[0]} batayein.` }]);
        }
      } else {
        setMessages(prev => [...prev, { role: 'gogi', text: "Please enter a number." }]);
      }
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden h-[600px]"
      >
        <div className="bg-primary p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            <h2 className="font-bold uppercase tracking-tight">Gorun's Quick Calculator</h2>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl text-sm font-medium ${
                m.role === 'user' 
                  ? 'bg-primary text-white rounded-tr-none' 
                  : 'bg-slate-100 text-app-text rounded-tl-none border border-app-border shadow-sm'
              }`}>
                {m.text.split('\n').map((line, j) => (
                  <p key={j} className={line.startsWith('📊') ? 'font-bold mt-2 text-primary' : ''}>{line}</p>
                ))}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 p-3 rounded-2xl animate-pulse text-xs font-bold text-app-text-muted">
                Gorun is thinking...
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-app-border flex gap-2">
          <input
            type="text"
            className="flex-1 bg-slate-50 border border-app-border rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-primary text-sm font-medium"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="bg-primary text-white p-2 rounded-xl hover:opacity-90 transition-colors shadow-sm"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
