import { useState, useCallback } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { SplashScreen } from "@/components/ui/SplashScreen";
import { LuxuryCursor } from "@/components/ui/LuxuryCursor";
import { ScrollToTop } from "@/components/ui/ScrollToTop";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { isRtl } = useLanguage();
  const [showSplash, setShowSplash] = useState(() => {
    // Only show splash once per session
    if (sessionStorage.getItem("splashShown")) return false;
    return true;
  });

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    sessionStorage.setItem("splashShown", "1");
  }, []);

  return (
    <>
      <LuxuryCursor />
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
      <div
        dir={isRtl ? "rtl" : "ltr"}
        className="min-h-[100dvh] flex flex-col bg-background selection:bg-primary/20 selection:text-primary"
      >
        <Navbar />
        <main className="flex-1 w-full">
          {children}
        </main>
        <Footer />
      </div>
      <ScrollToTop />
    </>
  );
}
