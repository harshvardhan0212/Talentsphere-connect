export default function FormField({
  label,
  name,
  className = "",
  as = "input",
  ...props
}) {
  const Element = as;

  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-semibold text-ink/75">
        {label}
      </span>
      <Element
        id={name}
        name={name}
        className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-ink outline-none transition placeholder:text-ink/35 focus:border-coral focus:ring-4 focus:ring-coral/10"
        {...props}
      />
    </label>
  );
}
