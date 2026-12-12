"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { allStickerIds, type StickerId } from "@/components/toybox-stickers";

const COLLECTION_KEY = "rashi-sticker-capsule-inventory-v2";
const HISTORY_KEY = "rashi-sticker-capsule-history-v2";
const PLACEMENTS_KEY = "rashi-sticker-page-placements-v1";
const LEGACY_KEY = "rashi-sticker-capsule-collection-v1";
export const MIN_STICKER_SCALE = 0.55;
export const MAX_STICKER_SCALE = 2.4;

type Inventory = Partial<Record<StickerId, number>>;
export type PlacedSticker = { instanceId: string; stickerId: StickerId; x: number; y: number; rotation: number; scale: number };
type PlacementMap = Record<string, PlacedSticker[]>;
type CollectionState = { inventory: Inventory; history: StickerId[]; placements: PlacementMap };

type StickerCollectionValue = {
  inventory: Inventory;
  history: StickerId[];
  currentPlacements: PlacedSticker[];
  drawerOpen: boolean;
  totalCopies: number;
  unlockedCount: number;
  availableCopies: number;
  setDrawerOpen: (open: boolean) => void;
  addStickers: (ids: StickerId[]) => void;
  available: (id: StickerId) => number;
  placeSticker: (id: StickerId, x: number, y: number) => boolean;
  moveSticker: (instanceId: string, x: number, y: number) => void;
  rotateSticker: (instanceId: string, rotation: number) => void;
  scaleSticker: (instanceId: string, scale: number) => void;
  returnSticker: (instanceId: string) => void;
  resetCollection: () => void;
};

const StickerCollectionContext = createContext<StickerCollectionValue | null>(null);
const validId = (value: unknown): value is StickerId => typeof value === "string" && allStickerIds.includes(value as StickerId);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function normalizeInventory(value: unknown): Inventory {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Inventory = {};
  for (const [id, count] of Object.entries(value)) {
    if (validId(id) && typeof count === "number" && Number.isFinite(count) && count > 0) result[id] = Math.min(9999, Math.floor(count));
  }
  return result;
}

function normalizeHistory(value: unknown): StickerId[] {
  return Array.isArray(value) ? value.filter(validId).slice(0, 24) : [];
}

function normalizePlacements(value: unknown): PlacementMap {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: PlacementMap = {};
  for (const [path, items] of Object.entries(value)) {
    if (!path.startsWith("/") || !Array.isArray(items)) continue;
    result[path] = items.flatMap((item): PlacedSticker[] => {
      if (!item || typeof item !== "object") return [];
      const candidate = item as Partial<PlacedSticker>;
      if (!validId(candidate.stickerId) || typeof candidate.instanceId !== "string" || typeof candidate.x !== "number" || typeof candidate.y !== "number") return [];
      if (!Number.isFinite(candidate.x) || !Number.isFinite(candidate.y)) return [];
      const scale = typeof candidate.scale === "number" && Number.isFinite(candidate.scale) ? clamp(candidate.scale, MIN_STICKER_SCALE, MAX_STICKER_SCALE) : 1;
      return [{ instanceId: candidate.instanceId, stickerId: candidate.stickerId, x: candidate.x, y: candidate.y, rotation: typeof candidate.rotation === "number" && Number.isFinite(candidate.rotation) ? candidate.rotation : 0, scale }];
    });
  }
  return result;
}

function readStoredJSON(key: string): unknown {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function loadCollection(): CollectionState {
  const legacy = normalizeHistory(readStoredJSON(LEGACY_KEY));
  const migrated: Inventory = {};
  legacy.forEach((id) => { migrated[id] = (migrated[id] ?? 0) + 1; });
  const savedInventory = readStoredJSON(COLLECTION_KEY);
  const savedHistory = normalizeHistory(readStoredJSON(HISTORY_KEY));
  return {
    inventory: savedInventory ? normalizeInventory(savedInventory) : migrated,
    history: savedHistory.length ? savedHistory : legacy,
    placements: normalizePlacements(readStoredJSON(PLACEMENTS_KEY)),
  };
}

function saveCollection(collection: CollectionState) {
  try {
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(collection.inventory));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(collection.history));
    localStorage.setItem(PLACEMENTS_KEY, JSON.stringify(collection.placements));
  } catch {
    // The in-memory collection still works when browser storage is unavailable.
  }
}

