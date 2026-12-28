import { useDraggable } from "@dnd-kit/core";
import { Check, Plus, RotateCcw, X } from "lucide-react";
import type { BlockDefinition } from "../blocks/defineBlock";
import { blockDefinitions } from "../blocks/registry";
import { addBlock, applyStarter, getActiveTab, starters } from "../layout/layout";
import { updateLayout, useLayout } from "../store/layoutStore";
import { useUi } from "../store/uiStore";
import ConfirmButton from "./ConfirmButton";
import { pointerListeners } from "./pointerListeners";

export default function BlockDrawer() {
  const layout = useLayout();
  const open = useUi((ui) => ui.editing && ui.drawerOpen);
  const usedTypes = new Set(getActiveTab(layout).blocks.map((block) => block.type));
  const starterName = starters.find((s) => s.id === layout.starter)?.name ?? "Everything";

  return (
    <aside className="drawer" data-open={open} inert={!open} aria-label="Blocks and layouts">
      <header className="dialog-header">
        <h2>Blocks</h2>
        <button
          className="icon-button"
          aria-label="Close drawer"
          onClick={() => useUi.setState({ drawerOpen: false })}
        >
          <X aria-hidden />
        </button>
      </header>
      <p className="muted">Tap to add to this tab, or drag one into place. Removing a block never deletes its data.</p>

      <ul className="drawer-blocks">
        {blockDefinitions.map((definition) => (
          <DrawerItem key={definition.type} definition={definition} used={usedTypes.has(definition.type)} />
        ))}
      </ul>

      <h2>Starter layouts</h2>
      <p className="muted">These replace all your tabs. What you've logged stays.</p>
      <div className="stack">
        {starters.map((starter) => (
          <ConfirmButton
            key={starter.id}
            className="button starter"
            question={`Replace my tabs with ${starter.name}?`}
            onConfirm={() => updateLayout((l) => applyStarter(l, starter.id))}
          >
            <span>
              <strong>{starter.name}</strong>
              <span className="muted">{starter.description}</span>
            </span>
          </ConfirmButton>
        ))}
        <ConfirmButton
          question="Undo all my layout changes?"
          onConfirm={() => updateLayout((l) => applyStarter(l, l.starter))}
        >
          <RotateCcw aria-hidden /> Reset to {starterName}
        </ConfirmButton>
      </div>
    </aside>
  );
}

function DrawerItem({ definition, used }: { definition: BlockDefinition; used: boolean }) {
  const { type, name, description, defaultSize, icon: BlockIcon } = definition;
  const { setNodeRef, listeners } = useDraggable({ id: `new:${type}`, disabled: used });

  return (
    <li ref={setNodeRef} {...pointerListeners(listeners)}>
      <button disabled={used} onClick={() => updateLayout((l) => addBlock(l, type, defaultSize))}>
        <BlockIcon aria-hidden />
        <span>
          <strong>{name}</strong>
          <span className="muted">{used ? "On this tab" : description}</span>
        </span>
        {used ? <Check aria-hidden /> : <Plus aria-hidden />}
      </button>
    </li>
  );
}
