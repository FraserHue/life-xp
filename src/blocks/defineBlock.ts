import type { LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import type { BlockSize } from "../layout/layout";

type BlockOptions = {
  name: string;
  description: string; // shown in the drawer
  icon: LucideIcon;
  defaultSize: BlockSize;
  Component: ComponentType<{ size: BlockSize }>;
};

export type BlockDefinition = BlockOptions & { type: string };

// Does nothing except let TypeScript check the options.
export function defineBlock(options: BlockOptions): BlockOptions {
  return options;
}
