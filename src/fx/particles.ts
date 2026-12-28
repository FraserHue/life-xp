import { prefersReducedMotion } from "./motion";

type Point = { x: number; y: number };

// Remember where you last tapped or typed, so XP can fly from there.
let origin: Point = { x: 0, y: 0 };
let originTime = 0;

window.addEventListener("pointerdown", (e) => setOrigin({ x: e.clientX, y: e.clientY }), true);
window.addEventListener("keydown", (e) => e.target instanceof Element && setOrigin(centerOf(e.target)), true);

function setOrigin(point: Point) {
  origin = point;
  originTime = Date.now();
}

function centerOf(element: Element): Point {
  const box = element.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

function screenCenter(): Point {
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
}

// A see-through layer above everything, including open dialogs.
function createLayer(lifetime: number): HTMLElement {
  const layer = document.createElement("div");
  layer.className = "fx-layer";
  layer.setAttribute("aria-hidden", "true");
  layer.popover = "manual";
  document.body.append(layer);
  layer.showPopover?.();
  setTimeout(() => layer.remove(), lifetime);
  return layer;
}

export function flyXp(amount: number) {
  const bar = document.getElementById("xp-bar");
  if (!bar || prefersReducedMotion()) return;
  // A focus timer can finish on its own, with no recent tap to start from.
  const from = Date.now() - originTime < 1500 ? origin : screenCenter();
  const to = centerOf(bar);
  const layer = createLayer(1400);

  const label = addPiece(layer, "fx-label", from);
  label.textContent = `+${amount} XP`;
  label.animate(
    [
      { transform: "translate(-50%, -50%) scale(0.6)", opacity: 0 },
      { transform: "translate(-50%, -160%) scale(1.15)", opacity: 1, offset: 0.25 },
      { transform: "translate(-50%, -220%) scale(1)", opacity: 0 },
    ],
    { duration: 1100, easing: "ease-out", fill: "both" },
  );

  const count = Math.min(16, 6 + Math.floor(amount / 10));
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * 2 * Math.PI;
    const out = { x: Math.cos(angle) * 46, y: Math.sin(angle) * 46 };
    const end = { x: to.x - from.x + (Math.random() - 0.5) * bar.offsetWidth * 0.5, y: to.y - from.y };
    addPiece(layer, "fx-dot", from).animate(
      [
        { transform: "translate(0, 0) scale(0.4)" },
        { transform: `translate(${out.x}px, ${out.y}px) scale(1)`, offset: 0.3, easing: "ease-in" },
        { transform: `translate(${end.x}px, ${end.y}px) scale(0.5)`, opacity: 1, offset: 0.98 },
        { transform: `translate(${end.x}px, ${end.y}px) scale(0)`, opacity: 0 },
      ],
      { duration: 700, delay: i * 18, fill: "both" },
    );
  }

  bar.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.04, 1.5)" }, { transform: "scale(1)" }],
    { duration: 350, delay: 700 },
  );
}

const confettiColors = ["#ffd23f", "#ff7a59", "#59c3ff", "#7ee08a", "#ffffff"];

export function burst() {
  if (prefersReducedMotion()) return;
  const layer = createLayer(2000);
  const from = { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
  for (let i = 0; i < 48; i++) {
    const angle = Math.random() * 2 * Math.PI;
    const distance = 100 + Math.random() * 260;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    const spin = Math.random() * 720 - 360;
    const piece = addPiece(layer, "fx-confetti", from);
    piece.style.background = confettiColors[i % confettiColors.length];
    piece.animate(
      [
        { transform: "translate(0, 0)", easing: "cubic-bezier(0.1, 0.8, 0.3, 1)" },
        { transform: `translate(${x}px, ${y}px) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.45, easing: "ease-in" },
        { transform: `translate(${x}px, ${y + 280}px) rotate(${spin}deg)`, opacity: 0 },
      ],
      { duration: 1500 + Math.random() * 300, fill: "both" },
    );
  }
}

function addPiece(layer: HTMLElement, className: string, at: Point): HTMLElement {
  const piece = document.createElement("span");
  piece.className = className;
  piece.style.left = `${at.x}px`;
  piece.style.top = `${at.y}px`;
  layer.append(piece);
  return piece;
}
