"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  getCountries,
  getCountryCallingCode,
  type CountryCode as LibCountryCode,
} from "libphonenumber-js";

interface CountryCode {
  name: string;
  code: string;
  dial: string;
  flag: string;
}

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

function getFlag(code: string) {
  return [...code]
    .map((character) => String.fromCodePoint(127397 + character.charCodeAt(0)))
    .join("");
}

const COUNTRY_CODES: CountryCode[] = getCountries()
  .map((code: LibCountryCode) => ({
    name: countryNames.of(code) || code,
    code,
    dial: `+${getCountryCallingCode(code)}`,
    flag: getFlag(code),
  }))
  .sort((firstCountry: CountryCode, secondCountry: CountryCode) => {
    if (firstCountry.code === "AE") return -1;
    if (secondCountry.code === "AE") return 1;
    return firstCountry.name.localeCompare(secondCountry.name);
  });

/**
 * All known calling codes, longest first, so a UK extension like `+440…`
 * (a `+44` number whose national part starts with 0) still resolves to `+44`
 * instead of a shorter prefix such as `+4` or a greedy `\d{1,3}` grab.
 */
const KNOWN_DIALS = Array.from(new Set(COUNTRY_CODES.map((c) => c.dial))).sort(
  (a, b) => b.length - a.length,
);

function matchDial(value: string): string | undefined {
  for (const dial of KNOWN_DIALS) {
    if (value.startsWith(dial)) return dial;
  }
  return undefined;
}

export interface PhoneInputProps {
  /** Full number including country code, e.g. `+971 50 123 4567`. */
  value?: string;
  /** Emits the full number again, always starting with `+<dial>`. */
  onChange?: (value: string) => void;
  placeholder?: string;
  variant?: "default" | "sharp";
  error?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

function PhoneInput({
  value = "",
  onChange,
  placeholder = "+971 50 123 4567",
  variant = "default",
  error,
  disabled,
  className,
  "aria-label": ariaLabel,
}: PhoneInputProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const dial = matchDial(value) ?? "+971";
  const local = value.slice(dial.length).trim();

  const selected =
    COUNTRY_CODES.find((c) => c.dial === dial) ?? COUNTRY_CODES[0]!;
  const filteredCountries = COUNTRY_CODES.filter((country) =>
    `${country.name} ${country.code} ${country.dial}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNumberChange = (raw: string) => {
    if (!raw.trim()) {
      onChange?.("");
      return;
    }
    if (raw.startsWith("+")) {
      onChange?.(raw);
      return;
    }
    onChange?.(`${dial}${raw}`);
  };

  const handleCountryChange = (newDial: string) => {
    onChange?.(`${newDial}${local.replace(/\s+/g, "")}`);
    setOpen(false);
  };

  const isSharp = variant === "sharp";

  return (
    <div
      ref={ref}
      className={cn(
        "flex items-center w-full border transition-colors",
        isSharp
          ? "h-10 bg-white rounded-[2px] focus-within:border-[#141414]"
          : "bg-canvas-subtle rounded-[10px] focus-within:border-gold-deep",
        error ? "border-red" : isSharp ? "border-[#D4D4D4]" : "border-border-subtle",
        disabled && "opacity-50 cursor-not-allowed",
        className,
      )}
    >
      {/* Country code dropdown */}
      <div className="relative flex-none h-full">
        <button
          type="button"
          onClick={() => !disabled && setOpen((o) => !o)}
          disabled={disabled}
          aria-label={ariaLabel ? `${ariaLabel} country code` : "Country code"}
          className={cn(
            "flex items-center gap-1.5 h-full border-r cursor-pointer transition-colors select-none",
            isSharp
              ? "px-2.5 bg-[#FAFAFA] hover:bg-[#F0F0F0] border-[#D4D4D4] text-xs text-[#141414] rounded-l-[2px]"
              : "pl-3 pr-2 py-2.5 border-border-subtle bg-transparent text-[13px] text-navy hover:bg-white rounded-l-[10px]",
          )}
        >
          <span className="text-sm leading-none flex-none">{selected.flag}</span>
          <span className={cn("flex-none", isSharp ? "font-mono text-xs text-[#555555]" : "text-[13px] text-[#8d8a80]")}>
            {selected.dial}
          </span>
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#8d8a80"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {open && (
          <div
            className={cn(
              "absolute top-full left-0 z-50 mt-1.5 w-64 overflow-hidden border bg-white shadow-xl",
              isSharp ? "rounded-[2px] border-[#D4D4D4]" : "rounded-[10px] border-line",
            )}
          >
            <div
              className={cn(
                "border-b p-2",
                isSharp ? "border-[#E5E5E5] bg-[#FAFAFA]" : "border-line bg-cream",
              )}
            >
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search country or code"
                aria-label="Search country"
                className={cn(
                  "w-full border px-2.5 py-2 text-[13px] outline-none",
                  isSharp
                    ? "rounded-[2px] border-[#D4D4D4] bg-white text-xs text-[#141414] focus:border-[#141414] placeholder:text-[#8A8A8A]"
                    : "rounded-lg border-line bg-canvas-subtle text-navy focus:border-gold-deep placeholder:text-[#8d8a80]",
                )}
                autoFocus
              />
            </div>
            <div className="max-h-56 overflow-y-auto">
              {filteredCountries.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => handleCountryChange(c.dial)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-2 text-[13px] transition-colors cursor-pointer",
                    isSharp
                      ? c.dial === dial
                        ? "bg-[#141414] text-white font-medium"
                        : "text-[#141414] hover:bg-[#F4F4F4]"
                      : c.dial === dial
                        ? "bg-gold-bg text-gold-deep font-medium"
                        : "text-navy hover:bg-canvas-subtle",
                  )}
                >
                  <span className="text-[15px] leading-none">{c.flag}</span>
                  <span className="min-w-0 flex-1 truncate text-left">
                    {c.name}
                  </span>
                  <span
                    className={cn(
                      "text-[11px]",
                      isSharp && c.dial === dial ? "text-white/80" : "text-[#8d8a80]",
                    )}
                  >
                    {c.dial}
                  </span>
                </button>
              ))}
              {filteredCountries.length === 0 && (
                <p className="px-3 py-4 text-center text-[12px] text-[#8d8a80]">
                  No country found
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Phone number input */}
      <input
        type="tel"
        value={local}
        onChange={(e) => handleNumberChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel}
        className={cn(
          "flex-1 min-w-0 h-full px-3 bg-transparent outline-none border-none transition-colors",
          isSharp
            ? "text-base sm:text-xs text-[#1A1A1A] placeholder-[#999999]"
            : "py-2.5 text-[13px] text-navy placeholder-[#8d8a80]",
        )}
      />
    </div>
  );
}

export { PhoneInput };