export function StickerCollectionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const ready = useRef(false);
  const [collection, setCollection] = useState<CollectionState>({ inventory: {}, history: [], placements: {} });
  const collectionRef = useRef(collection);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { inventory, history, placements } = collection;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = loadCollection();
      collectionRef.current = saved;
      ready.current = true;
      setCollection(saved);
      saveCollection(saved);
    });
    const onStorage = (event: StorageEvent) => {
      if (!ready.current || (event.key !== null && ![COLLECTION_KEY, HISTORY_KEY, PLACEMENTS_KEY, LEGACY_KEY].includes(event.key))) return;
      const saved = loadCollection();
      collectionRef.current = saved;
      setCollection(saved);
    };
    const flush = () => { if (ready.current) saveCollection(collectionRef.current); };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pagehide", flush);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  const updateCollection = useCallback((update: (current: CollectionState) => CollectionState) => {
    const next = update(collectionRef.current);
    collectionRef.current = next;
    setCollection(next);
    if (ready.current) saveCollection(next);
  }, []);

  const addStickers = useCallback((ids: StickerId[]) => {
    if (!ids.length) return;
    updateCollection((current) => {
      const inventory = { ...current.inventory };
      ids.forEach((id) => { inventory[id] = (inventory[id] ?? 0) + 1; });
      return { inventory, history: [...ids, ...current.history].slice(0, 24), placements: current.placements };
    });
  }, [updateCollection]);

  const placedCount = useCallback((id: StickerId, map: PlacementMap = placements) => Object.values(map).flat().filter((item) => item.stickerId === id).length, [placements]);
  const available = useCallback((id: StickerId) => Math.max(0, (inventory[id] ?? 0) - placedCount(id)), [inventory, placedCount]);

  const placeSticker = useCallback((id: StickerId, x: number, y: number) => {
    const current = collectionRef.current;
    const used = Object.values(current.placements).flat().filter((item) => item.stickerId === id).length;
    if ((current.inventory[id] ?? 0) - used <= 0) return false;
    const item: PlacedSticker = { instanceId: crypto.randomUUID(), stickerId: id, x, y, rotation: Math.round((Math.random() - 0.5) * 20), scale: 1 };
    updateCollection((latest) => ({ ...latest, placements: { ...latest.placements, [pathname]: [...(latest.placements[pathname] ?? []), item] } }));
    return true;
  }, [pathname, updateCollection]);

  const moveSticker = useCallback((instanceId: string, x: number, y: number) => {
    updateCollection((current) => ({ ...current, placements: { ...current.placements, [pathname]: (current.placements[pathname] ?? []).map((item) => item.instanceId === instanceId ? { ...item, x, y } : item) } }));
  }, [pathname, updateCollection]);

  const rotateSticker = useCallback((instanceId: string, rotation: number) => {
    const normalized = ((rotation % 360) + 360) % 360;
    updateCollection((current) => ({ ...current, placements: { ...current.placements, [pathname]: (current.placements[pathname] ?? []).map((item) => item.instanceId === instanceId ? { ...item, rotation: normalized } : item) } }));
  }, [pathname, updateCollection]);

  const scaleSticker = useCallback((instanceId: string, scale: number) => {
    const nextScale = clamp(scale, MIN_STICKER_SCALE, MAX_STICKER_SCALE);
    updateCollection((current) => ({ ...current, placements: { ...current.placements, [pathname]: (current.placements[pathname] ?? []).map((item) => item.instanceId === instanceId ? { ...item, scale: nextScale } : item) } }));
  }, [pathname, updateCollection]);

  const returnSticker = useCallback((instanceId: string) => {
    updateCollection((current) => {
      const placements: PlacementMap = {};
      Object.entries(current.placements).forEach(([path, items]) => { placements[path] = items.filter((item) => item.instanceId !== instanceId); });
      return { ...current, placements };
    });
  }, [updateCollection]);

  const resetCollection = useCallback(() => {
    try { localStorage.removeItem(LEGACY_KEY); } catch { /* Storage can be unavailable in private contexts. */ }
    updateCollection(() => ({ inventory: {}, history: [], placements: {} }));
  }, [updateCollection]);

  const totalCopies = Object.values(inventory).reduce((sum, count) => sum + (count ?? 0), 0);
  const unlockedCount = allStickerIds.filter((id) => (inventory[id] ?? 0) > 0).length;
  const availableCopies = allStickerIds.reduce((sum, id) => sum + available(id), 0);

  return (
    <StickerCollectionContext.Provider value={{
      inventory,
      history,
      currentPlacements: placements[pathname] ?? [],
      drawerOpen,
      totalCopies,
      unlockedCount,
      availableCopies,
      setDrawerOpen,
      addStickers,
      available,
      placeSticker,
      moveSticker,
      rotateSticker,
      scaleSticker,
      returnSticker,
      resetCollection,
    }}>
      {children}
    </StickerCollectionContext.Provider>
  );
}

export function useStickerCollection() {
  const value = useContext(StickerCollectionContext);
  if (!value) throw new Error("useStickerCollection must be used inside StickerCollectionProvider.");
  return value;
}
