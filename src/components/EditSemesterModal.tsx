"use client";

import { useState, useEffect } from "react";
import { Calendar, ChevronDown, Check, ChevronLeft, ChevronRight, X } from "lucide-react";

interface Semester {
  id: string;
  name: string;
  academicYear: string;
  college: string | null;
  hasMonthlies: boolean;
  hasShiftings: boolean;
  hasMidterms?: boolean;
}

interface EditSemesterModalProps {
  isOpen: boolean;
  onClose: () => void;
  semester: Semester;
  onSuccess: () => void;
}

export default function EditSemesterModal({ isOpen, onClose, semester, onSuccess }: EditSemesterModalProps) {
  const [isYearPickerOpen, setIsYearPickerOpen] = useState(false);
  
  // 🌟 GRID LOGIC: Starting at 2020 to match your Add Modal
  const [baseYear, setBaseYear] = useState(2020);
  
  const [formData, setFormData] = useState({
    name: semester.name,
    academicYear: semester.academicYear,
    college: semester.college ?? "",
    hasMonthlies: semester.hasMonthlies,
    hasShiftings: semester.hasShiftings || false,
    hasMidterms: semester.hasMidterms || false, 
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (semester) {
      setFormData({
        name: semester.name,
        academicYear: semester.academicYear,
        college: semester.college ?? "",
        hasMonthlies: semester.hasMonthlies,
        hasShiftings: semester.hasShiftings || false,
        hasMidterms: semester.hasMidterms || false,
      });

      // Adjust baseYear to show the current selected year range if it's out of view
      const startYear = parseInt(semester.academicYear.split('-')[0]);
      if (!isNaN(startYear) && (startYear < baseYear || startYear > baseYear + 11)) {
        setBaseYear(Math.floor(startYear / 12) * 12);
      }
    }
  }, [semester, isOpen, baseYear]);

  // Generate the 12 years for the current grid view (3x4)
  const yearGrid = Array.from({ length: 12 }, (_, i) => baseYear + i);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/semesters/${semester.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        onSuccess();
        onClose();
      } else {
        console.error("Failed to update semester");
      }
    } catch (error) {
      console.error("Update failed:", error);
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
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-md rounded-[2rem] shadow-2xl p-5 sm:p-8 animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
          <X size={20} />
        </button>

        <h2 className="text-2xl sm:text-3xl font-black mb-6 sm:mb-8 uppercase tracking-tighter">
          Edit <span className="text-[#c2410c]">Term</span> 🐯
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <div className="space-y-2">
            <label className="text-[11px] font-black uppercase text-neutral-400 tracking-widest ml-1">Academic Term</label>
            <div className="relative">
              <select 
                className="w-full p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900 focus:border-[#c2410c] outline-none transition-all appearance-none cursor-pointer font-bold text-base sm:text-lg"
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
            <label className="text-[11px] font-black uppercase text-neutral-400 tracking-widest ml-1">Academic Year</label>
            <button type="button" onClick={() => setIsYearPickerOpen(!isYearPickerOpen)} className={`w-full p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 flex items-center justify-between transition-all font-bold text-base sm:text-lg ${isYearPickerOpen ? "border-[#c2410c] bg-orange-50 dark:bg-orange-950/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"}`}>
              <div className="flex items-center gap-3">
                <Calendar size={18} className="text-[#c2410c] sm:w-5 sm:h-5" />
                <span>{formData.academicYear}</span>
              </div>
              <ChevronDown className={`transition-transform duration-300 ${isYearPickerOpen ? "rotate-180" : ""}`} size={20} />
            </button>

            {isYearPickerOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 p-5 bg-white dark:bg-neutral-900 border-2 border-amber-100 dark:border-neutral-800 rounded-3xl shadow-xl z-20 animate-in slide-in-from-top-2 duration-200">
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

          <div className="space-y-2 pb-1 sm:pb-2">
            <label className="text-[11px] font-black uppercase text-neutral-400 tracking-widest ml-1">College</label>
            <input required type="text" pattern="^[A-Za-z\s]+$" className="w-full p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 border-neutral-100 dark:border-neutral-900 bg-transparent focus:border-[#c2410c] outline-none transition-all font-bold text-base sm:text-lg uppercase" value={formData.college} onChange={(e) => setFormData({...formData, college: e.target.value.replace(/[0-9]/g, "").toUpperCase()})} />
          </div>

          <div className="space-y-2 sm:space-y-3 pb-1 sm:pb-2">
            {/* Toggles */}
            <div onClick={handleToggleMonthlies} className={`group flex items-center justify-between p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 cursor-pointer transition-all ${formData.hasMonthlies ? "border-[#c2410c] bg-orange-50 dark:bg-orange-950/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"}`}>
              <div className="flex flex-col">
                <span className={`font-bold text-xs sm:text-sm ${formData.hasMonthlies ? "text-[#c2410c]" : "text-neutral-600 dark:text-neutral-300"}`}>Monthlys</span>
                <span className="text-[9px] sm:text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Adds Monthly Grades</span>
              </div>
              <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg border-2 flex items-center justify-center transition-all ${formData.hasMonthlies ? "bg-[#c2410c] border-[#c2410c] text-white" : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"}`}>
                {formData.hasMonthlies && <Check size={14} strokeWidth={4} />}
              </div>
            </div>

            <div onClick={handleToggleMidterms} className={`group flex items-center justify-between p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 cursor-pointer transition-all ${formData.hasMidterms ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"}`}>
              <div className="flex flex-col">
                <span className={`font-bold text-xs sm:text-sm ${formData.hasMidterms ? "text-indigo-600 dark:text-indigo-400" : "text-neutral-600 dark:text-neutral-300"}`}>Midterms</span>
                <span className="text-[9px] sm:text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Adds Midterms Column</span>
              </div>
              <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg border-2 flex items-center justify-center transition-all ${formData.hasMidterms ? "bg-indigo-500 border-indigo-500 text-white" : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"}`}>
                {formData.hasMidterms && <Check size={14} strokeWidth={4} />}
              </div>
            </div>

            <div onClick={handleToggleShiftings} className={`group flex items-center justify-between p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 cursor-pointer transition-all ${formData.hasShiftings ? "border-[#facc15] bg-amber-50 dark:bg-amber-900/20" : "border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-900"}`}>
              <div className="flex flex-col">
                <span className={`font-bold text-xs sm:text-sm ${formData.hasShiftings ? "text-amber-600 dark:text-amber-500" : "text-neutral-600 dark:text-neutral-300"}`}>Shiftings</span>
                <span className="text-[9px] sm:text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Replaces Prelims</span>
              </div>
              <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg border-2 flex items-center justify-center transition-all ${formData.hasShiftings ? "bg-[#facc15] border-[#facc15] text-amber-900" : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900"}`}>
                {formData.hasShiftings && <Check size={14} strokeWidth={4} />}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-3 sm:pt-4 border-t-2 border-neutral-50 dark:border-neutral-900 mt-2 sm:mt-0">
            <button type="button" onClick={onClose} className="flex-1 px-3 sm:px-4 py-3 sm:py-4 rounded-xl font-bold text-neutral-500 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-all text-sm">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 px-3 sm:px-4 py-3 sm:py-4 rounded-xl font-bold bg-[#c2410c] text-white hover:bg-[#9a3412] disabled:opacity-50 transition-all shadow-lg shadow-orange-900/20 text-sm active:scale-95">
              {isSubmitting ? "Updating..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}