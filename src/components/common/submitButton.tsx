interface SubmitButtonProps {
  label: string
}

const SubmitButton = ({ label }: SubmitButtonProps) => {
    return (
        <button
            type="submit"
            className="bg-black text-white px-6 py-2 rounded hover:bg-zinc-800 transition"
        >
            {label}
        </button>
    )
}

export default SubmitButton;