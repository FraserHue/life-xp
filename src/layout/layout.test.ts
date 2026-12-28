import { describe, expect, it } from "vitest";
import {
  addBlock, addTab, applyStarter, createLayout, deleteTab, getActiveTab, moveBlock, removeBlock,
} from "./layout";
import { readableInk } from "./themes";

const types = (layout: ReturnType<typeof createLayout>) => getActiveTab(layout).blocks.map((b) => b.type);

describe("layout", () => {
  it("moves a block to where another one is", () => {
    const layout = createLayout("simple");
    const [a, b, c, d] = getActiveTab(layout).blocks;
    expect(getActiveTab(moveBlock(layout, a.id, c.id)).blocks).toEqual([b, c, a, d]);
    expect(getActiveTab(moveBlock(layout, d.id, a.id)).blocks).toEqual([d, a, b, c]);
  });

  it("adds each block once per tab, at the chosen place", () => {
    const layout = addBlock(createLayout("simple"), "notes", "small", 1);
    expect(types(layout)[1]).toBe("notes");
    expect(types(addBlock(layout, "notes", "small"))).toEqual(types(layout));
  });

  it("only changes the open tab", () => {
    const layout = createLayout("student");
    const changed = removeBlock(layout, getActiveTab(layout).blocks[0].id);
    expect(changed.tabs[1]).toBe(layout.tabs[1]);
  });

  it("opens a neighbour when a tab is deleted, and keeps the last one", () => {
    const one = createLayout("simple");
    const two = addTab(one);
    expect(getActiveTab(deleteTab(two, two.activeTabId))).toEqual(one.tabs[0]);
    expect(deleteTab(one, one.activeTabId)).toBe(one);
  });

  it("keeps the theme when applying a starter layout", () => {
    const layout = { ...createLayout("simple"), scheme: "plum" };
    expect(applyStarter(layout, "student").scheme).toBe("plum");
  });

  it("picks readable text for any colour", () => {
    expect(readableInk("#ffd23f")).toBe("#14171f");
    expect(readableInk("#2a5fc4")).toBe("#ffffff");
  });
});
