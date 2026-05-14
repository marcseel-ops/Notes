import { useState, useEffect, useRef } from "react";

const T = {
  bg: "#111214",
  surface: "#1C1E22",
  surfaceHover: "#22252A",
  border: "#2E3138",
  accent: "#C8A96E",
  text: "#E8E3DA",
  textSub: "#888",
  textMuted: "#555",
  danger: "#C0493A",
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const STORAGE_KEY = "mes-notes-v3";

const SAMPLE_NOTES = [
  { id: 1, content: "- Beurre de cacahuete\n- Pain complet\n- Avocats (x3)\n- Citrons\n- Kombucha gingembre\n- Granola maison\n- Tahini", pinned: true, date: new Date(Date.now() - 1800000).toISOString() },
  { id: 2, content: "Randonnee dans les Ardennes si le temps le permet. Sinon, musee des Beaux-Arts ou expo photo au Botanique. Le soir : fondue ou raclette chez Thomas.\n\nPenser a reserver un Airbnb avant vendredi !", pinned: false, date: new Date(Date.now() - 10800000).toISOString() },
  { id: 3, content: "La simplicite est la sophistication supreme.\n\n- Leonardo da Vinci", pinned: false, date: new Date(Date.now() - 86400000).toISOString() },
];

function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return SAMPLE_NOTES;
}

function saveNotes(notes) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); } catch (e) {}
}

const PinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 12V4h1V2H7v2h1v8l-2 2v2h5.2v6h1.6v-6H18v-2l-2-2z" />
  </svg>
);

const TrashIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);

const PlusIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const UploadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const MenuIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

