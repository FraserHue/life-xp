import { useSortable } from "@dnd-kit/sortable";
import { GripVertical, Palette, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import type { BlockDefinition } from "../blocks/defineBlock";
import { changeBlock, removeBlock, type BlockSize, type PlacedBlock } from "../layout/layout";
import { updateLayout } from "../store/layoutStore";
import ColorPicker from "./ColorPicker";
import { pointerListeners } from "./pointerListeners";
import { accentVars } from "./colorVars";

const sizes: BlockSize[] = ["small", "medium", "large"];

// The grid has tiny rows, and each block covers as many as it is tall. That
// lets short blocks tuck in under each other instead of leaving gaps.
const ROW = 4; // must match grid-auto-rows in index.css
const GAP = 16;

type Props = { block: PlacedBlock; definition: BlockDefinition; editing: boolean };

export default function BlockFrame({ block, definition, editing }: Props) {
  const [picking, setPicking] = useState(false);
  const cellRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLElement>(null);
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, index, activeIndex, isOver, isDragging } =
    useSortable({ id: block.id, disabled: !editing });

  useLayoutEffect(() => {
    const cell = cellRef.current;
    const content = contentRef.current;
    if (!cell || !content) return;
    const measure = () => {
      cell.style.gridRowEnd = `span ${Math.ceil((content.offsetHeight + GAP) / ROW)}`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  function setCell(node: HTMLDivElement | null) {
    cellRef.current = node;
    setNodeRef(node);
  }

  const change = (values: Partial<PlacedBlock>) => updateLayout((l) => changeBlock(l, block.id, values));
  const title = block.title || definition.name;
  const BlockIcon = definition.icon;

  // Show a line on the side where the dragged block would land.
  const dropsAfter = activeIndex >= 0 && index > activeIndex;
  const marker = isOver && !isDragging ? (dropsAfter ? "after" : "before") : undefined;

  return (
    <div
      className="cell"
      data-size={block.size}
      data-marker={marker}
      data-dragging={isDragging}
      ref={setCell}
    >
      <section
        ref={contentRef}
        className="block"
        data-colored={block.color !== undefined}
        data-editing={editing}
        style={block.color ? accentVars(block.color) : undefined}
        aria-label={title}
      >
        {editing ? (
          <div className="block-tools">
            <button
              className="icon-button grip"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={`Move ${title}`}
            >
              <GripVertical aria-hidden />
            </button>
            <input
              aria-label="Block name"
              maxLength={40}
              placeholder={definition.name}
              value={block.title ?? ""}
              onChange={(e) => change({ title: e.target.value || undefined })}
            />
            <button
              className="icon-button"
              aria-label={`Remove ${title}`}
              onClick={() => updateLayout((l) => removeBlock(l, block.id))}
            >
              <X aria-hidden />
            </button>
            <div className="segmented" role="group" aria-label="Size">
              {sizes.map((size) => (
                <button key={size} aria-pressed={block.size === size} onClick={() => change({ size })}>
                  {size[0].toUpperCase() + size.slice(1)}
                </button>
              ))}
            </div>
            <button
              className="icon-button"
              aria-label="Block colour"
              aria-expanded={picking}
              onClick={() => setPicking(!picking)}
            >
              <Palette aria-hidden />
            </button>
            {picking && (
              <ColorPicker
                value={block.color ?? null}
                resetLabel="None"
                onChange={(color) => change({ color: color ?? undefined })}
              />
            )}
          </div>
        ) : (
          <header className="block-header">
            <BlockIcon aria-hidden />
            <h2>{title}</h2>
          </header>
        )}
        {/* While editing, the contents can't be used and act as a drag handle. */}
        <div
          className="block-body"
          {...(editing && pointerListeners(listeners))}
        >
          <div inert={editing}>
            <definition.Component size={block.size} />
          </div>
        </div>
      </section>
    </div>
  );
}
