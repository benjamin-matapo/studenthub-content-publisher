"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import sanitizeHtml from "sanitize-html";

type SessionStatus = "Published" | "Draft" | "Needs Review";
type Session = {
  Course_Code: string;
  Course_Title: string;
  Session_Title: string;
  Date: string;
  Start_Time: string;
  End_Time: string;
  Location_or_Link: string;
  Host_Team: string;
  Status: SessionStatus;
};
type Check = { title: string; detail: string; severity: "pass" | "warning" | "error" };

const initialSessions: Session[] = [
  { Course_Code: "COMP1010", Course_Title: "Computer Science", Session_Title: "Welcome to Computer Science", Date: "2027-01-11", Start_Time: "09:30", End_Time: "10:30", Location_or_Link: "Room EB.1.12", Host_Team: "Computing Student Experience", Status: "Published" },
  { Course_Code: "COMP1010", Course_Title: "Computer Science", Session_Title: "Meet your academic adviser", Date: "2027-01-11", Start_Time: "11:00", End_Time: "12:00", Location_or_Link: "Room EB.1.12", Host_Team: "Computing Student Experience", Status: "Published" },
  { Course_Code: "DATA1001", Course_Title: "Data Science", Session_Title: "Getting started with Data Science", Date: "2027-01-12", Start_Time: "10:00", End_Time: "11:00", Location_or_Link: "Room MB.2.05", Host_Team: "Data Science Teaching Team", Status: "Needs Review" },
  { Course_Code: "ENGR1002", Course_Title: "Engineering", Session_Title: "Engineering at university", Date: "2027-01-12", Start_Time: "13:00", End_Time: "14:30", Location_or_Link: "Room EB.0.04", Host_Team: "Engineering Student Office", Status: "Draft" },
  { Course_Code: "BUSI1001", Course_Title: "Business Management", Session_Title: "Bayes welcome and course introduction", Date: "2027-01-13", Start_Time: "09:00", End_Time: "10:30", Location_or_Link: "Room 1.016, Bunhill Row", Host_Team: "Bayes Student Engagement", Status: "Published" },
  { Course_Code: "FINA1003", Course_Title: "Investment and Financial Risk Management", Session_Title: "Your first week at Bayes", Date: "2027-01-13", Start_Time: "11:00", End_Time: "12:00", Location_or_Link: "Room 2.018, Bunhill Row", Host_Team: "Bayes Programme Office", Status: "Published" },
  { Course_Code: "MKTG1002", Course_Title: "Marketing", Session_Title: "Meet the Marketing community", Date: "2027-01-14", Start_Time: "10:00", End_Time: "11:00", Location_or_Link: "https://teams.microsoft.com/l/meetup-join/marketing-welcome", Host_Team: "Bayes Marketing Team", Status: "Needs Review" },
  { Course_Code: "PSYC1001", Course_Title: "Psychology", Session_Title: "Welcome to Psychological Sciences", Date: "2027-01-11", Start_Time: "10:00", End_Time: "11:00", Location_or_Link: "Room AG.03, Franklin-Wilkins Building", Host_Team: "Psychology Student Support", Status: "Published" },
  { Course_Code: "NURS1001", Course_Title: "Adult Nursing", Session_Title: "Practice learning and placement briefing", Date: "2027-01-12", Start_Time: "09:30", End_Time: "11:00", Location_or_Link: "Room WEC.2.06, Waterloo Campus", Host_Team: "Nursing Practice Education Team", Status: "Draft" },
  { Course_Code: "MIDS1001", Course_Title: "Midwifery", Session_Title: "Starting your midwifery journey", Date: "2027-01-14", Start_Time: "13:00", End_Time: "14:00", Location_or_Link: "", Host_Team: "Midwifery Programme Team", Status: "Needs Review" },
  { Course_Code: "PHAR1001", Course_Title: "Pharmacy", Session_Title: "Pharmacy course induction", Date: "2027-01-15", Start_Time: "09:30", End_Time: "11:00", Location_or_Link: "Room JC.1.08, Franklin-Wilkins Building", Host_Team: "Pharmacy Student Experience", Status: "Published" },
  { Course_Code: "HEAL1002", Course_Title: "Health and Social Care", Session_Title: "Finding your way around the campus", Date: "2027-01-15", Start_Time: "13:00", End_Time: "14:00", Location_or_Link: "http://teams.example.invalid/health-welcome", Host_Team: "Health Student Support", Status: "Draft" }
];

