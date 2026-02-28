"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Pencil, Trash2, Trophy, Target } from "lucide-react";
import AddSemesterModal from "@/components/AddSemesterModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";
import EditSemesterModal from "@/components/EditSemesterModal";

interface Semester {
  id: string;
  name: string;
  academicYear: string;
  college: string | null;
  gwa: number;
  hasMonthlies: boolean;
  hasShiftings: boolean;
}

export default function DashboardPage() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [targetSemester, setTargetSemester] = useState<{id: string, name: string} | null>(null);
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState<Semester | null>(null);

  const fetchSemesters = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/semesters");
      const data = await response.json();
      setSemesters(data);
    } catch (error) {
      console.error("Error fetching semesters:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesters();
  }, []);

  const openDeleteConfirm = (e: React.MouseEvent, semester: Semester) => {
    e.preventDefault();
    e.stopPropagation();
    setTargetSemester({ id: semester.id, name: semester.name });
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!targetSemester) return;
    try {
      const response = await fetch(`/api/semesters/${targetSemester.id}`, { method: "DELETE" });
      if (response.ok) {
        setSemesters((prev) => prev.filter((sem) => sem.id !== targetSemester.id));
        setIsDeleteModalOpen(false);
      } else {
        alert("Failed to delete semester.");
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  useEffect(() => {
    const mainWrapper = document.getElementById("main-content-wrapper");
    if (!mainWrapper) return;
    if (isModalOpen || isDeleteModalOpen || isEditModalOpen) {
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
  }, [isModalOpen, isDeleteModalOpen, isEditModalOpen]);

  const handleEditSemester = (e: React.MouseEvent, semester: Semester) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingSemester(semester);
    setIsEditModalOpen(true);
  };

  const validSemesters = semesters.filter(sem => sem.gwa > 0);
  const globalGwa = validSemesters.length > 0 
    ? validSemesters.reduce((acc, sem) => acc + sem.gwa, 0) / validSemesters.length 
    : 0;
  const isGlobalDeansList = globalGwa > 0 && globalGwa <= 1.75;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      
      <div className={`p-8 rounded-2xl border-2 shadow-xl flex flex-col md:flex-row items-center justify-between transition-all duration-500 ${
        globalGwa === 0 
          ? 'bg-white/95 dark:bg-neutral-950/95 border-amber-100 dark:border-neutral-800'
          : isGlobalDeansList
          ? 'bg-green-100 dark:bg-green-950/40 border-green-300 dark:border-green-800 text-green-900 dark:text-green-400'
          : 'bg-[#fbbf24] border-amber-400 text-amber-950'
      }`}>
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <div className="p-4 bg-white/50 dark:bg-black/20 rounded-xl backdrop-blur-sm">
            {isGlobalDeansList ? <Trophy size={32} /> : <Target size={32} />}
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-widest opacity-80">Global University Standing</h2>
            <p className="text-xl font-bold">
              {globalGwa === 0 ? "Awaiting Data..." : isGlobalDeansList ? "Dean's Lister (Overall)" : "Active Student"}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-black uppercase tracking-widest block opacity-70">Cumulative GWA</span>
          <span className="text-5xl font-black tracking-tighter">
            {globalGwa > 0 ? globalGwa.toFixed(3) : "-.--"}
          </span>
        </div>
      </div>

      <div className="bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-8 rounded-2xl border-2 border-amber-100 dark:border-neutral-800 shadow-2xl space-y-8 min-h-[60vh]">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-amber-100 dark:border-neutral-800 pb-6">
          <div>
            <h1 className="text-4xl font-black tracking-tight">
              <span className="text-black dark:text-white">Dash</span>
              <span className="text-[#c2410c]">Board</span> 🐯
            </h1>
            <p className="text-lg text-black/70 dark:text-white/80 mt-1 font-medium">
              Track your semesters, subjects, and GWA.
            </p>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-[#c2410c] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#9a3412] shadow-md transition-all active:scale-95"
          >
            + Add Semester
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-10 font-bold text-amber-700 animate-pulse">
            Loading your database...
          </div>
        ) : semesters.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground border-2 border-dashed border-amber-200 dark:border-neutral-800 rounded-xl font-bold">
            No semesters found. Click "+ Add Semester" to create your first one!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {semesters.map((semester) => {
              const isSemDeansList = semester.gwa > 0 && semester.gwa <= 1.75;
              
              return (
                <Link 
                  href={`/semester/${semester.id}`} 
                  key={semester.id}
                  className="block group relative" 
                >
                  <div className="border-2 border-amber-100 dark:border-neutral-800 rounded-xl p-6 bg-neutral-50 dark:bg-neutral-900 text-card-foreground shadow-sm hover:shadow-xl hover:border-[#facc15] dark:hover:border-amber-600 transition-all duration-300 transform hover:-translate-y-1 h-full flex flex-col justify-between">
                    
                    <div className="absolute top-4 right-4 flex gap-1 z-10">
                      <button
                        onClick={(e) => handleEditSemester(e, semester)}
                        className="p-2 rounded-md text-amber-600/50 hover:text-[#c2410c] hover:bg-amber-100 dark:hover:bg-neutral-800 transition-colors"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        onClick={(e) => openDeleteConfirm(e, semester)}
                        className="p-2 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>

                    <div className="pr-16 mb-4">
                      <h2 className="text-2xl font-bold text-black dark:text-white group-hover:text-[#c2410c] dark:group-hover:text-amber-500 transition-colors">
                        {semester.name}
                      </h2>
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-600 mt-1">
                        A.Y. {semester.academicYear}
                      </p>
                    </div>
                    
                    <div className={`mt-auto pt-4 border-t-2 border-dashed ${isSemDeansList ? 'border-green-300 dark:border-green-900' : 'border-amber-200 dark:border-neutral-800'}`}>
                      <div className="flex justify-between items-end">
                        <span className="text-xs font-black uppercase tracking-widest text-neutral-400">Term GWA</span>
                        <span className={`text-3xl font-black ${isSemDeansList ? 'text-green-600 dark:text-green-400' : 'text-neutral-800 dark:text-neutral-200'}`}>
                          {semester.gwa > 0 ? semester.gwa.toFixed(3) : "-.--"}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <AddSemesterModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchSemesters} 
      />

      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        itemName={targetSemester?.name || ""}
      />

      {editingSemester && (
        <EditSemesterModal 
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingSemester(null);
          }}
          onSuccess={fetchSemesters}
          semester={editingSemester}
        />
      )}
    </div>
  );
}