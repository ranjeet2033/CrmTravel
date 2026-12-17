import React, { useEffect, useRef, useState } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Code,
  RemoveFormatting,
  Heading2,
  Heading3,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  disabled?: boolean;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write content here...',
  minHeight = 160,
  disabled = false,
}: RichTextEditorProps) {
  const { theme } = useAuthStore();
  const isDark = theme === 'dark';
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [sourceMode, setSourceMode] = useState(false);

  // Sync external value changes without breaking cursor position during typing
  useEffect(() => {
    const el = editorRef.current;
    if (!el || sourceMode) return;
    if (el.innerHTML !== (value || '')) {
      el.innerHTML = value || '';
    }
  }, [value, sourceMode]);

  const exec = (command: string, arg?: string) => {
    if (disabled || sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleLink = () => {
    if (disabled || sourceMode) return;
    const url = window.prompt('Enter link URL (https://...)');
    if (url && url.trim()) {
      exec('createLink', url.trim());
    }
  };

  const wrapperClass = isDark
    ? 'rounded-xl border border-slate-800 bg-slate-950 text-slate-100 overflow-hidden'
    : 'rounded-xl border border-slate-300 bg-white text-slate-900 overflow-hidden';
  const toolbarClass = isDark
    ? 'flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-slate-800 bg-slate-900/80'
    : 'flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-slate-200 bg-slate-50';
  const btnClass = isDark
    ? 'p-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-40 cursor-pointer'
    : 'p-1.5 rounded-lg text-slate-700 hover:bg-slate-200 hover:text-slate-900 disabled:opacity-40 cursor-pointer';

  return (
    <div className={wrapperClass}>
      <div className={toolbarClass}>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('bold')} className={btnClass} title="Bold">
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('italic')} className={btnClass} title="Italic">
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('underline')} className={btnClass} title="Underline">
          <Underline className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('strikeThrough')} className={btnClass} title="Strikethrough">
          <Strikethrough className="h-3.5 w-3.5" />
        </button>

        <span className={`mx-1 h-4 w-px ${isDark ? 'bg-slate-800' : 'bg-slate-300'}`} />

        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('formatBlock', 'H2')} className={btnClass} title="Heading 2">
          <Heading2 className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('formatBlock', 'H3')} className={btnClass} title="Heading 3">
          <Heading3 className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('formatBlock', 'BLOCKQUOTE')} className={btnClass} title="Quote">
          <Quote className="h-3.5 w-3.5" />
        </button>

        <span className={`mx-1 h-4 w-px ${isDark ? 'bg-slate-800' : 'bg-slate-300'}`} />

        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('insertUnorderedList')} className={btnClass} title="Bullet List">
          <List className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('insertOrderedList')} className={btnClass} title="Numbered List">
          <ListOrdered className="h-3.5 w-3.5" />
        </button>

        <span className={`mx-1 h-4 w-px ${isDark ? 'bg-slate-800' : 'bg-slate-300'}`} />

        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('justifyLeft')} className={btnClass} title="Align Left">
          <AlignLeft className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('justifyCenter')} className={btnClass} title="Align Center">
          <AlignCenter className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('justifyRight')} className={btnClass} title="Align Right">
          <AlignRight className="h-3.5 w-3.5" />
        </button>

        <span className={`mx-1 h-4 w-px ${isDark ? 'bg-slate-800' : 'bg-slate-300'}`} />

        <button type="button" disabled={disabled || sourceMode} onClick={handleLink} className={btnClass} title="Insert Link">
          <LinkIcon className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={disabled || sourceMode} onClick={() => exec('removeFormat')} className={btnClass} title="Clear Formatting">
          <RemoveFormatting className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => setSourceMode((prev) => !prev)}
          className={`ml-auto px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
            sourceMode
              ? 'bg-blue-600 text-white'
              : isDark
              ? 'text-slate-300 hover:bg-slate-800'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
          title="Toggle HTML Source"
        >
          <Code className="h-3.5 w-3.5" />
          HTML
        </button>
      </div>

      {sourceMode ? (
        <textarea
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ minHeight }}
          className={`w-full p-3 text-xs font-mono focus:outline-none resize-y ${
            isDark ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'
          }`}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable={!disabled}
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          data-placeholder={placeholder}
          style={{ minHeight }}
          className={`w-full p-3 text-xs leading-relaxed focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-slate-500 [&_h2]:text-base [&_h2]:font-bold [&_h2]:my-1 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:my-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-blue-400 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-blue-500 [&_blockquote]:pl-3 [&_blockquote]:italic ${
            disabled ? 'opacity-60 pointer-events-none' : ''
          }`}
        />
      )}
    </div>
  );
}
