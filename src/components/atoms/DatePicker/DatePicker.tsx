"use client";

import {
  useRef,
  useState,
  useEffect,
  type InputHTMLAttributes,
} from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DatePickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  /** Value in `DD/MM/YYYY` form. */
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function parseFlexibleDate(value: string): Date | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;

  // ISO format: YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = trimmed.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    const date = new Date(year, month - 1, day);
    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return undefined;
    }
    return date;
  }

  // DMY format: DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = trimmed.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    const date = new Date(year, month - 1, day);
    if (
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day
    ) {
      return undefined;
    }
    return date;
  }

  return undefined;
}

export function toDmy(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
}

export function formatToDmy(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const parsed = parseFlexibleDate(raw);
  return parsed ? toDmy(parsed) : raw;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function DatePicker({
  value = "",
  onChange,
  placeholder = "DD/MM/YYYY",
  disabled,
  className,
  id,
  "aria-label": ariaLabel,
  ...rest
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [touched, setTouched] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selected = parseFlexibleDate(value);
  const hasInvalidText = touched && value.trim().length > 0 && !selected;
  const [view, setView] = useState<Date>(() => selected ?? new Date());

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const openCalendar = () => {
    if (disabled) return;
    setView(selected ?? new Date());
    setOpen(true);
  };

  const year = view.getFullYear();
  const month = view.getMonth();
  const lead = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++)
    cells.push(new Date(year, month, day));

  const shiftMonth = (delta: number) =>
    setView(new Date(year, month + delta, 1));

  const pick = (date: Date) => {
    onChange?.(toDmy(date));
    setOpen(false);
  };

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <input
          {...rest}
          id={id}
          type="text"
          inputMode="numeric"
          readOnly={disabled}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel}
          onFocus={openCalendar}
          onBlur={() => setTouched(true)}
          onClick={openCalendar}
          aria-invalid={hasInvalidText ? "true" : undefined}
          className={cn(
            "input-base pr-9",
            open && "border-gold-deep",
            hasInvalidText && "border-rose-400 bg-rose-50/20 text-rose-900 focus:border-rose-500",
            disabled && "cursor-not-allowed",
          )}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label="Open calendar"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => (open ? setOpen(false) : openCalendar())}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#8d8a80] hover:text-gold-deep transition-colors cursor-pointer"
        >
          <Calendar size={15} />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Calendar"
          className="absolute left-0 z-50 mt-1.5 w-64 rounded-[10px] border border-line bg-white p-3 shadow-lg"
        >
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => shiftMonth(-1)}
              className="p-1 rounded-md text-navy hover:bg-gold-bg hover:text-gold-deep transition-colors cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="text-[13px] font-medium text-navy">
              {view.toLocaleDateString("en-GB", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => shiftMonth(1)}
              className="p-1 rounded-md text-navy hover:bg-gold-bg hover:text-gold-deep transition-colors cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-0.5 mb-1">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="h-7 flex items-center justify-center text-[11px] font-medium text-[#8d8a80]"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((cell, index) =>
              cell ? (
                <button
                  key={cell.toISOString()}
                  type="button"
                  onClick={() => pick(cell)}
                  className={cn(
                    "h-8 rounded-[8px] text-[12.5px] flex items-center justify-center transition-colors cursor-pointer",
                    selected && sameDay(cell, selected)
                      ? "bg-gold-deep text-white font-semibold"
                      : sameDay(cell, new Date())
                        ? "text-gold-deep font-semibold hover:bg-gold-bg"
                        : "text-navy hover:bg-gold-bg",
                  )}
                >
                  {cell.getDate()}
                </button>
              ) : (
                <span key={`empty-${index}`} className="h-8" />
              ),
            )}
          </div>

          <div className="mt-2 pt-2 border-t border-line flex justify-end">
            <button
              type="button"
              onClick={() => {
                const today = new Date();
                pick(today);
                setView(today);
              }}
              className="text-[12px] font-medium text-gold-deep hover:underline cursor-pointer"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}