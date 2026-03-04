# DocFill AI — Build Roadmap

## What We're Building
AI-powered document filling app. Upload a messy source doc + a template → Claude extracts and maps the data → download the filled result.

---

## Commit Plan

| Step | Commit | What Gets Added |
|------|--------|-----------------|
| 1 | `init: add roadmap` | This file |
| 2 | `feat: scaffold next.js app` | create-next-app output, cleaned up |
| 3 | `feat: add lib utilities` | anthropic.ts, parsers.ts, prompts.ts |
| 4 | `feat: add API routes` | /api/extract, /api/fill |
| 5 | `feat: add UI components` | FileUploader, FieldMappingPreview, ResultViewer |
| 6 | `feat: wire up main page` | app/page.tsx — full UI flow |
| 7 | `feat: add sample files` | public/sample-source.txt, public/sample-template.csv |
| 8 | `chore: final cleanup` | .env.local.example, README.md |

---

## Architecture

```
User uploads source doc (PDF/CSV/TXT)
        ↓
POST /api/extract
  → parse file to raw text (pdf-parse / papaparse / fs)
  → Claude extracts key-value fields from raw text
  → returns { extractedFields, rawText, confidence }
        ↓
User uploads template (CSV/TXT with {{placeholders}})
        ↓
POST /api/fill
  → Claude maps extractedFields → template placeholders semantically
  → returns { filledTemplate, mappingSummary }
        ↓
UI shows mapping preview table + filled result
User downloads filled file
```

---

## File Structure

```
doc-fill/
├── app/
│   ├── page.tsx                  # Main UI — upload → preview → download
│   ├── layout.tsx                # Root layout + fonts
│   └── api/
│       ├── extract/route.ts      # Parse source doc + Claude extraction
│       └── fill/route.ts         # Claude fills template from extracted fields
├── components/
│   ├── FileUploader.tsx          # Drag-and-drop file upload
│   ├── FieldMappingPreview.tsx   # Table: field → value + status badges
│   └── ResultViewer.tsx          # Filled template viewer + download
├── lib/
│   ├── anthropic.ts              # Anthropic client singleton
│   ├── parsers.ts                # PDF/CSV/TXT → raw text
│   └── prompts.ts                # All Claude prompts
├── public/
│   ├── sample-source.txt         # Demo: messy employee intake form
│   └── sample-template.csv       # Demo: blank HR template
├── .env.local                    # ANTHROPIC_API_KEY (gitignored)
├── .env.local.example            # Template for env vars
└── ROADMAP.md                    # This file
```

---

## Key Design Decisions

- **No separate Express server** — Next.js API routes handle all backend logic
- **Model:** `claude-sonnet-4-20250514`
- **Prompts in one place** — all Claude prompts live in `lib/prompts.ts`
- **No database** — stateless, files processed in-memory
- **Two-step AI** — separate extract + fill calls for better reliability and debuggability
