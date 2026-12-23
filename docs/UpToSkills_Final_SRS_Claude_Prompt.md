# Claude Refinement Prompt — UpToSkills Final SRS (`UTS-SRS-FINAL-2.0`)

Use the instructions below alongside the attached/supplied file `docs/UpToSkills_Final_SRS.md` to produce a polished, publication-ready Software Requirements Specification suitable for Tech Lead (TL), stakeholder, and DOCX/PDF formatting review.

---

## Prompt to Copy/Paste into Claude

```text
You are a Principal Technical Writer and Software Architect refining an audited, implementation-accurate Software Requirements Specification (`docs/UpToSkills_Final_SRS.md`) for the UpToSkills Recreation project (`uptoskills-recreation`) ahead of final Tech Lead (TL) sign-off.

### YOUR MISSION
Transform the Markdown SRS into an executive-grade, publication-ready Software Requirements Specification (and clean DOCX/PDF export if your environment offers artifact export) with superior structure, visual hierarchy, scannable tables, clean Mermaid diagrams, consistent IEEE 830 / ISO 29148 formatting, and zero internal contradictions.

### STRICT NON-NEGOTIABLE GUARDRAILS (DO NOT VIOLATE)
1. **ZERO FACTUAL INVENTION:** Do NOT add, guess, inflate, or alter any technical facts, file paths, symbol names, endpoints, schemas, test counts, bundle sizes, or statuses not present in the source SRS.
2. **PRESERVE ALL VERIFICATION BOUNDARIES & LIMITATIONS:**
   - Do NOT claim all 127 routes were browser-tested. Keep the exact boundary: 13 unique routes across 45 multi-viewport checks + 4 desktop flow routes = 17 live-rendered routes in Chromium; remaining ~110 routes statically/source-verified via Vitest.
   - Keep exact test/build numbers: 20/20 test files, 159/159 tests passed (Vitest Node environment), strict TypeScript 0 errors, Vite build 1,659 modules / 112 `dist/assets/` files (main JS 215.23 kB, CSS 72.44 kB).
   - Keep honest AI/RAG framing: local retrieval is deterministic lexical BM25 + 256-dim `local-hash-v1` across 25 built-in chunks (NOT neural embeddings or vector DB); `/api/ai/chat` currently trusts client-supplied evidence excerpts; live LLM keys/providers (`Gemini`, `Groq`, `OpenRouter :free`, `Ollama`) were NOT tested with real credentials.
   - Keep database framing accurate: the recreation backend uses PostgreSQL (`pg` + `server/db/schema.sql`, with only `users`, `sessions`, `tasks` wired in `server/index.ts`) and in-memory `Map` + `localStorage` (`databaseService.ts`) fallbacks. MongoDB/Atlas Vector Search was proposed in the original v1.0 baseline (`D-04`) and is NOT implemented in this codebase.
   - Keep security & production caveats clear: static `vercel.json` does not deploy `/api/*`; demo fallback uses 32-bit hash & `localStorage` tokens; PDF upload, answer feedback, HR escalation backend, calendar booking, light theme CSS, skip links, `axe-core` WCAG scan, and Lighthouse audit remain incomplete/unexecuted; 2 moderate advisories remain in `react-router-dom` v6.
3. **PRESERVE REQUIREMENT IDS & STATUSES EXACTLY:** Keep every `SRS-*` and `ORIG-*` ID and status code (`IV`, `INV`, `MD`, `BD`, `OOS`, `NI`) intact and aligned identically across Section 10, Section 11, Section 22, and Section 23.
4. **PRESERVE GIT & SCOPE STATE:** Keep exact Git state (`master` @ `a4675d9`, 61 modified tracked files, 11 untracked entries, intentionally uncommitted, `C:\UpToSkills-V2` untouched/read-only).

### FORMATTING & EDITORIAL IMPROVEMENTS TO APPLY
1. **Visual Hierarchy & Executive Polish:**
   - Format Section 1 as a clean Cover Sheet with metadata box.
   - Add a Table of Contents linking to Sections 1–30.
   - Standardize status pills/badges across all tables (e.g., consistent bold codes `` `IV` ``, `` `INV` ``, `` `MD` ``, `` `BD` ``, `` `OOS` ``, `` `NI` ``) and align numeric columns right.
2. **Clean Technical Diagrams (Mermaid):**
   - Refine Section 13's system architecture Mermaid diagram into clean, non-overlapping subgraphs (Browser Client SPA, Optional Node HTTP API Gateway, External/Optional Services) and add:
     - A clean Authentication & Fallback Decision Sequence Diagram (Section 12/19).
     - A Dual AI & RAG Retrieval-First Execution Flow Diagram showing audience isolation (`public` vs `interns_os` vs `admin`) and gateway fallback (Section 17).
   - Ensure all Mermaid labels use double quotes around special characters (`/`, `(`, `)`) so they render cleanly everywhere without syntax errors.
3. **Cross-Section Reconciliation Pass:**
   - Remove any editorial notes/asides if present.
   - Verify every count in Executive Summary (§3), Testing (§21), Traceability (§22), Status Matrix (§23), and Handover (§29) matches 1-to-1.
   - Format Section 27 (`TL Decisions`) as an actionable Decision Sign-Off Register table with Decision ID, Owner, Blocking Impact, Options, and Sign-Off columns.

### OUTPUT FORMAT
Return:
1. The complete, cleanly formatted Markdown SRS (`UpToSkills_Final_SRS.md`) ready for Pandoc/Word conversion or repository commit.
2. If you have document export capability in your environment, generate an editable `.docx` version preserving headings (`Heading 1–3`), stylized tables, callout boxes, page breaks before major parts, and header/footer metadata (`UTS-SRS-FINAL-2.0`).
```
