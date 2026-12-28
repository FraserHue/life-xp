import type { BlockDefinition } from "./defineBlock";
import * as blocks from "./index";

// The drawer lists blocks alphabetically by name.
const byType = new Map<string, BlockDefinition>(
  Object.entries(blocks).map(([type, options]) => [type, { type, ...options }]),
);

export const blockDefinitions = [...byType.values()].sort((a, b) => a.name.localeCompare(b.name));

// Undefined if a saved layout mentions a block that no longer exists.
export function getDefinition(type: string): BlockDefinition | undefined {
  return byType.get(type);
}
