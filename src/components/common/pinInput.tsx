import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface PinInputProps {
  value: string
  onChange: (val: string) => void
}

const PinInput  = ({ value, onChange }: PinInputProps) => {
  const [showPin, setShowPin] = useState(false);
return(
    <>
    <div className="flex items-center gap-2">
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <input
            key={i}
            type={showPin ? "text" : "password"}
            maxLength={1}
            inputMode="numeric"
            className="w-full p-1.5 rounded bg-white/90 text-black text-sm text-center"
            value={value[i] || ""} 
            onChange={(e) => {
            const digits = value.split(""); 
            digits[i] = e.target.value.replace(/\D/, "");
            onChange(digits.join("")); 
            }}
            />
          ))}</div>
           <button
          type="button"
          onClick={() => setShowPin((prev) => !prev)}
          className="text-zinc-400 hover:text-white transition-colors"
        >
          {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
        </button>
          </div>
    </>
)}

  export default PinInput;