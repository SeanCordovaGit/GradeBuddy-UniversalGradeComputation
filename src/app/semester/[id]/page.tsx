"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Pencil, Trophy, Target } from "lucide-react";
import AddSubjectModal from "@/components/AddSubjectModal";
import EditSemesterModal from "@/components/EditSemesterModal";
// Import our trusty transmutation engine!
import { transmuteGrade } from "@/lib/gradeEngine"; 

interface Subject {
  id: string;
  code: string;
  description: string;
  lecUnits: number;
  labUnits: number;
  monthlies: number | null;
  prelims: number | null;
  firstShift: number | null;   
  secondShift: number | null;  
  finals: number | null;
  finalRating: number | null; // From DB
  gradeData: any; // From DB (contains passingRaw)
}

interface Semester {
  id: string;
  name: string;
  academicYear: string;
  college: string;
  gwa: number;
  hasMonthlies: boolean;
  hasShiftings: boolean;       
  subjects: Subject[];
}

export default function SemesterPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  
  const [semester, setSemester] = useState<Semester | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal States
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false); 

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

    if (isAddSubjectOpen || isEditModalOpen) {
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
  }, [isAddSubjectOpen, isEditModalOpen]);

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

  // --- 🧮 LIVE GWA AGGREGATOR ---
  let totalWeightedGwa = 0;
  let totalUnitsWithGrades = 0;
  let totalSemesterUnits = 0;

  semester.subjects.forEach(sub => {
    const units = (sub.lecUnits || 0) + (sub.labUnits || 0);
    totalSemesterUnits += units;

    // Only count subjects that have a finalRating calculated and saved
    if (sub.finalRating && sub.finalRating > 0) {
      const passingRaw = sub.gradeData?.passingRaw || 50;
      const transmuted = transmuteGrade(sub.finalRating, passingRaw);
      
      if (transmuted && transmuted.gwa) {
        totalWeightedGwa += parseFloat(transmuted.gwa) * units;
        totalUnitsWithGrades += units;
      }
    }
  });

  const liveGWA = totalUnitsWithGrades > 0 ? (totalWeightedGwa / totalUnitsWithGrades) : 0;
  const isDeansList = liveGWA > 0 && liveGWA <= 1.75;

  return (
    <div className="max-w-6xl mx-auto p-6">
      
      <div className="bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-8 rounded-2xl border-2 border-amber-100 dark:border-neutral-800 shadow-2xl space-y-8 min-h-[80vh]">
        
        {/* Navigation & Header */}
        <div className="space-y-6">
          <nav className="text-sm text-muted-foreground">
            <Link href="/dashboard" className="hover:text-amber-600 font-bold transition-colors">
              &larr; Back to Dashboard
            </Link>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b-2 border-amber-100 dark:border-neutral-800 pb-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#c2410c]">
                Academic Year and Term: <span className="text-neutral-800 dark:text-neutral-200 font-normal">{semester.academicYear}, {semester.name}</span>
              </h2>
              <h1 className="text-3xl font-black text-[#c2410c] uppercase tracking-tight">
                {semester.college}
              </h1>
              <p className="text-sm font-bold text-neutral-500 uppercase tracking-widest">
                Total Load: {totalSemesterUnits} Units
              </p>
            </div>
            
            <button 
              onClick={() => setIsAddSubjectOpen(true)}
              className="bg-[#c2410c] text-white px-5 py-3 rounded-xl font-bold hover:bg-[#9a3412] shadow-md shadow-orange-900/20 transition-all active:scale-95 text-sm"
            >
              + Add Subject
            </button>
          </div>
        </div>

        {/* The Portal-Style Table */}
        <div className="border-2 border-[#facc15] bg-white dark:bg-neutral-900 overflow-hidden rounded-xl shadow-lg overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-[#fbbf24] text-amber-950 border-b-2 border-white dark:border-neutral-800">
              <tr>
                <th className="p-4 font-black border-r border-white/50 w-[15%]">Subject Name</th>
                <th className="p-4 font-black border-r border-white/50 w-[40%] text-center">Description</th>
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
                  <th className="p-4 font-black border-r border-white/50 text-center">Prelims</th>
                )}

                <th className="p-4 font-black border-r border-white/50 text-center">Finals</th>
                <th className="p-4 font-black text-center bg-amber-100 dark:bg-amber-900/50">Raw Final</th>
              </tr>
            </thead>
            <tbody>
              {semester.subjects.length === 0 ? (
                <tr>
                  <td colSpan={semester.hasMonthlies ? (semester.hasShiftings ? 8 : 7) : (semester.hasShiftings ? 7 : 6)} className="p-8 text-center text-neutral-500 font-medium">
                    No subjects added yet. Click "+ Add Subject" to get started!
                  </td>
                </tr>
              ) : (
                semester.subjects.map((subject, index) => (
                  <tr 
                    key={subject.id} 
                    className={`border-b dark:border-neutral-800 last:border-0 ${index % 2 === 0 ? 'bg-amber-50/30 dark:bg-amber-900/10' : 'bg-transparent'} hover:bg-amber-100/50 dark:hover:bg-neutral-800 transition-colors cursor-pointer group`}
                  >
                    <td className="p-4 font-black text-[#c2410c] dark:text-amber-500 group-hover:underline">
                      <Link href={`/subject/${subject.id}`} className="block w-full">{subject.code}</Link>
                    </td>
                    <td className="p-4 uppercase font-bold text-neutral-600 dark:text-neutral-300 text-xs text-center">{subject.description}</td>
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
                      <td className="p-4 text-center font-bold">{subject.prelims ? subject.prelims.toFixed(2) : "--"}</td>
                    )}

                    <td className="p-4 text-center font-bold">{subject.finals ? subject.finals.toFixed(2) : "--"}</td>
                    
                    <td className="p-4 text-center font-black bg-amber-50/50 dark:bg-amber-900/30 text-[#c2410c] dark:text-amber-400">
                      {subject.finalRating ? `${subject.finalRating.toFixed(2)}%` : "--"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          
          {/* THE NEW SMART FOOTER */}
          <div className={`p-6 flex flex-col md:flex-row justify-between items-center transition-colors ${
            liveGWA === 0 ? 'bg-neutral-100 dark:bg-neutral-900 text-neutral-500' :
            isDeansList ? 'bg-green-100 dark:bg-green-950/40 text-green-900 dark:text-green-400' : 
            'bg-[#fbbf24] text-amber-950'
          }`}>
            <div className="flex items-center gap-2 mb-2 md:mb-0">
              {isDeansList ? <Trophy size={20} className="text-green-600 dark:text-green-400" /> : <Target size={20} />}
              <span className="font-bold uppercase tracking-widest text-xs">
                {liveGWA === 0 ? "Enter grades to see GWA" : isDeansList ? "Congrats Dean's List Qualified!!" : "Current Standing"}
              </span>
            </div>
            
            <div className="flex items-end gap-3">
              <span className="font-bold uppercase tracking-wider text-xs pb-1 opacity-80">Semestral GWA:</span>
              <span className="text-4xl font-black tracking-tighter">
                {liveGWA > 0 ? liveGWA.toFixed(3) : "-.--"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex justify-end gap-3 pt-4">
           <button 
             onClick={() => setIsEditModalOpen(true)}
             className="flex items-center gap-2 px-4 py-2 rounded-md border-2 border-amber-200 dark:border-neutral-700 font-bold text-sm hover:bg-amber-50 dark:hover:bg-neutral-800 transition-colors text-amber-700 dark:text-amber-500"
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
    </div>
  );
}