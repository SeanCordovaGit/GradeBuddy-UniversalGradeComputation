"use client";

import { useState, useEffect } from "react";
import { Save, BookOpen, X, Calculator, ChevronDown } from "lucide-react"; // 🌟 NEW: Added ChevronDown

interface QuickEditSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  subject: any;
  semester: any; 
}

export default function QuickEditSubjectModal({ isOpen, onClose, onSuccess, subject, semester }: QuickEditSubjectModalProps) {
  const [code, setCode] = useState("");
  const [description, setDescription] = useState("");
  const [lecUnits, setLecUnits] = useState(3);
  const [labUnits, setLabUnits] = useState(0);
  
  const [monthlies, setMonthlies] = useState<string | number>(""); 
  const [prelims, setPrelims] = useState<string | number>("");
  const [midterms, setMidterms] = useState<string | number>("");
  const [firstShift, setFirstShift] = useState<string | number>("");
  const [secondShift, setSecondShift] = useState<string | number>("");
  const [finals, setFinals] = useState<string | number>("");
  const [finalRating, setFinalRating] = useState<string | number>("");

  useEffect(() => {
    if (subject && isOpen) {
      setCode(subject.code || "");
      setDescription(subject.description || "");
      setLecUnits(subject.lecUnits || 0);
      setLabUnits(subject.labUnits || 0);
      
      setMonthlies(subject.monthlies !== null ? subject.monthlies : "");
      setPrelims(subject.prelims !== null ? subject.prelims : "");
      setMidterms(subject.midterms !== null ? subject.midterms : "");
      setFirstShift(subject.firstShift !== null ? subject.firstShift : "");
      setSecondShift(subject.secondShift !== null ? subject.secondShift : "");
      setFinals(subject.finals !== null ? subject.finals : "");
      
      // Keep it as a properly formatted 2 decimal string so it selects properly in the dropdown
      setFinalRating(subject.finalRating !== null ? Number(subject.finalRating).toFixed(2) : "");
    }
  }, [subject, isOpen]);

  if (!isOpen || !subject || !semester) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const payload = {
        code, description, lecUnits, labUnits,
        monthlies: monthlies === "" ? null : Number(monthlies),
        prelims: prelims === "" ? null : Number(prelims),
        midterms: midterms === "" ? null : Number(midterms),
        firstShift: firstShift === "" ? null : Number(firstShift),
        secondShift: secondShift === "" ? null : Number(secondShift),
        finals: finals === "" ? null : Number(finals),
        finalRating: finalRating === "" ? null : Number(finalRating)
      };

      const response = await fetch(`/api/subjects/${subject.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        onSuccess();
        onClose();
      } else {
        alert("Failed to update subject.");
      }
    } catch (error) {
      console.error("Error updating subject:", error);
    } 
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-md rounded-[2rem] shadow-2xl p-5 sm:p-8 animate-in fade-in zoom-in duration-300 max-h-[90vh] overflow-y-auto custom-scrollbar">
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
          
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-3 space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-1">Course Code</label>
              <input required type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-3 py-2 rounded-xl font-bold uppercase focus:border-[#c2410c] outline-none transition-all" />
            </div>
            <div className="col-span-3 space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-1">Description</label>
              <input required type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-3 py-2 rounded-xl font-bold focus:border-[#c2410c] outline-none transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-1">Lec Units</label>
              <input required type="number" min="0" value={lecUnits} onChange={(e) => setLecUnits(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-3 py-2 rounded-xl font-bold focus:border-[#c2410c] outline-none transition-all text-center" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 ml-1">Lab Units</label>
              <input required type="number" min="0" value={labUnits} onChange={(e) => setLabUnits(Number(e.target.value))} className="w-full bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-200 dark:border-neutral-800 px-3 py-2 rounded-xl font-bold focus:border-[#c2410c] outline-none transition-all text-center" />
            </div>
          </div>

          <div className="pt-4 border-t-2 border-neutral-100 dark:border-neutral-900">
            <label className="text-[10px] font-black uppercase tracking-widest text-[#c2410c] mb-3 flex items-center gap-1">
               <Calculator size={14} /> Quick Grade Override
            </label>
            <div className="grid grid-cols-2 gap-3">
              
              {semester.hasMonthlies && (
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-neutral-500 ml-1">Monthlys</span>
                  <input type="number" step="0.01" value={monthlies} onChange={(e) => setMonthlies(e.target.value)} className="w-full bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 px-3 py-2 rounded-lg font-black focus:border-[#c2410c] outline-none text-center" placeholder="-" />
                </div>
              )}

              {semester.hasShiftings ? (
                <>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-neutral-500 ml-1">1st Shift</span>
                    <input type="number" step="0.01" value={firstShift} onChange={(e) => setFirstShift(e.target.value)} className="w-full bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 px-3 py-2 rounded-lg font-black focus:border-[#c2410c] outline-none text-center" placeholder="-" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-neutral-500 ml-1">2nd Shift</span>
                    <input type="number" step="0.01" value={secondShift} onChange={(e) => setSecondShift(e.target.value)} className="w-full bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 px-3 py-2 rounded-lg font-black focus:border-[#c2410c] outline-none text-center" placeholder="-" />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-neutral-500 ml-1">Prelims</span>
                    <input type="number" step="0.01" value={prelims} onChange={(e) => setPrelims(e.target.value)} className="w-full bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 px-3 py-2 rounded-lg font-black focus:border-[#c2410c] outline-none text-center" placeholder="-" />
                  </div>
                  
                  {semester.hasMidterms && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-indigo-400 ml-1">Midterms</span>
                      <input type="number" step="0.01" value={midterms} onChange={(e) => setMidterms(e.target.value)} className="w-full bg-white dark:bg-neutral-950 border-2 border-indigo-200 dark:border-indigo-700/50 px-3 py-2 rounded-lg font-black focus:border-indigo-500 outline-none text-center" placeholder="-" />
                    </div>
                  )}
                </>
              )}

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-neutral-500 ml-1">Finals Period (Raw)</span>
                <input type="number" step="0.01" value={finals} onChange={(e) => setFinals(e.target.value)} className="w-full bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 px-3 py-2 rounded-lg font-black focus:border-[#c2410c] outline-none text-center" placeholder="-" />
              </div>

              {/* 🌟 CHANGED: Swapped input for a strict Transmuted Grade Dropdown */}
              <div className="space-y-1 col-span-2 mt-1">
                <span className="text-[10px] font-black text-amber-600 dark:text-amber-500 ml-1">Overall Final Grade (TG)</span>
                <div className="relative">
                  <select 
                    className="w-full p-3 rounded-xl border-2 border-amber-200 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-900/20 focus:border-amber-500 outline-none font-black text-amber-900 dark:text-amber-400 appearance-none text-center cursor-pointer shadow-inner text-lg"
                    value={finalRating}
                    onChange={(e) => setFinalRating(e.target.value)}
                  >
                    <option value="">-- No Final Grade Yet --</option>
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
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-amber-700/50" size={20} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t-2 border-neutral-100 dark:border-neutral-900 mt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl font-bold bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 transition-colors text-sm">Cancel</button>
            <button type="submit" className="flex-1 flex justify-center items-center gap-2 py-3 rounded-xl font-black bg-[#c2410c] text-white hover:bg-[#9a3412] shadow-lg shadow-orange-900/20 transition-all active:scale-95 text-sm">
              <Save size={18} /> Save Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}