"use client";

import { useState } from "react";
import { RunnerData } from "@/lib/validators";
import { FileUploader } from "@/components/dashboard/file-uploader";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { AnimatePresence, motion } from "framer-motion";
import { Activity } from "lucide-react";

export default function Home() {
  const [data, setData] = useState<RunnerData[] | null>(null);

  const handleDataLoaded = (loadedData: RunnerData[]) => {
    setData(loadedData);
  };

  const handleBack = () => {
    setData(null);
  };

  return (
    <div className="min-h-screen">
      {/* Header / Brand */}
      <header className="border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
              <Activity className="h-5 w-5" />
            </div>
            <span>RunnerDash</span>
          </div>
          {/* Theme toggle could go here */}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {!data ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center min-h-[60vh] space-y-8"
            >
              <div className="text-center space-y-2 max-w-lg">
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">
                  Analyze Your Runs
                </h1>
                <p className="text-xl text-muted-foreground">
                  Upload your running data CSV to convert raw numbers into beautiful, actionable insights.
                </p>
              </div>
              <FileUploader onDataLoaded={handleDataLoaded} />
            </motion.div>
          ) : (
            <DashboardView key="dashboard" data={data} onBack={handleBack} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
