import { StickyNote } from 'lucide-react';
import { WidgetDefinition } from '../Types/types';

// One entry per widget. The wheel divides itself by the length of this list.
export const widgetData: WidgetDefinition[] = [
  {
    id: 'stickyNotes',
    label: 'Sticky notes',
    icon: StickyNote,
    color: 'var(--them-color1-light)',
    sizes: {
      s: { width: 0.25, height: 0.25 },
      m: { width: 0.34, height: 0.375 },
      l: { width: 0.5, height: 0.5 },
    },
  },
];