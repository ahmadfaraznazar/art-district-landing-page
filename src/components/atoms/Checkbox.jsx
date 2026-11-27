import React from "react";

export const Checkbox = ({
  name,
  checked = false,
  onChange,
  label,
  disabled = false,
  hint = undefined,
  className = "",
}) => {
  return (
    <label
      className={`inline-flex items-center gap-2.5 cursor-pointer select-none ${
        disabled ? "opacity-60 cursor-not-allowed" : ""
      } ${className}`}
    >
      <input
        type="checkbox"
        id={name}
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="w-4 h-4 rounded-[3px] cursor-pointer"
        style={{
          width: "16px",
          height: "16px",
          accentColor: "#17212F",
        }}
      />
      {label && (
        <span className="text-[14px] text-navy select-none">{label}</span>
      )}
      {hint && (
        <span
          title={hint}
          className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-full border border-[#D1D1D1] text-[#7A7A7A] text-[11px] leading-none cursor-help"
        >
          i
        </span>
      )}
    </label>
  );
};

export default Checkbox;