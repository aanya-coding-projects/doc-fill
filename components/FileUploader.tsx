"use client";

import { useCallback, useState } from "react";

interface FileUploaderProps {
  label: string;
  description: string;
  accept: string;
  onFile: (file: File) => void;
  currentFile?: File | null;
  disabled?: boolean;
}

export default function FileUploader({
  label,
  description,
  accept,
  onFile,
  currentFile,
  disabled = false,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) onFile(file);
    },
    [onFile, disabled]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
    },
    [onFile]
  );

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-gray-700">{label}</label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`
          relative flex flex-col items-center justify-center gap-3
          rounded-xl border-2 border-dashed p-8 text-center transition-all
          ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-gray-50"}
          ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300"}
          ${currentFile ? "border-green-400 bg-green-50" : ""}
        `}
      >
        {currentFile ? (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-green-700">{currentFile.name}</p>
              <p className="text-sm text-green-600">
                {(currentFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            {!disabled && (
              <p className="text-xs text-gray-400">Drop a new file to replace</p>
            )}
          </>
        ) : (
          <>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
              <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="font-medium text-gray-700">Drop your file here</p>
              <p className="text-sm text-gray-500">{description}</p>
            </div>
          </>
        )}

        {!disabled && (
          <input
            type="file"
            accept={accept}
            onChange={handleChange}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        )}
      </div>
    </div>
  );
}
