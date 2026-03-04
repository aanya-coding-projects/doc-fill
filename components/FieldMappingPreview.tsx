"use client";

import type { MappingEntry } from "@/app/api/fill/route";

interface FieldMappingPreviewProps {
  extractedFields: Record<string, string>;
  mappingSummary: MappingEntry[];
}

export default function FieldMappingPreview({
  extractedFields,
  mappingSummary,
}: FieldMappingPreviewProps) {
  const filledCount = mappingSummary.filter((e) => e.status === "filled").length;
  const totalCount = mappingSummary.length;

  return (
    <div className="flex flex-col gap-6">
      {/* Extracted fields from source */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-700">
          Extracted from source ({Object.keys(extractedFields).length} fields)
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(extractedFields).map(([key, value]) => (
            <div
              key={key}
              className="flex flex-col rounded-lg border border-gray-200 bg-gray-50 p-3"
            >
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                {key.replace(/_/g, " ")}
              </span>
              <span className="mt-1 text-sm font-medium text-gray-800 break-words">
                {value || <em className="text-gray-400">empty</em>}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Mapping summary */}
      {mappingSummary.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700">
              Template mapping
            </h3>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700">
              {filledCount} / {totalCount} filled
            </span>
          </div>
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-4 py-3 text-left">Template field</th>
                  <th className="px-4 py-3 text-left">Mapped value</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {mappingSummary.map((entry) => (
                  <tr key={entry.field} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">
                      {`{{${entry.field}}}`}
                    </td>
                    <td className="px-4 py-3 text-gray-800">
                      {entry.value ?? (
                        <em className="text-gray-400">not found</em>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {entry.status === "filled" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          filled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                          <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          not found
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
