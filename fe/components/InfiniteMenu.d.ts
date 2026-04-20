import { ComponentType } from "react";
import type { Memory } from "@/lib/strapi";

export interface InfiniteMenuItem {
  image: string;
  title: string;
  description: string;
  memory: Memory;
}

export interface InfiniteMenuState {
  activeItem: InfiniteMenuItem | null;
  isMoving: boolean;
}

export interface InfiniteMenuProps {
  items?: InfiniteMenuItem[];
  scale?: number;
  onItemClick?: (memory: Memory) => void;
  onStateChange?: (state: InfiniteMenuState) => void;
  hideControls?: boolean;
}

declare const InfiniteMenu: ComponentType<InfiniteMenuProps>;
export default InfiniteMenu;
