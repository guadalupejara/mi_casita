import { useState } from "react";
import { Rainbow } from "lucide-react";
import { HexColorPicker } from "react-colorful";

interface ColorPickerProps {
  value: string
  onChange: (val: string) => void
}

const ColorPicker = ({ value, onChange }: ColorPickerProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-2">
        <div
          className="w-7 h-7 rounded border border-white/20 shrink-0"
          style={{ backgroundColor: value }}
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 p-1.5 w-4 rounded bg-white/90 text-black text-sm"
        />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="text-zinc-400 hover:text-white transition-colors"
        >
          <Rainbow size={16} />
        </button>
      </div>
      {open && (
        <div className="mt-2">
          <HexColorPicker color={value} onChange={onChange} />
        </div>
      )}
    </>
  )
}

export default ColorPicker;