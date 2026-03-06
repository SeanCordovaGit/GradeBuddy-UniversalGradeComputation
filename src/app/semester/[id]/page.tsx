"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Pencil, Trophy, Target, Info, Edit, Trash2 } from "lucide-react";
import AddSubjectModal from "@/components/AddSubjectModal";
import EditSemesterModal from "@/components/EditSemesterModal";
import QuickEditSubjectModal from "@/components/QuickEditSubjectModal";
import DeleteConfirmModalSubject from "@/components/DeleteConfirmModalSubject";
import { transmuteGrade } from "@/lib/gradeEngine"; 
import HowToUseModal from "@/components/HowToUseModal";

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
  finalRating: number | null; 
  gradeData: any; 
}

interface Semester {
  id: string;
  name: string;
  academicYear: string;
  college: string;
  gwa: number;
  hasMonthlies: boolean;
  hasShiftings: boolean;
  hasMidterms: boolean; // 🌟 NEW: Tells the page if Midterms is enabled globally
  subjects: Subject[];
}

export default function SemesterPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  
  const [semester, setSemester] = useState<Semester | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false); 
  const [isHowToOpen, setIsHowToOpen] = useState(false);
  const [subjectToEdit, setSubjectToEdit] = useState<Subject | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);

  const fetchSemesterData = async () => {
    try {
      const response = await fetch(`/api/semesters/${resolvedParams.id}`);
      if (response.ok) {
        const data = await response.json();
        setSemester(data);
      }
    } catch (error) {
      console.error("Failed to load semester", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesterData();
  }, [resolvedParams.id]);

  useEffect(() => {
    const mainWrapper = document.getElementById("main-content-wrapper");
    if (!mainWrapper) return;

    if (isAddSubjectOpen || isEditModalOpen || isHowToOpen || subjectToEdit || subjectToDelete) {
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
  }, [isAddSubjectOpen, isEditModalOpen, isHowToOpen, subjectToEdit, subjectToDelete]);

  const handleConfirmDeleteSubject = async () => {
    if (!subjectToDelete) return;
    try {
      const response = await fetch(`/api/subjects/${subjectToDelete.id}`, { method: 'DELETE' });
      if (response.ok) {
        setSubjectToDelete(null);
        fetchSemesterData(); 
      } else {
        throw new Error("Failed to delete");
      }
    } catch (error) {
      alert("Error deleting subject.");
    }
  };

  const getDisplayGrade = (rating: number | null, passingRaw: number = 65) => {
    if (!rating || rating === 0) return "--";
    const result = transmuteGrade(rating, passingRaw);
    return result ? result.gwa : "--";
  };

  if (isLoading && !semester) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-xl font-bold text-amber-700 animate-pulse">Loading subjects... 🐯</div>
      </div>
    );
  }

  if (!semester) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4">
        <h1 className="text-2xl font-black">Semester Not Found</h1>
        <Link href="/dashboard" className="text-[#c2410c] hover:underline font-bold">
          &larr; Back to Dashboard
        </Link>
      </div>
    );
  }

  let totalWeightedGwa = 0;
  let totalUnitsWithGrades = 0;
  let totalSemesterUnits = 0;

  semester.subjects.forEach(sub => {
    const units = (sub.lecUnits || 0) + (sub.labUnits || 0);
    totalSemesterUnits += units;

    if (sub.finalRating && sub.finalRating > 0) {
      const passingRaw = sub.gradeData?.passingRaw || 65; 
      const transmuted = transmuteGrade(sub.finalRating, passingRaw);
      
      if (transmuted && transmuted.gwa) {
        totalWeightedGwa += parseFloat(transmuted.gwa) * units;
        totalUnitsWithGrades += units;
      }
    }
  });

  const liveGWA = totalUnitsWithGrades > 0 ? (totalWeightedGwa / totalUnitsWithGrades) : 0;
  const isDeansList = liveGWA > 0 && liveGWA <= 1.75;

  // 🌟 NEW: Calculate if Midterms should show up on the table header
  const showMidtermsColumn = semester.hasMidterms || semester.subjects.some(s => s.gradeData?.gradingMode === "TRIMESTRAL");

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      
      <div className="bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-5 sm:p-8 rounded-2xl border-2 border-amber-100 dark:border-neutral-800 shadow-2xl space-y-6 sm:space-y-8 min-h-[80vh]">
        
        <div className="space-y-6">
          <nav className="text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-amber-600 font-bold transition-colors">
              &larr; Back to Dashboard
            </Link>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-amber-100 dark:border-neutral-800 pb-6">
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-bold text-[#c2410c]">
                A.Y. <span className="text-neutral-800 dark:text-neutral-200 font-normal">{semester.academicYear}, {semester.name}</span>
              </h2>
              
              <div className="flex items-center gap-3 sm:gap-4">
                <h1 className="text-3xl sm:text-4xl font-black text-[#c2410c] uppercase tracking-tight">
                  {semester.college}
                </h1>
                <button 
                  onClick={() => setIsHowToOpen(true)}
                  className="p-2 rounded-full bg-amber-100 dark:bg-neutral-800 text-[#c2410c] hover:bg-amber-200 dark:hover:bg-neutral-700 transition-all shadow-sm"
                  title="How to use this page"
                >
                  <Info size={18} className="sm:w-5 sm:h-5" />
                </button>
              </div>

              <p className="text-xs sm:text-sm font-bold text-neutral-500 uppercase tracking-widest pt-1">
                Total Load: {totalSemesterUnits} Units
              </p>
            </div>
            
            <button 
              onClick={() => setIsAddSubjectOpen(true)}
              className="w-full md:w-auto bg-[#c2410c] text-white px-5 py-3 rounded-xl font-bold hover:bg-[#9a3412] shadow-md shadow-orange-900/20 transition-all active:scale-95 text-sm mt-2 md:mt-0"
            >
              + Add Subject
            </button>
          </div>
        </div>

        <div className="border-2 border-[#facc15] bg-white dark:bg-neutral-900 overflow-hidden rounded-xl shadow-lg">
          
          {/* --- DESKTOP VIEW --- */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[#fbbf24] text-amber-950 border-b-2 border-white dark:border-neutral-800">
                <tr>
                  <th className="p-4 font-black border-r border-white/50 w-[15%]">Subject Name</th>
                  <th className="p-4 font-black border-r border-white/50 w-[30%] text-center">Description</th>
                  <th className="p-4 font-black border-r border-white/50 text-center">Units</th>
                  
                  {semester.hasMonthlies && (
                    <th className="p-4 font-black border-r border-white/50 text-center bg-amber-300 dark:bg-amber-500">Monthlys</th>
                  )}
                  
                  {semester.hasShiftings ? (
                    <>
                      <th className="p-4 font-black border-r border-white/50 text-center">1st Shift</th>
                      <th className="p-4 font-black border-r border-white/50 text-center">2nd Shift</th>
                    </>
                  ) : (
                    <>
                      <th className="p-4 font-black border-r border-white/50 text-center">Prelims</th>
                      {/* 🌟 NEW: Conditionally render Midterms header */}
                      {showMidtermsColumn && (
                        <th className="p-4 font-black border-r border-white/50 text-center bg-indigo-200 dark:bg-indigo-500/50">Midterms</th>
                      )}
                    </>
                  )}

                  <th className="p-4 font-black border-r border-white/50 text-center">Finals</th>
                  <th className="p-4 font-black text-center border-r border-white/50 bg-amber-100 dark:bg-amber-900/50">Final Grade</th>
                  <th className="p-4 font-black text-center w-[10%]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {semester.subjects.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-neutral-500 font-medium">
                      No subjects added yet. Click "+ Add Subject" to get started!
                    </td>
                  </tr>
                ) : (
                  semester.subjects.map((subject, index) => (
                    <tr 
                      key={subject.id} 
                      className={`border-b dark:border-neutral-800 last:border-0 ${index % 2 === 0 ? 'bg-amber-50/30 dark:bg-amber-900/10' : 'bg-transparent'} hover:bg-amber-100/50 dark:hover:bg-neutral-800 transition-colors group`}
                    >
                      <td className="p-4 font-black text-[#c2410c] dark:text-amber-500">
                        <Link href={`/subject/${subject.id}`} className="hover:underline">{subject.code}</Link>
                      </td>
                      <td className="p-4 uppercase font-bold text-neutral-600 dark:text-neutral-300 text-xs text-center truncate max-w-[200px]">{subject.description}</td>
                      <td className="p-4 text-center font-bold text-neutral-500">{subject.lecUnits + subject.labUnits}</td>
                      
                      {semester.hasMonthlies && (
                        <td className="p-4 text-center font-black bg-amber-50/30 dark:bg-amber-950/20">{subject.monthlies ?? "--"}</td>
                      )}
                      
                      {semester.hasShiftings ? (
                        <>
                          <td className="p-4 text-center font-bold">{subject.firstShift ? subject.firstShift.toFixed(2) : "--"}</td>
                          <td className="p-4 text-center font-bold">{subject.secondShift ? subject.secondShift.toFixed(2) : "--"}</td>
                        </>
                      ) : (
                        <>
                          <td className="p-4 text-center font-bold">{subject.prelims ? subject.prelims.toFixed(2) : "--"}</td>
                          {/* 🌟 NEW: Conditionally render Midterms Data */}
                          {showMidtermsColumn && (
                            <td className="p-4 text-center font-bold">{subject.midterms ? subject.midterms.toFixed(2) : "--"}</td>
                          )}
                        </>
                      )}

                      <td className="p-4 text-center font-bold">{subject.finals ? subject.finals.toFixed(2) : "--"}</td>
                      <td className="p-4 text-center font-black bg-amber-50/50 dark:bg-amber-900/30 text-[#c2410c] dark:text-amber-400 text-lg">
                        {getDisplayGrade(subject.finalRating, subject.gradeData?.passingRaw)}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={(e) => { e.preventDefault(); setSubjectToEdit(subject); }} className="p-1.5 bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 rounded-lg hover:text-amber-600 hover:bg-amber-100 transition-all">
                            <Edit size={14} />
                          </button>
                          <button onClick={(e) => { e.preventDefault(); setSubjectToDelete(subject); }} className="p-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:text-white hover:bg-red-600 transition-all">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* --- MOBILE VIEW --- */}
          <div className="block md:hidden divide-y-2 divide-amber-100 dark:divide-neutral-800">
            {semester.subjects.length === 0 ? (
              <div className="p-8 text-center text-neutral-500 font-medium text-sm">
                No subjects added yet. Click "+ Add Subject" to get started!
              </div>
            ) : (
              semester.subjects.map((subject) => (
                <div key={subject.id} className="relative block p-5 bg-white dark:bg-neutral-900 hover:bg-amber-50 dark:hover:bg-neutral-800/80 transition-colors group">
                  <div className="absolute top-4 right-4 flex gap-2 z-10">
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSubjectToEdit(subject); }} className="p-2 bg-neutral-100 dark:bg-neutral-800 text-neutral-500 rounded-lg hover:text-amber-600 hover:bg-amber-100 transition-colors">
                      <Edit size={14} />
                    </button>
                    <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSubjectToDelete(subject); }} className="p-2 bg-red-50 dark:bg-red-950/30 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <Link href={`/subject/${subject.id}`} className="block pr-16">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-black text-xl text-[#c2410c] dark:text-amber-500 group-hover:underline">
                          {subject.code}
                        </h3>
                        <p className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider mt-0.5 leading-tight">
                          {subject.description}
                        </p>
                      </div>
                      <div className="bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-black text-xs px-2 py-1 rounded-md shrink-0">
                        {subject.lecUnits + subject.labUnits} Units
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mt-4 bg-neutral-50 dark:bg-neutral-950 p-3 rounded-lg border border-neutral-100 dark:border-neutral-800">
                      {semester.hasMonthlies && (
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold text-neutral-400 uppercase">Monthly</span>
                          <span className="text-xs font-black">{subject.monthlies ?? "--"}</span>
                        </div>
                      )}
                      
                      {semester.hasShiftings ? (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase">1st Shift</span>
                            <span className="text-xs font-black">{subject.firstShift ? subject.firstShift.toFixed(2) : "--"}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase">2nd Shift</span>
                            <span className="text-xs font-black">{subject.secondShift ? subject.secondShift.toFixed(2) : "--"}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold text-neutral-400 uppercase">Prelims</span>
                            <span className="text-xs font-black">{subject.prelims ? subject.prelims.toFixed(2) : "--"}</span>
                          </div>
                          {/* 🌟 NEW: Mobile Midterms */}
                          {showMidtermsColumn && (
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-indigo-400 uppercase">Midterms</span>
                              <span className="text-xs font-black">{subject.midterms ? subject.midterms.toFixed(2) : "--"}</span>
                            </div>
                          )}
                        </>
                      )}

                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase">Finals</span>
                        <span className="text-xs font-black">{subject.finals ? subject.finals.toFixed(2) : "--"}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex justify-between items-center px-1">
                      <span className="text-[10px] font-black uppercase text-neutral-400 tracking-widest">Final Grade</span>
                      <span className="text-2xl font-black text-[#c2410c] dark:text-amber-400">
                        {getDisplayGrade(subject.finalRating, subject.gradeData?.passingRaw)}
                      </span>
                    </div>
                  </Link>
                </div>
              ))
            )}
          </div>
          
          <div className={`p-5 sm:p-6 flex flex-col md:flex-row justify-between items-center transition-colors text-center md:text-left gap-4 md:gap-0 ${
            liveGWA === 0 ? 'bg-neutral-100 dark:bg-neutral-900/80 text-neutral-500' :
            isDeansList ? 'bg-green-100 dark:bg-green-950/40 text-green-900 dark:text-green-400' : 
            'bg-[#fbbf24] text-amber-950'
          }`}>
            <div className="flex flex-col md:flex-row items-center gap-2">
              {isDeansList ? <Trophy size={24} className="text-green-600 dark:text-green-400" /> : <Target size={24} />}
              <span className="font-bold uppercase tracking-widest text-xs">
                {liveGWA === 0 ? "Enter grades to see GWA" : isDeansList ? "Congrats Dean's List Qualified!!" : "Current Standing"}
              </span>
            </div>
            
            <div className="flex flex-col md:flex-row items-center md:items-end gap-1 md:gap-3">
              <span className="font-bold uppercase tracking-wider text-[10px] md:text-xs md:pb-1 opacity-80">Semestral GWA:</span>
              <span className="text-5xl md:text-4xl font-black tracking-tighter">
                {liveGWA > 0 ? liveGWA.toFixed(3) : "-.--"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
           <button 
             onClick={() => setIsEditModalOpen(true)}
             className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl border-2 border-amber-200 dark:border-neutral-700 font-bold text-sm hover:bg-amber-50 dark:hover:bg-neutral-800 transition-colors text-amber-700 dark:text-amber-500 active:scale-95"
           >
             <Pencil size={16} /> Edit Semester Details
           </button>
        </div>

      </div>

      {semester && (
        <AddSubjectModal 
          isOpen={isAddSubjectOpen}
          onClose={() => setIsAddSubjectOpen(false)}
          semesterId={semester.id}
          hasMonthlies={semester.hasMonthlies}
          onSuccess={() => {
            setIsLoading(true);
            fetchSemesterData();
          }}
        />
      )}

      {semester && (
        <EditSemesterModal 
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          semester={semester}
          onSuccess={() => {
            setIsLoading(true);
            fetchSemesterData();
          }}
        />
      )}

      <HowToUseModal 
        isOpen={isHowToOpen}
        onClose={() => setIsHowToOpen(false)}
      />

      <QuickEditSubjectModal 
        isOpen={!!subjectToEdit} 
        onClose={() => setSubjectToEdit(null)} 
        onSuccess={() => { setSubjectToEdit(null); fetchSemesterData(); }} 
        subject={subjectToEdit} 
      />

      <DeleteConfirmModalSubject 
        isOpen={!!subjectToDelete} 
        onClose={() => setSubjectToDelete(null)} 
        onConfirm={handleConfirmDeleteSubject} 
        itemName={subjectToDelete?.code || ""} 
      />

    </div>
  );
}