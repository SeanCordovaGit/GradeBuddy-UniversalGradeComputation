"use client";

import { useState } from "react";

interface AddSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  semesterId: string;
  hasMonthlies: boolean;
  onSuccess: () => void;
}

export default function AddSubjectModal({ isOpen, onClose, semesterId, hasMonthlies, onSuccess }: AddSubjectModalProps) {
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    lecUnits: 3,
    labUnits: 0,
    monthlies: "",
    prelims: "",
    finals: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, semesterId }),
      });

      if (response.ok) {
        // Reset form for the next time it opens
        setFormData({ code: "", description: "", lecUnits: 3, labUnits: 0, monthlies: "", prelims: "", finals: "" });
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error("Submission failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-lg rounded-3xl shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
        <h2 className="text-3xl font-black mb-6 uppercase tracking-tight">
          Add <span className="text-[#c2410c]">Subject</span> 📚
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Subject Code</label>
              <input 
                required
                className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900 focus:border-[#c2410c] outline-none transition-all font-bold uppercase"
                value={formData.code}
                onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                placeholder="e.g. CS2101"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Description</label>
              <input 
                required
                className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900 focus:border-[#c2410c] outline-none transition-all font-bold"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="e.g. Data Structures and Algorithms"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Lec Units</label>
              <input 
                type="number"
                step="0.5"
                required
                className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-transparent focus:border-[#c2410c] outline-none font-bold text-center"
                value={formData.lecUnits}
                onChange={(e) => setFormData({...formData, lecUnits: parseFloat(e.target.value)})}
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Lab Units</label>
              <input 
                type="number"
                step="0.5"
                required
                className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-transparent focus:border-[#c2410c] outline-none font-bold text-center"
                value={formData.labUnits}
                onChange={(e) => setFormData({...formData, labUnits: parseFloat(e.target.value)})}
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/10 border-2 border-amber-100/50 dark:border-amber-900/20 space-y-4">
            <p className="text-xs font-bold text-amber-800 dark:text-amber-500 uppercase tracking-wider text-center">Optional: Initial Grades</p>
            <div className={`grid gap-3 ${hasMonthlies ? 'grid-cols-3' : 'grid-cols-2'}`}>
              
              {hasMonthlies && (
                <div>
                  <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Monthlys</label>
                  <input 
                    type="number"
                    max="100"
                    className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 focus:border-amber-500 outline-none font-bold text-center"
                    value={formData.monthlies}
                    onChange={(e) => setFormData({...formData, monthlies: e.target.value})}
                    placeholder="--"
                  />
                </div>
              )}
              
              <div>
                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Prelims</label>
                <input 
                  type="number"
                  max="100"
                  className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 focus:border-amber-500 outline-none font-bold text-center"
                  value={formData.prelims}
                  onChange={(e) => setFormData({...formData, prelims: e.target.value})}
                  placeholder="--"
                />
              </div>
              
              <div>
                <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Finals</label>
                <input 
                  type="number"
                  max="100"
                  className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 focus:border-amber-500 outline-none font-bold text-center"
                  value={formData.finals}
                  onChange={(e) => setFormData({...formData, finals: e.target.value})}
                  placeholder="--"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t-2 border-neutral-50 dark:border-neutral-900">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-4 py-4 rounded-xl font-bold text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all text-sm"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-4 py-4 rounded-xl font-bold bg-[#c2410c] text-white hover:bg-[#9a3412] disabled:opacity-50 transition-all shadow-lg shadow-orange-900/20 text-sm"
            >
              {isSubmitting ? "Saving..." : "Save Subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}