export default function NotesApp() {
  const [notes, setNotes] = useState(loadNotes);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [importMsg, setImportMsg] = useState(null);
  const textareaRef = useRef(null);
  const importRef = useRef(null);

  useEffect(() => { saveNotes(notes); }, [notes]);

  useEffect(() => {
    if (editing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [editing]);

  const filtered = notes
    .filter(n => n.content.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.pinned - a.pinned || new Date(b.date) - new Date(a.date));

  const openNew = () => setEditing({ id: null, content: "", pinned: false, isNew: true });
  const openEdit = (note) => setEditing({ ...note, isNew: false });

  const saveNote = () => {
    if (!editing.content.trim()) { setEditing(null); return; }
    if (editing.isNew) {
      setNotes(prev => [
        { id: Date.now(), content: editing.content, pinned: false, date: new Date().toISOString() },
        ...prev,
      ]);
    } else {
      setNotes(prev => prev.map(n =>
        n.id === editing.id
          ? { ...n, content: editing.content, date: new Date().toISOString() }
          : n
      ));
    }
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
    setEditing(null);
  };

  const togglePin = (id, e) => {
    e.stopPropagation();
    setNotes(prev => prev.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n));
  };

  const deleteNote = (id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    setConfirmDelete(null);
  };

  const exportNotes = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mes-notes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!Array.isArray(parsed)) throw new Error();
        setNotes(prev => {
          const existingIds = new Set(prev.map(n => n.id));
          const newOnes = parsed.filter(n => !existingIds.has(n.id));
          return [...prev, ...newOnes].sort((a, b) => b.pinned - a.pinned || new Date(b.date) - new Date(a.date));
        });
        setImportMsg(`${parsed.length} note(s) importee(s).`);
      } catch {
        setImportMsg("Fichier invalide.");
      }
      setTimeout(() => setImportMsg(null), 3000);
      setShowMenu(false);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // ── EDITOR ──
  if (editing !== null) {
    return (
      <div style={{ minHeight: "100vh", background: T.bg, display: "flex", flexDirection: "column" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Lora:wght@400;700&family=DM+Sans:wght@400;600;700&display=swap');
          * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
          body { margin: 0; background: #111214; }
          textarea::placeholder { color: #444; }
          textarea { caret-color: #C8A96E; }
        `}</style>

        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px 14px", borderBottom: `1px solid ${T.border}` }}>
          <button onClick={() => setEditing(null)} style={{ background: "none", border: "none", cursor: "pointer", color: T.textSub, padding: 4 }}>
            <CloseIcon />
          </button>
          <span style={{ fontSize: 12, color: T.accent, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: 1.5 }}>
            {editing.isNew ? "NOUVELLE NOTE" : "MODIFIER"}
          </span>
          <button onClick={saveNote} style={{ background: T.accent, border: "none", cursor: "pointer", color: T.bg, padding: "7px 16px", borderRadius: 20, display: "flex", alignItems: "center", gap: 5, fontWeight: 700 }}>
            <CheckIcon />
          </button>
        </div>

        {/* Content */}
        <textarea
          ref={textareaRef}
          value={editing.content}
          onChange={e => setEditing(ed => ({ ...ed, content: e.target.value }))}
          placeholder="Ecris ta note ici..."
          style={{ border: "none", background: "transparent", outline: "none", fontSize: 16, color: "#CCC", lineHeight: 1.85, fontFamily: "'Lora', Georgia, serif", padding: "20px 22px", flex: 1, resize: "none", minHeight: "80vh" }}
        />
      </div>
    );
  }

  // ── LIST ──
  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "'DM Sans', sans-serif", width: "100%", position: "relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Lora:wght@400;700&family=DM+Sans:wght@400;600;700&display=swap');
        * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
        body { margin: 0; background: #111214; }
        input { caret-color: #C8A96E; }
        input::placeholder { color: #444; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { transform: translateY(24px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #2E3138; border-radius: 4px; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "48px 22px 14px", background: T.bg, position: "sticky", top: 0, zIndex: 20, borderBottom: `1px solid ${T.border}` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontFamily: "'Lora', Georgia, serif", fontWeight: 700, color: T.text, letterSpacing: -0.5 }}>
            Mes notes
            <span style={{ fontSize: 13, fontWeight: 400, color: T.textMuted, marginLeft: 10, fontFamily: "'DM Sans', sans-serif" }}>{notes.length}</span>
          </h1>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: T.accent, fontWeight: 600, opacity: savedFlash ? 1 : 0, transition: "opacity 0.4s", letterSpacing: 0.5, whiteSpace: "nowrap" }}>
              Sauvegarde !
            </span>

            {/* Menu */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setShowMenu(m => !m)}
                style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, width: 36, height: 36, cursor: "pointer", color: T.textSub, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <MenuIcon />
              </button>

              {showMenu && (
                <>
                  <div style={{ position: "fixed", inset: 0, zIndex: 30 }} onClick={() => setShowMenu(false)} />
                  <div style={{ position: "absolute", right: 0, top: 44, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 14, padding: 6, minWidth: 210, boxShadow: "0 8px 32px rgba(0,0,0,0.5)", zIndex: 40, animation: "fadeIn 0.15s ease" }}>
                    <button
                      onClick={exportNotes}
                      style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", color: T.text, padding: "10px 14px", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans', sans-serif", textAlign: "left" }}
                      onMouseEnter={e => e.currentTarget.style.background = T.surfaceHover}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      <span style={{ color: T.accent }}><DownloadIcon /></span>
                      Exporter (.json)
                    </button>
                    <button
                      onClick={() => importRef.current.click()}
                      style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", color: T.text, padding: "10px 14px", borderRadius: 9, fontSize: 14, fontFamily: "'DM Sans', sans-serif", textAlign: "left" }}
                      onMouseEnter={e => e.currentTarget.style.background = T.surfaceHover}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      <span style={{ color: T.accent }}><UploadIcon /></span>
                      Importer (.json)
                    </button>
                    <input ref={importRef} type="file" accept=".json" onChange={handleImport} style={{ display: "none" }} />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: "relative" }}>
          <svg style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", opacity: 0.3 }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={T.text} strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher..."
            style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, outline: "none", borderRadius: 12, padding: "10px 14px 10px 36px", fontSize: 15, color: T.text, fontFamily: "'DM Sans', sans-serif" }}
          />
        </div>
      </div>

      {/* Import message */}
      {importMsg && (
        <div style={{ margin: "12px 22px 0", background: T.surface, border: `1px solid ${T.accent}55`, borderRadius: 12, padding: "12px 16px", fontSize: 13, color: T.accent, fontFamily: "'DM Sans', sans-serif", animation: "fadeIn 0.2s ease" }}>
          {importMsg}
        </div>
      )}

      {/* Notes list */}
      <div style={{ padding: "14px 22px 100px", display: "flex", flexDirection: "column", gap: 12 }}>
        {filtered.length === 0 && (
          <div style={{ textAlign: "center", color: T.textMuted, paddingTop: 60, fontFamily: "'Lora', Georgia, serif", fontSize: 17 }}>
            {search ? "Aucun resultat..." : "Aucune note pour l'instant."}
          </div>
        )}

        {filtered.map((note, idx) => (
          <div
            key={note.id}
            onClick={() => openEdit(note)}
            style={{ background: T.surface, borderRadius: 16, padding: "14px 14px 14px 16px", cursor: "pointer", border: `1px solid ${T.border}`, animation: `fadeIn 0.22s ease ${idx * 0.035}s both`, position: "relative", transition: "border-color 0.2s, background 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = T.accent + "55"; e.currentTarget.style.background = T.surfaceHover; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surface; }}
          >
            {/* Date + buttons */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: T.accent, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.8 }}>
                {formatDate(note.date)}
              </span>
              <div style={{ display: "flex", gap: 5, flexShrink: 0 }}>
                <button
                  onClick={e => togglePin(note.id, e)}
                  style={{ background: note.pinned ? T.accent : "transparent", border: `1px solid ${note.pinned ? T.accent : T.border}`, borderRadius: 8, width: 28, height: 28, cursor: "pointer", color: note.pinned ? T.bg : T.textSub, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                >
                  <PinIcon />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); setConfirmDelete(note.id); }}
                  style={{ background: "transparent", border: `1px solid ${T.border}`, borderRadius: 8, width: 28, height: 28, cursor: "pointer", color: T.textMuted, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = T.danger; e.currentTarget.style.color = T.danger; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.textMuted; }}
                >
                  <TrashIcon />
                </button>
              </div>
            </div>

            {/* Full content */}
            <p style={{ margin: 0, fontSize: 14.5, color: "#999", lineHeight: 1.75, fontFamily: "'Lora', Georgia, serif", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
              {note.content}
            </p>

            {note.pinned && (
              <div style={{ position: "absolute", top: -1, right: 14, background: T.accent, color: T.bg, fontSize: 9, padding: "2px 8px", borderRadius: "0 0 7px 7px", fontWeight: 700, letterSpacing: 0.8, fontFamily: "'DM Sans', sans-serif" }}>
                EPINGLE
              </div>
            )}
          </div>
        ))}
      </div>

      {/* FAB */}
      <button
        onClick={openNew}
        style={{ position: "fixed", bottom: 32, right: 24, width: 56, height: 56, background: T.accent, color: T.bg, border: "none", borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 6px 24px ${T.accent}55`, transition: "transform 0.15s", zIndex: 100 }}
        onMouseEnter={e => e.currentTarget.style.transform = "scale(1.08)"}
        onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
      >
        <PlusIcon />
      </button>

      {/* Confirm delete */}
      {confirmDelete && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 200, padding: "0 0 32px" }}
          onClick={() => setConfirmDelete(null)}
        >
          <div
            style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 20, padding: "24px 24px 20px", width: "calc(100% - 40px)", boxShadow: "0 -4px 40px rgba(0,0,0,0.6)", animation: "slideUp 0.2s ease" }}
            onClick={e => e.stopPropagation()}
          >
            <p style={{ margin: "0 0 20px", fontSize: 17, color: T.text, fontFamily: "'Lora', Georgia, serif", textAlign: "center" }}>
              Supprimer cette note ?
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setConfirmDelete(null)} style={{ flex: 1, padding: "12px", background: T.bg, border: `1px solid ${T.border}`, borderRadius: 12, cursor: "pointer", fontSize: 15, color: T.textSub, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
                Annuler
              </button>
              <button onClick={() => deleteNote(confirmDelete)} style={{ flex: 1, padding: "12px", background: T.danger, border: "none", borderRadius: 12, cursor: "pointer", fontSize: 15, color: "#fff", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
