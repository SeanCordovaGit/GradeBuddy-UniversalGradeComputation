"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react"; // 🌟 NEW: Added icon for the dropdown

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
    finalRating: "", 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        semesterId,
        monthlies: formData.monthlies ? parseFloat(formData.monthlies) : null,
        prelims: formData.prelims ? parseFloat(formData.prelims) : null,
        finalRating: formData.finalRating ? parseFloat(formData.finalRating) : null,
      };

      const response = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setFormData({ code: "", description: "", lecUnits: 3, labUnits: 0, monthlies: "", prelims: "", finalRating: "" });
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
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-lg rounded-[2rem] shadow-2xl p-8 animate-in fade-in zoom-in duration-200">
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

          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/10 border-2 border-amber-100/50 dark:border-amber-900/20 space-y-4 mt-2">
            <p className="text-xs font-bold text-amber-800 dark:text-amber-500 uppercase tracking-wider text-center">Optional: Initial Grades</p>
            <div className={`grid gap-3 ${hasMonthlies ? 'grid-cols-3' : 'grid-cols-2'}`}>
              
              {hasMonthlies && (
                <div>
                  <label className="text-[10px] font-black uppercase text-neutral-400 ml-1">Monthlys</label>
                  <input 
                    type="number"
                    step="0.01"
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
                  step="0.01"
                  className="w-full p-3 rounded-xl border-2 border-neutral-100 dark:border-neutral-900 bg-white dark:bg-neutral-950 focus:border-amber-500 outline-none font-bold text-center"
                  value={formData.prelims}
                  onChange={(e) => setFormData({...formData, prelims: e.target.value})}
                  placeholder="--"
                />
              </div>
              
              {/* 🌟 CHANGED: Swapped input for a strict Transmuted Grade Dropdown */}
              <div>
                <label className="text-[10px] font-black uppercase text-amber-600 dark:text-amber-500 ml-1">Final Grade (TG)</label>
                <div className="relative">
                  <select 
                    className="w-full p-3 rounded-xl border-2 border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/20 focus:border-amber-500 outline-none font-black text-amber-900 dark:text-amber-400 appearance-none text-center cursor-pointer shadow-inner"
                    value={formData.finalRating}
                    onChange={(e) => setFormData({...formData, finalRating: e.target.value})}
                  >
                    <option value="">--</option>
                    <option value="1.00">1.00</option>
                    <option value="1.25">1.25</option>
                    <option value="1.50">1.50</option>
                    <option value="1.75">1.75</option>
                    <option value="2.00">2.00</option>
                    <option value="2.25">2.25</option>
                    <option value="2.50">2.50</option>
                    <option value="2.75">2.75</option>
                    <option value="3.00">3.00</option>
                    <option value="5.00">5.00</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-amber-700/50" size={16} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t-2 border-neutral-50 dark:border-neutral-900">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-4 rounded-xl font-bold text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all text-sm">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-4 rounded-xl font-black bg-[#c2410c] text-white hover:bg-[#9a3412] disabled:opacity-50 transition-all shadow-lg shadow-orange-900/20 text-sm active:scale-95">
              {isSubmitting ? "Saving..." : "Save Subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}