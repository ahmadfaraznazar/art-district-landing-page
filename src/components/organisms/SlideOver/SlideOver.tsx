"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SlideOverContextValue {
  close: () => void;
  isClosing: boolean;
}

const SlideOverContext = createContext<SlideOverContextValue>({
  close: () => {},
  isClosing: false,
});

/**
 * Access the enclosing SlideOver's graceful close handler from anywhere in children or footer.
 */
export const useSlideOver = () => useContext(SlideOverContext);

interface SlideOverProps {
  open: boolean;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  headerAction?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Sticky action bar pinned to the bottom of the panel. Can be a ReactNode or render function receiving { close, isClosing }. */
  footer?:
    | ReactNode
    | ((helpers: { close: () => void; isClosing: boolean }) => ReactNode);
  /** Panel width. Any CSS width value. */
  width?: string;
  className?: string;
}

/**
 * Right-hand slide-over drawer:
 * - Hardware-accelerated GPU transitions (translate-x-0 <-> translate-x-full)
 * - Single source of truth for smooth exit animations without keyframe fighting or state flickers
 * - Top-level stacking context via React Portal
 * - Body scroll lock while open
 * - Keyboard Escape accessibility
 * - Token-aligned styling
 */
function SlideOver({
  open,
  title,
  subtitle,
  icon,
  headerAction,
  onClose,
  children,
  footer,
  width = "460px",
  className,
}: SlideOverProps) {
  const [prevOpen, setPrevOpen] = useState(open);
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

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

  // Gracefully initiate the slide-out exit animation
  const requestClose = useCallback(() => {
    setVisible(false);
    setIsClosing(true);
  }, []);

  // Handle enter animation when open becomes true
  useEffect(() => {
    if (!open) return;
    // 25ms delay ensures the browser has rendered and committed the initial
    // `translate-x-full` paint cycle before triggering the CSS slide-in transition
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
    }, 220);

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
    }, 220);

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

  // Lock body scroll while mounted
  useEffect(() => {
    if (!mounted) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mounted]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <SlideOverContext.Provider value={{ close: requestClose, isClosing: !visible }}>
      <div className="fixed inset-0 z-50 flex justify-end overflow-hidden">
        {/* Backdrop */}
        <div
          className={cn(
            "fixed inset-0 bg-[#0F1626]/55 backdrop-blur-xs transition-opacity duration-200 ease-out",
            visible ? "opacity-100" : "opacity-0 pointer-events-none",
          )}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) requestClose();
          }}
          aria-hidden="true"
        />

        {/* Drawer Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className={cn(
            "relative flex h-full w-full flex-col bg-white shadow-2xl transition-transform duration-[280ms] ease-[var(--ease-drawer)] z-10",
            visible ? "translate-x-0" : "translate-x-full pointer-events-none",
            className,
          )}
          style={{
            maxWidth: width,
            boxShadow: "-30px 0 80px rgba(10,16,28,0.28)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-4 shrink-0 bg-navy px-4.5 py-3.5 border-b border-navy-2">
            <div className="flex min-w-0 items-center gap-3">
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
            <div className="flex items-center gap-2 shrink-0">
              {headerAction}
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
          </div>

          {/* Scrollable Body */}
          <div className="min-h-0 flex-1 overflow-y-auto axp-scroll p-4.5">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="shrink-0 bg-canvas-subtle border-t border-border-warm px-4.5 py-3.5">
              {typeof footer === "function"
                ? footer({ close: requestClose, isClosing: !visible })
                : footer}
            </div>
          )}
        </aside>
      </div>
    </SlideOverContext.Provider>,
    document.body,
  );
}

export { SlideOver, type SlideOverProps };
