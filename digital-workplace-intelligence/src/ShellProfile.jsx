import React, { useEffect, useRef, useState } from "react";
import { RELATIONSHIP_CONTEXT } from "./data.js";
import { PersonPortrait } from "./ui.jsx";
import { profilePhotoError } from "./profilePhoto.js";

const SAMPLE_USER = RELATIONSHIP_CONTEXT.facilitator;
const THEMES = [["system", "System"], ["light", "Light"], ["dark", "Dark"]];

export default function ShellProfile({ theme, setTheme }) {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const photoRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => () => { if (previewRef.current) URL.revokeObjectURL(previewRef.current); }, []);
  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
    const onKeyDown = (event) => {
      if (event.key === "Escape") { setOpen(false); triggerRef.current?.focus(); }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("pointerdown", onPointerDown); document.removeEventListener("keydown", onKeyDown); };
  }, [open]);

  const selectPhoto = (event) => {
    const file = event.target.files?.[0];
    const message = profilePhotoError(file);
    if (message) { setError(message); event.target.value = ""; return; }
    const next = URL.createObjectURL(file);
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next;
    setPreview(next);
    setError("");
    event.target.value = "";
  };

  return <div className="shell-profile" ref={rootRef}>
    <button ref={triggerRef} type="button" className="profile-trigger" aria-label="Open profile" aria-controls="shell-profile-panel" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      <PersonPortrait name={SAMPLE_USER.name} src={preview || SAMPLE_USER.portrait} decorative />
    </button>
    {open && <section id="shell-profile-panel" className="profile-panel" aria-label="Profile">
      <div className="profile-identity"><button type="button" className="profile-photo-trigger" aria-label="Change profile photo" title="Change profile photo" onClick={() => photoRef.current?.click()}><PersonPortrait name={SAMPLE_USER.name} src={preview || SAMPLE_USER.portrait} size="md" decorative /><span aria-hidden="true">✎</span></button><div><b>{SAMPLE_USER.name}</b><small>Synthetic sample profile · Change photo</small></div></div>
      <p className="profile-auth"><b>Sample session</b><span>No authenticated account is connected to this workspace.</span></p>
      <button type="button" className="btn small profile-action" aria-expanded={settingsOpen} aria-controls="profile-settings" onClick={() => setSettingsOpen((value) => !value)}>Account settings</button>
      {settingsOpen && <div id="profile-settings" className="profile-settings"><b>Account and auth</b><dl><dt>Identity</dt><dd>Synthetic sample profile</dd><dt>Authentication</dt><dd>Not connected</dd></dl><b>Display settings</b><div className="seg" role="group" aria-label="Theme">{THEMES.map(([value, label]) => <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)}>{label}</button>)}</div><small>Sign-in and account changes are unavailable in this sample session.</small></div>}
      <input ref={photoRef} className="sr-only-input" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo" tabIndex={-1} onChange={selectPhoto} />
      {error && <p className="profile-error" role="alert">{error}</p>}
      <small className="profile-note">JPG, PNG, or WebP · under 5 MB. Preview stays in this tab and is cleared when you leave.</small>
    </section>}
  </div>;
}
