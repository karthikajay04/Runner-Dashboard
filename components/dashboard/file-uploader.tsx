import { useState, useCallback } from "react";
import Papa from "papaparse";


import { Upload, FileText, AlertCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { RawCsvRowSchema, RunnerData, RunnerDataSchema } from "@/lib/validators";
import { cn } from "@/lib/utils";

interface FileUploaderProps {
    onDataLoaded: (data: RunnerData[]) => void;
}

export function FileUploader({ onDataLoaded }: FileUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [isParsing, setIsParsing] = useState(false);
    const [error, setError] = useState<{ title: string; message: string } | null>(null);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            processFile(files[0]);
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    };

    const processFile = (file: File) => {
        setError(null);
        setIsParsing(true);

        if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
            setError({ title: "Invalid File Type", message: "Please upload a valid CSV file." });
            setIsParsing(false);
            return;
        }

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (header) => {
                return header.replace(/^\ufeff/, "").trim().toLowerCase();
            },
            complete: (results) => {
                validateAndTransform(results.data);
            },
            error: (err) => {
                setError({ title: "Parsing Error", message: err.message });
                setIsParsing(false);
            },
        });
    };

    const validateAndTransform = (data: unknown[]) => {
        try {
            if (!Array.isArray(data) || data.length === 0) {
                throw new Error("The file appears to be empty.");
            }

            const validData: RunnerData[] = [];

            // Validate Headers (roughly check first row keys)
            const firstRow = data[0];
            const requiredKeys = ["date", "person", "miles run"];
            const keys = Object.keys(firstRow as object);
            // Since we use transformHeader, keys should be lowercase and trimmed now.
            const missingKeys = requiredKeys.filter(k => !keys.includes(k));

            if (missingKeys.length > 0) {
                throw new Error(`Missing required columns: ${missingKeys.join(", ")}. Found: ${keys.join(", ")}`);
            }

            // Row-by-row validation
            data.forEach((row, index) => {
                // 1. Zod Parse Raw
                const rawResult = RawCsvRowSchema.safeParse(row);

                if (!rawResult.success) {
                    const issues = rawResult.error.issues.map(i => i.message).join(", ");
                    throw new Error(`Error on row ${index + 2}: ${issues}`);
                }

                const raw = rawResult.data;
                const miles = parseFloat(raw["miles run"] as string);

                // 2. Transform to Internal Model
                const runnerData = {
                    id: `${raw.person}-${raw.date}-${index}`,
                    date: raw.date,
                    person: raw.person,
                    miles: isNaN(miles) ? -1 : miles, // Handle generic nan to fail next check
                };

                // 3. Validate Internal Model
                const finalResult = RunnerDataSchema.safeParse(runnerData);
                if (!finalResult.success) {
                    const issues = finalResult.error.issues.map(i => i.message).join(", ");
                    throw new Error(`Error on row ${index + 2}: ${issues}`);
                }

                validData.push(finalResult.data);
            });

            // Complete
            setIsParsing(false);
            onDataLoaded(validData);

        } catch (err: unknown) {
            setIsParsing(false);
            const msg = err instanceof Error ? err.message : "Unknown validation error";
            setError({ title: "Validation Error", message: msg });
        }
    };

    return (
        <div className="w-full max-w-xl mx-auto">
            <AnimatePresence mode="wait">
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="mb-6"
                    >
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>{error.title}</AlertTitle>
                            <AlertDescription>{error.message}</AlertDescription>
                        </Alert>
                    </motion.div>
                )}
            </AnimatePresence>

            <Card
                className={cn(
                    "relative border-2 border-dashed transition-all duration-300 ease-in-out cursor-pointer overflow-hidden",
                    isDragging ? "border-primary bg-primary/5 ring-4 ring-primary/10" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50",
                    "h-80 flex flex-col items-center justify-center text-center p-8"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById("file-input")?.click()}
            >
                <input
                    id="file-input"
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileSelect}
                />

                <AnimatePresence mode="wait">
                    {isParsing ? (
                        <motion.div
                            key="parsing"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="flex flex-col items-center gap-4"
                        >
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <div className="space-y-1">
                                <h3 className="text-lg font-semibold">Processing Data...</h3>
                                <p className="text-sm text-muted-foreground">Validating strict schema rules</p>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0, scale: 1 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="flex flex-col items-center gap-4 pointer-events-none selection:none"
                        >
                            <div className={cn(
                                "p-4 rounded-full transition-colors duration-300",
                                isDragging ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                            )}>
                                <Upload className="h-8 w-8" />
                            </div>
                            <div className="space-y-1 max-w-xs">
                                <h3 className="text-lg font-semibold text-foreground">
                                    {isDragging ? "Drop it here!" : "Upload Runner Data"}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Drag & drop your CSV here, or click to browse.
                                </p>
                            </div>
                            <div className="mt-4 px-4 py-2 bg-muted/50 rounded-md text-xs font-mono text-muted-foreground border border-border">
                                Required: date, person, miles run
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Card>
        </div>
    );
}
