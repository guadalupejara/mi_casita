import toast from 'react-hot-toast';
import { placedWidgetsSchema } from '../../Schema/validationSchema';
import { widgetData } from '../../Data/widgetData';
import { cellsFor, findSpot } from '../../lib/placement';
import { WidgetId, WidgetWheelContainerProps } from '../../Types/types';
import WidgetWheel from './widgetWheel';

// Business logic: click adds a widget in a free spot, clicking again removes it.
export default function WidgetWheelContainer({ placed, grid, onChange }: WidgetWheelContainerProps) {
  const toggle = (id: WidgetId) => {
    if (placed.some((widget) => widget.id === id)) {
      onChange(placed.filter((widget) => widget.id !== id));
      return;
    }
    // New widgets start small.
    const size = { id, size: 's' as const, col: 0, row: 0, ...cellsFor(id, 's', grid) };
    const spot = findSpot(size, placed, grid);
    if (!spot) {
      toast.error('No room for that widget. Move or remove one first.');
      return;
    }
    const next = [...placed, spot];
    if (placedWidgetsSchema.isValidSync(next)) onChange(next);
  };

  return (
    <WidgetWheel
      items={widgetData}
      selectedIds={placed.map((widget) => widget.id)}
      onToggle={toggle}
    />
  );
}