const initialNotice = `<h2>Welcome to your January induction</h2>
<p>We are looking forward to meeting you. Your induction is a great opportunity to meet your teaching team, explore your campus and get ready for the term ahead.</p>
<h4>Before you arrive</h4>
<p>Bring your university ID if you have collected it. Find practical information in the <a href="https://www.city.ac.uk/about/campuses">campus guide</a>.</p>`;
const headers: (keyof Session)[] = ["Course_Code", "Course_Title", "Session_Title", "Date", "Start_Time", "End_Time", "Location_or_Link", "Host_Team", "Status"];
const schools = ["School of Science & Technology", "Bayes Business School", "School of Health & Psychological Sciences"];

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    alert: <><path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2" /></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5m5-5v12" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5m-5 5V3" /></>,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2" /><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" /></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
    trash: <><path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6" /></>,
    x: <><path d="m18 6-12 12M6 6l12 12" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    monitor: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8m-4-4v4" /></>
  };
  return <svg className={`icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.check}</svg>;
}

function escapeCsv(value: string) {
  return `"${value.replaceAll('"', '""')}"`;
}

function parseCsv(text: string): Session[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (char === '"' && quoted && source[i + 1] === '"') { cell += '"'; i++; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(cell.trim()); cell = "";
      if (row.some(Boolean)) rows.push(row);
      row = [];
    } else cell += char;
  }
  if (quoted) throw new Error("CSV contains an unclosed quoted field.");
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  if (rows.length < 2) throw new Error("Add a header row and at least one session.");
  const normalized = rows[0].map((header) => header.trim().toLowerCase().replaceAll(" ", "_"));
  const indexes = headers.map((header) => normalized.indexOf(header.toLowerCase()));
  if (indexes.some((index) => index < 0)) throw new Error(`CSV headers must include: ${headers.join(", ")}.`);
  return rows.slice(1).map((cells, rowIndex) => {
    if (cells.length !== normalized.length) {
      throw new Error(`Row ${rowIndex + 2}: expected ${normalized.length} columns but found ${cells.length}.`);
    }
    const values = headers.map((_, column) => cells[indexes[column]] ?? "");
    const status = values[8] as SessionStatus;
    if (!["Published", "Draft", "Needs Review"].includes(status)) {
      throw new Error(`Row ${rowIndex + 2}: Status must be Published, Draft, or Needs Review.`);
    }
    return Object.fromEntries(headers.map((header, index) => [header, values[index]])) as Session;
  });
}

