"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ShieldCheck, GraduationCap } from "lucide-react";

export default function LoginPage() {
  const { status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard");
    }
  }, [status, router]);

  return (
    <div className="fixed inset-0 overflow-hidden flex items-center justify-center p-6 bg-transparent">
      
      {/* Animated Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-amber-400/20 dark:bg-amber-600/10 blur-[100px] animate-pulse mix-blend-multiply dark:mix-blend-screen pointer-events-none" />
      <div 
        className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-[#c2410c]/20 dark:bg-[#c2410c]/10 blur-[120px] animate-pulse mix-blend-multiply dark:mix-blend-screen pointer-events-none" 
        style={{ animationDelay: "2s" }} 
      />

      {/* Main Card */}
      <div className="relative z-10 max-w-md w-full bg-white/70 dark:bg-neutral-900/70 backdrop-blur-2xl p-10 rounded-[2.5rem] border-2 border-amber-100/50 dark:border-neutral-800/50 shadow-2xl space-y-10 animate-in fade-in zoom-in duration-500 text-center">
        
        {/* Header Section */}
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 bg-[#c2410c] rounded-3xl flex items-center justify-center mb-6 shadow-lg shadow-orange-900/20">
             <GraduationCap size={40} className="text-white" />
          </div>
          <h1 className="text-5xl font-black tracking-tight text-neutral-900 dark:text-white">
            Grade<span className="text-[#c2410c]">Buddy</span>
          </h1>
          <p className="mt-3 text-neutral-500 dark:text-neutral-400 font-bold uppercase tracking-[0.2em] text-[10px] bg-neutral-100/80 dark:bg-neutral-800/50 px-4 py-1 rounded-full">
            Your Personal Grade Calculator
          </p>
        </div>

        {/* Welcome Message */}
        <div className="space-y-2"> 
          <h2 className="text-2xl font-black text-neutral-800 dark:text-neutral-100">Welcome back, dude!</h2>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 font-medium leading-relaxed">
            Please sign in with your student email to access your dashboard and track your GWA.
          </p>
        </div>

        {/* Sign In Button */}
        <div className="space-y-4">
          <button
            disabled={status === "loading"}
            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            className="group w-full flex items-center justify-center gap-3 bg-white dark:bg-neutral-950 border-2 border-neutral-200 dark:border-neutral-800 py-4 rounded-2xl font-black text-neutral-800 dark:text-neutral-200 hover:border-[#c2410c] dark:hover:border-amber-600 transition-all active:scale-95 shadow-md hover:shadow-orange-500/10 disabled:opacity-50 disabled:cursor-wait"
          >
            {status === "loading" ? (
              <span className="animate-pulse">Checking session...</span>
            ) : (
              <>
                <img 
                  src="https://authjs.dev/img/providers/google.svg" 
                  className="w-5 h-5 group-hover:scale-110 transition-transform" 
                  alt="Google" 
                />
                Sign in with Google
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase text-neutral-400 dark:text-neutral-500 tracking-widest opacity-80">
            <ShieldCheck size={14} className="text-[#c2410c]" />
            Secure Authentication via NextAuth
          </div>
        </div>

        {/* Footer Disclaimer */}
        <div className="pt-6 border-t-2 border-dashed border-neutral-200 dark:border-neutral-800">
          <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-widest leading-loose">
            Not affiliated with the University of Santo Tomas. <br/> 
            <span className="text-[#c2410c]/80">Built for students, by a student.</span>
          </p>
        </div>
      </div>
    </div>
  );
}