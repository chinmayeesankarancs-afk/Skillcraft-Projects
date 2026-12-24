import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { OptionMeta } from '../engine/types';

interface OptionSelectProps<T extends string> {
  id: string;
  value: T;
  options: OptionMeta<T>[];
  onChange: (next: T) => void;
  icon: LucideIcon;
  ariaLabel: string;
}

/**
 * Accessible custom dropdown where every selectable option displays a visible,
 * beginner-friendly description (Samsung-Settings style) before and after selection.
 */
export function OptionSelect<T extends string>({
  id,
  value,
  options,
  onChange,
  icon: Icon,
  ariaLabel
}: OptionSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((opt) => opt.id === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="option-select" ref={containerRef}>
      <button
        id={id}
        type="button"
        className="option-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="option-select-icon" aria-hidden="true">
          <Icon size={16} />
        </span>
        <span className="option-select-copy">
          <span className="option-select-title-row">
            <span className="option-select-title">{selected.label}</span>
            {selected.shortTag && (
              <span className={`option-select-tag${selected.isExperimental ? ' exp' : ''}`}>
                {selected.shortTag}
              </span>
            )}
          </span>
          <span className="option-select-desc">{selected.description}</span>
        </span>
        <ChevronDown
          size={17}
          className={`option-select-chevron${open ? ' open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="option-select-menu" role="listbox" aria-label={ariaLabel}>
          {options.map((opt) => {
            const isSelected = opt.id === value;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`option-select-item${isSelected ? ' selected' : ''}`}
                onClick={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
              >
                <span className="option-select-title-row">
                  <span className="option-select-title">{opt.label}</span>
                  {opt.shortTag && (
                    <span className={`option-select-tag${opt.isExperimental ? ' exp' : ''}`}>
                      {opt.shortTag}
                    </span>
                  )}
                </span>
                <span className="option-select-item-desc">{opt.description}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
