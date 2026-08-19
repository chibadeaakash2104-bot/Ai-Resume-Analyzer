import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyButtonProps {
  textToCopy: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md';
  title?: string;
}

export const CopyButton: React.FC<CopyButtonProps> = ({
  textToCopy,
  label = 'Copy',
  copiedLabel = 'Copied!',
  className = '',
  iconOnly = false,
  size = 'sm',
  title = 'Copy to clipboard',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard', err);
    }
  };

  const isSmall = size === 'sm';

  return (
    <button
      id={`copy-btn-${Math.random().toString(36).substr(2, 9)}`}
      type="button"
      onClick={handleCopy}
      title={title}
      className={`inline-flex items-center justify-center gap-1.5 font-medium transition-all rounded-md active:scale-95 cursor-pointer select-none ${
        copied
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 shadow-xs'
      } ${isSmall ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'} ${className}`}
    >
      {copied ? (
        <>
          <Check className={`${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-emerald-600`} />
          {!iconOnly && <span>{copiedLabel}</span>}
        </>
      ) : (
        <>
          <Copy className={`${isSmall ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-slate-500`} />
          {!iconOnly && <span>{label}</span>}
        </>
      )}
    </button>
  );
};
