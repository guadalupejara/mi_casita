import { widgetData } from '../Data/widgetData';
import { PlacedWidget, WidgetId, WidgetSize } from '../Types/types';

type Grid = { columns: number; rows: number };

// Turns a preset into whole grid cells.
export function cellsFor(id: WidgetId, size: WidgetSize, { columns, rows }: Grid) {
  const preset = widgetData.find((widget) => widget.id === id)!.sizes[size];
  return {
    w: Math.max(1, Math.round(columns * preset.width)),
    h: Math.max(1, Math.round(rows * preset.height)),
  };
}

// Keeps a widget inside the grid, e.g. after the column or row settings change.
export function fitToGrid(widget: PlacedWidget, { columns, rows }: Grid): PlacedWidget {
  const w = Math.min(widget.w, columns);
  const h = Math.min(widget.h, rows);
  return {
    ...widget,
    w,
    h,
    col: Math.max(0, Math.min(widget.col, columns - w)),
    row: Math.max(0, Math.min(widget.row, rows - h)),
  };
}

const overlaps = (a: PlacedWidget, b: PlacedWidget) =>
  a.col < b.col + b.w && b.col < a.col + a.w && a.row < b.row + b.h && b.row < a.row + a.h;

export const isFree = (spot: PlacedWidget, placed: PlacedWidget[], grid: Grid) =>
  placed.every((other) => other.id === spot.id || !overlaps(spot, fitToGrid(other, grid)));

// First open area, reading left to right, top to bottom. Null if there is no room.
export function findSpot(
  widget: PlacedWidget,
  placed: PlacedWidget[],
  grid: Grid,
): PlacedWidget | null {
  const { w, h } = fitToGrid(widget, grid);
  for (let row = 0; row <= grid.rows - h; row++) {
    for (let col = 0; col <= grid.columns - w; col++) {
      const spot = { ...widget, col, row, w, h };
      if (isFree(spot, placed, grid)) return spot;
    }
  }
  return null;
}