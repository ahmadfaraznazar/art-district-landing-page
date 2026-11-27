"use client";

import React, { useState, useRef, useEffect, useMemo, useId } from "react";
import { ChevronDown, Search, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption {
  value: string;
  label: string;
}

export interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value?: string;
  values?: string[];
  multiple?: boolean;
  onChange?: (value: string) => void;
  onMultiChange?: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  name?: string;
  "aria-label"?: string;
}

export function SearchableSelect({
  options,
  value = "",
  values,
  multiple = false,
  onChange,
  onMultiChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  disabled = false,
  className = "",
  triggerClassName = "",
  menuClassName = "",
  name,
  "aria-label": ariaLabel,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  // Normalize current selected values
  const currentSelectedValues = useMemo<string[]>(() => {
    if (multiple) {
      if (values !== undefined) return values;
      return value ? value.split(",").map((v) => v.trim()).filter(Boolean) : [];
    }
    return value ? [value] : [];
  }, [multiple, values, value]);

  const selectedOptions = useMemo(
    () => options.filter((opt) => opt.value !== "" && currentSelectedValues.includes(opt.value)),
    [options, currentSelectedValues],
  );

  const singleSelectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value],
  );

  const triggerLabel = useMemo(() => {
    if (multiple) {
      if (selectedOptions.length === 0) return placeholder;
      if (selectedOptions.length === 1) return selectedOptions[0]?.label || placeholder;
      return `${selectedOptions[0]?.label} (+${selectedOptions.length - 1})`;
    }
    return singleSelectedOption ? singleSelectedOption.label : placeholder;
  }, [multiple, selectedOptions, singleSelectedOption, placeholder]);

  const hasSelection = multiple ? selectedOptions.length > 0 : Boolean(value);

  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return options;
    const term = searchTerm.toLowerCase().trim();
    return options.filter((opt) => opt.label.toLowerCase().includes(term));
  }, [options, searchTerm]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const openMenu = () => {
    if (disabled) return;
    setSearchTerm("");
    setHighlightedIndex(-1);
    setIsOpen(true);
  };

  const toggleMenu = () => {
    if (disabled) return;
    if (isOpen) {
      setIsOpen(false);
    } else {
      openMenu();
    }
  };

  // Focus search input on open
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 30);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Scroll highlighted option into view
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listRef.current) {
      const items = listRef.current.querySelectorAll('[role="option"]');
      const item = items[highlightedIndex] as HTMLElement | undefined;
      item?.scrollIntoView({ block: "nearest" });
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (val: string) => {
    if (multiple) {
      if (val === "") {
        // Clear all selections
        onMultiChange?.([]);
        onChange?.("");
        return;
      }

      let newValues: string[];
      if (currentSelectedValues.includes(val)) {
        newValues = currentSelectedValues.filter((v) => v !== val);
      } else {
        newValues = [...currentSelectedValues, val];
      }

      onMultiChange?.(newValues);
      onChange?.(newValues.join(","));
    } else {
      onChange?.(val);
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        openMenu();
      }
      return;
    }

    switch (e.key) {
      case "Escape":
        e.preventDefault();
        setIsOpen(false);
        break;
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : 0,
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev > 0 ? prev - 1 : filteredOptions.length - 1,
        );
        break;
      case "Enter": {
        e.preventDefault();
        const selected = filteredOptions[highlightedIndex];
        if (selected) {
          handleSelect(selected.value);
        }
        break;
      }
      case "Tab":
        setIsOpen(false);
        break;
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full select-none", className)}
      onKeyDown={handleKeyDown}
    >
      {/* Hidden input for forms */}
      {name && (
        <input
          type="hidden"
          name={name}
          value={multiple ? currentSelectedValues.join(",") : value}
        />
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel || placeholder}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={toggleMenu}
        className={cn(
          "input-base flex items-center justify-between gap-2 cursor-pointer text-left appearance-none select-none",
          isOpen && "border-gold-deep ring-1 ring-gold-deep",
          disabled && "opacity-50 cursor-not-allowed",
          triggerClassName,
        )}
      >
        <span
          className={cn(
            "truncate",
            !hasSelection ? "text-slate" : "text-ink font-normal",
          )}
        >
          {triggerLabel}
        </span>
        <ChevronDown
          size={14}
          className={cn(
            "shrink-0 text-slate transition-transform duration-200",
            isOpen && "rotate-180 text-gold-deep",
          )}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          className={cn(
            "absolute left-0 right-0 top-full mt-1 z-50 origin-top animate-fadeIn bg-white border border-line rounded-[8px] shadow-lg overflow-hidden min-w-[220px]",
            menuClassName,
          )}
        >
          {/* Search Bar */}
          <div className="p-2 border-b border-line bg-cream">
            <div className="relative">
              <input
                ref={searchInputRef}
                type="text"
                aria-label={searchPlaceholder || "Search options"}
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setHighlightedIndex(0);
                }}
                placeholder={searchPlaceholder}
                className="w-full pl-8 pr-3 py-1.5 text-[13px] bg-canvas-subtle border border-line rounded-lg text-ink outline-none focus:border-gold-deep placeholder:text-slate"
                onClick={(e) => e.stopPropagation()}
              />
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate pointer-events-none"
              />
            </div>
            {multiple && currentSelectedValues.length > 0 && (
              <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate">
                <span>{currentSelectedValues.length} selected</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelect("");
                  }}
                  className="text-gold-deep hover:underline font-medium cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}
          </div>

          {/* Options List */}
          <div
            ref={listRef}
            className="max-h-56 overflow-y-auto py-1 divide-y divide-line/10 focus:outline-none"
          >
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center text-[12px] text-slate">
                No matching options
              </div>
            ) : (
              filteredOptions.map((opt, index) => {
                const isSelected = multiple
                  ? (opt.value === "" ? currentSelectedValues.length === 0 : currentSelectedValues.includes(opt.value))
                  : opt.value === value;
                const isHighlighted = index === highlightedIndex;

                return (
                  <div
                    key={`${opt.value}-${index}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt.value)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={cn(
                      "px-3 py-2 text-[13px] cursor-pointer flex items-center justify-between gap-2 transition-colors",
                      isHighlighted && "bg-canvas-subtle",
                      isSelected
                        ? "text-gold-deep font-medium bg-[#F0ECE1]/40"
                        : "text-ink hover:text-ink",
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {multiple && opt.value !== "" && (
                        <div
                          className={cn(
                            "w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors",
                            isSelected
                              ? "bg-gold-deep border-gold-deep text-white"
                              : "border-line bg-white",
                          )}
                        >
                          {isSelected && <Check size={10} strokeWidth={3} />}
                        </div>
                      )}
                      <span className="truncate">{opt.label}</span>
                    </div>
                    {!multiple && isSelected && (
                      <Check size={14} className="shrink-0 text-gold-deep" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
