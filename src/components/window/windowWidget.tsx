import { useRef, useState } from 'react';
import { fitToGrid } from '../../lib/placement';
import { WindowWidgetProps } from '../../Types/types';

// A widget sitting on the window grid. Drag it; it snaps to a cell on release.
export default function WindowWidget({ widget, grid, movable, onMove, canResize, onResize, children }: WindowWidgetProps) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [showSizes, setShowSizes] = useState(false);
  const { columns, rows, gap } = grid;
  const { col, row, w, h } = fitToGrid(widget, grid);

  const reset = () => {
    start.current = null;
    setOffset({ x: 0, y: 0 });
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // The note arrows stay clickable.
    if (!movable || (e.target as Element).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY };
  };

  const handleMove = (e: React.PointerEvent) => {
    if (!start.current) return;
    setOffset({ x: e.clientX - start.current.x, y: e.clientY - start.current.y });
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const canvas = e.currentTarget.parentElement;
    if (!start.current || !canvas) return;
    // A tap (barely any movement) shows or hides the size buttons.
    if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) < 8) {
      setShowSizes((shown) => !shown);
      reset();
      return;
    }
    const cellWidth = (canvas.clientWidth + gap) / columns;
    const cellHeight = (canvas.clientHeight + gap) / rows;
    onMove({
      id: widget.id,
      size: widget.size,
      w,
      h,
      col: col + Math.round((e.clientX - start.current.x) / cellWidth),
      row: row + Math.round((e.clientY - start.current.y) / cellHeight),
    });
    reset();
  };

  return (
    <div
      className={`window-widget ${movable ? 'window-widget-movable' : ''}`}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={reset}
      style={{
        left: `calc((100% + ${gap}px) * ${col / columns})`,
        top: `calc((100% + ${gap}px) * ${row / rows})`,
        width: `calc((100% + ${gap}px) * ${w / columns} - ${gap}px)`,
        height: `calc((100% + ${gap}px) * ${h / rows} - ${gap}px)`,
        transform: `translate(${offset.x}px, ${offset.y}px)`,
      }}
    >
      {children}
      {movable && showSizes && (
        <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-black/80 p-1">
          {(['s', 'm', 'l'] as const).map((size) => (
            <button
              key={size}
              type="button"
              disabled={!canResize(size)}
              aria-pressed={widget.size === size}
              aria-label={`Size ${size.toUpperCase()}`}
              onClick={() => onResize(size)}
              className="h-11 w-11 rounded-full font-bold uppercase text-white aria-pressed:bg-white aria-pressed:text-black disabled:opacity-30"
            >
              {size}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}