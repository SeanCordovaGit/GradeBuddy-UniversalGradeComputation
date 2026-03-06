"use client";

import { useState, useEffect } from "react";
import { Save, BookOpen, X } from "lucide-react";

interface QuickEditSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  subject: any;
}

export default function QuickEditSubjectModal({ isOpen, onClose, onSuccess, subject }: QuickEditSubjectModalProps) {
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [lecUnits, setLecUnits] = useState(3);
  const [labUnits, setLabUnits] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (subject && isOpen) {
      setCode(subject.code || "");
      setDescription(subject.description || "");
      setLecUnits(subject.lecUnits || 0);
      setLabUnits(subject.labUnits || 0);
    }
  }, [subject, isOpen]);

  if (!isOpen || !subject) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/subjects/${subject.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, description, lecUnits, labUnits }),
      });

      if (response.ok) {
        onSuccess();
        onClose();
      } else {
        alert("Failed to update subject.");
      }
    } catch (error) {
      console.error("Error updating subject:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-md rounded-[2rem] shadow-2xl p-5 sm:p-8 animate-in fade-in zoom-in duration-300">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
          <X size={20} />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-[#c2410c] dark:text-amber-500 rounded-2xl">
            <BookOpen size={24} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight leading-none">Quick <span className="text-[#c2410c]">Edit</span></h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-black uppercase tracking-widest text-neutral-500 ml-1">Course Code</label>
            <input required type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-4 py-3 rounded-xl font-bold uppercase focus:border-[#c2410c] outline-none transition-all" />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-black uppercase tracking-widest text-neutral-500 ml-1">Description</label>
            <input required type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-4 py-3 rounded-xl font-bold focus:border-[#c2410c] outline-none transition-all" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-neutral-500 ml-1">Lec Units</label>
              <input required type="number" min="0" value={lecUnits} onChange={(e) => setLecUnits(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-4 py-3 rounded-xl font-bold focus:border-[#c2410c] outline-none transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-black uppercase tracking-widest text-neutral-500 ml-1">Lab Units</label>
              <input required type="number" min="0" value={labUnits} onChange={(e) => setLabUnits(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-4 py-3 rounded-xl font-bold focus:border-[#c2410c] outline-none transition-all" />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t-2 border-neutral-100 dark:border-neutral-900 mt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl font-bold sbg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 transition-colors text-sm">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 flex justify-center items-center gap-2 py-3 rounded-xl font-black bg-[#c2410c] text-white hover:bg-[#9a3412] shadow-lg shadow-orange-900/20 transition-all active:scale-95 disabled:opacity-50 text-sm">
              <Save size={18} /> {isSubmitting ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}