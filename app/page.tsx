"use client";

import { useState } from "react";
import FileUploader from "@/components/FileUploader";
import FieldMappingPreview from "@/components/FieldMappingPreview";
import ResultViewer from "@/components/ResultViewer";
import TemplateGenerator from "@/components/TemplateGenerator";
import type { MappingEntry } from "@/app/api/fill/route";

type Step = "upload" | "processing" | "preview" | "result";

interface ExtractResult {
  extractedFields: Record<string, string>;
  rawText: string;
  confidence: string;
}

interface FillResult {
  filledTemplate: string;
  mappingSummary: MappingEntry[];
}

export default function Home() {
  const [step, setStep] = useState<Step>("upload");
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [templateFile, setTemplateFile] = useState<File | null>(null);
  const [templateMode, setTemplateMode] = useState<"upload" | "generate">("upload");
  const [generatedTemplateText, setGeneratedTemplateText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState("");

  const [extractResult, setExtractResult] = useState<ExtractResult | null>(null);
  const [fillResult, setFillResult] = useState<FillResult | null>(null);

  const hasTemplate =
    templateMode === "upload" ? !!templateFile : !!generatedTemplateText;
  const canProcess = !!sourceFile && hasTemplate;

  const handleProcess = async () => {
    if (!sourceFile || !hasTemplate) return;
    setError(null);
    setStep("processing");

    try {
      // Step 1: Extract data from source document
      setProcessingStatus("Reading your source document...");
      const formData = new FormData();
      formData.append("file", sourceFile);

      const extractRes = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });
      const extractData = await extractRes.json();

      if (!extractRes.ok) {
        throw new Error(extractData.error ?? "Extraction failed");
      }
      setExtractResult(extractData);

      // Step 2: Get template text (from file upload or AI generation)
      setProcessingStatus("Analyzing your template...");
      const templateText =
        templateMode === "generate"
          ? generatedTemplateText
          : await templateFile!.text();

      // Step 3: Fill the template
      setProcessingStatus("Filling your template with Claude...");
      const fillRes = await fetch("/api/fill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          extractedFields: extractData.extractedFields,
          templateText,
        }),
      });
      const fillData = await fillRes.json();

      if (!fillRes.ok) {
        throw new Error(fillData.error ?? "Fill failed");
      }
      setFillResult(fillData);
      setStep("preview");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
      setStep("upload");
    }
  };

  const handleReset = () => {
    setStep("upload");
    setSourceFile(null);
    setTemplateFile(null);
    setGeneratedTemplateText("");
    setExtractResult(null);
    setFillResult(null);
    setError(null);
  };

  const outputFilename =
    templateMode === "generate"
      ? "filled_generated-template.txt"
      : templateFile
        ? `filled_${templateFile.name}`
        : "filled_result.txt";

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <svg className="h-4 w-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="text-lg font-bold text-gray-900">DocFill AI</span>
          </div>
          <span className="text-sm text-gray-500">Powered by Claude</span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-12">
        {/* Hero */}
        {step === "upload" && (
          <div className="mb-10 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900">
              AI-powered document filling
            </h1>
            <p className="mt-3 text-lg text-gray-500">
              Upload a messy source document and a template. Claude extracts and maps the data automatically.
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="font-medium text-red-800">Something went wrong</p>
              <p className="mt-0.5 text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Upload Step */}
        {step === "upload" && (
          <div className="flex flex-col gap-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Source document */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                      1
                    </span>
                    <h2 className="font-semibold text-gray-900">Source document</h2>
                  </div>
                  <p className="ml-8 text-sm text-gray-500">
                    The messy data — an email dump, scanned form, CSV export, etc.
                  </p>
                </div>
                <FileUploader
                  label="Upload source"
                  description="PDF, CSV, or TXT — any messy data file"
                  accept=".pdf,.csv,.txt,.text"
                  onFile={setSourceFile}
                  currentFile={sourceFile}
                />
                {/* Sample hint */}
                <p className="mt-3 text-center text-xs text-gray-400">
                  Try{" "}
                  <a
                    href="/sample-source.txt"
                    download
                    className="text-blue-500 underline hover:text-blue-700"
                  >
                    sample-source.txt
                  </a>
                </p>
              </div>

              {/* Template */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                      2
                    </span>
                    <h2 className="font-semibold text-gray-900">Target template</h2>
                  </div>
                  <p className="ml-8 text-sm text-gray-500">
                    Upload a file with <code className="rounded bg-gray-100 px-1 text-xs">{"{{placeholder}}"}</code> fields, or let Claude generate one.
                  </p>
                </div>

                {/* Mode tabs */}
                <div className="mb-4 flex rounded-lg border border-gray-200 bg-gray-100 p-1">
                  <button
                    onClick={() => setTemplateMode("upload")}
                    className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-all ${
                      templateMode === "upload"
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    Upload file
                  </button>
                  <button
                    onClick={() => setTemplateMode("generate")}
                    className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-all ${
                      templateMode === "generate"
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    ✨ Generate with AI
                  </button>
                </div>

                {templateMode === "upload" ? (
                  <>
                    <FileUploader
                      label="Upload template"
                      description="CSV or TXT with {{placeholder}} fields"
                      accept=".csv,.txt,.text"
                      onFile={setTemplateFile}
                      currentFile={templateFile}
                    />
                    <p className="mt-3 text-center text-xs text-gray-400">
                      Try{" "}
                      <a
                        href="/sample-template.txt"
                        download
                        className="text-blue-500 underline hover:text-blue-700"
                      >
                        sample-template.txt
                      </a>
                    </p>
                  </>
                ) : (
                  <TemplateGenerator
                    onGenerated={(text) => setGeneratedTemplateText(text)}
                  />
                )}
              </div>
            </div>

            {/* Process button */}
            <div className="flex justify-center">
              <button
                onClick={handleProcess}
                disabled={!canProcess}
                className={`
                  flex items-center gap-2 rounded-xl px-8 py-3.5 text-base font-semibold shadow-sm transition-all
                  ${canProcess
                    ? "bg-blue-600 text-white hover:bg-blue-700 active:scale-95"
                    : "cursor-not-allowed bg-gray-200 text-gray-400"
                  }
                `}
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Fill Document
              </button>
            </div>

            {/* How it works */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  icon: "📄",
                  title: "Upload your source",
                  desc: "PDF, CSV, or TXT — however messy it is",
                },
                {
                  icon: "🤖",
                  title: "Claude extracts data",
                  desc: "AI reads and structures every field automatically",
                },
                {
                  icon: "✅",
                  title: "Download filled result",
                  desc: "Template is filled with semantic field matching",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl bg-white/60 p-4 text-center backdrop-blur-sm"
                >
                  <div className="mb-2 text-2xl">{item.icon}</div>
                  <p className="font-medium text-gray-800">{item.title}</p>
                  <p className="mt-1 text-sm text-gray-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Processing Step */}
        {step === "processing" && (
          <div className="flex flex-col items-center justify-center gap-6 py-24">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <div className="absolute inset-0 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
              <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">
                Claude is working...
              </p>
              <p className="mt-1 text-sm text-gray-500">{processingStatus}</p>
            </div>
          </div>
        )}

        {/* Preview + Result Step */}
        {step === "preview" && extractResult && fillResult && (
          <div className="flex flex-col gap-6">
            {/* Success banner */}
            <div className="flex items-center justify-between rounded-2xl border border-green-200 bg-green-50 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                  <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="font-semibold text-green-900">Document filled successfully</p>
                  <p className="text-sm text-green-700">
                    {fillResult.mappingSummary.filter((e) => e.status === "filled").length} of{" "}
                    {fillResult.mappingSummary.length} template fields filled
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="rounded-lg border border-green-300 bg-white px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-50"
              >
                Start over
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Left: mapping preview */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <FieldMappingPreview
                  extractedFields={extractResult.extractedFields}
                  mappingSummary={fillResult.mappingSummary}
                />
              </div>

              {/* Right: filled result */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <ResultViewer
                  filledTemplate={fillResult.filledTemplate}
                  filename={outputFilename}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
