"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { IconButton } from "@/components/atoms/IconButton";
import { cn } from "@/lib/utils";

interface RowActionItem {
  label: string;
  icon?: LucideIcon;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

interface RowActionMenuProps {
  items: RowActionItem[];
  align?: "left" | "right";
  title?: string;
  className?: string;
}

/**
 * Enterprise Kebab menu powered by Radix UI DropdownMenu:
 * - Floating portal rendering: never clips behind card or table boundaries
 * - Accessible keyboard navigation: loops with ArrowUp / ArrowDown, triggers on Enter, dismisses on Escape
 * - Collision-aware positioning: automatically flips and fits within viewport bounds
 */
function RowActionMenu({
  items,
  align = "right",
  title = "Row actions",
  className,
}: RowActionMenuProps) {
  return (
    <div className={cn("relative inline-block", className)}>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <IconButton
            icon={<MoreHorizontal size={16} />}
            variant="ghost"
            size="sm"
            title={title}
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
          />
        </DropdownMenu.Trigger>

        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align={align === "left" ? "start" : "end"}
            sideOffset={4}
            collisionPadding={8}
            className="z-[9999] min-w-44 overflow-hidden rounded-[10px] border border-border-warm bg-white py-1 shadow-[0_12px_36px_rgba(10,16,28,0.22)] animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 duration-100 outline-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <DropdownMenu.Item
                  key={item.label}
                  disabled={item.disabled}
                  onSelect={() => {
                    item.onClick();
                  }}
                  className={cn(
                    "flex w-full cursor-pointer select-none items-center gap-2.5 px-3 py-2 text-left text-[12.5px] font-medium outline-hidden transition-colors",
                    "data-[disabled]:cursor-not-allowed data-[disabled]:opacity-45",
                    item.danger
                      ? "text-danger-ink focus:bg-danger-subtle data-[highlighted]:bg-danger-subtle"
                      : "text-[#3D4552] focus:bg-canvas-subtle focus:text-navy data-[highlighted]:bg-canvas-subtle data-[highlighted]:text-navy",
                  )}
                >
                  {Icon && <Icon size={14} strokeWidth={1.8} />}
                  <span>{item.label}</span>
                </DropdownMenu.Item>
              );
            })}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </div>
  );
}

export { RowActionMenu, type RowActionMenuProps, type RowActionItem };
