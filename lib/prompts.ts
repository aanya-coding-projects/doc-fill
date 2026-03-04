/**
 * All Claude prompts live here for easy tuning and review.
 */

export const extractionPrompt = (rawText: string) => `
You are a data extraction assistant. Below is raw document text that may be messy,
poorly formatted, or extracted from a PDF. Your job is to identify and extract
all meaningful data fields and their values.

Return ONLY a valid JSON object where keys are snake_case field names and values
are the extracted data as strings. If a value is uncertain, include it anyway.
Do not include any explanation or markdown fences — just the raw JSON object.

Document text:
---
${rawText}
---
`.trim();

export const fillingPrompt = (
  fields: Record<string, string>,
  template: string
) => `
You are a document filling assistant. You have a set of extracted data fields and
a template document with {{placeholder}} style fields.

Your job: fill every {{placeholder}} in the template with the best matching value
from the extracted fields. Use semantic matching — for example, "emp_name" should
match "employee_name" or "full_name" or "name".

For fields you cannot find a reasonable match for, leave them as {{placeholder}} unchanged.

Return ONLY the filled template text. No explanation, no markdown fences.

Extracted fields:
${JSON.stringify(fields, null, 2)}

Template:
---
${template}
---
`.trim();

export const templateGenerationPrompt = (userPrompt: string) => `
You are a document template designer. The user will describe the fields they want to track,
and you will produce a clean, well-formatted .txt template file using {{placeholder}} syntax.

Rules:
- Use {{snake_case_field_name}} for every field placeholder
- Make the template visually readable with aligned labels (pad with spaces)
- Include a short title and a separator line (===) at the top
- Only include the fields the user asks for — do not add extras
- Return ONLY the template text. No explanation, no markdown fences.

User request:
"${userPrompt}"
`.trim();

export const mappingSummaryPrompt = (
  fields: Record<string, string>,
  templateText: string
) => `
You are a document analysis assistant. Given a set of extracted fields and a template,
identify which template placeholders were successfully filled and which were not.

The template uses {{placeholder}} syntax.

Return ONLY a valid JSON array with this exact structure — no markdown, no explanation:
[
  { "field": "placeholder_name", "value": "filled value or null", "status": "filled" | "not_found" }
]

Include every {{placeholder}} found in the template.

Extracted fields:
${JSON.stringify(fields, null, 2)}

Template:
---
${templateText}
---
`.trim();
