interface FormToggleProps {
  label: string
  checked: boolean
  onChange: (val: boolean) => void
}

export function FormToggle({ label, checked, onChange }: FormToggleProps) {
  return (
    <label className="inline-flex items-center cursor-pointer justify-between w-full">
      <span className="text-sm text-white">{label}</span>
      <div className="relative">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div className="relative w-9 h-5 bg-neutral-600 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500" />
      </div>
    </label>
  )
}