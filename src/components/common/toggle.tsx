interface FormToggleProps {
  label: string
  checked: boolean
  onChange: (val: boolean) => void
}

const FormToggle = ({ label, checked, onChange }: FormToggleProps) => {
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
       <div
  className="relative w-9 h-5 bg-neutral-600 peer-focus:outline-none peer-focus:ring-2 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"
  style={{
    backgroundColor: checked ? 'var(--them-color3-dark)' : undefined
  }}
/>
      </div>
    </label>
  )
}

export default FormToggle;