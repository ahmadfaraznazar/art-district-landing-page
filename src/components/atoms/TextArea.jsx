export const TextArea = ({
  label,
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  touched,
  rows = 3,
  className = "",
  ...props
}) => {
  const hasError = Boolean(error && touched);

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <span className="text-[12px] text-[#9E9E9E] mb-0.5">{label}</span>
      )}
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder || label}
        rows={rows}
        className={`w-full px-4 py-2.5 bg-white border ${
          hasError ? "border-red-500" : "border-[#E5E0D5]"
        } rounded-[12px] text-[14px] text-[#0A0E1A] placeholder-[#9E9E9E] focus:outline-none focus:border-gold-accent transition-colors resize-none ${className}`}
        {...props}
      />
      {hasError && (
        <span className="text-[12px] text-red-500 mt-0.5 px-1">{error}</span>
      )}
    </div>
  );
};
