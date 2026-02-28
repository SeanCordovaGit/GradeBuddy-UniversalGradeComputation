"use client";

import { useSession, signOut } from "next-auth/react";
import { Moon, Sun, LogOut, User } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { setTheme, theme } = useTheme();
  const { data: session } = useSession();

  return (
    <div className="fixed top-6 right-6 z-[50] flex items-center gap-3 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-md p-2 rounded-2xl border border-amber-100 dark:border-neutral-800 shadow-xl">
     {/* Theme Switcher */}
      <button
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        className="relative flex items-center justify-center w-10 h-10 rounded-xl hover:bg-amber-50 dark:hover:bg-neutral-800 transition-colors text-amber-600 dark:text-amber-400"
      >
        <Sun className="absolute h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </button>

      {/* User Section - Only renders if the user is logged in */}
      {session?.user && (
        <>
          <div className="w-[1px] h-6 bg-neutral-200 dark:bg-neutral-800 mx-1" />
          
          <div className="flex items-center gap-3 pl-1 pr-2">
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[10px] font-black uppercase text-neutral-400 leading-none mb-1">
                Welcome,
              </span>
              <span className="text-xs font-bold dark:text-white truncate max-w-[100px]">
                {/* Grabs just your first name to keep the UI clean */}
                {session.user.name?.split(" ")[0]}
              </span>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="group relative"
              title="Sign Out"
            >
              {session.user.image ? (
                <img 
                  src={session.user.image} 
                  alt="Profile" 
                  className="w-9 h-9 rounded-xl border-2 border-[#c2410c]/20 group-hover:border-[#c2410c] transition-all object-cover"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center border-2 border-transparent group-hover:border-[#c2410c] transition-all">
                  <User size={18} />
                </div>
              )}
              
              {/* Hover Logout Overlay - The Magic UX Touch */}
              <div className="absolute inset-0 bg-red-500 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <LogOut size={16} className="text-white" />
              </div>
            </button>
          </div>
        </>
      )}
    </div>
  );
}