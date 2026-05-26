"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { Navbar } from "@/components/ui/shadcn-io/navbar";
import { Button } from "@/components/ui/button";

import { AuthProvider } from "@/lib/AuthProvider";
import { NavbarContext } from "@/lib/NavbarProvider";
import { CheatingContext } from "@/lib/CheatingProvider";

export default function ParentLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const [showNavbar, setShowNavbar] = useState(true);
    const [isCheating, setIsCheating] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className={`${!pathname.endsWith("/attempt") && "pb-10"}`}>
            <AuthProvider>
                <NavbarContext.Provider value={{ showNavbar, setShowNavbar }}>
                    <CheatingContext.Provider value={{ isCheating, setIsCheating }}>
                        <div className={`${isCheating ? "blur-sm select-none overflow-hidden" : ""}`}>
                            <div className="relative w-full">
                                <Navbar />
                            </div>
                            {children}
                        </div>
                        {isCheating && (
                            <div className="fixed inset-0 bg-white/75 flex items-center justify-center z-50">
                                <div className="rounded-lg p-8 max-w-md mx-4 text-center">
                                    <h2 className="text-2xl font-bold text-gray-800 mb-4">
                                        Cheating Detected
                                    </h2>
                                    <p className="text-gray-600 mb-6 leading-relaxed">
                                        An attempt to screenshot, switch tabs, or other similar actions has been detected and logged.
                                    </p>
                                    <Button onClick={() => setIsCheating(false)}>Resume Exam</Button>
                                </div>
                            </div>
                        )}
                    </CheatingContext.Provider>
                </NavbarContext.Provider>
            </AuthProvider>
        </div>
    );
}