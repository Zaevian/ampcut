export default function CalendarPicker({
  id,
  label,
  value,
  onChange,
  min,
}: {
  id: string
  label: string
  value: string | null
  onChange: (value: string) => void
  min?: string
}) {
  return (
    <label className="block space-y-2" htmlFor={id}>
      <span className="kicker mb-0 text-muted">{label}</span>
      <input
        id={id}
        type="date"
        min={min}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        className="field-input"
      />
    </label>
  )
}
