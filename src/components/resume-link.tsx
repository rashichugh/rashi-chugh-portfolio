"use client";

import { ArrowUpRight, FileText, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useAdmin } from "@/components/admin-provider";
import { googleDriveResumeUrl } from "@/lib/resume";
import { saveSite } from "@/lib/demo-store";
import type { SiteContent } from "@/types/content";

export function ResumeLink({ site, onUpdate }: { site: SiteContent; onUpdate?: (patch: Partial<SiteContent>) => void }) {
  const { isEditing, isDemo } = useAdmin();
  const [saved, setSaved] = useState<string | null>(null);
  const [draft, setDraft] = useState(googleDriveResumeUrl(site.resumeUrl) || "");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const current = saved ?? googleDriveResumeUrl(site.resumeUrl) ?? "";

  async function save() {
    const resumeUrl = draft.trim() ? googleDriveResumeUrl(draft) : "";
    if (resumeUrl === null) { setError(true); setMessage("Paste an HTTPS Google Drive file-sharing link, not a PDF path or another website."); return; }
    setBusy(true); setMessage(""); setError(false);
    try {
      if (isDemo) await saveSite({ ...site, resumeUrl }, true);
      else {
        const response = await fetch("/api/admin/resume", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resumeUrl }) });
        if (!response.ok) { const result = await response.json(); throw new Error(result.error || "Could not save resume link."); }
      }
      onUpdate?.({ resumeUrl });
      setSaved(resumeUrl); setDraft(resumeUrl); setMessage(resumeUrl ? "Resume link saved." : "Resume link removed.");
    } catch (e) { setError(true); setMessage(e instanceof Error ? e.message : "Could not save resume link."); }
    finally { setBusy(false); }
  }

  if (!isEditing) return current ? <a href={current} target="_blank" rel="noopener noreferrer">Resume <ArrowUpRight size={16} /></a> : null;
  return <div className="footer-social-edit resume-link-editor" data-no-cursor>
    <label><span><FileText size={16} /> Resume · Google Drive URL</span>
      <input type="url" aria-label="Resume Google Drive URL" value={draft} disabled={busy} onChange={(e) => { setDraft(e.target.value); setMessage(""); }} placeholder="https://drive.google.com/file/d/…/view" aria-invalid={error} />
    </label>
    <small>In Google Drive, set access to “Anyone with the link · Viewer”. Leave empty to hide Resume.</small>
    <div><button type="button" className="button button-lime small" disabled={busy} onClick={save}>{busy ? <LoaderCircle className="spin" size={14} /> : null} Save resume link</button>
      {current ? <a href={current} target="_blank" rel="noopener noreferrer">Test link <ArrowUpRight size={14} /></a> : null}</div>
    {message ? <small role={error ? "alert" : "status"}>{message}</small> : null}
  </div>;
}
