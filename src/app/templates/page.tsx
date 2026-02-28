"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Trash2, AlertCircle, CheckCircle2 } from "lucide-react";

export default function TemplateBuilderPage() {
  const [templateName, setTemplateName] = useState("");
  const [passingRaw, setPassingRaw] = useState<number>(60);
  
  // Initialize with a standard 1-period "Full Semester" setup
  const [periods, setPeriods] = useState([
    {
      id: "p-1",
      name: "Full Semester",
      weight: 100, // Using whole numbers 0-100 for better UX
      components: [
        { id: "c-1", name: "Major Exams", weight: 40 },
        { id: "c-2", name: "Quizzes", weight: 30 }
      ]
    }
  ]);

  // --- HANDLERS FOR PERIODS ---
  const addPeriod = () => {
    setPeriods([...periods, { id: `p-${Date.now()}`, name: "New Period", weight: 0, components: [] }]);
  };

  const removePeriod = (id: string) => {
    setPeriods(periods.filter(p => p.id !== id));
  };

  const updatePeriod = (id: string, field: "name" | "weight", value: string | number) => {
    setPeriods(periods.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  // --- HANDLERS FOR COMPONENTS ---
  const addComponent = (periodId: string) => {
    setPeriods(periods.map(p => {
      if (p.id === periodId) {
        return { ...p, components: [...p.components, { id: `c-${Date.now()}`, name: "New Component", weight: 0 }] };
      }
      return p;
    }));
  };

  const removeComponent = (periodId: string, compId: string) => {
    setPeriods(periods.map(p => {
      if (p.id === periodId) {
        return { ...p, components: p.components.filter(c => c.id !== compId) };
      }
      return p;
    }));
  };

  const updateComponent = (periodId: string, compId: string, field: "name" | "weight", value: string | number) => {
    setPeriods(periods.map(p => {
      if (p.id === periodId) {
        return {
          ...p,
          components: p.components.map(c => c.id === compId ? { ...c, [field]: value } : c)
        };
      }
      return p;
    }));
  };

  // --- VALIDATION MATH ---
  const totalPeriodWeight = periods.reduce((sum, p) => sum + (Number(p.weight) || 0), 0);
  const isPeriodValid = totalPeriodWeight === 100;

  return (
    <div className="max-w-5xl mx-auto p-6">
      
      {/* THE WHITE/DARK BOX WRAPPER */}
      <div className="bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-8 rounded-2xl border-2 border-amber-100 dark:border-neutral-800 shadow-2xl space-y-8 min-h-[80vh]">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-amber-100 dark:border-neutral-800 pb-6">
          <div>
            <nav className="text-sm text-muted-foreground mb-2">
              <Link href="/dashboard" className="hover:text-amber-600 transition-colors">&larr; Back to Dashboard</Link>
            </nav>
            <h1 className="text-4xl font-black tracking-tight text-black dark:text-white uppercase">
              Template <span className="text-[#c2410c]">Builder</span> ⚙️
            </h1>
            <p className="text-lg text-black/70 dark:text-white/80 mt-1 font-medium">
              Design a custom grading system for any subject.
            </p>
          </div>
          <button 
            disabled={!isPeriodValid || templateName.trim() === ""}
            className="bg-[#c2410c] text-white px-8 py-3 rounded-lg font-bold hover:bg-[#9a3412] shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save Template
          </button>
        </div>

        {/* Global Template Settings */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-neutral-50 dark:bg-neutral-900 p-6 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <div className="space-y-2">
            <label className="text-sm font-bold text-black dark:text-white">Template Name</label>
            <input 
              type="text" 
              placeholder="e.g., EE2331 Base 60 System"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              className="w-full p-3 rounded-lg border dark:border-neutral-700 bg-white dark:bg-neutral-950 dark:text-white focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-black dark:text-white">Passing Raw Grade (%)</label>
            <div className="flex items-center gap-3">
              <input 
                type="number" 
                value={passingRaw}
                onChange={(e) => setPassingRaw(Number(e.target.value))}
                className="w-24 p-3 rounded-lg border dark:border-neutral-700 bg-white dark:bg-neutral-950 dark:text-white focus:ring-2 focus:ring-amber-500 text-center font-bold"
              />
              <span className="text-sm text-muted-foreground">
                (Base {passingRaw}. A raw score of {passingRaw} equals a passing 3.00 or 75%)
              </span>
            </div>
          </div>
        </div>

        {/* Period Weights Validation Warning */}
        <div className={`p-4 rounded-lg flex items-center gap-3 font-bold border ${isPeriodValid ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-900 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900 text-red-700 dark:text-red-400'}`}>
          {isPeriodValid ? <CheckCircle2 /> : <AlertCircle />}
          <span>
            Total Period Weights: {totalPeriodWeight}% 
            {!isPeriodValid && ` (Must equal 100%. You are off by ${Math.abs(100 - totalPeriodWeight)}%)`}
          </span>
        </div>

        {/* Dynamic Periods Builder */}
        <div className="space-y-6">
          {periods.map((period) => {
            const periodCompTotal = period.components.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
            const isCompValid = periodCompTotal === 100;

            return (
              <div key={period.id} className="border-2 border-amber-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-950 overflow-hidden shadow-sm transition-all">
                
                {/* Period Header */}
                <div className="bg-[#fbbf24]/20 dark:bg-neutral-900 p-4 border-b dark:border-neutral-800 flex flex-col sm:flex-row gap-4 justify-between items-center">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <input 
                      type="text" 
                      value={period.name}
                      onChange={(e) => updatePeriod(period.id, "name", e.target.value)}
                      className="font-bold text-lg bg-white dark:bg-neutral-950 border dark:border-neutral-700 p-2 rounded-md focus:ring-2 focus:ring-amber-500 dark:text-white"
                      placeholder="Period Name (e.g., Prelims)"
                    />
                    <button onClick={() => removePeriod(period.id)} className="text-red-500 hover:text-red-700 p-2"><Trash2 size={18} /></button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-black/70 dark:text-white/70">Overall Weight:</span>
                    <input 
                      type="number" 
                      value={period.weight}
                      onChange={(e) => updatePeriod(period.id, "weight", Number(e.target.value))}
                      className="w-20 font-black text-center bg-white dark:bg-neutral-950 border dark:border-neutral-700 p-2 rounded-md focus:ring-2 focus:ring-amber-500 dark:text-white"
                    />
                    <span className="font-bold text-muted-foreground">%</span>
                  </div>
                </div>

                {/* Period Components */}
                <div className="p-6 space-y-4 bg-neutral-50 dark:bg-neutral-950">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="text-sm font-bold text-black/60 dark:text-white/60 uppercase tracking-wider">Grading Components</h3>
                    <span className={`text-xs font-bold px-2 py-1 rounded-md ${isCompValid ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'}`}>
                      Sum: {periodCompTotal}%
                    </span>
                  </div>

                  {period.components.map((comp) => (
                    <div key={comp.id} className="flex items-center gap-4 bg-white dark:bg-neutral-900 p-3 rounded-lg border dark:border-neutral-800 shadow-sm">
                      <input 
                        type="text" 
                        value={comp.name}
                        onChange={(e) => updateComponent(period.id, comp.id, "name", e.target.value)}
                        className="flex-1 bg-transparent border dark:border-neutral-700 p-2 rounded-md focus:ring-2 focus:ring-amber-500 font-medium dark:text-white"
                        placeholder="e.g., Quizzes"
                      />
                      <div className="flex items-center gap-2">
                        <input 
                          type="number" 
                          value={comp.weight}
                          onChange={(e) => updateComponent(period.id, comp.id, "weight", Number(e.target.value))}
                          className="w-16 text-center bg-neutral-100 dark:bg-neutral-950 border dark:border-neutral-700 p-2 rounded-md focus:ring-2 focus:ring-amber-500 font-bold dark:text-white"
                        />
                        <span className="text-sm font-bold text-muted-foreground">%</span>
                        <button onClick={() => removeComponent(period.id, comp.id)} className="text-red-400 hover:text-red-600 ml-2"><Trash2 size={16}/></button>
                      </div>
                    </div>
                  ))}

                  <button 
                    onClick={() => addComponent(period.id)}
                    className="flex items-center gap-1 text-sm font-bold text-amber-700 dark:text-amber-500 hover:text-amber-900 dark:hover:text-amber-400 mt-4"
                  >
                    <Plus size={16} /> Add Component
                  </button>
                </div>
              </div>
            );
          })}

          <button 
            onClick={addPeriod}
            className="w-full py-4 border-2 border-dashed border-amber-300 dark:border-neutral-700 rounded-xl text-amber-700 dark:text-amber-500 font-bold hover:bg-amber-50 dark:hover:bg-neutral-900 transition-colors flex items-center justify-center gap-2"
          >
            <Plus /> Add Another Period (e.g., Finals)
          </button>
        </div>

      </div>
    </div>
  );
}