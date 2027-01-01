import { useState } from 'react';
import { Menu } from 'lucide-react';
import { WidgetDefinition, WidgetWheelProps } from '../../Types/types';

// Ring geometry, as percentages of the wheel's size.
const OUTER = 50;
const INNER = 21;
const ICON = 35.5;

const point = (angle: number, radius: number) =>
  `${50 + radius * Math.sin(angle)}% ${50 - radius * Math.cos(angle)}%`;

// The clickable shape of one slice. 0 radians is the top, going clockwise.
function sliceShape(middle: number, step: number) {
  const start = middle - step / 2 + 0.012;
  const sweep = step - 0.024;
  const angles = Array.from({ length: 33 }, (_, i) => start + (sweep * i) / 32);
  const outer = angles.map((a) => point(a, OUTER));
  const inner = angles.reverse().map((a) => point(a, INNER));
  return `polygon(${[...outer, ...inner].join(', ')})`;
}

// UI only: it draws the items and reports clicks.
export default function WidgetWheel({ items, selectedIds, onToggle }: WidgetWheelProps) {
  const [isOpen, setIsOpen] = useState(false);

  const itemProps = ({ id, label, color }: WidgetDefinition) => {
    const selected = selectedIds.includes(id);
    return {
      type: 'button' as const,
      onClick: () => onToggle(id),
      'aria-pressed': selected,
      'aria-label': `${selected ? 'Remove' : 'Add'} ${label}`,
      style: { '--widget-color': color } as React.CSSProperties,
    };
  };

  const renderWheel = () => {
    switch (items.length) {
      case 0:
        return null;

      case 1: {
        const { icon: Icon } = items[0];
        return (
          <button {...itemProps(items[0])} className="wheel-item wheel-center">
            <Icon size={40} />
          </button>
        );
      }

      default: {
        const step = (2 * Math.PI) / items.length;
        return (
          <>
            {isOpen &&
              items.map((item, index) => {
                const { icon: Icon, id, label } = item;
                const middle = index * step;
                const props = itemProps(item);
                return (
                  <button
                    key={id}
                    {...props}
                    className="wheel-item wheel-slice"
                    style={{ ...props.style, clipPath: sliceShape(middle, step) }}
                  >
                    <span
                      className="wheel-label"
                      style={{
                        left: `${50 + ICON * Math.sin(middle)}%`,
                        top: `${50 - ICON * Math.cos(middle)}%`,
                      }}
                    >
                      <Icon size={28} />
                      {label}
                    </span>
                  </button>
                );
              })}
            <button
              type="button"
              className="wheel-center wheel-toggle"
              onClick={() => setIsOpen((open) => !open)}
              aria-expanded={isOpen}
              aria-label={isOpen ? 'Close widget wheel' : 'Open widget wheel'}
            >
              <Menu size={40} />
            </button>
          </>
        );
      }
    }
  };

  // Absolutely positioned, so it floats over the window and takes no grid cells.
  return <div className="widget-wheel">{renderWheel()}</div>;
}
