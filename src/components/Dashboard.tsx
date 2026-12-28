import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { SortableContext } from "@dnd-kit/sortable";
import { useState } from "react";
import { getDefinition } from "../blocks/registry";
import { addBlock, getActiveTab, moveBlock } from "../layout/layout";
import { updateLayout, useLayout } from "../store/layoutStore";
import { useUi } from "../store/uiStore";
import BlockDrawer from "./BlockDrawer";
import BlockFrame from "./BlockFrame";
import EmptyState from "./EmptyState";

const GRID_ID = "grid";

// Blocks being moved snap to the nearest block. New ones from the drawer must
// be dropped on the grid itself, so letting go over the drawer cancels.
const findDropTarget: CollisionDetection = (args) => {
  if (!String(args.active.id).startsWith("new:")) {
    const others = args.droppableContainers.filter((c) => c.id !== GRID_ID);
    return closestCenter({ ...args, droppableContainers: others });
  }
  const hits = pointerWithin(args);
  const onBlock = hits.filter((hit) => hit.id !== GRID_ID);
  return onBlock.length > 0 ? onBlock : hits;
};

// With the keyboard, arrows step through the blocks in reading order.
const moveWithArrows: KeyboardCoordinateGetter = (event, { context }) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.code];
  const { active, over, collisionRect, droppableRects } = context;
  if (!step || !active || !collisionRect) return;
  event.preventDefault(); // don't scroll the page
  const { blocks } = getActiveTab(useLayout.getState());
  const current = blocks.findIndex((block) => block.id === (over ?? active).id);
  const target = droppableRects.get(blocks[current + step]?.id);
  if (!target) return;
  // Line up the two centres, because the nearest centre is where it lands.
  return {
    x: target.left + (target.width - collisionRect.width) / 2,
    y: target.top + (target.height - collisionRect.height) / 2,
  };
};

// Turns a drag id into the name of the block being dragged.
function describeDragged(id: string): string {
  const { blocks } = getActiveTab(useLayout.getState());
  const type = id.startsWith("new:") ? id.slice(4) : blocks.find((b) => b.id === id)?.type;
  const title = blocks.find((b) => b.id === id)?.title;
  return title ?? getDefinition(type ?? "")?.name ?? "block";
}

const announcements: Announcements = {
  onDragStart: ({ active }) => `Picked up ${describeDragged(String(active.id))}.`,
  onDragOver: ({ over }) => (over ? `Over ${describeDragged(String(over.id))}.` : undefined),
  onDragEnd: ({ active }) => `Dropped ${describeDragged(String(active.id))}.`,
  onDragCancel: () => "Move cancelled.",
};

export default function Dashboard() {
  const editing = useUi((ui) => ui.editing);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const sensors = useSensors(
    // A small movement or a short hold separates dragging from clicks and scrolling.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: moveWithArrows }),
  );

  function handleDragEnd({ active, over }: DragEndEvent) {
    setDraggedId(null);
    if (!over) return;
    const id = String(active.id);
    if (!id.startsWith("new:")) {
      updateLayout((l) => moveBlock(l, id, String(over.id)));
      return;
    }
    const definition = getDefinition(id.slice(4));
    if (!definition) return;
    updateLayout((l) => {
      const index = getActiveTab(l).blocks.findIndex((block) => block.id === over.id);
      return addBlock(l, definition.type, definition.defaultSize, index < 0 ? undefined : index);
    });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={findDropTarget}
      accessibility={{ announcements }}
      onDragStart={({ active }) => {
        setDraggedId(String(active.id));
        // On a phone the drawer covers the grid, so move it out of the way.
        if (window.innerWidth < 700) useUi.setState({ drawerOpen: false });
      }}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedId(null)}
    >
      <Grid editing={editing} />
      <BlockDrawer />
      <DragOverlay dropAnimation={null}>
        {draggedId && <div className="drag-preview">{describeDragged(draggedId)}</div>}
      </DragOverlay>
    </DndContext>
  );
}

function Grid({ editing }: { editing: boolean }) {
  const tab = useLayout(getActiveTab);
  const { setNodeRef } = useDroppable({ id: GRID_ID, disabled: !editing });

  return (
    <main className="grid" ref={setNodeRef}>
      <SortableContext items={tab.blocks.map((block) => block.id)} strategy={() => null}>
        {tab.blocks.map((block) => {
          const definition = getDefinition(block.type);
          return (
            definition && <BlockFrame key={block.id} block={block} definition={definition} editing={editing} />
          );
        })}
      </SortableContext>
      {tab.blocks.length === 0 && (
        <div className="grid-empty">
          <EmptyState icon="sparkles" title="A blank tab">
            <p>Fill it with whatever helps you most.</p>
            <button
              className="button button-accent"
              onClick={() => useUi.setState({ editing: true, drawerOpen: true })}
            >
              Add blocks
            </button>
          </EmptyState>
        </div>
      )}
    </main>
  );
}
