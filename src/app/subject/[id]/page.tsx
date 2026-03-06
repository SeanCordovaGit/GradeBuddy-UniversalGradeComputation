"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calculator, BookOpen, Settings, Save, RotateCcw, Trash2, FlaskConical } from "lucide-react";
import SetupGradingModal from "@/components/SetupGradingModal";
import DeleteConfirmModalSubject from "@/components/DeleteConfirmModalSubject";
import SaveGradebookModal from "@/components/SaveGradebookModal";
import ClearInputModal from "@/components/ClearInputModal";
import { 
  computeComponentPercentage, 
  computePeriodGrade, 
  transmuteGrade,
  getMinRequiredRawRating
} from "@/lib/gradeEngine";

interface Semester {
  id: string;
  name: string;
  hasMonthlies: boolean;
  hasShiftings: boolean;
}

interface Subject {
  id: string;
  code: string;
  description: string;
  lecUnits: number;
  labUnits: number;
  monthlies: number | null;
  prelims: number | null;
  midterms: number | null; 
  firstShift: number | null;
  secondShift: number | null;
  finals: number | null;
  semester: Semester;
  gradeData: any; 
}

export default function SubjectPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter(); 
  
  const [subject, setSubject] = useState<Subject | null>(null);
  const [subjectData, setSubjectData] = useState<any>(null); 
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isClearModalOpen, setIsClearModalOpen] = useState(false);
  const [targetGwa, setTargetGwa] = useState("1.50"); 

  // 🌟 NEW: State for switching between Lec and Lab Gradebooks
  const [activeTab, setActiveTab] = useState<"LEC" | "LAB">("LEC");

  useEffect(() => {
    const fetchSubjectData = async () => {
      try {
        const response = await fetch(`/api/subjects/${resolvedParams.id}`);
        if (response.ok) {
          const data = await response.json();
          setSubject(data);
          if (data.gradeData) {
            setSubjectData(data.gradeData);
          }
        }
      } catch (error) {
        console.error("Failed to load subject", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubjectData();
  }, [resolvedParams.id]);

  useEffect(() => {
    const mainWrapper = document.getElementById("main-content-wrapper");
    if (!mainWrapper) return;

    if (isSetupModalOpen || isDeleteModalOpen || isSaveModalOpen || isClearModalOpen) {
      mainWrapper.style.filter = "blur(12px) brightness(0.7)";
      mainWrapper.style.pointerEvents = "none";
    } else {
      mainWrapper.style.filter = "none";
      mainWrapper.style.pointerEvents = "auto";
    }

    return () => {
      mainWrapper.style.filter = "none";
      mainWrapper.style.pointerEvents = "auto";
    };
  }, [isSetupModalOpen, isDeleteModalOpen, isSaveModalOpen, isClearModalOpen]);

  const handleInitialSetup = () => {
    const isShiftings = subject?.semester.hasShiftings;
    const baseStructure = {
      gradingMode: "PERIODIC",
      passingRaw: 65,
      periods: isShiftings 
        ? [
            { name: "1st Shift", weight: 0.33, components: [] },
            { name: "2nd Shift", weight: 0.33, components: [] },
            { name: "Finals", weight: 0.34, components: [] }
          ]
        : [
            { name: "Prelims", weight: 0.5, components: [] },
            { name: "Finals", weight: 0.5, components: [] }
          ],
      // Initialize Lab defaults
      hasLab: false,
      lecWeight: 0.6,
      labWeight: 0.4,
      labGradingMode: "CUMULATIVE",
      labPeriods: [
        { name: "Laboratory Term", weight: 1.0, components: [] }
      ]
    };
    
    setSubjectData(baseStructure);
    setIsSetupModalOpen(true);
  };

  const getTargetPeriodsKey = () => activeTab === "LEC" ? "periods" : "labPeriods";

  const handleItemChange = (pIndex: number, cIndex: number, itemIndex: number, field: string, value: string) => {
    const updated = { ...subjectData };
    updated[getTargetPeriodsKey()][pIndex].components[cIndex].items[itemIndex][field] = value;
    setSubjectData(updated);
  };

  const handleAddItem = (pIndex: number, cIndex: number) => {
    const updated = { ...subjectData };
    const comp = updated[getTargetPeriodsKey()][pIndex].components[cIndex];
    comp.items.push({ id: `item-${Date.now()}`, name: `Task`, score: "", maxScore: "100" });
    setSubjectData(updated);
  };

  const handleRemoveItem = (pIndex: number, cIndex: number, itemIndex: number) => {
    const updated = { ...subjectData };
    updated[getTargetPeriodsKey()][pIndex].components[cIndex].items.splice(itemIndex, 1);
    setSubjectData(updated);
  };

  const executeClearGrades = () => {
    const updated = JSON.parse(JSON.stringify(subjectData)); 
    updated.periods.forEach((p: any) => p.components.forEach((c: any) => c.items.forEach((i: any) => i.score = "")));
    if (updated.hasLab) {
      updated.labPeriods.forEach((p: any) => p.components.forEach((c: any) => c.items.forEach((i: any) => i.score = "")));
    }
    setSubjectData(updated);
    setIsClearModalOpen(false); 
  };

  const handleConfirmDelete = async () => {
    try {
      const response = await fetch(`/api/subjects/${resolvedParams.id}`, { method: 'DELETE' });
      if (response.ok) {
        router.push(`/semester/${subject?.semester.id}`);
      } else {
        throw new Error("Failed to delete");
      }
    } catch (error) {
      alert("Error deleting subject.");
    } finally {
      setIsDeleteModalOpen(false);
    }
  };

  const executeSaveGrades = async () => {
    setIsSaving(true);
    try {
      const mode = subjectData?.gradingMode || "PERIODIC";

      let p1 = 0, p2 = 0, fG = 0;
      
      if (mode === "PERIODIC") {
        p1 = computePeriodGrade(subjectData.periods[0]?.components || []);
        fG = computePeriodGrade(subjectData.periods[1]?.components || []);
      } else if (mode === "TRIMESTRAL" || mode === "SHIFTINGS") {
        p1 = computePeriodGrade(subjectData.periods[0]?.components || []);
        p2 = computePeriodGrade(subjectData.periods[1]?.components || []);
        fG = computePeriodGrade(subjectData.periods[2]?.components || []);
      } else if (mode === "CUMULATIVE") {
        fG = computePeriodGrade(subjectData.periods[0]?.components || []);
      }

      const payload = {
        gradeData: subjectData,
        prelims: (mode === "PERIODIC" || mode === "TRIMESTRAL") ? (p1 || 0) : null,
        midterms: mode === "TRIMESTRAL" ? (p2 || 0) : null,
        firstShift: mode === "SHIFTINGS" ? (p1 || 0) : null,
        secondShift: mode === "SHIFTINGS" ? (p2 || 0) : null,
        finals: fG || 0,
        finalRating: finalCombinedRating || 0, // Ensure we save the fully blended rate
      };

      const response = await fetch(`/api/subjects/${resolvedParams.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text(); 
        throw new Error(errorText || `Server error.`);
      }

      setIsSaveModalOpen(false);
    } catch (error: any) {
      console.error("Save failed:", error);
      alert(`Backend Error: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-[80vh] flex items-center justify-center font-bold text-amber-700 animate-pulse">Loading grades... 🐯</div>;
  }

  if (!subject) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4">
        <h1 className="text-2xl font-black">Subject Not Found</h1>
        <Link href="/dashboard" className="text-[#c2410c] hover:underline font-bold">&larr; Back to Dashboard</Link>
      </div>
    );
  }

  // 🌟 NEW: The Unified Math Engine
  let prelimGrade = 0, midtermGrade = 0, firstShiftGrade = 0, secondShiftGrade = 0, finalsGrade = 0;
  let finalCombinedRating = 0;
  let transmuted = null;
  let missingItems: any[] = [];
  let simulatorStatus = "possible";
  let requiredUniformPercentage = 0;

  if (subjectData && subjectData.periods.length > 0) {
    const mode = subjectData.gradingMode || "PERIODIC";
    
    if (mode === "PERIODIC") {
      prelimGrade = computePeriodGrade(subjectData.periods[0]?.components || []);
      finalsGrade = computePeriodGrade(subjectData.periods[1]?.components || []);
    } else if (mode === "TRIMESTRAL") {
      prelimGrade = computePeriodGrade(subjectData.periods[0]?.components || []);
      midtermGrade = computePeriodGrade(subjectData.periods[1]?.components || []);
      finalsGrade = computePeriodGrade(subjectData.periods[2]?.components || []);
    } else if (mode === "SHIFTINGS") {
      firstShiftGrade = computePeriodGrade(subjectData.periods[0]?.components || []);
      secondShiftGrade = computePeriodGrade(subjectData.periods[1]?.components || []);
      finalsGrade = computePeriodGrade(subjectData.periods[2]?.components || []);
    } else if (mode === "CUMULATIVE") {
      finalsGrade = computePeriodGrade(subjectData.periods[0]?.components || []);
    }
    
    // Internal generic calculator that works on any array of periods
    const calcEngine = (periods: any[], eMode: string) => {
      let trueCurrent = 0, maxFuture = 0, modeGrade = 0;
      
      if (eMode === "PERIODIC") modeGrade = (computePeriodGrade(periods[0]?.components) + computePeriodGrade(periods[1]?.components)) / 2;
      else if (eMode === "TRIMESTRAL") modeGrade = computePeriodGrade(periods[0]?.components)*0.33 + computePeriodGrade(periods[1]?.components)*0.33 + computePeriodGrade(periods[2]?.components)*0.34;
      else if (eMode === "SHIFTINGS") modeGrade = computePeriodGrade(periods[0]?.components)*0.33 + computePeriodGrade(periods[1]?.components)*0.33 + computePeriodGrade(periods[2]?.components)*0.34;
      else if (eMode === "CUMULATIVE") modeGrade = computePeriodGrade(periods[0]?.components);

      periods.forEach((period: any) => {
        period.components.forEach((comp: any) => {
          let compEarned = 0, compFutureMax = 0, compTotalMax = 0;
          comp.items.forEach((item: any) => {
            const max = Number(item.maxScore) || 0;
            compTotalMax += max;
            if (item.score === "") {
              compFutureMax += max;
              // Tag the item so the Target list knows if it's Lec or Lab
              missingItems.push({ id: item.id, name: item.name, max, comp: comp.name, type: eMode === subjectData.labGradingMode ? 'LAB' : 'LEC' });
            } else {
              compEarned += Number(item.score);
            }
          });

          if (compTotalMax > 0) {
            const earnedRatio = compEarned / compTotalMax;
            const futureRatio = compFutureMax / compTotalMax;
            const weightMultiplier = eMode === "CUMULATIVE" ? comp.weight : (comp.weight * period.weight);
            trueCurrent += (earnedRatio * 100) * weightMultiplier;
            maxFuture += (futureRatio * 100) * weightMultiplier;
          }
        });
      });

      return { modeGrade, trueCurrent, maxFuture };
    };

    const lecData = calcEngine(subjectData.periods, subjectData.gradingMode);
    
    // Combine Lecture and Lab if it exists
    if (subjectData.hasLab) {
      const labData = calcEngine(subjectData.labPeriods, subjectData.labGradingMode);
      finalCombinedRating = (lecData.modeGrade * subjectData.lecWeight) + (labData.modeGrade * subjectData.labWeight);
      
      const totalTrueCurrent = (lecData.trueCurrent * subjectData.lecWeight) + (labData.trueCurrent * subjectData.labWeight);
      const totalMaxFuture = (lecData.maxFuture * subjectData.lecWeight) + (labData.maxFuture * subjectData.labWeight);
      
      const targetRawRating = getMinRequiredRawRating(targetGwa, subjectData.passingRaw);
      
      if (missingItems.length === 0) simulatorStatus = "completed";
      else if (totalMaxFuture === 0) simulatorStatus = "impossible";
      else {
        requiredUniformPercentage = (targetRawRating - totalTrueCurrent) / totalMaxFuture;
        if (requiredUniformPercentage > 1) simulatorStatus = "impossible";
        else if (requiredUniformPercentage <= 0) simulatorStatus = "secured";
      }
    } else {
      finalCombinedRating = lecData.modeGrade;
      const targetRawRating = getMinRequiredRawRating(targetGwa, subjectData.passingRaw);
      
      if (missingItems.length === 0) simulatorStatus = "completed";
      else if (lecData.maxFuture === 0) simulatorStatus = "impossible";
      else {
        requiredUniformPercentage = (targetRawRating - lecData.trueCurrent) / lecData.maxFuture;
        if (requiredUniformPercentage > 1) simulatorStatus = "impossible";
        else if (requiredUniformPercentage <= 0) simulatorStatus = "secured";
      }
    }

    transmuted = transmuteGrade(finalCombinedRating, subjectData.passingRaw);
  }

  // Pointer variables so the UI knows which tab to draw
  const renderPeriods = subjectData && (activeTab === "LEC" ? subjectData.periods : subjectData.labPeriods);
  const currentMode = subjectData && (activeTab === "LEC" ? subjectData.gradingMode : subjectData.labGradingMode);

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
      
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <Link href={`/semester/${subject.semester.id}`} className="inline-flex items-center gap-2 text-neutral-500 hover:text-[#c2410c] font-bold transition-colors text-sm sm:text-base">
          <ArrowLeft size={18} className="sm:w-5 sm:h-5" /> Back to {subject.semester.name}
        </Link>
        <button 
          onClick={() => setIsDeleteModalOpen(true)}
          className="hidden sm:inline-flex items-center gap-2 text-red-400 hover:text-red-600 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-900/40 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors"
        >
          <Trash2 size={16} className="sm:w-4 sm:h-4" /> Delete Subject
        </button>
      </div>

      <div className="bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-5 sm:p-8 rounded-2xl border-2 border-amber-100 dark:border-neutral-800 shadow-xl flex flex-col lg:flex-row justify-between lg:items-center gap-6">
        <div className="flex justify-between items-start w-full lg:w-auto">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-[#c2410c] uppercase tracking-tight">{subject.code}</h1>
            <p className="text-base sm:text-lg font-bold text-neutral-600 dark:text-neutral-400 uppercase mt-1 leading-snug">{subject.description}</p>
            <div className="flex gap-3 sm:gap-4 mt-4">
              <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-500 px-3 py-1 rounded-lg text-xs sm:text-sm font-black">{subject.lecUnits} Lec</span>
              <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-500 px-3 py-1 rounded-lg text-xs sm:text-sm font-black">{subject.labUnits} Lab</span>
            </div>
          </div>
          <button 
            onClick={() => setIsDeleteModalOpen(true)}
            className="sm:hidden p-2 text-red-500 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-xl transition-all active:scale-95 shadow-sm mt-1"
            title="Delete Subject"
          >
            <Trash2 size={20} />
          </button>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 lg:pb-0 custom-scrollbar snap-x w-full lg:w-auto">
          {subject.semester.hasMonthlies && <GradeCard title="Monthlys" grade={subject.monthlies} />}
          
          {subjectData?.gradingMode === "SHIFTINGS" ? (
            <>
              <GradeCard title="1st Shift" grade={firstShiftGrade > 0 ? parseFloat(firstShiftGrade.toFixed(2)) : subject.firstShift} />
              <GradeCard title="2nd Shift" grade={secondShiftGrade > 0 ? parseFloat(secondShiftGrade.toFixed(2)) : subject.secondShift} />
            </>
          ) : subjectData?.gradingMode === "TRIMESTRAL" ? (
            <>
              <GradeCard title="Prelims" grade={prelimGrade > 0 ? parseFloat(prelimGrade.toFixed(2)) : subject.prelims} />
              <GradeCard title="Midterms" grade={midtermGrade > 0 ? parseFloat(midtermGrade.toFixed(2)) : subject.midterms} />
            </>
          ) : subjectData?.gradingMode === "CUMULATIVE" ? (
             null
          ) : (
            <GradeCard title="Prelims" grade={prelimGrade > 0 ? parseFloat(prelimGrade.toFixed(2)) : subject.prelims} />
          )}

          <GradeCard title="Finals" grade={finalsGrade > 0 ? parseFloat(finalsGrade.toFixed(2)) : subject.finals} />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-5 sm:p-8 rounded-2xl border-2 border-amber-100 dark:border-neutral-800 shadow-xl min-h-[400px]">
          <div className="flex items-center justify-between mb-6 border-b-2 border-neutral-100 dark:border-neutral-800 pb-4">
            <h2 className="text-xl sm:text-2xl font-black flex items-center gap-2">
              <Calculator size={24} className="text-[#c2410c] shrink-0" />
              <span className="truncate">Gradebook</span>
            </h2>
            {subjectData && (
              <button onClick={() => setIsSetupModalOpen(true)} className="flex items-center gap-2 text-neutral-500 hover:text-[#c2410c] font-bold text-xs uppercase tracking-widest bg-neutral-100 dark:bg-neutral-900 px-3 py-2 rounded-lg">
                <Settings size={14} /> Configure
              </button>
            )}
          </div>
          
          {!subjectData ? (
            <div className="flex flex-col items-center justify-center h-64 text-center space-y-4 animate-in fade-in duration-500">
              <BookOpen size={48} className="text-amber-200 dark:text-neutral-800" />
              <div className="px-4">
                <p className="font-bold text-neutral-600 dark:text-neutral-400">No grading template applied yet.</p>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">Let's set up how this class is computed.</p>
              </div>
              <button 
                onClick={handleInitialSetup}
                className="mt-4 bg-[#facc15] text-amber-950 px-6 py-3 rounded-xl font-black uppercase tracking-wider hover:bg-amber-400 shadow-md transition-all active:scale-95 text-xs sm:text-sm"
              >
                Setup Grading System
              </button>
            </div>
          ) : (
            <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
              
              {/* 🌟 NEW: The Toggle Tabs */}
              {subjectData.hasLab && (
                <div className="flex p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl mb-6 border-2 border-neutral-200 dark:border-neutral-800">
                  <button onClick={() => setActiveTab("LEC")} className={`flex-1 py-3 flex items-center justify-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest rounded-lg transition-all ${activeTab === "LEC" ? "bg-white dark:bg-neutral-950 text-[#c2410c] shadow-sm" : "text-neutral-400 hover:text-neutral-600"}`}>
                    <BookOpen size={16} /> Lecture ({Math.round(subjectData.lecWeight * 100)}%)
                  </button>
                  <button onClick={() => setActiveTab("LAB")} className={`flex-1 py-3 flex items-center justify-center gap-2 font-black text-xs sm:text-sm uppercase tracking-widest rounded-lg transition-all ${activeTab === "LAB" ? "bg-indigo-500 text-white shadow-sm" : "text-neutral-400 hover:text-neutral-600"}`}>
                    <FlaskConical size={16} /> Lab ({Math.round(subjectData.labWeight * 100)}%)
                  </button>
                </div>
              )}

              {renderPeriods.map((period: any, pIndex: number) => (
                <div key={pIndex} className={`border-2 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm ${activeTab === 'LAB' ? 'bg-indigo-50/30 border-indigo-100 dark:bg-indigo-900/10 dark:border-indigo-900/30' : 'bg-neutral-50/50 border-amber-100 dark:bg-neutral-900/20 dark:border-neutral-800'}`}>
                  <div className={`p-3 sm:p-4 flex justify-between items-center ${activeTab === 'LAB' ? 'bg-indigo-500 text-white' : 'bg-[#fbbf24] text-amber-950'}`}>
                    <h2 className="text-base sm:text-lg font-black uppercase truncate pr-2">{period.name}</h2>
                    {currentMode !== "CUMULATIVE" && (
                      <span className="text-[10px] sm:text-xs font-black uppercase tracking-widest bg-white/20 px-2 py-1 rounded shrink-0">Weight: {Math.round(period.weight * 100)}%</span>
                    )}
                  </div>
                  
                  <div className="p-3 sm:p-4 space-y-4 sm:space-y-6">
                    {period.components.length === 0 && (
                       <p className="text-center text-xs sm:text-sm font-bold text-neutral-400 py-4">No components. Click the gear icon to add Quizzes, Exams, etc.</p>
                    )}
                    {period.components.map((comp: any, cIndex: number) => (
                      <div key={cIndex} className="border-2 border-neutral-100 dark:border-neutral-800 rounded-lg p-3 sm:p-4 bg-white dark:bg-neutral-950">
                        <div className="flex justify-between items-center mb-4 border-b-2 dark:border-neutral-800 pb-2">
                          <div>
                            <h3 className={`font-black uppercase text-sm sm:text-base ${activeTab === 'LAB' ? 'text-indigo-500' : 'text-[#c2410c]'}`}>{comp.name}</h3>
                            <span className="text-[10px] sm:text-xs font-bold text-neutral-400 uppercase tracking-widest">Weight: {Math.round(comp.weight * 100)}%</span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-[10px] font-black uppercase text-neutral-400 block tracking-widest">Standing</span>
                            <span className="font-black text-base sm:text-lg">{computeComponentPercentage(comp.items).toFixed(2)}%</span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {comp.items.map((item: any, itemIndex: number) => {
                            const itemScore = parseFloat(item.score);
                            const itemMax = parseFloat(item.maxScore);
                            const hasValidScore = !isNaN(itemScore) && !isNaN(itemMax) && itemMax > 0 && item.score !== "";
                            const itemPercentage = hasValidScore ? (itemScore / itemMax) * 100 : null;
                            const passingThreshold = subjectData.passingRaw || 50;
                            const isPassing = hasValidScore && itemPercentage !== null && itemPercentage >= passingThreshold;
                            const isFailing = hasValidScore && itemPercentage !== null && itemPercentage < passingThreshold;

                            return (
                              <div key={item.id} className="flex flex-col sm:flex-row gap-2 sm:gap-4 sm:items-center bg-neutral-50 dark:bg-neutral-900 sm:bg-transparent p-3 sm:p-0 rounded-lg sm:rounded-none border border-neutral-100 dark:border-neutral-800 sm:border-transparent">
                                <div className="flex justify-between items-center w-full sm:w-1/3">
                                  <input 
                                    type="text" value={item.name} onChange={(e) => handleItemChange(pIndex, cIndex, itemIndex, "name", e.target.value)} 
                                    className="w-full px-2 py-1.5 text-sm font-bold bg-transparent border-b-2 border-transparent focus:border-amber-400 outline-none transition-all truncate" placeholder="Task Name"
                                  />
                                  <button onClick={() => handleRemoveItem(pIndex, cIndex, itemIndex)} className="sm:hidden text-red-400 hover:text-red-600 font-bold p-2 shrink-0">✕</button>
                                </div>
                                <div className="flex items-center gap-2 justify-between w-full sm:flex-1">
                                  <div className="flex items-center gap-2">
                                    <input 
                                      type="number" value={item.score} onChange={(e) => handleItemChange(pIndex, cIndex, itemIndex, "score", e.target.value)} 
                                      className={`w-14 sm:w-16 px-1 sm:px-2 py-1.5 border-2 rounded-md text-center font-black outline-none transition-colors text-sm sm:text-base ${
                                        isPassing ? 'border-green-300 text-green-700 bg-green-50 dark:bg-green-950/20' : 
                                        isFailing ? 'border-red-300 text-red-700 bg-red-50 dark:bg-red-950/20' : 
                                        'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
                                      }`} placeholder="-" 
                                    />
                                    <span className="font-black text-neutral-300">/</span>
                                    <input 
                                      type="number" value={item.maxScore} onChange={(e) => handleItemChange(pIndex, cIndex, itemIndex, "maxScore", e.target.value)} 
                                      className="w-14 sm:w-16 px-1 sm:px-2 py-1.5 border-2 border-neutral-100 dark:border-neutral-900 rounded-md text-center font-bold bg-neutral-100 dark:bg-neutral-900 text-sm sm:text-base outline-none" 
                                    />
                                    <div className="w-5 flex items-center justify-center shrink-0">
                                      {isPassing && <span className="text-green-500 font-black text-sm">✓</span>}
                                      {isFailing && <span className="text-red-500 font-black text-sm">✕</span>}
                                    </div>
                                  </div>
                                  <button onClick={() => handleRemoveItem(pIndex, cIndex, itemIndex)} className="hidden sm:block text-red-400 hover:text-red-600 font-bold p-1 shrink-0">✕</button>
                                </div>
                              </div>
                            );
                          })}
                          <button onClick={() => handleAddItem(pIndex, cIndex)} className={`text-[10px] sm:text-xs font-black uppercase tracking-widest mt-2 ${activeTab === 'LAB' ? 'text-indigo-500 hover:text-indigo-700' : 'text-[#c2410c] hover:text-[#9a3412]'}`}>+ Add Item</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              <div className="pt-4 space-y-3">
                <button onClick={() => setIsSaveModalOpen(true)} className="w-full flex items-center justify-center gap-2 bg-[#c2410c] text-white py-3 sm:py-4 rounded-xl font-black uppercase tracking-widest text-xs sm:text-sm hover:bg-[#9a3412] shadow-lg shadow-orange-900/20 transition-all active:scale-95">
                  <Save size={16} className="sm:w-5 sm:h-5" /> Save Gradebook
                </button>
                <button onClick={() => setIsClearModalOpen(true)} className="w-full flex items-center justify-center gap-2 bg-neutral-100 dark:bg-neutral-900 text-neutral-500 py-3 rounded-xl font-bold uppercase tracking-widest text-[10px] sm:text-xs hover:bg-neutral-200 active:scale-95">
                  <RotateCcw size={14} /> Clear Inputted Grades
                </button>
              </div>

            </div>
          )}
        </div>

        {/* Right Panel: Live Target */}
        <div className="bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-5 sm:p-8 rounded-2xl border-2 border-amber-100 dark:border-neutral-800 shadow-xl h-fit sticky top-6">
          <h3 className="text-lg sm:text-xl font-black mb-6 border-b-2 border-neutral-100 dark:border-neutral-800 pb-4 text-[#c2410c]">Live Target</h3>
          
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-100 dark:border-neutral-800 text-center">
              <p className="text-[10px] sm:text-xs font-black text-neutral-400 uppercase tracking-widest mb-1">
                {subjectData?.hasLab ? "Combined Rating" : "Final Rating"}
              </p>
              <p className="text-3xl sm:text-4xl font-black text-neutral-800 dark:text-neutral-100">{finalCombinedRating > 0 ? finalCombinedRating.toFixed(2) : "--"}</p>
            </div>
            
            <div className={`p-4 rounded-xl border-2 text-center transition-all ${
              !transmuted ? 'bg-neutral-50 border-neutral-100 dark:bg-neutral-900 dark:border-neutral-800 text-neutral-300' 
              : transmuted.gwa === "5.00" ? 'bg-red-50 border-red-200 text-red-700' 
              : 'bg-green-50 border-green-200 text-green-700'
            }`}>
              <p className="text-[10px] sm:text-xs font-black uppercase tracking-widest mb-1 opacity-70">Transmuted Grade</p>
              <p className="text-3xl sm:text-4xl font-black">{transmuted ? transmuted.gwa : "-.--"}</p>
              {transmuted && <p className="text-[10px] font-bold uppercase tracking-widest mt-1 opacity-80">{transmuted.status}</p>}
            </div>

            {subjectData && (
              <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border-2 border-indigo-100 dark:border-indigo-900/50 flex flex-col items-center justify-center shadow-inner overflow-hidden">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 mb-1.5 flex items-center gap-1">
                  <Calculator size={12} /> Active Curve
                </span>
                <code className="text-[10px] sm:text-xs font-bold text-indigo-700 dark:text-indigo-300 font-mono bg-white/60 dark:bg-black/30 px-2 py-1.5 rounded-md border border-indigo-200/50 dark:border-indigo-800/50 text-center w-full truncate">
                  25 * [(Raw - {subjectData.passingRaw}) / {100 - subjectData.passingRaw}] + 75
                </code>
              </div>
            )}

            {subjectData && (
              <div className="mt-8 pt-6 border-t-2 border-dashed border-amber-300 dark:border-neutral-700">
                <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center gap-2 mb-4">
                  <h3 className="text-base sm:text-lg font-bold text-amber-900 dark:text-amber-500 flex items-center gap-2">
                    🎯 Target Tracker
                  </h3>
                  <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 bg-neutral-100 dark:bg-neutral-900 px-2 py-1 rounded w-fit">
                    Base: {subjectData.passingRaw}%
                  </span>
                </div>
                
                <div className="bg-neutral-50 dark:bg-neutral-900 p-4 rounded-lg border dark:border-neutral-800 space-y-4">
                  <div className="flex justify-between items-center mb-4">
                    <label className="text-xs sm:text-sm font-bold text-muted-foreground">Target GWA:</label>
                    <input 
                      type="number" step="0.25" placeholder="1.50" value={targetGwa} onChange={(e) => setTargetGwa(e.target.value)}
                      className="bg-white dark:bg-neutral-950 border dark:border-neutral-700 text-sm rounded-md px-3 py-1.5 font-black focus:ring-2 focus:ring-amber-500 dark:text-white w-20 sm:w-24 text-center transition-all"
                    />
                  </div>

                  {simulatorStatus === "completed" && <div className="text-xs sm:text-sm font-bold text-center text-muted-foreground bg-white dark:bg-neutral-950 p-3 rounded border dark:border-neutral-800">All grades entered!</div>}
                  {simulatorStatus === "secured" && <div className="text-green-700 dark:text-green-400 font-black bg-green-100 dark:bg-green-950/30 p-3 rounded text-center text-xs sm:text-sm border border-green-300">TARGET SECURED!</div>}
                  {simulatorStatus === "impossible" && <div className="text-red-700 dark:text-red-400 font-bold bg-red-100 dark:bg-red-950/30 p-3 rounded text-center text-xs sm:text-sm border border-red-300">Mathematically Impossible.</div>}
                  {simulatorStatus === "possible" && (
                    <div>
                      <p className="text-[10px] sm:text-xs text-muted-foreground mb-3 text-center uppercase tracking-wider font-bold">
                        Required on remaining tasks: <br className="sm:hidden" />
                        <span className="text-[#c2410c] dark:text-amber-500 text-sm">{(requiredUniformPercentage * 100).toFixed(2)}%</span>
                      </p>
                      
                      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                        {missingItems.map(item => (
                          <div key={item.id} className="flex justify-between items-center bg-white dark:bg-neutral-950 p-2 sm:p-3 rounded border dark:border-neutral-800 text-sm shadow-sm">
                            <div className="flex flex-col min-w-0 pr-2">
                              <span className="font-bold dark:text-white truncate text-xs sm:text-sm">{item.name}</span>
                              {/* 🌟 NEW: Tags the missing item as LEC or LAB */}
                              {subjectData.hasLab && (
                                <div className="flex items-center gap-1 mt-0.5">
                                  <span className={`text-[8px] font-black uppercase px-1 rounded-sm ${item.type === 'LAB' ? 'bg-indigo-100 text-indigo-700' : 'bg-amber-100 text-amber-700'}`}>{item.type}</span>
                                  <span className="text-[9px] sm:text-[10px] text-muted-foreground font-bold uppercase truncate">{item.comp}</span>
                                </div>
                              )}
                              {!subjectData.hasLab && (
                                <span className="text-[9px] sm:text-[10px] text-muted-foreground font-bold uppercase truncate">{item.comp}</span>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-black text-[#c2410c] dark:text-amber-500 text-base sm:text-lg">
                                {(requiredUniformPercentage * item.max).toFixed(1)}
                              </span>
                              <span className="text-muted-foreground font-bold ml-1 text-xs">/ {item.max}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <SetupGradingModal isOpen={isSetupModalOpen} onClose={() => setIsSetupModalOpen(false)} currentData={subjectData} onSave={(updatedStructure) => { setSubjectData(updatedStructure); setIsSetupModalOpen(false); }} />
      {subject && <DeleteConfirmModalSubject isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} onConfirm={handleConfirmDelete} itemName={subject.code} />}
      <SaveGradebookModal isOpen={isSaveModalOpen} onClose={() => setIsSaveModalOpen(false)} onConfirm={executeSaveGrades} isSaving={isSaving} />
      <ClearInputModal isOpen={isClearModalOpen} onClose={() => setIsClearModalOpen(false)} onConfirm={executeClearGrades} />

    </div>
  );
}

function GradeCard({ title, grade }: { title: string; grade: number | null }) {
  return (
    <div className="min-w-[90px] sm:min-w-[100px] flex-shrink-0 flex flex-col items-center justify-center p-3 sm:p-4 bg-neutral-50 dark:bg-neutral-900 border-2 border-neutral-100 dark:border-neutral-800 rounded-xl sm:rounded-2xl snap-start">
      <span className="text-[9px] sm:text-[10px] font-black uppercase text-neutral-400 tracking-wider mb-1">{title}</span>
      <span className={`text-xl sm:text-2xl font-black ${grade ? 'text-[#c2410c] dark:text-amber-500' : 'text-neutral-300 dark:text-neutral-700'}`}>
        {grade ?? "--"}
      </span>
    </div>
  );
}