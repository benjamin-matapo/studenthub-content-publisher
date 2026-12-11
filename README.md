# StudentHub Induction Timetable & Content Publisher

A single-page Next.js App Router demo for preparing January 2027 university induction content. It uses realistic sample sessions across three schools and stores edits in browser `localStorage`—no database or external CMS is required.

## What it demonstrates

- **Web content publishing:** Add and edit sessions, manage Published/Draft/Needs Review states, edit an HTML welcome notice, and preview the student-facing timetable.
- **HTML and accessibility QA:** Live checks flag skipped heading levels, vague link text, long paragraphs, missing timetable fields, overlapping course sessions, and insecure or reserved URLs. Welcome HTML is sanitized before preview and export.
- **Bulk timetable verification:** Paste or upload CSV files using the `Course_Code`, `Course_Title`, `Session_Title`, `Date`, `Start_Time`, `End_Time`, `Location_or_Link`, `Host_Team`, and `Status` columns. The import validates headers, row widths, and statuses; export downloads all timetable rows.
- **CMS handoff:** Copy clean semantic HTML containing published sessions, or export the CSV for review and transfer into a StudentHub portal.

The sample content intentionally includes a missing room/link, an insecure HTTP URL, and a skipped heading level so the QA panel has issues to find immediately. URL checks validate URL format and known reserved test domains without making network requests.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use `npm run build` for a production build and `npm run typecheck` to check TypeScript.
