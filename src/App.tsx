/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { create, all } from 'mathjs';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, 
  Delete, 
  X, 
  Trash2,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const math = create(all);

type HistoryItem = {
  expression: string;
  result: string;
  timestamp: number;
};

const STORAGE_KEY = 'minima_calc_history';

export default function App() {
  const [display, setDisplay] = useState('0');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDeg, setIsDeg] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const displayRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load history', e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleNumber = (num: string) => {
    setDisplay(prev => (prev === '0' ? num : prev + num));
  };

  const handleOperator = (op: string) => {
    setDisplay(prev => prev + op);
  };

  const clear = () => {
    setDisplay('0');
  };

  const backspace = () => {
    setDisplay(prev => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  };

  const calculate = () => {
    if (display === '0' || !display) return;
    try {
      let expression = display;
      
      if (isDeg) {
        expression = expression.replace(/sin\(([^)]+)\)/g, 'sin($1 deg)');
        expression = expression.replace(/cos\(([^)]+)\)/g, 'cos($1 deg)');
        expression = expression.replace(/tan\(([^)]+)\)/g, 'tan($1 deg)');
      }

      const result = math.evaluate(expression);
      const formattedResult = math.format(result, { precision: 10 });
      
      const newItem = { expression: display, result: formattedResult, timestamp: Date.now() };
      setHistory(prev => [newItem, ...prev.slice(0, 49)]);
      setDisplay(formattedResult);
    } catch (error) {
      setDisplay('Error');
      setTimeout(() => setDisplay('0'), 1500);
    }
  };

  const addFunction = (fn: string) => {
    setDisplay(prev => (prev === '0' ? `${fn}(` : `${prev}${fn}(`));
  };

  const addConstant = (c: string) => {
    setDisplay(prev => (prev === '0' ? c : prev + c));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const Button = ({ 
    children, 
    onClick, 
    className, 
    variant = 'num' 
  }: { 
    children: React.ReactNode; 
    onClick: () => void; 
    className?: string;
    variant?: 'num' | 'op' | 'fn' | 'action'
  }) => (
    <button
      onClick={onClick}
      className={cn(
        "btn-calc",
        variant === 'num' && "btn-num",
        variant === 'op' && "btn-op",
        variant === 'fn' && "btn-fn",
        variant === 'action' && "btn-action",
        className
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-md calc-container flex flex-col h-[700px]">
        {/* Header */}
        <div className="px-6 py-4 flex justify-between items-center border-b border-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Minima Calc</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsDeg(!isDeg)}
              className={cn(
                "text-[10px] font-bold px-2 py-1 rounded-md transition-all",
                isDeg ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-400"
              )}
            >
              {isDeg ? 'DEG' : 'RAD'}
            </button>
            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
            >
              <History size={18} />
            </button>
          </div>
        </div>

        {/* Display */}
        <div className="flex-1 px-8 py-6 flex flex-col justify-end items-end overflow-hidden">
          <div className="w-full text-right text-slate-400 text-sm font-mono mb-2 h-6 overflow-hidden truncate">
            {display !== '0' && display}
          </div>
          <div className="w-full text-right text-5xl font-light text-slate-800 tracking-tight overflow-x-auto scrollbar-hide whitespace-nowrap">
            {display}
          </div>
        </div>

        {/* Controls Toggle */}
        <button 
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="mx-auto mb-2 p-1 text-slate-300 hover:text-indigo-400 transition-colors"
        >
          {showAdvanced ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
        </button>

        {/* Keypad */}
        <div className="p-4 bg-white">
          <AnimatePresence initial={false}>
            {showAdvanced && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="grid grid-cols-4 gap-2 mb-2 overflow-hidden"
              >
                <Button onClick={() => addFunction('sin')} variant="fn">sin</Button>
                <Button onClick={() => addFunction('cos')} variant="fn">cos</Button>
                <Button onClick={() => addFunction('tan')} variant="fn">tan</Button>
                <Button onClick={() => addConstant('pi')} variant="fn">π</Button>
                <Button onClick={() => addFunction('log')} variant="fn">log</Button>
                <Button onClick={() => addFunction('ln')} variant="fn">ln</Button>
                <Button onClick={() => addFunction('sqrt')} variant="fn">√</Button>
                <Button onClick={() => handleOperator('^')} variant="fn">xʸ</Button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-4 gap-2">
            <Button onClick={clear} variant="op" className="text-rose-500 bg-rose-50 hover:bg-rose-100">AC</Button>
            <Button onClick={() => handleNumber('(')} variant="op">(</Button>
            <Button onClick={() => handleNumber(')')} variant="op">)</Button>
            <Button onClick={() => handleOperator('/')} variant="op">÷</Button>

            <Button onClick={() => handleNumber('7')}>7</Button>
            <Button onClick={() => handleNumber('8')}>8</Button>
            <Button onClick={() => handleNumber('9')}>9</Button>
            <Button onClick={() => handleOperator('*')} variant="op">×</Button>

            <Button onClick={() => handleNumber('4')}>4</Button>
            <Button onClick={() => handleNumber('5')}>5</Button>
            <Button onClick={() => handleNumber('6')}>6</Button>
            <Button onClick={() => handleOperator('-')} variant="op">−</Button>

            <Button onClick={() => handleNumber('1')}>1</Button>
            <Button onClick={() => handleNumber('2')}>2</Button>
            <Button onClick={() => handleNumber('3')}>3</Button>
            <Button onClick={() => handleOperator('+')} variant="op">+</Button>

            <Button onClick={() => handleNumber('0')}>0</Button>
            <Button onClick={() => handleNumber('.')}>.</Button>
            <Button onClick={backspace} variant="num">
              <Delete size={20} />
            </Button>
            <Button onClick={calculate} variant="action">=</Button>
          </div>
        </div>

        {/* History Overlay */}
        <AnimatePresence>
          {isHistoryOpen && (
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-white z-50 flex flex-col"
            >
              <div className="px-6 py-4 flex justify-between items-center border-b border-slate-50">
                <span className="text-sm font-bold text-slate-800 uppercase tracking-wider">History</span>
                <div className="flex gap-2">
                  <button 
                    onClick={clearHistory}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                    title="Clear History"
                  >
                    <Trash2 size={18} />
                  </button>
                  <button 
                    onClick={() => setIsHistoryOpen(false)}
                    className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-slate-300">
                    <RotateCcw size={48} className="mb-4 opacity-20" />
                    <p className="text-sm font-medium">No history yet</p>
                  </div>
                ) : (
                  history.map((item, idx) => (
                    <div 
                      key={item.timestamp}
                      className="group cursor-pointer"
                      onClick={() => {
                        setDisplay(item.result);
                        setIsHistoryOpen(false);
                      }}
                    >
                      <div className="text-[10px] text-slate-400 mb-1 font-medium">
                        {new Date(item.timestamp).toLocaleString()}
                      </div>
                      <div className="text-slate-500 text-sm mb-1 truncate">{item.expression}</div>
                      <div className="text-2xl font-light text-indigo-600">= {item.result}</div>
                      <div className="mt-4 h-px bg-slate-50 w-full" />
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <p className="mt-8 text-slate-400 text-[10px] font-medium tracking-[0.2em] uppercase">
        Designed for Clarity
      </p>
    </div>
  );
}
