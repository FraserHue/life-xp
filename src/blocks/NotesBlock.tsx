import { Plus, StickyNote, Trash2 } from "lucide-react";
import { useState } from "react";
import EmptyState from "../components/EmptyState";
import { newId, type AppData } from "../game/data";
import { updateData, useData } from "../store/dataStore";
import { showToast } from "../store/uiStore";
import { defineBlock } from "./defineBlock";

type Note = AppData["notes"][number];

function removeNote(note: Note) {
  updateData((data) => ({ ...data, notes: data.notes.filter((n) => n.id !== note.id) }));
  if (note.text.trim()) {
    showToast("Note deleted", "", () => updateData((data) => ({ ...data, notes: [note, ...data.notes] })));
  }
}

function NotesBlock() {
  const notes = useData((data) => data.notes);
  const [newestId, setNewestId] = useState("");

  function handleAdd() {
    const note = { id: newId(), text: "" };
    updateData((data) => ({ ...data, notes: [note, ...data.notes] }));
    setNewestId(note.id);
  }

  return (
    <>
      <button className="button" onClick={handleAdd}>
        <Plus aria-hidden /> New note
      </button>
      {notes.length === 0 ? (
        <EmptyState icon="pencil" title="Get it out of your head">
          <p>Ideas, links, shopping. Notes save as you type.</p>
        </EmptyState>
      ) : (
        <ul className="notes">
          {notes.map((note) => (
            <li key={note.id}>
              <textarea
                aria-label="Note"
                placeholder="Write something"
                rows={3}
                autoFocus={note.id === newestId}
                value={note.text}
                onChange={(e) =>
                  updateData((data) => ({
                    ...data,
                    notes: data.notes.map((n) => (n.id === note.id ? { ...n, text: e.target.value } : n)),
                  }))
                }
              />
              <button className="icon-button" aria-label="Delete note" onClick={() => removeNote(note)}>
                <Trash2 aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default defineBlock({
  name: "Quick notes",
  description: "Jot things down. Saves as you type",
  icon: StickyNote,
  defaultSize: "medium",
  Component: NotesBlock,
});
