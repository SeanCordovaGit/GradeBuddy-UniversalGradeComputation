"use client";

import { Info, PlusCircle, Target, Calculator, X, MousePointerClick } from "lucide-react";

interface HowToUseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HowToUseModal({ isOpen, onClose }: HowToUseModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-lg rounded-[2.5rem] shadow-2xl p-8 animate-in fade-in zoom-in duration-300">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl text-neutral-400 hover:text-neutral-800 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-3xl font-black mb-2 uppercase tracking-tighter flex items-center gap-3">
          <Info className="text-[#c2410c]" size={32} />
          How it <span className="text-[#c2410c]">Works</span>
        </h2>
        <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-8">
          Your step-by-step guide to tracking grades and predicting the future.
        </p>
        
        <div className="space-y-6">
          {/* Step 1 */}
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-[#c2410c] dark:text-amber-500 rounded-2xl flex-shrink-0">
              <PlusCircle size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-none mb-1">1. Add a Subject</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Click the <strong>"+ Add Subject"</strong> button. Enter your course code (e.g., CC6767) and make sure your Lec/Lab units are correct.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl flex-shrink-0">
              <MousePointerClick size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-none mb-1">2. Open the Subject</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Once it appears on your table, <strong>press the subject name</strong> (it highlights in orange when you hover). This opens that specific subject's dashboard.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex-shrink-0">
              <Calculator size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-none mb-1">3. Log Your Grades</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Inside the subject page, input your actual raw scores for your Prelims, Shiftings, or Finals. The engine instantly transmutes them to the University scale.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-2xl flex-shrink-0">
              <Target size={24} />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-none mb-1">4. Predict the Future</h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Use the <strong>"What-If"</strong> target inputs to play around. Type in a hypothetical Final Exam score to see exactly what you need to pass!
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t-2 border-neutral-100 dark:border-neutral-900">
          <button 
            onClick={onClose}
            className="w-full px-4 py-4 rounded-2xl font-bold bg-[#c2410c] text-white hover:bg-[#9a3412] transition-all shadow-lg shadow-orange-900/20 text-sm active:scale-95"
          >
           GOT IT 🐯  
          </button>
        </div>
      </div>
    </div>
  );
}