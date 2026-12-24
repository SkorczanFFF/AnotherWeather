import type { ComponentProps } from "react";
import { useChunk } from "../hooks/useChunk";
import type { DebugMenu as Menu } from "./DebugMenu";

const loadMenu = () => import("./DebugMenu").then((m) => m.DebugMenu);

/** In its own chunk: it draws the wind with three.js, which a page loads only with the scene. */
export const DebugMenu = ({ open, ...menu }: ComponentProps<typeof Menu> & { open: boolean }) => {
  const Loaded = useChunk(loadMenu, open);
  return open && Loaded && <Loaded {...menu} />;
};