function getQa(sessions: Session[], notice: string) {
  const issues: Check[] = [];
  const required = ["Course_Code", "Course_Title", "Session_Title", "Date", "Start_Time", "End_Time", "Location_or_Link", "Host_Team", "Status"] as const;
  sessions.forEach((session) => {
    const label = `${session.Course_Code || "Session"} — ${session.Session_Title || "Untitled session"}`;
    const missing = required.filter((field) => !session[field]?.trim());
    if (missing.length) issues.push({ title: `${label}: missing ${missing.map((field) => field.replaceAll("_", " ")).join(", ")}`, detail: "Complete all required timetable fields before publishing.", severity: "error" });
    if (session.Date && !/^\d{4}-\d{2}-\d{2}$/.test(session.Date)) issues.push({ title: `${label}: date format needs attention`, detail: "Use YYYY-MM-DD so the timetable can sort dates reliably.", severity: "error" });
    if (session.Start_Time && session.End_Time) {
      const start = session.Start_Time;
      const end = session.End_Time;
      if (!/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end) || start >= end) {
        issues.push({ title: `${label}: invalid session time`, detail: "Check the 24-hour time format and ensure the end is after the start.", severity: "error" });
      }
    }
    if (/^https?:\/\//i.test(session.Location_or_Link)) {
      try {
        const url = new URL(session.Location_or_Link);
        if (url.protocol !== "https:" || url.hostname.endsWith(".invalid")) {
          issues.push({ title: `${label}: ${url.protocol === "http:" ? "insecure HTTP" : "unavailable"} link`, detail: "Replace this address with a verified HTTPS meeting link.", severity: "error" });
        }
      } catch {
        issues.push({ title: `${label}: malformed session link`, detail: "Enter a valid HTTPS URL or a physical room.", severity: "error" });
      }
    }
  });

  const byCourseDate = new Map<string, Session[]>();
  sessions.forEach((session) => {
    const key = `${session.Course_Code.toLowerCase()}|${session.Date}`;
    byCourseDate.set(key, [...(byCourseDate.get(key) ?? []), session]);
  });
  byCourseDate.forEach((items) => {
    const ordered = [...items].filter((item) => item.Start_Time && item.End_Time).sort((a, b) => a.Start_Time.localeCompare(b.Start_Time));
    for (let i = 1; i < ordered.length; i++) {
      if (ordered[i].Start_Time < ordered[i - 1].End_Time) {
        issues.push({ title: `${ordered[i].Course_Code}: overlapping sessions on ${ordered[i].Date}`, detail: `${ordered[i - 1].Session_Title} overlaps ${ordered[i].Session_Title}.`, severity: "error" });
      }
    }
  });

  const headings = [...notice.matchAll(/<h([1-6])\b[^>]*>/gi)].map((match) => Number(match[1]));
  const noticeLinks = [...notice.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]);
  noticeLinks.forEach((href) => {
    if (/^http:\/\//i.test(href)) issues.push({ title: "Welcome notice contains an insecure HTTP link", detail: "Use a verified HTTPS destination for accessible, secure browsing.", severity: "error" });
    else if (/^https?:\/\//i.test(href)) {
      try {
        if (new URL(href).hostname.endsWith(".invalid")) issues.push({ title: "Welcome notice contains an unavailable link", detail: "Replace reserved test domains with a real, verified destination.", severity: "error" });
      } catch {
        issues.push({ title: "Welcome notice contains a malformed link", detail: "Correct the destination URL or remove the link.", severity: "error" });
      }
    }
  });
  if (headings.length && headings[0] !== 2) issues.push({ title: "Welcome notice should begin with a level-two heading", detail: "Use an <h2> after the page title to preserve a logical outline.", severity: "error" });
  if (headings.some((level, index) => index > 0 && level > headings[index - 1] + 1)) {
    issues.push({ title: "Welcome notice skips a heading level", detail: "Use sequential headings (for example, h2 then h3) so screen-reader users can navigate the content.", severity: "error" });
  }
  if (/\b(click here|read more|here)\b/i.test(notice.replace(/<[^>]*>/g, " "))) {
    issues.push({ title: "Welcome notice has non-descriptive link text", detail: "Link text should describe its destination, not say “click here” or “here”.", severity: "warning" });
  }
  const paragraphs = [...notice.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((match) => match[1].replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length);
  if (paragraphs.some((length) => length > 60)) {
    issues.push({ title: "Welcome notice has a long paragraph", detail: "Break paragraphs over 60 words into shorter, scannable sections.", severity: "warning" });
  }
  return issues;
}

function StatusBadge({ status }: { status: SessionStatus }) {
  const className = status === "Published" ? "status-published" : status === "Draft" ? "status-draft" : "status-review";
  return <span className={`status ${className}`}>{status}</span>;
}

const blankSession: Session = { Course_Code: "", Course_Title: "", Session_Title: "", Date: "2027-01-18", Start_Time: "09:00", End_Time: "10:00", Location_or_Link: "", Host_Team: "", Status: "Draft" };

export default function Home() {
  const [sessions, setSessions] = useState<Session[]>(initialSessions);
  const [notice, setNotice] = useState(initialNotice);
  const [saved, setSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "Published" | "Draft" | "Needs Review">("all");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Session | null>(null);
  const [form, setForm] = useState<Session>(blankSession);
  const [csvText, setCsvText] = useState("");
  const [csvMessage, setCsvMessage] = useState("");
  const [csvError, setCsvError] = useState(false);
  const [noticeDirty, setNoticeDirty] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const modalTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("studenthub-publisher-v1");
      if (stored) {
        const data = JSON.parse(stored) as { sessions?: Session[]; notice?: string };
        if (Array.isArray(data.sessions)) setSessions(data.sessions);
        if (typeof data.notice === "string") setNotice(data.notice);
        setSaved(true);
      }
    } catch (error) {
      console.error("Could not load saved StudentHub content.", error);
    }
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]');
    const focusable = () => [...(dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])') ?? [])]
      .filter((element) => element.offsetParent !== null);
    dialog?.querySelector<HTMLElement>('input:not([type="hidden"])')?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setModalOpen(false);
        setEditing(null);
        modalTriggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "studenthub-publisher-v1") return;
      if (!event.newValue) return;
      try {
        const data = JSON.parse(event.newValue) as { sessions?: Session[]; notice?: string };
        if (Array.isArray(data.sessions)) setSessions(data.sessions);
        if (typeof data.notice === "string") setNotice(data.notice);
        setSaved(true);
      } catch (error) {
        console.error("Could not sync StudentHub content from another tab.", error);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const qa = useMemo(() => getQa(sessions, notice), [sessions, notice]);
  const errors = qa.filter((check) => check.severity === "error");
  const warnings = qa.filter((check) => check.severity === "warning");
  const score = Math.round(((5 - Math.min(5, errors.length + warnings.length)) / 5) * 100);
  const filtered = sessions.filter((session) => {
    const matchesTab = activeTab === "all" || session.Status === activeTab;
    const query = search.trim().toLowerCase();
    return matchesTab && (!query || `${session.Course_Code} ${session.Course_Title} ${session.Session_Title} ${session.Host_Team}`.toLowerCase().includes(query));
  }).sort((a, b) => a.Date.localeCompare(b.Date) || a.Start_Time.localeCompare(b.Start_Time));

  const publishedCount = sessions.filter((session) => session.Status === "Published").length;
  const needsReviewCount = sessions.filter((session) => session.Status === "Needs Review").length;
  const schoolsCount = new Set(sessions.map((session) => session.Course_Code.startsWith("BUSI") || session.Course_Code.startsWith("FINA") || session.Course_Code.startsWith("MKTG") ? schools[1] : session.Course_Code.startsWith("COMP") || session.Course_Code.startsWith("DATA") || session.Course_Code.startsWith("ENGR") ? schools[0] : schools[2])).size;

  function persist(nextSessions = sessions, nextNotice = notice) {
    try {
      localStorage.setItem("studenthub-publisher-v1", JSON.stringify({ sessions: nextSessions, notice: nextNotice }));
      setSaved(true);
    } catch (error) {
      console.error("Could not save StudentHub content.", error);
      window.alert("Your changes could not be saved in this browser. Check local storage availability.");
    }
  }

  function openNew(event: React.MouseEvent<HTMLButtonElement>) {
    modalTriggerRef.current = event.currentTarget;
    setEditing(null);
    setForm(blankSession);
    setModalOpen(true);
  }
  function openEdit(session: Session, event: React.MouseEvent<HTMLButtonElement>) {
    modalTriggerRef.current = event.currentTarget;
    setEditing(session);
    setForm({ ...session });
    setModalOpen(true);
  }
  function closeModal() {
    setEditing(null);
    setModalOpen(false);
    modalTriggerRef.current?.focus();
  }
  function saveSession(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = editing
      ? sessions.map((session) => session === editing ? form : session)
      : [...sessions, form];
    setSessions(next);
    persist(next);
    setEditing(null);
    setModalOpen(false);
    modalTriggerRef.current?.focus();
  }
  function removeSession(target: Session) {
    if (!window.confirm(`Delete “${target.Session_Title}”?`)) return;
    const next = sessions.filter((session) => session !== target);
    setSessions(next);
    persist(next);
  }
  function updateNotice(value: string) {
    setNotice(value);
    setNoticeDirty(true);
    setSaved(false);
  }
  function saveNotice() {
    persist(sessions, notice);
    setNoticeDirty(false);
  }
  function importCsv(source = csvText) {
    try {
      const rows = parseCsv(source);
      const next = [...sessions, ...rows];
      setSessions(next);
      persist(next);
      setCsvMessage(`Imported ${rows.length} ${rows.length === 1 ? "session" : "sessions"} successfully.`);
      setCsvError(false);
    } catch (error) {
      setCsvMessage(error instanceof Error ? error.message : "Could not read this CSV.");
      setCsvError(true);
    }
  }
  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      setCsvText(text);
      importCsv(text);
      event.target.value = "";
    };
    reader.onerror = () => {
      setCsvMessage("The selected file could not be read.");
      setCsvError(true);
    };
    reader.readAsText(file);
  }
  function exportCsv() {
    const csv = [headers.join(","), ...sessions.map((session) => headers.map((header) => escapeCsv(session[header] ?? "")).join(","))].join("\r\n");
    downloadFile(csv, "studenthub-induction-january-2027.csv", "text/csv;charset=utf-8");
  }
  function copyHtml() {
    const sorted = sessions.filter((session) => session.Status === "Published").sort((a, b) => a.Date.localeCompare(b.Date) || a.Start_Time.localeCompare(b.Start_Time));
    const dates = [...new Set(sorted.map((session) => session.Date))];
    const cleanNotice = sanitizeHtml(notice, noticeSanitizer);
    const html = `<section aria-labelledby="induction-title">\n  <h2 id="induction-title">January 2027 induction timetable</h2>\n  ${cleanNotice}\n  ${dates.map((date) => `  <section aria-labelledby="day-${date}">\n    <h3 id="day-${date}">${new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</h3>\n    <ul>\n${sorted.filter((session) => session.Date === date).map((session) => `      <li><time datetime="${date}T${session.Start_Time}">${session.Start_Time}–${session.End_Time}</time> <strong>${escapeHtml(session.Session_Title)}</strong> — ${escapeHtml(session.Course_Code)}: ${escapeHtml(session.Course_Title)}. ${escapeHtml(session.Location_or_Link)}. Hosted by ${escapeHtml(session.Host_Team)}.</li>`).join("\n")}\n    </ul>\n  </section>`).join("\n")}\n</section>`;
    navigator.clipboard.writeText(html).then(() => window.alert("Clean semantic HTML copied to your clipboard.")).catch((error) => {
      console.error("Could not copy timetable HTML.", error);
      window.alert("Clipboard access was unavailable. Please allow clipboard access and try again.");
    });
  }
  function downloadFile(content: string, name: string, type: string) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const groupedPreview = [...new Set(sessions.filter((session) => session.Status === "Published").map((session) => session.Date))].sort();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Icon name="book" /></div>
          <div><div className="brand-name">StudentHub</div><div className="brand-subtitle">Content publishing workspace</div></div>
        </div>
        <div className="topbar-right">
          <span className="workspace-label">January 2027 induction</span><span className="topbar-divider" />
          <div className="user-chip"><span className="avatar">SC</span><span>Content editor</span></div>
        </div>
      </header>

      <main className="page-wrap">
        <div className="page-heading">
          <div>
            <div className="eyebrow">Web content management · Quality assurance</div>
            <h1>Induction timetable &amp; content publisher</h1>
            <p className="page-description">Prepare, check and publish a helpful welcome experience for your January 2027 students.</p>
          </div>
          <div className="heading-actions">
            <button className={`button ${preview ? "button-dark" : ""}`} onClick={() => setPreview(!preview)}><Icon name="eye" />{preview ? "Back to editor" : "Student view"}</button>
            <button className="button button-primary" onClick={openNew}><Icon name="plus" />Add session</button>
          </div>
        </div>

        <section className="stats-grid" aria-label="Timetable overview">
          <div className="stat-card"><div className="stat-icon"><Icon name="calendar" /></div><div><div className="stat-value">{sessions.length}</div><div className="stat-label">Timetable sessions</div></div></div>
          <div className="stat-card"><div className="stat-icon green"><Icon name="check" /></div><div><div className="stat-value">{publishedCount}<span style={{ fontSize: 11, fontWeight: 500, color: "#59667b" }}> / {sessions.length}</span></div><div className="stat-label">Published sessions</div></div></div>
          <div className="stat-card"><div className="stat-icon amber"><Icon name="alert" /></div><div><div className="stat-value">{needsReviewCount}</div><div className="stat-label">Need review</div></div></div>
          <div className="stat-card"><div className="stat-icon crimson"><Icon name="book" /></div><div><div className="stat-value">{schoolsCount}</div><div className="stat-label">Schools represented</div></div></div>
        </section>

        {preview ? (
          <>
            <div className="preview-banner"><span><strong>Student preview</strong> · Only published sessions appear, grouped by date.</span><button className="button button-small" onClick={() => setPreview(false)}>Return to editor</button></div>
            <section className="preview-page" aria-label="Student-facing induction timetable preview">
              <div className="student-hero"><div className="eyebrow">StudentHub · January 2027</div><h2>Welcome to your induction</h2><p>Your first steps into university life start here. See you on campus.</p></div>
              <div className="student-content">
                <div className="student-notice" dangerouslySetInnerHTML={{ __html: sanitizeHtml(notice, noticeSanitizer) }} />
                {groupedPreview.length ? groupedPreview.map((date) => (
                  <section className="student-day" key={date} aria-label={`Sessions on ${date}`}>
                    <h3 className="student-day-title">{new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</h3>
                    {sessions.filter((session) => session.Status === "Published" && session.Date === date).sort((a, b) => a.Start_Time.localeCompare(b.Start_Time)).map((session, index) => (
                      <article className="student-session" key={`${session.Course_Code}-${session.Session_Title}-${index}`}>
                        <div className="student-time">{session.Start_Time}–{session.End_Time}</div>
                        <div><h4>{session.Session_Title}</h4><p>{session.Course_Code} · {session.Course_Title} · {session.Location_or_Link || "Location to be confirmed"}</p></div>
                        <div className="student-school">{session.Course_Code.startsWith("BUSI") || session.Course_Code.startsWith("FINA") || session.Course_Code.startsWith("MKTG") ? "Bayes Business School" : session.Course_Code.startsWith("COMP") || session.Course_Code.startsWith("DATA") || session.Course_Code.startsWith("ENGR") ? "Science & Technology" : "Health & Psychological Sciences"}</div>
                      </article>
                    ))}
                  </section>
                )) : <div className="preview-empty">No published sessions to show yet.</div>}
              </div>
            </section>
          </>
        ) : (
          <div className="workspace-grid">
            <div className="main-column">
              <section className="card">
                <div className="card-header">
                  <div><h2 className="card-title">Induction timetable</h2><div className="card-subtitle">Manage the sessions students will see this January</div></div>
                  <div className="card-header-right"><button className="button button-small" onClick={exportCsv}><Icon name="download" />Export verified CSV</button></div>
                </div>
                <div className="tabs" role="group" aria-label="Filter sessions">
                  {([["all", "All sessions"], ["Published", "Published"], ["Draft", "Draft"], ["Needs Review", "Needs review"]] as const).map(([key, label]) => (
                    <button className={`tab ${activeTab === key ? "active" : ""}`} aria-pressed={activeTab === key} key={key} onClick={() => setActiveTab(key)}>{label}{key === "all" && <span style={{ color: "#707b8e", marginLeft: 5 }}>{sessions.length}</span>}</button>
                  ))}
                </div>
                <div className="toolbar">
                  <label className="search-box"><Icon name="search" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search course, session or host" aria-label="Search timetable" /></label>
                  <span className="helper-text">Sorted by date &amp; start time</span>
                </div>
                <div className="table-wrap">
                  <table className="session-table">
                    <thead><tr><th>Course</th><th>Session</th><th>Date &amp; time</th><th>Location</th><th>Status</th><th scope="col">Actions</th></tr></thead>
                    <tbody>
                      {filtered.map((session, index) => (
                        <tr key={`${session.Course_Code}-${session.Session_Title}-${index}`}>
                          <td><div className="course-code">{session.Course_Code}</div><div className="course-title">{session.Course_Title}</div></td>
                          <td><div className="session-title">{session.Session_Title}</div><div className="helper-text" style={{ marginTop: 4 }}>{session.Host_Team}</div></td>
                          <td><div className="date-line">{new Date(`${session.Date}T12:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</div><div className="time-line">{session.Start_Time}–{session.End_Time}</div></td>
                          <td><div className="location"><Icon name={session.Location_or_Link.startsWith("http") ? "monitor" : "pin"} />{session.Location_or_Link || <span style={{ color: "#a12c45" }}>Not set</span>}</div></td>
                          <td><StatusBadge status={session.Status} /></td>
                          <td><div className="row-actions"><button className="icon-button" aria-label={`Edit ${session.Session_Title}`} onClick={(event) => openEdit(session, event)}><Icon name="edit" /></button><button className="icon-button" aria-label={`Delete ${session.Session_Title}`} onClick={() => removeSession(session)}><Icon name="trash" /></button></div></td>
                        </tr>
                      ))}
                      {!filtered.length && <tr><td colSpan={6}><div className="empty-state">No sessions match your search.</div></td></tr>}
                    </tbody>
                  </table>
                </div>
                <div className="table-footer"><span>Showing {filtered.length} of {sessions.length} sessions</span><span>{saved ? "Saved in this browser" : "Unsaved changes"}</span></div>
              </section>

              <section className="card">
                <div className="card-header"><div><h2 className="card-title">Welcome notice</h2><div className="card-subtitle">Edit the HTML students will see above their timetable</div></div><span className="helper-text">HTML supported</span></div>
                <div className="card-body">
                  <div className="field"><label htmlFor="notice-html">Welcome notice HTML</label><textarea id="notice-html" className="field-textarea notice-editor" value={notice} onChange={(event) => updateNotice(event.target.value)} spellCheck={false} /></div>
                  <div className="notice-actions"><span className="helper-text">Use semantic headings and descriptive link text. QA updates as you edit.</span><button className="button button-small button-primary" onClick={saveNotice} disabled={!noticeDirty}>{noticeDirty ? "Save notice" : "Notice saved"}</button></div>
                  <div className="qa-section-label">Rendered notice preview</div>
                  <div className="notice-preview" dangerouslySetInnerHTML={{ __html: sanitizeHtml(notice, noticeSanitizer) }} />
                </div>
              </section>

              <section className="card">
                <div className="card-header"><div><h2 className="card-title">Bulk CSV import</h2><div className="card-subtitle">Paste rows or choose a CSV file to add sessions</div></div><Icon name="upload" /></div>
                <div className="card-body">
                  <div className="import-drop">
                    <strong>Required columns:</strong> {headers.join(", ")}
                    <textarea className="field-textarea" style={{ minHeight: 80, marginTop: 10, background: "white" }} value={csvText} onChange={(event) => setCsvText(event.target.value)} placeholder={`${headers.join(",")}\nCOMP1010,Computer Science,Library induction,2027-01-18,14:00,15:00,Room EB.1.12,Computing Student Experience,Draft`} aria-label="Paste CSV content" />
                    <div className="import-actions"><button className="button button-small button-primary" onClick={() => importCsv()} disabled={!csvText.trim()}>Import pasted CSV</button><button className="button button-small" onClick={() => fileRef.current?.click()}><Icon name="upload" />Choose .csv file</button><input ref={fileRef} className="file-input" type="file" accept=".csv,text/csv" onChange={handleFile} /></div>
                    {csvMessage && <div className={`csv-status ${csvError ? "error" : ""}`} role="status">{csvMessage}</div>}
                  </div>
                </div>
              </section>
            </div>

            <aside className="side-column" aria-label="Publishing quality assurance">
              <section className="card">
                <div className="card-header"><div><h2 className="card-title">Publishing quality check</h2><div className="card-subtitle">Live checks across your content</div></div><Icon name="check" /></div>
                <div className="card-body">
                  <div className="qa-score">
                    <div><div className="score-label">Content readiness</div><div className={`score-big ${errors.length === 0 ? "score-good" : "score-warn"}`}>{errors.length === 0 ? "Ready to publish" : `${errors.length} issue${errors.length === 1 ? "" : "s"} to resolve`}</div></div>
                    <div className="score-ring" aria-label={`Readiness score ${score} percent`}>{score}</div>
                  </div>
                  <div className="qa-section-label">Timetable checks</div>
                  <div className="qa-row"><span className={`qa-check ${qa.some((item) => item.title.includes("missing")) ? "qa-fail" : ""}`}><Icon name={qa.some((item) => item.title.includes("missing")) ? "x" : "check"} /></span><div className="qa-row-copy"><div className="qa-row-title">Required fields</div><div className="qa-row-detail">{qa.some((item) => item.title.includes("missing")) ? "Some sessions need dates, times or a location." : "Dates, times and locations are complete."}</div></div><span className="qa-count">{sessions.length}</span></div>
                  <div className="qa-row"><span className={`qa-check ${qa.some((item) => item.title.includes("overlapping")) ? "qa-fail" : ""}`}><Icon name={qa.some((item) => item.title.includes("overlapping")) ? "x" : "check"} /></span><div className="qa-row-copy"><div className="qa-row-title">Course time conflicts</div><div className="qa-row-detail">{qa.some((item) => item.title.includes("overlapping")) ? "Overlapping times found for the same course." : "No overlapping sessions for the same course."}</div></div><span className="qa-count">{qa.filter((item) => item.title.includes("overlapping")).length} found</span></div>
                  <div className="qa-row"><span className={`qa-check ${qa.some((item) => item.title.toLowerCase().includes("link")) ? "qa-fail" : ""}`}><Icon name={qa.some((item) => item.title.toLowerCase().includes("link")) ? "x" : "check"} /></span><div className="qa-row-copy"><div className="qa-row-title">Links &amp; destinations</div><div className="qa-row-detail">{qa.some((item) => item.title.toLowerCase().includes("link")) ? "A URL is insecure or points to a reserved domain." : "Session links use verified HTTPS addresses."}</div></div><span className="qa-count">{qa.filter((item) => item.title.toLowerCase().includes("link")).length} found</span></div>
                  <div className="qa-section-label">Accessibility &amp; content</div>
                  {qa.length ? qa.map((item, index) => (
                    <div className="qa-row" key={`${item.title}-${index}`}>
                      <span className={`qa-check ${item.severity === "error" ? "qa-fail" : "qa-alert"}`}><Icon name={item.severity === "error" ? "x" : "alert"} /></span>
                      <div className="qa-row-copy"><div className="qa-row-title">{item.title}</div><div className="qa-row-detail">{item.detail}</div></div>
                    </div>
                  )) : <div className="qa-row"><span className="qa-check"><Icon name="check" /></span><div className="qa-row-copy"><div className="qa-row-title">No issues found</div><div className="qa-row-detail">Your content meets the current publishing checks.</div></div></div>}
                  <div className="qa-footer">Checks run in your browser as content changes. URL checks validate secure URL format and known reserved test domains; they do not make network requests.</div>
                </div>
              </section>
              <section className="card">
                <div className="card-header"><div><h2 className="card-title">Publish &amp; export</h2><div className="card-subtitle">Preview or take content to your CMS</div></div></div>
                <div className="card-body">
                  <p className="helper-text" style={{ margin: "0 0 12px" }}>Export only after reviewing the quality check. Clean HTML includes published sessions; the CSV includes every session and its status.</p>
                  <button className="button button-dark" style={{ width: "100%", marginBottom: 8 }} onClick={copyHtml}><Icon name="copy" />Copy clean semantic HTML</button>
                  <button className="button" style={{ width: "100%" }} onClick={exportCsv}><Icon name="download" />Export verified CSV</button>
                </div>
              </section>
            </aside>
          </div>
        )}
      </main>

      {modalOpen ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <form className="modal" role="dialog" aria-modal="true" onSubmit={saveSession} aria-labelledby="session-modal-title">
            <div className="modal-header"><div><h2 id="session-modal-title">{editing ? "Edit induction session" : "Add induction session"}</h2><p>Fields marked below are required for publishing.</p></div><button className="icon-button" type="button" aria-label="Close dialog" onClick={closeModal}><Icon name="x" /></button></div>
            <div className="modal-body">
              <div className="form-grid">
                <Field label="Course code" value={form.Course_Code} required onChange={(value) => setForm({ ...form, Course_Code: value })} />
                <Field label="Course title" value={form.Course_Title} required onChange={(value) => setForm({ ...form, Course_Title: value })} />
                <Field label="Session title" value={form.Session_Title} required full onChange={(value) => setForm({ ...form, Session_Title: value })} />
                <Field label="Date" value={form.Date} required type="date" onChange={(value) => setForm({ ...form, Date: value })} />
                <Field label="Host team" value={form.Host_Team} required onChange={(value) => setForm({ ...form, Host_Team: value })} />
                <Field label="Start time" value={form.Start_Time} required type="time" onChange={(value) => setForm({ ...form, Start_Time: value })} />
                <Field label="End time" value={form.End_Time} required type="time" onChange={(value) => setForm({ ...form, End_Time: value })} />
                <Field label="Room or HTTPS meeting link" value={form.Location_or_Link} required full placeholder="Room EB.1.12 or https://…" onChange={(value) => setForm({ ...form, Location_or_Link: value })} />
                <div className="field"><label htmlFor="session-status">Status</label><select id="session-status" className="field-select" value={form.Status} onChange={(event) => setForm({ ...form, Status: event.target.value as SessionStatus })}><option>Published</option><option>Draft</option><option>Needs Review</option></select></div>
              </div>
            </div>
            <div className="modal-footer"><button className="button" type="button" onClick={closeModal}>Cancel</button><button className="button button-primary" type="submit">{editing ? "Save changes" : "Add session"}</button></div>
          </form>
        </div>
      ) : null}
    </div>
  );
}

function Field({ label, value, onChange, required = false, type = "text", full = false, placeholder = "" }: {
  label: string; value: string; onChange: (value: string) => void; required?: boolean; type?: string; full?: boolean; placeholder?: string;
}) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return <div className={`field ${full ? "full" : ""}`}><label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label><input id={id} className="field-input" type={type} required={required} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} /></div>;
}

function escapeHtml(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}

const noticeSanitizer: sanitizeHtml.IOptions = {
  allowedTags: ["a", "b", "blockquote", "br", "em", "h2", "h3", "h4", "h5", "h6", "hr", "i", "li", "ol", "p", "strong", "ul"],
  allowedAttributes: { a: ["href"] },
  allowedSchemes: ["https", "http", "mailto"]
};
