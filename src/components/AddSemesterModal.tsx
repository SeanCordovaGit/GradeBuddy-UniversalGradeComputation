"use client";

import { useState } from "react";
import { Calendar, ChevronDown, Check, ChevronLeft, ChevronRight } from "lucide-react";

interface AddSemesterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddSemesterModal({ isOpen, onClose, onSuccess }: AddSemesterModalProps) {
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);
  
  // 🌟 GRID LOGIC: baseYear tracks the decade view. 
  // We'll set it to 2020 so your grid starts right where you want it.
  const [baseYear, setBaseYear] = useState(2020);
  const currentYear = new Date().getFullYear();

  // Dynamically set the default to the current academic year string
  const defaultYearString = `${currentYear}-${currentYear + 1}`;

  const [formData, setFormData] = useState({
    name: "1st Semester",
    academicYear: defaultYearString,
    college: "CICS",
    hasMonthlies: false, 
    hasShiftings: false, 
    hasMidterms: false,  
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate the 12 years for the current grid view (3x4)
  const yearGrid = Array.from({ length: 12 }, (_, i) => baseYear + i);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/semesters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        onSuccess();
        onClose();
        setFormData({
          name: "1st Semester",
          academicYear: defaultYearString,
          college: "CICS",
          hasMonthlies: false, 
          hasShiftings: false, 
          hasMidterms: false,  
        });
      }
    } catch (error) {
      console.error("Submission failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleMonthlies = () => {
    setFormData(prev => ({ ...prev, hasMonthlies: !prev.hasMonthlies, hasMidterms: false, hasShiftings: false }));
  };

  const handleToggleMidterms = () => {
    setFormData(prev => ({ ...prev, hasMidterms: !prev.hasMidterms, hasMonthlies: false, hasShiftings: false }));
  };

  const handleToggleShiftings = () => {
    setFormData(prev => ({ ...prev, hasShiftings: !prev.hasShiftings, hasMonthlies: false, hasMidterms: false }));
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-md rounded-3xl shadow-2xl p-6 sm:p-8 animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <h2 className="text-2xl sm:text-3xl font-black mb-6 sm:mb-8 uppercase tracking-tighter">
          Create <span className="text-[#c2410c]">Term</span> 🐯
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Academic Term Selection */}
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase text-neutral-400 tracking-widest ml-1">Academic Term</label>
            <div className="relative">
              <select 
                className="w-full p-3 sm:p-4 rounded-2xl border-2 border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900 focus:border-[#c2410c] outline-none transition-all appearance-none cursor-pointer font-bold text-base sm:text-lg"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              >
                <option value="1st Semester">1st Semester</option>
                <option value="2nd Semester">2nd Semester</option>
                <option value="Special Term">Special Term</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400" size={20} />
            </div>
          </div>

          {/* 🌟 OS-STYLE GRID YEAR PICKER */}
          <div className="space-y-2 relative">
            <label className="text-[11px] font-black uppercase text-neutral-400 tracking-widest ml-1">Select Academic Year</label>
            <button
              type="button"
              onClick={() => setIsYearPickerOpen(!isYearPickerOpen)}
              className={`w-full p-3 sm:p-4 rounded-2xl border-2 flex items-center justify-between transition-all font-bold text-base sm:text-lg ${
                isYearPickerOpen ? "border-[#c2410c] bg-orange-50 dark:bg-orange-950/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"
              }`}
            >
              <div className="flex items-center gap-3">
                <Calendar size={20} className="text-[#c2410c]" />
                <span>{formData.academicYear}</span>
              </div>
              <ChevronDown className={`transition-transform duration-300 ${isYearPickerOpen ? "rotate-180" : ""}`} size={20} />
            </button>

            {isYearPickerOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 p-5 bg-white dark:bg-neutral-900 border-2 border-amber-100 dark:border-neutral-800 rounded-3xl shadow-2xl z-20 animate-in slide-in-from-top-2 duration-200">
                {/* Grid Navigation Header */}
                <div className="flex justify-between items-center mb-4 px-1">
                  <span className="font-black text-neutral-500 dark:text-neutral-400 text-sm">
                    {baseYear} - {baseYear + 11}
                  </span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setBaseYear(baseYear - 12)} className="p-1 hover:text-[#c2410c] transition-colors">
                      <ChevronLeft size={20} />
                    </button>
                    <button type="button" onClick={() => setBaseYear(baseYear + 12)} className="p-1 hover:text-[#c2410c] transition-colors">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>

                {/* 3x4 Grid */}
                <div className="grid grid-cols-4 gap-3">
                  {yearGrid.map((year) => {
                    const range = `${year}-${year + 1}`;
                    const isSelected = formData.academicYear === range;
                    
                    return (
                      <button
                        key={year}
                        type="button"
                        onClick={() => {
                          setFormData({...formData, academicYear: range});
                          setIsYearPickerOpen(false);
                        }}
                        className={`aspect-square flex items-center justify-center rounded-full text-sm font-bold transition-all ${
                          isSelected 
                          ? "bg-[#c2410c] text-white scale-110 shadow-lg shadow-orange-900/20" 
                          : "hover:bg-amber-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
                        }`}
                      >
                        {year}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase text-neutral-400 tracking-widest ml-1">College / Department</label>
            <input 
              required
              type="text"
              pattern="^[A-Za-z\s]+$" 
              className="w-full p-3 sm:p-4 rounded-2xl border-2 border-neutral-100 dark:border-neutral-900 bg-transparent focus:border-[#c2410c] outline-none transition-all font-bold text-base sm:text-lg uppercase"
              value={formData.college}
              onChange={(e) => setFormData({...formData, college: e.target.value.replace(/[0-9]/g, "")})}
              placeholder="e.g. CICS"
            />
          </div>

          <div className="space-y-3 pt-2">
            {/* Toggles */}
            <div onClick={handleToggleMonthlies} className={`group flex items-center justify-between p-3 sm:p-4 rounded-2xl border-2 cursor-pointer transition-all ${formData.hasMonthlies ? "border-[#c2410c] bg-orange-50 dark:bg-orange-950/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"}`}>
              <div className="flex flex-col">
                <span className={`font-bold text-sm ${formData.hasMonthlies ? "text-[#c2410c]" : "text-neutral-600 dark:text-neutral-400"}`}>Do u Have Monthlies?</span>
                <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Adds Monthly Grades</span>
              </div>
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.hasMonthlies ? "bg-[#c2410c] border-[#c2410c] text-white" : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"}`}>
                {formData.hasMonthlies && <Check size={16} strokeWidth={4} />}
              </div>
            </div>

            <div onClick={handleToggleMidterms} className={`group flex items-center justify-between p-3 sm:p-4 rounded-2xl border-2 cursor-pointer transition-all ${formData.hasMidterms ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"}`}>
              <div className="flex flex-col">
                <span className={`font-bold text-sm ${formData.hasMidterms ? "text-indigo-600 dark:text-indigo-400" : "text-neutral-600 dark:text-neutral-400"}`}>Are u Trisem?</span>
                <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Adds Midterms Column</span>
              </div>
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.hasMidterms ? "bg-indigo-500 border-indigo-500 text-white" : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"}`}>
                {formData.hasMidterms && <Check size={16} strokeWidth={4} />}
              </div>
            </div>

            <div onClick={handleToggleShiftings} className={`group flex items-center justify-between p-3 sm:p-4 rounded-2xl border-2 cursor-pointer transition-all ${formData.hasShiftings ? "border-[#facc15] bg-amber-50 dark:bg-amber-900/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"}`}>
              <div className="flex flex-col">
                <span className={`font-bold text-sm ${formData.hasShiftings ? "text-amber-600 dark:text-amber-500" : "text-neutral-600 dark:text-neutral-400"}`}>Do u Have Shiftings?</span>
                <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Replaces Prelims (Pre-Med)</span>
              </div>
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${formData.hasShiftings ? "bg-[#facc15] border-[#facc15] text-amber-900" : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"}`}>
                {formData.hasShiftings && <Check size={16} strokeWidth={4} />}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t-2 border-neutral-50 dark:border-neutral-900">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-4 rounded-2xl font-bold text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all text-sm">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-4 rounded-2xl font-bold bg-[#c2410c] text-white hover:bg-[#9a3412] disabled:opacity-50 transition-all shadow-lg shadow-orange-900/20 text-sm">
              {isSubmitting ? "Processing..." : "Confirm Term"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}