"use client";

import { useState, useEffect } from "react";
import { Settings, Plus, Trash2, AlertCircle, Calculator } from "lucide-react";

interface SetupGradingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentData: any;
  onSave: (updatedData: any) => void;
}

export default function SetupGradingModal({ isOpen, onClose, currentData, onSave }: SetupGradingModalProps) {
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    if (currentData) {
      const initialData = JSON.parse(JSON.stringify(currentData));
      if (!initialData.gradingMode) initialData.gradingMode = "PERIODIC"; 
      if (!initialData.passingRaw) initialData.passingRaw = 65; 
      setFormData(initialData);
    }
  }, [currentData, isOpen]);

  if (!isOpen || !formData) return null;

  // --- SMART MODE SWITCHER ---
  const handleModeSwitch = (mode: "PERIODIC" | "SHIFTINGS" | "CUMULATIVE") => {
    if (formData.gradingMode === mode) return;

    const hasComponents = formData.periods.some((p: any) => p.components.length > 0);
    if (hasComponents) {
      const proceed = window.confirm("Switching grading styles will reset your current periods and components. Do you want to continue?");
      if (!proceed) return;
    }

    const updated = { ...formData, gradingMode: mode };

    if (mode === "PERIODIC") {
      updated.periods = [
        { name: "Prelims", weight: 0.5, components: [] },
        { name: "Finals", weight: 0.5, components: [] }
      ];
    } else if (mode === "SHIFTINGS") {
      updated.periods = [
        { name: "1st Shift", weight: 0.33, components: [] },
        { name: "2nd Shift", weight: 0.33, components: [] },
        { name: "Finals", weight: 0.34, components: [] }
      ];
    } else if (mode === "CUMULATIVE") {
      updated.periods = [
        { name: "Full Semester", weight: 1.0, components: [] }
      ];
    }

    setFormData(updated);
  };

  // --- STRICT NUMBER HANDLERS ---
  const handlePeriodWeightChange = (pIndex: number, value: string) => {
    if (value === "") {
      const updated = { ...formData };
      updated.periods[pIndex].weight = 0;
      setFormData(updated);
      return;
    }
    
    let num = parseFloat(value);
    if (isNaN(num) || num < 0) num = 0;
    if (num > 100) num = 100; // Cap at 100%

    const updated = { ...formData };
    updated.periods[pIndex].weight = num / 100;
    setFormData(updated);
  };

  const handleComponentWeightChange = (pIndex: number, cIndex: number, value: string) => {
    if (value === "") {
      const updated = { ...formData };
      updated.periods[pIndex].components[cIndex].weight = 0;
      setFormData(updated);
      return;
    }

    let num = parseFloat(value);
    if (isNaN(num) || num < 0) num = 0;
    if (num > 100) num = 100; // Cap at 100%

    const updated = { ...formData };
    updated.periods[pIndex].components[cIndex].weight = num / 100;
    setFormData(updated);
  };

  const addComponent = (pIndex: number) => {
    const updated = { ...formData };
    updated.periods[pIndex].components.push({
      id: `comp-${Date.now()}`,
      name: "New Component",
      weight: 0,
      items: []
    });
    setFormData(updated);
  };

  const removeComponent = (pIndex: number, cIndex: number) => {
    const updated = { ...formData };
    updated.periods[pIndex].components.splice(cIndex, 1);
    setFormData(updated);
  };

  // --- 🌟 FIXED: BULLETPROOF VALIDATION LOGIC ---
  const periodSumPercentage = Math.round(formData.periods.reduce((acc: number, p: any) => acc + (Number(p.weight) || 0), 0) * 100);
  
  // Allows 99%, 100%, or 101% to securely handle splits like 33/33/33
  const isPeriodWeightValid = formData.gradingMode === "CUMULATIVE" || Math.abs(periodSumPercentage - 100) <= 1;

  const areComponentWeightsValid = formData.periods.every((p: any) => {
    if (formData.gradingMode === "CUMULATIVE") return true; 
    if (p.components.length === 0) return true;
    const compSumPercentage = Math.round(p.components.reduce((acc: number, c: any) => acc + (Number(c.weight) || 0), 0) * 100);
    return Math.abs(compSumPercentage - 100) <= 1; // Allows 99, 100, 101
  });

  const cumulativeSumPercentage = Math.round(formData.periods.reduce((total: number, p: any) => {
    return total + p.components.reduce((sum: number, c: any) => sum + (Number(c.weight) || 0), 0);
  }, 0) * 100);
  
  const isCumulativeValid = formData.gradingMode !== "CUMULATIVE" || (() => {
    const hasAnyComponents = formData.periods.some((p: any) => p.components.length > 0);
    if (!hasAnyComponents) return true; 
    return Math.abs(cumulativeSumPercentage - 100) <= 1; // Allows 99, 100, 101
  })();

  const canSave = isPeriodWeightValid && areComponentWeightsValid && isCumulativeValid;

  // Helper to block letters and symbols on inputs
  const blockInvalidChars = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (['-'].includes(e.key) || ['+'].includes(e.key) || ['e'].includes(e.key) || ['E'].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white dark:bg-neutral-950 border-2 border-amber-200 dark:border-neutral-800 w-full max-w-3xl rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-4 sm:p-6 border-b-2 border-amber-100 dark:border-neutral-800 flex justify-between items-center bg-amber-50/30 dark:bg-amber-950/10 rounded-t-2xl sm:rounded-t-3xl">
          <div>
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight flex items-center gap-2">
              <Settings className="text-[#c2410c] w-5 h-5 sm:w-6 sm:h-6" />
              Grading <span className="text-[#c2410c]">Setup</span>
            </h2>
            <p className="text-xs sm:text-sm font-bold text-neutral-500 mt-1">Configure weights & curve bases.</p>
          </div>
        </div>
        
        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-6 sm:space-y-8">
          
          {/* Universal Settings Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* The 3-Way Mode Toggle */}
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 flex flex-col justify-center">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 block">Grading Style</label>
              <div className="grid grid-cols-3 bg-neutral-200 dark:bg-neutral-800 p-1 rounded-xl gap-1">
                <button 
                  onClick={() => handleModeSwitch("PERIODIC")}
                  className={`py-2 px-1 text-[9px] sm:text-[10px] font-black uppercase rounded-lg transition-all ${formData.gradingMode === "PERIODIC" ? "bg-white dark:bg-neutral-950 shadow-sm text-[#c2410c]" : "text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"}`}
                >
                  Split
                </button>
                <button 
                  onClick={() => handleModeSwitch("SHIFTINGS")}
                  className={`py-2 px-1 text-[9px] sm:text-[10px] font-black uppercase rounded-lg transition-all ${formData.gradingMode === "SHIFTINGS" ? "bg-white dark:bg-neutral-950 shadow-sm text-amber-500" : "text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"}`}
                >
                  Pre-Med
                </button>
                <button 
                  onClick={() => handleModeSwitch("CUMULATIVE")}
                  className={`py-2 px-1 text-[9px] sm:text-[10px] font-black uppercase rounded-lg transition-all ${formData.gradingMode === "CUMULATIVE" ? "bg-white dark:bg-neutral-950 shadow-sm text-[#c2410c]" : "text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"}`}
                >
                  Cumulative
                </button>
              </div>
              <p className="text-[9px] sm:text-[10px] text-neutral-500 mt-2 font-medium leading-tight">
                {formData.gradingMode === "PERIODIC" && "Standard mode. Prelims and Finals are calculated separately."}
                {formData.gradingMode === "SHIFTINGS" && "Pre-Med mode. Replaces Prelims with 1st and 2nd Shiftings."}
                {formData.gradingMode === "CUMULATIVE" && "Engineering mode. All components add up to one 100% pool."}
              </p>
            </div>

            {/* Transmutation Settings */}
            <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl border-2 border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-2 sm:mb-3 flex items-center gap-1 block">
                <Calculator size={14} /> Transmutation Base
              </label>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex-1">
                  <span className="text-[9px] sm:text-[10px] font-bold text-neutral-500 block mb-1">Passing Raw</span>
                  <div className="relative">
                    <input 
                      type="number" 
                      min="0"
                      max="100"
                      onKeyDown={blockInvalidChars}
                      value={formData.passingRaw || ""} 
                      onChange={(e) => {
                        let val = e.target.value;
                        if (val === "") {
                          setFormData({...formData, passingRaw: 0});
                        } else {
                          let num = parseFloat(val);
                          if (num > 100) num = 100;
                          setFormData({...formData, passingRaw: num});
                        }
                      }}
                      className="w-full px-2 py-1.5 sm:px-3 sm:py-2 text-sm sm:text-base bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 rounded-lg font-black focus:border-[#c2410c] outline-none"
                    />
                    <span className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-neutral-400 text-xs sm:text-sm font-bold">%</span>
                  </div>
                </div>
                <div className="flex items-center pt-4 sm:pt-5 text-neutral-400 font-bold text-xs sm:text-base">➔</div>
                <div className="flex-1">
                  <span className="text-[9px] sm:text-[10px] font-bold text-neutral-500 block mb-1">Transmutes To</span>
                  <div className="px-2 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm bg-neutral-200 dark:bg-neutral-800 border-2 border-transparent rounded-lg font-black text-center text-neutral-500">
                    75% (3.00)
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* 🌟 FIXED: Dynamic Warnings showing exact amounts */}
          {!isPeriodWeightValid && formData.gradingMode !== "CUMULATIVE" && (
            <div className="p-3 sm:p-4 rounded-lg sm:rounded-xl bg-red-50 dark:bg-red-950/30 border-2 border-red-200 dark:border-red-900 flex items-start sm:items-center gap-2 sm:gap-3 text-red-700 dark:text-red-400">
              <AlertCircle size={18} className="mt-0.5 sm:mt-0 shrink-0" />
              <span className="text-xs sm:text-sm font-bold">Heads up: Your Term weights currently add up to {periodSumPercentage}%. They must equal 100%.</span>
            </div>
          )}

          {!isCumulativeValid && formData.gradingMode === "CUMULATIVE" && (
            <div className="p-3 sm:p-4 rounded-lg sm:rounded-xl bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-200 dark:border-amber-900 flex items-start sm:items-center gap-2 sm:gap-3 text-amber-700 dark:text-amber-500">
              <AlertCircle size={18} className="mt-0.5 sm:mt-0 shrink-0" />
              <span className="text-xs sm:text-sm font-bold">Cumulative Warning: Your weights currently add up to {cumulativeSumPercentage}%. They must equal 100%.</span>
            </div>
          )}

          {/* The Periods Loop */}
          {formData.periods.map((period: any, pIndex: number) => {
            const currentCompTotal = Math.round(period.components.reduce((sum: number, c: any) => sum + (Number(c.weight) || 0), 0) * 100);
            const isCompValid = formData.gradingMode === "CUMULATIVE" || Math.abs(currentCompTotal - 100) <= 1 || period.components.length === 0;

            return (
              <div key={pIndex} className="border-2 border-neutral-200 dark:border-neutral-800 rounded-xl sm:rounded-2xl overflow-hidden bg-neutral-50/50 dark:bg-neutral-900/20">
                {/* Period Header */}
                <div className="bg-neutral-100 dark:bg-neutral-900 p-3 sm:p-4 flex justify-between items-center border-b-2 border-neutral-200 dark:border-neutral-800 gap-2">
                  <input 
                    type="text"
                    value={period.name}
                    onChange={(e) => {
                      const updated = {...formData};
                      updated.periods[pIndex].name = e.target.value;
                      setFormData(updated);
                    }}
                    className="font-black text-base sm:text-lg bg-transparent border-b-2 border-transparent focus:border-[#c2410c] outline-none uppercase text-neutral-800 dark:text-neutral-200 w-full sm:w-1/2"
                  />
                  
                  {formData.gradingMode !== "CUMULATIVE" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest text-neutral-400 hidden sm:block">Term Weight %</span>
                      <input 
                        type="number"
                        min="0"
                        max="100"
                        onKeyDown={blockInvalidChars}
                        value={Math.round(period.weight * 100) || ""}
                        onChange={(e) => handlePeriodWeightChange(pIndex, e.target.value)}
                        className="w-14 sm:w-20 px-2 py-1.5 sm:px-3 sm:py-2 text-center text-sm sm:text-base font-black bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-700 rounded-lg sm:rounded-xl focus:border-[#c2410c] outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Components List */}
                <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
                  {formData.gradingMode !== "CUMULATIVE" && (
                    <div className="flex justify-between items-center mb-1 sm:mb-2">
                      <span className="text-[9px] sm:text-[10px] font-black text-neutral-400 uppercase tracking-widest">Components (Equal 100%)</span>
                      <span className={`text-[9px] sm:text-[10px] font-black uppercase tracking-widest ${isCompValid ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500'}`}>
                        Current: {currentCompTotal}%
                      </span>
                    </div>
                  )}

                  {period.components.map((comp: any, cIndex: number) => (
                    <div key={comp.id || cIndex} className="flex gap-1.5 sm:gap-3 items-center">
                      <input 
                        type="text"
                        value={comp.name}
                        onChange={(e) => {
                          const updated = {...formData};
                          updated.periods[pIndex].components[cIndex].name = e.target.value;
                          setFormData(updated);
                        }}
                        placeholder="e.g., Long Quizzes"
                        className="flex-1 px-2.5 py-1.5 sm:px-4 sm:py-3 text-xs sm:text-base font-bold bg-white dark:bg-neutral-950 border-2 border-neutral-100 dark:border-neutral-800 rounded-lg sm:rounded-xl focus:border-amber-400 outline-none min-w-0"
                      />
                      <div className="relative w-16 sm:w-24 shrink-0">
                        <input 
                          type="number"
                          min="0"
                          max="100"
                          onKeyDown={blockInvalidChars}
                          value={Math.round(comp.weight * 100) || ""}
                          onChange={(e) => handleComponentWeightChange(pIndex, cIndex, e.target.value)}
                          className="w-full px-1.5 py-1.5 sm:px-4 sm:py-3 pr-4 sm:pr-8 text-center text-xs sm:text-base font-bold bg-white dark:bg-neutral-950 border-2 border-neutral-100 dark:border-neutral-800 rounded-lg sm:rounded-xl focus:border-amber-400 outline-none"
                        />
                        <span className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 font-black text-neutral-400 pointer-events-none text-[10px] sm:text-sm">%</span>
                      </div>
                      <button 
                        onClick={() => removeComponent(pIndex, cIndex)}
                        className="p-1.5 sm:p-3 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 rounded-lg sm:rounded-xl hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors border border-transparent hover:border-red-200 dark:hover:border-red-800 shrink-0"
                      >
                        <Trash2 size={16} className="sm:w-5 sm:h-5" />
                      </button>
                    </div>
                  ))}

                  <button 
                    onClick={() => addComponent(pIndex)}
                    className="mt-2 text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-500 hover:text-amber-900 dark:hover:text-amber-400 flex items-center gap-1"
                  >
                    <Plus size={14} className="sm:w-4 sm:h-4" /> Add Component
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-6 border-t-2 border-neutral-100 dark:border-neutral-900 flex gap-2 sm:gap-3 rounded-b-2xl sm:rounded-b-3xl bg-white dark:bg-neutral-950">
          <button 
            onClick={onClose}
            className="flex-1 py-3 sm:py-4 text-xs sm:text-sm font-bold text-neutral-500 bg-neutral-100 dark:bg-neutral-900 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => { if (canSave) onSave(formData); }}
            disabled={!canSave}
            className={`flex-1 py-3 sm:py-4 text-xs sm:text-sm font-black uppercase tracking-widest text-white rounded-xl shadow-lg transition-all ${
              canSave 
                ? 'bg-[#c2410c] hover:bg-[#9a3412] shadow-orange-900/20 active:scale-95' 
                : 'bg-neutral-300 dark:bg-neutral-800 cursor-not-allowed opacity-50 text-neutral-500 shadow-none'
            }`}
          >
            {canSave ? "Confirm" : "Fix Percentages"}
          </button>
        </div>

      </div>
    </div>
  );
}