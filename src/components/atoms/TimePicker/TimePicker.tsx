"use client";

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type InputHTMLAttributes,
} from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TimePickerProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  /** Time value string, e.g. "09:15 AM", "07:00 PM", or "09:15" */
  value?: string;
  onChange?: (value: string) => void;
  /** Display format: "12h" (e.g. 09:15 AM) or "24h" (e.g. 14:30). Defaults to "12h" */
  format?: "12h" | "24h";
  className?: string;
}

interface ParsedTime {
  hour12: number; // 1-12
  hour24: number; // 0-23
  minute: number; // 0-59
  period: "AM" | "PM";
}

export function parseFlexibleTime(value?: string, defaultFormat: "12h" | "24h" = "12h"): ParsedTime | undefined {
  if (!value || !value.trim()) return undefined;
  const raw = value.trim();

  // Match 12-hour: "9:15 AM", "09:15am", "9:15 PM"
  const match12 = raw.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (match12 && match12[1] && match12[2]) {
    const rawH = parseInt(match12[1], 10);
    const m = parseInt(match12[2], 10);
    const rawPeriod = match12[3]?.toUpperCase();

    if (m >= 0 && m < 60) {
      if (rawPeriod === "PM") {
        const hour12 = rawH >= 1 && rawH <= 12 ? rawH : 12;
        const hour24 = hour12 === 12 ? 12 : hour12 + 12;
        return { hour12, hour24, minute: m, period: "PM" };
      }
      if (rawPeriod === "AM") {
        const hour12 = rawH >= 1 && rawH <= 12 ? rawH : 12;
        const hour24 = hour12 === 12 ? 0 : hour12;
        return { hour12, hour24, minute: m, period: "AM" };
      }
      // No AM/PM specified
      if (rawH >= 0 && rawH < 24) {
        if (defaultFormat === "24h") {
          const hour12 = rawH === 0 ? 12 : rawH > 12 ? rawH - 12 : rawH;
          const period = rawH >= 12 ? "PM" : "AM";
          return { hour12, hour24: rawH, minute: m, period };
        } else {
          const period: "AM" | "PM" = rawH >= 12 ? "PM" : "AM";
          const hour12 = rawH === 0 ? 12 : rawH > 12 ? rawH - 12 : rawH;
          return { hour12, hour24: rawH, minute: m, period };
        }
      }
    }
  }

  return undefined;
}

export function formatTimeObject(time: ParsedTime, format: "12h" | "24h" = "12h"): string {
  const mm = String(time.minute).padStart(2, "0");
  if (format === "24h") {
    const hh = String(time.hour24).padStart(2, "0");
    return `${hh}:${mm}`;
  }
  const hh = String(time.hour12).padStart(2, "0");
  return `${hh}:${mm} ${time.period}`;
}

