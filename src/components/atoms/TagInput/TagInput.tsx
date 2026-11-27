'use client';

import { useState, type KeyboardEvent } from 'react';
import { cn } from '@/lib/utils';
import { Plus, X } from 'lucide-react';

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

function TagInput({
  value,
  onChange,
  placeholder = 'Add a tag',
  className,
  disabled,
}: TagInputProps) {
  const [draft, setDraft] = useState('');

  const commit = (raw: string) => {
    const tag = raw.trim().replace(/,/g, '').trim();
    if (!tag) return;
    if (value.some((t) => t.toLowerCase() === tag.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...value, tag]);
    setDraft('');
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit(draft);
    } else if (e.key === 'Backspace' && !draft && value.length > 0) {
      remove(value.length - 1);
    }
  };

  return (
    <div
      className={cn(
        'flex flex-wrap gap-2 w-full bg-[#FBFAF7] border border-line rounded-[7px] p-2 transition-colors focus-within:border-gold-deep',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {value.map((tag, i) => (
        <span
          key={`${tag}-${i}`}
          className="inline-flex items-center gap-1 rounded-[20px] bg-gold-bg text-gold-deep px-[10px] py-[4px] text-[11px] font-bold"
        >
          {tag}
          <button
            type="button"
            onClick={() => remove(i)}
            disabled={disabled}
            className="text-gold-deep/60 hover:text-gold-deep transition-colors"
            aria-label={`Remove tag ${tag}`}
          >
            <X size={12} />
          </button>
        </span>
      ))}

      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => commit(draft)}
        disabled={disabled}
        placeholder={value.length === 0 ? placeholder : ''}
        className="flex-1 min-w-[120px] bg-transparent text-[13.5px] text-ink placeholder-[#9A9FAE] outline-none"
      />

      <button
        type="button"
        onClick={() => commit(draft)}
        disabled={disabled || !draft.trim()}
        className="inline-flex items-center gap-1 text-gold-deep hover:text-ink text-[12px] font-bold transition-colors disabled:opacity-40"
        aria-label="Add tag"
      >
        <Plus size={14} /> Add
      </button>
    </div>
  );
}

export { TagInput, type TagInputProps };
