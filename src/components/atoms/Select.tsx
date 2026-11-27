import React from "react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLSelectElement>) => void;
  options?: SelectOption[];
  placeholder?: string;
  error?: string;
  touched?: boolean;
  className?: string;
  [key: string]: unknown;
}

export const Select = ({
  name,
  value,
  onChange,
  onBlur,
  options = [],
  placeholder = "Select Option",
  error,
  touched,
  className = "",
  ...props
}: SelectProps) => {
  const hasError = Boolean(error && touched);

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="relative">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          className={`w-full pl-4 pr-10 py-3 bg-white border ${
            hasError ? "border-red-500" : "border-[#E5E0D5]"
          } rounded-[12px] text-[14px] ${
            !value ? "text-[#9E9E9E]" : "text-[#0A0E1A]"
          } focus:outline-none focus:border-gold-accent appearance-none cursor-pointer transition-colors ${className}`}
          {...props}
        >
          <option value="" disabled hidden>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              className="text-[#0A0E1A]"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7A7A7A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
      {hasError && (
        <span className="text-[12px] text-red-500 mt-0.5 px-1">{error}</span>
      )}
    </div>
  );
};