const HOURS_12 = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES_5 = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export function TimePicker({
  value = "",
  onChange,
  format = "12h",
  placeholder,
  disabled,
  className,
  id,
  "aria-label": ariaLabel,
  ...rest
}: TimePickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const defaultPlaceholder = format === "12h" ? "09:00 AM" : "09:00";
  const parsed = parseFlexibleTime(value, format);

  const [draftHour, setDraftHour] = useState<number>(() => parsed?.hour12 ?? 9);
  const [draftMinute, setDraftMinute] = useState<number>(() => parsed?.minute ?? 0);
  const [draftPeriod, setDraftPeriod] = useState<"AM" | "PM">(() => parsed?.period ?? "AM");

  const selectedHour = parsed ? (format === "24h" ? parsed.hour24 : parsed.hour12) : draftHour;
  const selectedMinute = parsed ? parsed.minute : draftMinute;
  const selectedPeriod = parsed ? parsed.period : draftPeriod;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const emitChange = useCallback(
    (h: number, m: number, p: "AM" | "PM") => {
      setDraftHour(h);
      setDraftMinute(m);
      setDraftPeriod(p);
      let h24 = h;
      if (format === "12h") {
        if (p === "PM") {
          h24 = h === 12 ? 12 : h + 12;
        } else {
          h24 = h === 12 ? 0 : h;
        }
      }
      const formatted = formatTimeObject(
        { hour12: h, hour24: h24, minute: m, period: p },
        format,
      );
      onChange?.(formatted);
    },
    [format, onChange],
  );

  const handleHourSelect = (h: number) => {
    emitChange(h, selectedMinute, selectedPeriod);
  };

  const handleMinuteSelect = (m: number) => {
    emitChange(selectedHour, m, selectedPeriod);
  };

  const handlePeriodSelect = (p: "AM" | "PM") => {
    emitChange(selectedHour, selectedMinute, p);
  };

  const handleSetNow = () => {
    const now = new Date();
    const h24 = now.getHours();
    const min = now.getMinutes();
    const roundedMin = (Math.round(min / 5) * 5) % 60;
    const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24;

    emitChange(h12, roundedMin, period);
    setOpen(false);
  };

  const openPicker = () => {
    if (disabled) return;
    if (parsed) {
      setDraftHour(format === "24h" ? parsed.hour24 : parsed.hour12);
      setDraftMinute(parsed.minute);
      setDraftPeriod(parsed.period);
    }
    setOpen(true);
  };

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <input
          {...rest}
          id={id}
          type="text"
          readOnly={disabled}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder || defaultPlaceholder}
          disabled={disabled}
          aria-label={ariaLabel}
          onFocus={openPicker}
          onClick={openPicker}
          className={cn(
            "input-base pr-9",
            open && "border-gold-deep",
            disabled && "cursor-not-allowed",
          )}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label="Open time selector"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => (open ? setOpen(false) : openPicker())}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#8d8a80] hover:text-gold-deep transition-colors cursor-pointer"
        >
          <Clock size={15} />
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Time Selector"
          className="absolute left-0 z-50 mt-1.5 w-60 rounded-[10px] border border-line bg-white p-3 shadow-lg select-none"
        >
          {/* Header Time Display */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-line text-xs">
            <span className="font-semibold text-navy">Select Time</span>
            <span className="font-medium text-gold-deep bg-gold-bg px-2 py-0.5 rounded-md">
              {formatTimeObject(
                {
                  hour12: selectedHour,
                  hour24: selectedHour,
                  minute: selectedMinute,
                  period: selectedPeriod,
                },
                format,
              )}
            </span>
          </div>

          {/* Time Columns Grid */}
          <div className="grid grid-cols-3 gap-2">
            {/* Hours Column */}
            <div>
              <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#8d8a80] mb-1 text-center">
                Hour
              </span>
              <div className="h-44 overflow-y-auto space-y-1 pr-0.5 scrollbar-thin">
                {HOURS_12.map((h) => {
                  const isSelected = selectedHour === h;
                  return (
                    <button
                      key={h}
                      type="button"
                      onClick={() => handleHourSelect(h)}
                      className={cn(
                        "w-full py-1 text-[12px] rounded-md transition-colors text-center cursor-pointer",
                        isSelected
                          ? "bg-gold-deep text-white font-semibold shadow-xs"
                          : "text-navy hover:bg-gold-bg hover:text-gold-deep",
                      )}
                    >
                      {String(h).padStart(2, "0")}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Minutes Column */}
            <div>
              <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#8d8a80] mb-1 text-center">
                Min
              </span>
              <div className="h-44 overflow-y-auto space-y-1 pr-0.5 scrollbar-thin">
                {MINUTES_5.map((m) => {
                  const isSelected = selectedMinute === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => handleMinuteSelect(m)}
                      className={cn(
                        "w-full py-1 text-[12px] rounded-md transition-colors text-center cursor-pointer",
                        isSelected
                          ? "bg-gold-deep text-white font-semibold shadow-xs"
                          : "text-navy hover:bg-gold-bg hover:text-gold-deep",
                      )}
                    >
                      {String(m).padStart(2, "0")}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AM / PM Column */}
            {format === "12h" && (
              <div>
                <span className="block text-[10.5px] font-semibold uppercase tracking-wider text-[#8d8a80] mb-1 text-center">
                  Period
                </span>
                <div className="space-y-1 pt-1">
                  {(["AM", "PM"] as const).map((p) => {
                    const isSelected = selectedPeriod === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePeriodSelect(p)}
                        className={cn(
                          "w-full py-2 text-[12px] rounded-md transition-colors text-center cursor-pointer",
                          isSelected
                            ? "bg-navy text-white font-semibold shadow-xs"
                            : "text-navy bg-gold-bg/50 hover:bg-gold-bg hover:text-gold-deep",
                        )}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions Footer */}
          <div className="mt-2.5 pt-2 border-t border-line flex items-center justify-between">
            <button
              type="button"
              onClick={handleSetNow}
              className="text-[11.5px] font-medium text-gold-deep hover:underline cursor-pointer"
            >
              Current time
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md bg-navy px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-navy/90 transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
