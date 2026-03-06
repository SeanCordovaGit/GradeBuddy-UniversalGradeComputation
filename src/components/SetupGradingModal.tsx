"use client";

import { useState, useEffect } from "react";
import { Settings, Plus, Trash2, AlertCircle, Calculator, FlaskConical, BookOpen } from "lucide-react";

interface SetupGradingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentData: any;
  onSave: (updatedData: any) => void;
}

export default function SetupGradingModal({ isOpen, onClose, currentData, onSave }: SetupGradingModalProps) {
  const [formData, setFormData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"LEC" | "LAB">("LEC");

  useEffect(() => {
    if (currentData) {
      const initialData = JSON.parse(JSON.stringify(currentData));
      if (!initialData.gradingMode) initialData.gradingMode = "PERIODIC"; 
      if (!initialData.passingRaw) initialData.passingRaw = 65; 
      
      // 🌟 NEW: Initialize Lab Data Structures if they don't exist
      if (initialData.hasLab === undefined) initialData.hasLab = false;
      if (initialData.lecWeight === undefined) initialData.lecWeight = 0.6;
      if (initialData.labWeight === undefined) initialData.labWeight = 0.4;
      if (!initialData.labGradingMode) initialData.labGradingMode = "CUMULATIVE";
      if (!initialData.labPeriods) {
        initialData.labPeriods = [{ name: "Laboratory Term", weight: 1.0, components: [] }];
      }

      setFormData(initialData);
    }
  }, [currentData, isOpen]);

  if (!isOpen || !formData) return null;

  // Dynamically target either Lec or Lab properties based on the active tab
  const targetModeKey = activeTab === "LEC" ? "gradingMode" : "labGradingMode";
  const targetPeriodsKey = activeTab === "LEC" ? "periods" : "labPeriods";

  const handleModeSwitch = (mode: "PERIODIC" | "TRIMESTRAL" | "SHIFTINGS" | "CUMULATIVE") => {
    if (formData[targetModeKey] === mode) return;

    const hasComponents = formData[targetPeriodsKey].some((p: any) => p.components.length > 0);
    if (hasComponents) {
      const proceed = window.confirm(`Switching ${activeTab} grading styles will reset its current periods and components. Continue?`);
      if (!proceed) return;
    }

    const updated = JSON.parse(JSON.stringify(formData));
    updated[targetModeKey] = mode;

    if (mode === "PERIODIC") {
      updated[targetPeriodsKey] = [
        { name: "Prelims", weight: 0.5, components: [] },
        { name: "Finals", weight: 0.5, components: [] }
      ];
    } else if (mode === "TRIMESTRAL") {
      updated[targetPeriodsKey] = [
        { name: "Prelims", weight: 0.33, components: [] },
        { name: "Midterms", weight: 0.33, components: [] },
        { name: "Finals", weight: 0.34, components: [] }
      ];
    } else if (mode === "SHIFTINGS") {
      updated[targetPeriodsKey] = [
        { name: "1st Shift", weight: 0.33, components: [] },
        { name: "2nd Shift", weight: 0.33, components: [] },
        { name: "Finals", weight: 0.34, components: [] }
      ];
    } else if (mode === "CUMULATIVE") {
      updated[targetPeriodsKey] = [
        { name: "Full Semester", weight: 1.0, components: [] }
      ];
    }

    setFormData(updated);
  };

  const handlePeriodWeightChange = (pIndex: number, value: string) => {
    const updated = JSON.parse(JSON.stringify(formData));
    let num = parseFloat(value);
    if (isNaN(num) || num < 0) num = 0;
    updated[targetPeriodsKey][pIndex].weight = num / 100;
    setFormData(updated);
  };

  const handleComponentWeightChange = (pIndex: number, cIndex: number, value: string) => {
    const updated = JSON.parse(JSON.stringify(formData));
    let num = parseFloat(value);
    if (isNaN(num) || num < 0) num = 0;
    updated[targetPeriodsKey][pIndex].components[cIndex].weight = num / 100;
    setFormData(updated);
  };

  const addComponent = (pIndex: number) => {
    const updated = JSON.parse(JSON.stringify(formData));
    updated[targetPeriodsKey][pIndex].components.push({
      id: `comp-${Date.now()}`,
      name: "New Component",
      weight: 0,
      items: []
    });
    setFormData(updated);
  };

  const removeComponent = (pIndex: number, cIndex: number) => {
    const updated = JSON.parse(JSON.stringify(formData));
    updated[targetPeriodsKey][pIndex].components.splice(cIndex, 1);
    setFormData(updated);
  };

  // --- 🌟 DUAL VALIDATION LOGIC ---
  const validatePeriods = (periods: any[], mode: string) => {
    const pSum = Math.round(periods.reduce((acc, p) => acc + (Number(p.weight) || 0), 0) * 100);
    const pValid = mode === "CUMULATIVE" || pSum === 100;

    const cValid = periods.every((p) => {
      if (mode === "CUMULATIVE") return true;
      if (p.components.length === 0) return true;
      return Math.round(p.components.reduce((acc: number, c: any) => acc + (Number(c.weight) || 0), 0) * 100) === 100;
    });

    const cumSum = Math.round(periods.reduce((tot, p) => tot + p.components.reduce((s: number, c: any) => s + (Number(c.weight) || 0), 0), 0) * 100);
    const hasComps = periods.some((p) => p.components.length > 0);
    const cumValid = mode !== "CUMULATIVE" || (!hasComps || cumSum === 100);

    return pValid && cValid && cumValid;
  };

  const isLecValid = validatePeriods(formData.periods, formData.gradingMode);
  const isLabValid = !formData.hasLab || validatePeriods(formData.labPeriods, formData.labGradingMode);
  const isSplitValid = !formData.hasLab || (Math.round((formData.lecWeight + formData.labWeight) * 100) === 100);
  const canSave = isLecValid && isLabValid && isSplitValid;

  const currentPeriods = formData[targetPeriodsKey];
  const currentMode = formData[targetModeKey];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-3xl rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        <div className="p-4 sm:p-6 border-b-2 border-amber-100 dark:border-neutral-800 bg-amber-50/30 dark:bg-amber-950/10 rounded-t-2xl sm:rounded-t-3xl">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
                <Settings className="text-[#c2410c] w-5 h-5 sm:w-6 sm:h-6" /> Grading <span className="text-[#c2410c]">Setup</span>
              </h2>
              <p className="text-xs sm:text-sm font-bold text-neutral-500 mt-1">Configure weights, curves, and splits.</p>
            </div>
            
            {/* 🌟 NEW: The Lab Toggle */}
            <div className="flex flex-col items-end">
              <label className="text-[10px] font-black uppercase text-neutral-400 tracking-widest mb-1 cursor-pointer">Has Lab Grade?</label>
              <button 
                onClick={() => setFormData({...formData, hasLab: !formData.hasLab})}
                className={`relative w-12 h-6 sm:w-14 sm:h-7 rounded-full transition-colors border-2 ${formData.hasLab ? 'bg-[#c2410c] border-[#c2410c]' : 'bg-neutral-200 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700'}`}
              >
                <div className={`absolute top-0.5 sm:top-[3px] w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white transition-transform ${formData.hasLab ? 'translate-x-6 sm:translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          {/* 🌟 NEW: The Split Adjuster (Only shows if Lab is ON) */}
          {formData.hasLab && (
            <div className="flex items-center gap-3 bg-white dark:bg-neutral-900 p-3 rounded-xl border-2 border-amber-200 dark:border-neutral-800 animate-in fade-in slide-in-from-top-2">
              <div className="flex-1 flex items-center gap-2">
                <BookOpen size={16} className="text-amber-600" />
                <span className="text-xs font-black uppercase">Lecture %</span>
                <input 
                  type="number" value={Math.round(formData.lecWeight * 100) || ""} 
                  onChange={(e) => setFormData({...formData, lecWeight: (parseFloat(e.target.value)||0)/100, labWeight: (100 - (parseFloat(e.target.value)||0))/100})}
                  className="w-16 px-2 py-1 text-center font-bold border-2 rounded-lg bg-neutral-50 dark:bg-neutral-950 focus:border-amber-500 outline-none"
                />
              </div>
              <div className="font-black text-neutral-300">+</div>
              <div className="flex-1 flex justify-end items-center gap-2">
                <input 
                  type="number" value={Math.round(formData.labWeight * 100) || ""} 
                  onChange={(e) => setFormData({...formData, labWeight: (parseFloat(e.target.value)||0)/100, lecWeight: (100 - (parseFloat(e.target.value)||0))/100})}
                  className="w-16 px-2 py-1 text-center font-bold border-2 rounded-lg bg-neutral-50 dark:bg-neutral-950 focus:border-indigo-500 outline-none"
                />
                <span className="text-xs font-black uppercase">Lab %</span>
                <FlaskConical size={16} className="text-indigo-600" />
              </div>
            </div>
          )}
        </div>
        
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-6">
          
          {/* 🌟 NEW: The Lec/Lab Tabs */}
          {formData.hasLab && (
            <div className="flex p-1 bg-neutral-200 dark:bg-neutral-900 rounded-xl mb-4">
              <button onClick={() => setActiveTab("LEC")} className={`flex-1 py-2 sm:py-3 flex items-center justify-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest rounded-lg transition-all ${activeTab === "LEC" ? "bg-white dark:bg-neutral-950 text-[#c2410c] shadow-sm" : "text-neutral-500 hover:text-neutral-700"}`}>
                <BookOpen size={16} /> Lecture Setup
              </button>
              <button onClick={() => setActiveTab("LAB")} className={`flex-1 py-2 sm:py-3 flex items-center justify-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest rounded-lg transition-all ${activeTab === "LAB" ? "bg-indigo-500 text-white shadow-sm" : "text-neutral-500 hover:text-neutral-700"}`}>
                <FlaskConical size={16} /> Laboratory Setup
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-3 sm:p-4 rounded-xl border-2 border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">{activeTab} Grading Style</label>
              <div className="grid grid-cols-2 bg-neutral-200 dark:bg-neutral-800 p-1 rounded-xl gap-1">
                <button onClick={() => handleModeSwitch("PERIODIC")} className={`py-2 px-1 text-[9px] sm:text-[10px] font-black uppercase rounded-lg transition-all ${currentMode === "PERIODIC" ? "bg-white dark:bg-neutral-950 shadow-sm text-[#c2410c]" : "text-neutral-500"}`}>Split</button>
                <button onClick={() => handleModeSwitch("TRIMESTRAL")} className={`py-2 px-1 text-[9px] sm:text-[10px] font-black uppercase rounded-lg transition-all ${currentMode === "TRIMESTRAL" ? "bg-white dark:bg-neutral-950 shadow-sm text-[#c2410c]" : "text-neutral-500"}`}>Midterms</button>
                <button onClick={() => handleModeSwitch("SHIFTINGS")} className={`py-2 px-1 text-[9px] sm:text-[10px] font-black uppercase rounded-lg transition-all ${currentMode === "SHIFTINGS" ? "bg-white dark:bg-neutral-950 shadow-sm text-amber-500" : "text-neutral-500"}`}>Pre-Med</button>
                <button onClick={() => handleModeSwitch("CUMULATIVE")} className={`py-2 px-1 text-[9px] sm:text-[10px] font-black uppercase rounded-lg transition-all ${currentMode === "CUMULATIVE" ? "bg-white dark:bg-neutral-950 shadow-sm text-[#c2410c]" : "text-neutral-500"}`}>Cumulative</button>
              </div>
            </div>

            {/* Base is universal, so we don't hide it, but we can visually tie it to the whole subject */}
            <div className="p-3 sm:p-4 rounded-xl border-2 border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 flex flex-col justify-center">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 block flex items-center gap-1">
                <Calculator size={14} /> Overall Transmutation Base
              </label>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <input 
                    type="number" min="0" max="100" 
                    value={formData.passingRaw || ""} 
                    onChange={(e) => setFormData({...formData, passingRaw: Math.min(parseFloat(e.target.value)||0, 100)})}
                    className="w-full px-3 py-2 text-sm sm:text-base bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 rounded-lg font-black focus:border-[#c2410c] outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 text-xs font-bold">%</span>
                </div>
                <div className="text-neutral-400 font-bold">➔</div>
                <div className="flex-1 px-2 py-2 text-xs sm:text-sm bg-neutral-200 dark:bg-neutral-800 rounded-lg font-black text-center text-neutral-500">
                  75% (3.00)
                </div>
              </div>
            </div>
          </div>

          {!isSplitValid && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border-2 border-red-200 text-red-700 text-sm font-bold flex items-center gap-2">
              <AlertCircle size={18} /> Lec and Lab splits must exactly equal 100% (e.g., 60 and 40).
            </div>
          )}

          {currentPeriods.map((period: any, pIndex: number) => {
            const currentCompTotal = Math.round(period.components.reduce((sum: number, c: any) => sum + (Number(c.weight) || 0), 0) * 100);
            const isCompValid = currentMode === "CUMULATIVE" || currentCompTotal === 100 || period.components.length === 0;

            return (
              <div key={pIndex} className={`border-2 rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-50/50 dark:bg-neutral-900/20 transition-all ${isCompValid ? 'border-neutral-200 dark:border-neutral-800' : 'border-orange-300 dark:border-orange-800 shadow-md shadow-orange-500/10'}`}>
                
                <div className="bg-neutral-100 dark:bg-neutral-900 p-3 sm:p-4 flex justify-between items-center border-b-2 border-neutral-200 dark:border-neutral-800 gap-2">
                  <input 
                    type="text" value={period.name}
                    onChange={(e) => {
                      const updated = JSON.parse(JSON.stringify(formData));
                      updated[targetPeriodsKey][pIndex].name = e.target.value;
                      setFormData(updated);
                    }}
                    className="font-black text-base sm:text-lg bg-transparent border-b-2 border-transparent focus:border-[#c2410c] outline-none uppercase w-full sm:w-1/2"
                  />
                  
                  {currentMode !== "CUMULATIVE" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-400 hidden sm:block">Weight %</span>
                      <input 
                        type="number" min="0" max="100"
                        value={period.weight > 0 ? Number((period.weight * 100).toFixed(2)) : ""}
                        onChange={(e) => handlePeriodWeightChange(pIndex, e.target.value)}
                        className="w-14 sm:w-20 px-2 py-1.5 text-center text-sm sm:text-base font-black bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 rounded-lg focus:border-[#c2410c] outline-none"
                      />
                    </div>
                  )}
                </div>

                <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                  {currentMode !== "CUMULATIVE" && (
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[9px] sm:text-[10px] font-black text-neutral-400 uppercase tracking-widest">Components</span>
                      <span className={`text-xs sm:text-sm font-black uppercase tracking-widest ${isCompValid ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500 animate-pulse'}`}>
                        Total: {currentCompTotal}%
                      </span>
                    </div>
                  )}

                  {period.components.map((comp: any, cIndex: number) => (
                    <div key={comp.id || cIndex} className="flex gap-1.5 sm:gap-3 items-center">
                      <input 
                        type="text" value={comp.name} placeholder="e.g., Quizzes"
                        onChange={(e) => {
                          const updated = JSON.parse(JSON.stringify(formData));
                          updated[targetPeriodsKey][pIndex].components[cIndex].name = e.target.value;
                          setFormData(updated);
                        }}
                        className="flex-1 px-2.5 py-1.5 sm:px-4 sm:py-3 text-xs sm:text-base font-bold bg-white dark:bg-neutral-950 border-2 rounded-lg focus:border-amber-400 outline-none"
                      />
                      <div className="relative w-16 sm:w-24 shrink-0">
                        <input 
                          type="number" min="0" max="100"
                          value={comp.weight > 0 ? Number((comp.weight * 100).toFixed(2)) : ""}
                          onChange={(e) => handleComponentWeightChange(pIndex, cIndex, e.target.value)}
                          className="w-full px-1.5 py-1.5 sm:py-3 pr-4 sm:pr-8 text-center text-xs sm:text-base font-bold bg-white dark:bg-neutral-950 border-2 rounded-lg focus:border-amber-400 outline-none"
                        />
                        <span className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 font-black text-neutral-400 pointer-events-none text-[10px] sm:text-sm">%</span>
                      </div>
                      <button onClick={() => removeComponent(pIndex, cIndex)} className="p-1.5 sm:p-3 bg-red-50 dark:bg-red-950/30 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-transparent">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}

                  <button onClick={() => addComponent(pIndex)} className="mt-2 text-xs sm:text-sm font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1">
                    <Plus size={14} /> Add Component
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 sm:p-6 border-t-2 border-neutral-100 dark:border-neutral-900 flex gap-2 sm:gap-3 rounded-b-2xl sm:rounded-b-3xl bg-white dark:bg-neutral-950">
          <button onClick={onClose} className="flex-1 py-3 text-sm font-bold text-neutral-500 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors">
            Cancel
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); if (canSave) onSave(formData); }}
            disabled={!canSave}
            className={`flex-1 py-3 text-sm font-black uppercase tracking-widest text-white rounded-xl shadow-lg transition-all ${
              canSave ? 'bg-[#c2410c] hover:bg-[#9a3412] active:scale-95' : 'bg-neutral-300 dark:bg-neutral-800 cursor-not-allowed opacity-50'
            }`}
          >
            {canSave ? "Save Complete Syllabus" : "Fix Percentages"}
          </button>
        </div>

      </div>
    </div>
  );
}