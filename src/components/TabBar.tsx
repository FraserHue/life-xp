import { Blocks, Plus, Trash2 } from "lucide-react";
import { addTab, deleteTab, getActiveTab, renameTab } from "../layout/layout";
import { updateLayout, useLayout } from "../store/layoutStore";
import { useUi } from "../store/uiStore";
import ConfirmButton from "./ConfirmButton";

export default function TabBar() {
  const layout = useLayout();
  const editing = useUi((ui) => ui.editing);
  const active = getActiveTab(layout);

  return (
    <div className="tabs">
      <nav aria-label="Tabs">
        {layout.tabs.map((tab) => (
          <button
            key={tab.id}
            aria-current={tab === active ? "page" : undefined}
            onClick={() => updateLayout((l) => ({ ...l, activeTabId: tab.id }))}
          >
            {tab.name || "Untitled"}
          </button>
        ))}
        {editing && (
          <button onClick={() => updateLayout(addTab)}>
            <Plus aria-hidden /> New tab
          </button>
        )}
      </nav>

      {editing && (
        <div className="tab-editor">
          <input
            aria-label="Tab name"
            placeholder="Tab name"
            maxLength={30}
            value={active.name}
            onChange={(e) => updateLayout((l) => renameTab(l, e.target.value))}
          />
          {layout.tabs.length > 1 && (
            <ConfirmButton
              key={active.id}
              question="Delete this tab?"
              onConfirm={() => updateLayout((l) => deleteTab(l, active.id))}
            >
              <Trash2 aria-hidden /> Delete tab
            </ConfirmButton>
          )}
          <button
            className="button button-accent"
            onClick={() => useUi.setState((ui) => ({ drawerOpen: !ui.drawerOpen }))}
          >
            <Blocks aria-hidden /> Blocks
          </button>
        </div>
      )}
    </div>
  );
}
