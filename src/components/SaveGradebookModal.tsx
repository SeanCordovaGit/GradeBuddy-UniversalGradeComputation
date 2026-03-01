"use client";

import { Save } from "lucide-react";

interface SaveGradebookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSaving: boolean;
}

export default function SaveGradebookModal({ isOpen, onClose, onConfirm, isSaving }: SaveGradebookModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity" onClick={!isSaving ? onClose : undefined} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-sm rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center text-[#c2410c] dark:text-amber-500">
            <Save size={32} />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-900 dark:text-white">
              Save <span className="text-[#c2410c]">Grades?</span>
            </h2>
            <p className="text-sm text-neutral-500 font-medium">
              Are you sure you want to save your current grades and syllabus setup to the database?
            </p>
          </div>

          <div className="flex w-full gap-3 pt-4">
            <button 
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 px-4 py-3 rounded-xl font-bold border-2 border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all text-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button 
              onClick={onConfirm}
              disabled={isSaving}
              className="flex-1 flex justify-center items-center gap-2 px-4 py-3 rounded-xl font-bold bg-[#c2410c] text-white hover:bg-[#9a3412] transition-all shadow-lg shadow-orange-900/20 text-sm disabled:opacity-50"
            >
                            {isSaving ? <span className="animate-pulse">Saving...</span> : "Yes, Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}