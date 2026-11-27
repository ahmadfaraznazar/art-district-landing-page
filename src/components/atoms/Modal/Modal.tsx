"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../Button";
import { DropdownInput } from "../DropdownInput";

export type ModalFieldType = "select" | "text" | "textarea";

export interface ModalField {
  label: string;
  type?: ModalFieldType;
  options?: string[];
  placeholder?: string;
  /** Span across the full modal width */
  full?: boolean;
}

export interface ModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  fields?: ModalField[];
  confirmLabel?: string;
  confirmTone?: "dark" | "danger" | "primary";
  cancelLabel?: string;
  onConfirm?: () => void;
  onClose: () => void;
  children?: ReactNode;
  wide?: boolean;
  className?: string;
  isLoading?: boolean;
  confirmDisabled?: boolean;
}

/**
 * Modal overlay matching the design system:
 * - Top-level stacking context via React Portal
 * - Fluid entrance (scale-95 -> scale-100) & exit transitions
 * - Accessible keyboard focus trap
 * - Body scroll lock while open
 * - Keyboard Escape accessibility
 * - Token-aligned styling
 */
export const Modal = ({
  open,
  title,
  subtitle,
  icon,
  fields = [],
  confirmLabel,
  confirmTone = "dark",
  cancelLabel = "Cancel",
  onConfirm,
  onClose,
  children,
  wide: customWide,
  className,
  isLoading = false,
  confirmDisabled = false,
}: ModalProps) => {
  const [prevOpen, setPrevOpen] = useState(open);
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const modalCardRef = useRef<HTMLDivElement>(null);

  // Synchronize mount and visibility state during render when `open` prop changes
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setMounted(true);
      setIsClosing(false);
    } else {
      setVisible(false);
    }
  }

  // Graceful exit handler
  const requestClose = useCallback(() => {
    setVisible(false);
    setIsClosing(true);
  }, []);

  // Handle enter animation
  useEffect(() => {
    if (!open) return;
    // Brief paint buffer so initial scale-95 / opacity-0 commits before transitioning in
    const enterTimer = window.setTimeout(() => {
      setVisible(true);
    }, 25);

    return () => {
      window.clearTimeout(enterTimer);
    };
  }, [open]);

  // Handle exit unmount when `open` is changed externally to false
  useEffect(() => {
    if (open) return;
    const closeTimer = window.setTimeout(() => {
      setMounted(false);
    }, 180);

    return () => {
      window.clearTimeout(closeTimer);
    };
  }, [open]);

  // Handle exit animation when requestClose was triggered internally
  useEffect(() => {
    if (!isClosing) return;
    const timer = window.setTimeout(() => {
      onClose();
      setMounted(false);
      setIsClosing(false);
    }, 180);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isClosing, onClose]);

  // Keyboard Escape listener
  useEffect(() => {
    if (!open || !visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, visible, requestClose]);

  // Lock body scroll while open
  useEffect(() => {
    if (!mounted) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mounted]);

  // Accessible focus trap
  useEffect(() => {
    if (!visible) return;
    const card = modalCardRef.current;
    if (!card) return;

    const focusable = card.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (first) {
      first.focus();
    }

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [visible]);

  if (!mounted || typeof document === "undefined") return null;

  const wide = customWide ?? fields.length > 3;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 bg-[#0F1626]/55 backdrop-blur-xs transition-opacity duration-180 ease-out",
          visible ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) requestClose();
        }}
        aria-hidden="true"
      />

      {/* Modal Card */}
      <div
        ref={modalCardRef}
        className={cn(
          "relative z-10 w-full max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl transition-[transform,opacity] duration-180 ease-[var(--ease-out)] overflow-hidden border border-border-warm/60",
          visible
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-2 pointer-events-none",
          className
        )}
        style={{
          maxWidth: wide ? "880px" : "560px",
          boxShadow: "0 30px 80px rgba(10, 16, 28, 0.35)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 shrink-0 bg-navy px-5 py-3.5 border-b border-navy-2">
          <div className="flex items-center gap-3 min-w-0">
            {icon}
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-[17px] text-white">
                {title}
              </h3>
              {subtitle && (
                <p className="truncate text-slate-lt text-[12.5px]">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            title="Close"
            aria-label="Close"
            onClick={requestClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-lt hover:text-white hover:bg-white/10 active:scale-95 transition-[transform,background-color,color] duration-150 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="min-h-0 flex-1 overflow-y-auto axp-scroll">
          {children ?? (
            <div className="p-5">
              {fields.length > 0 && (
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                  }}
                >
                  {fields.map((f, i) => (
                    <div key={i} className={f.full ? "col-span-full" : undefined}>
                      <label className="block mb-1.5 text-[12px] font-semibold text-[#3D4552]">
                        {f.label}
                      </label>
                      {f.type === "select" ? (
                        <DropdownInput
                          placeholder={f.placeholder}
                          className="w-full"
                          aria-label={f.label}
                        >
                          {f.options?.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </DropdownInput>
                      ) : f.type === "textarea" ? (
                        <textarea
                          placeholder={f.placeholder}
                          aria-label={f.label}
                          rows={3}
                          className="input-base w-full resize-none"
                        />
                      ) : (
                        <input
                          type="text"
                          placeholder={f.placeholder}
                          aria-label={f.label}
                          className="input-base w-full"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {(confirmLabel || cancelLabel) && (
          <div className="flex items-center justify-end gap-2.5 shrink-0 bg-canvas-subtle border-t border-border-warm px-5 py-3.5">
            {cancelLabel && (
              <Button variant="default" onClick={requestClose}>
                {cancelLabel}
              </Button>
            )}
            {confirmLabel && (
              <Button
                variant={
                  confirmTone === "danger"
                    ? "danger"
                    : confirmTone === "primary"
                    ? "primary"
                    : "default"
                }
                onClick={onConfirm}
                isLoading={isLoading}
                disabled={confirmDisabled || isLoading}
              >
                {confirmLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
