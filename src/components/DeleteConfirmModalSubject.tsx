"use client";

import { AlertTriangle } from "lucide-react";

interface DeleteConfirmModalSubjectProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName: string;
}

export default function DeleteConfirmModalSubject({ isOpen, onClose, onConfirm, itemName }: DeleteConfirmModalSubjectProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-red-200 dark:border-red-900/30 w-full max-w-sm rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-950/50 rounded-full flex items-center justify-center text-red-600">
            <AlertTriangle size={32} />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-900 dark:text-white">
              Delete <span className="text-red-600">Subject?</span>
            </h2>
            <p className="text-sm text-neutral-500 font-medium">
              Are you sure you want to delete <span className="font-bold text-neutral-800 dark:text-neutral-200">"{itemName}"</span>? This action cannot be undone.
            </p>
          </div>

          <div className="flex w-full gap-3 pt-4">
            <button 
              onClick={onClose}
              className="flex-1 px-4 py-3 rounded-xl font-bold border-2 border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all text-sm"
            >
              No, Keep it
            </button>
            <button 
              onClick={onConfirm}
              className="flex-1 px-4 py-3 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 transition-all shadow-lg shadow-red-900/20 text-sm"
            >
              Yes, Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}