import { useEffect, useState } from 'react';
import { Blockquote } from '@tiptap/extension-blockquote';
import Link from '@tiptap/extension-link';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { AlertTriangle, Bold, Info, Italic, Link2, List, ListOrdered, Unlink } from 'lucide-react';
import { isSafeUrl } from '@shared/index';
import {
  markdownToEditorHtml,
  tiptapJsonToMarkdown,
  type TipTapNodeLike,
} from '../../utils/markdownCodec';

const CalloutBlockquote = Blockquote.extend({
  addAttributes() {
    return {
      callout: {
        default: 'info',
        parseHTML: (element) => element.getAttribute('data-callout') || 'info',
        renderHTML: (attributes) => ({
          'data-callout': attributes.callout,
        }),
      },
    };
  },
});

interface RichTextFieldProps {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  lang?: string;
}

export function RichTextField({
  value,
  onChange,
  placeholder = 'Write clear, step-by-step instructions...',
  ariaLabel = 'Rich text editor',
  lang,
}: RichTextFieldProps) {
  const [linkPromptOpen, setLinkPromptOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [lastEmitted, setLastEmitted] = useState(value);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        blockquote: false,
      }),
      CalloutBlockquote,
      Link.configure({
        openOnClick: false,
        autolink: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
        validate: (href) => isSafeUrl(href),
      }),
    ],
    content: markdownToEditorHtml(value),
    editorProps: {
      attributes: {
        'aria-label': ariaLabel,
        'data-placeholder': placeholder,
        ...(lang ? { lang } : {}),
      },
    },
    onUpdate: ({ editor: ed }) => {
      const md = tiptapJsonToMarkdown(ed.getJSON() as TipTapNodeLike);
      setLastEmitted(md);
      onChange(md);
    },
  });

  // Sync external value changes (e.g., switching language tab or template load)
  useEffect(() => {
    if (!editor) return;
    if (value !== lastEmitted) {
      setLastEmitted(value);
      editor.commands.setContent(markdownToEditorHtml(value), false);
    }
  }, [value, lastEmitted, editor]);

  if (!editor) return null;

  const applyLink = () => {
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().unsetLink().run();
      setLinkPromptOpen(false);
      return;
    }
    if (!isSafeUrl(trimmed)) {
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: trimmed }).run();
    setLinkUrl('');
    setLinkPromptOpen(false);
  };

  const toggleCallout = (kind: 'info' | 'warning') => {
    if (editor.isActive('blockquote', { callout: kind })) {
      editor.chain().focus().unsetBlockquote().run();
    } else {
      editor
        .chain()
        .focus()
        .setBlockquote()
        .updateAttributes('blockquote', { callout: kind })
        .run();
    }
  };

  const btnCls = (active: boolean) =>
    `inline-flex items-center gap-1 rounded-[8px] px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
      active
        ? 'bg-[var(--color-action-primary)] text-white'
        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-surface-subtle)] hover:text-[var(--color-text-primary)]'
    }`;

  return (
    <div className="tiptap-editor overflow-hidden rounded-[12px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)]">
      <div
        className="flex flex-wrap items-center gap-1 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-canvas)] px-2 py-1.5"
        role="toolbar"
        aria-label="Formatting options"
      >
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnCls(editor.isActive('bold'))}
          title="Bold"
          aria-label="Bold"
          aria-pressed={editor.isActive('bold')}
        >
          <Bold className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnCls(editor.isActive('italic'))}
          title="Italic"
          aria-label="Italic"
          aria-pressed={editor.isActive('italic')}
        >
          <Italic className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnCls(editor.isActive('bulletList'))}
          title="Bullet list"
          aria-label="Bullet list"
          aria-pressed={editor.isActive('bulletList')}
        >
          <List className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnCls(editor.isActive('orderedList'))}
          title="Numbered list"
          aria-label="Numbered list"
          aria-pressed={editor.isActive('orderedList')}
        >
          <ListOrdered className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>

        <span className="mx-1 h-4 w-px bg-[var(--color-border-subtle)]" />

        <button
          type="button"
          onClick={() => {
            const currentHref = editor.getAttributes('link').href as string | undefined;
            setLinkUrl(currentHref || 'https://');
            setLinkPromptOpen((prev) => !prev);
          }}
          className={btnCls(editor.isActive('link'))}
          title="Add or edit link"
          aria-label="Add or edit link"
          aria-pressed={editor.isActive('link')}
        >
          <Link2 className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
        {editor.isActive('link') && (
          <button
            type="button"
            onClick={() => editor.chain().focus().unsetLink().run()}
            className={btnCls(false)}
            title="Remove link"
            aria-label="Remove link"
          >
            <Unlink className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        )}

        <span className="mx-1 h-4 w-px bg-[var(--color-border-subtle)]" />

        <button
          type="button"
          onClick={() => toggleCallout('info')}
          className={btnCls(editor.isActive('blockquote', { callout: 'info' }))}
          title="Info callout"
          aria-label="Info callout"
        >
          <Info className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>Info</span>
        </button>
        <button
          type="button"
          onClick={() => toggleCallout('warning')}
          className={btnCls(editor.isActive('blockquote', { callout: 'warning' }))}
          title="Warning callout"
          aria-label="Warning callout"
        >
          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>Warning</span>
        </button>
      </div>

      {linkPromptOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-surface-subtle)] px-3 py-2">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://..."
            aria-label="Link URL"
            className="flex-1 rounded-[8px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-2.5 py-1 text-xs"
          />
          <button
            type="button"
            onClick={applyLink}
            disabled={Boolean(linkUrl.trim()) && !isSafeUrl(linkUrl.trim())}
            className="rounded-[8px] bg-[var(--color-action-primary)] px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => setLinkPromptOpen(false)}
            className="text-xs text-[var(--color-text-secondary)] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      <EditorContent editor={editor} />
    </div>
  );
}
