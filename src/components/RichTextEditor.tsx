import { useRef, useState } from 'react';
import {
  Bold,
  Eye,
  Heading2,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pilcrow,
  Quote,
} from 'lucide-react';
import { RichContentRenderer } from './RichContentRenderer';

interface RichTextEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  availableImages: { label: string; src: string }[];
}

export function RichTextEditor({
  value,
  onChange,
  availableImages,
}: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('https://');
  const [imagePopoverOpen, setImagePopoverOpen] = useState(false);
  const [imageCaption, setImageCaption] = useState('');
  const [imageSrc, setImageSrc] = useState(availableImages[0]?.src || '');

  const insertAtCursor = (
    prefix: string,
    suffix = '',
    placeholder = ''
  ) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${prefix}${placeholder}${suffix}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const nextValue =
      value.slice(0, start) + prefix + selected + suffix + value.slice(end);
    onChange(nextValue);

    window.requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + prefix.length + selected.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const insertBlockLine = (prefix: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}\n\n${prefix}${placeholder}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const needsLeadingNewline = start > 0 && value[start - 1] !== '\n';
    const insertion = `${needsLeadingNewline ? '\n\n' : ''}${prefix}${selected}\n`;
    const nextValue = value.slice(0, start) + insertion + value.slice(end);
    onChange(nextValue);
    window.requestAnimationFrame(() => {
      el.focus();
    });
  };

  const handleInsertLink = () => {
    const cleanUrl = linkUrl.trim();
    if (!cleanUrl || cleanUrl === 'https://') return;
    const label = linkText.trim() || cleanUrl;
    insertAtCursor(`[${label}](${cleanUrl})`);
    setLinkText('');
    setLinkUrl('https://');
    setLinkPopoverOpen(false);
  };

  const handleInsertImage = () => {
    const cleanSrc = imageSrc.trim();
    if (!cleanSrc) return;
    const caption = imageCaption.trim() || 'Christian study illustration';
    insertBlockLine(`![${caption}](${cleanSrc})`, '');
    setImageCaption('');
    setImagePopoverOpen(false);
  };

  return (
    <div className="border border-[#E5DFD3] rounded-xl bg-[#FAF8F4] overflow-hidden">
      {/* Editor Toolbar */}
      <div className="px-3 py-2.5 bg-[#F2EDE4]/80 border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => insertBlockLine('## ', 'Section Heading')}
            title="Insert Heading"
            aria-label="Insert Heading"
            className="p-2 rounded-lg text-[#1C1917] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertBlockLine('', 'New paragraph...')}
            title="Insert Paragraph"
            aria-label="Insert Paragraph"
            className="p-2 rounded-lg text-[#1C1917] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Pilcrow className="w-4 h-4" />
          </button>
          <span className="w-px h-5 bg-[#E5DFD3] mx-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => insertAtCursor('**', '**', 'bold text')}
            title="Bold"
            aria-label="Bold"
            className="p-2 rounded-lg text-[#1C1917] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertAtCursor('*', '*', 'italic text')}
            title="Italic"
            aria-label="Italic"
            className="p-2 rounded-lg text-[#1C1917] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Italic className="w-4 h-4" />
          </button>
          <span className="w-px h-5 bg-[#E5DFD3] mx-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => insertBlockLine('- ', 'List item')}
            title="Bullet List"
            aria-label="Bullet List"
            className="p-2 rounded-lg text-[#1C1917] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => insertBlockLine('1. ', 'Numbered point')}
            title="Numbered List"
            aria-label="Numbered List"
            className="p-2 rounded-lg text-[#1C1917] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              insertBlockLine('> ', 'Scripture or reflection quote')
            }
            title="Quotation"
            aria-label="Insert Quotation"
            className="p-2 rounded-lg text-[#1C1917] hover:bg-[#FFFFFF] transition-colors cursor-pointer"
          >
            <Quote className="w-4 h-4" />
          </button>
          <span className="w-px h-5 bg-[#E5DFD3] mx-1" aria-hidden="true" />
          <button
            type="button"
            onClick={() => {
              setImagePopoverOpen(false);
              setLinkPopoverOpen((prev) => !prev);
            }}
            title="Insert Link"
            aria-label="Insert Link"
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              linkPopoverOpen
                ? 'bg-[#1B365D] text-[#FAF8F4]'
                : 'text-[#1C1917] hover:bg-[#FFFFFF]'
            }`}
          >
            <Link2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setLinkPopoverOpen(false);
              setImagePopoverOpen((prev) => !prev);
            }}
            title="Insert Image"
            aria-label="Insert Image"
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              imagePopoverOpen
                ? 'bg-[#1B365D] text-[#FAF8F4]'
                : 'text-[#1C1917] hover:bg-[#FFFFFF]'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Write / Preview Mode Toggle */}
        <div className="flex items-center gap-1 bg-[#FFFFFF] border border-[#E5DFD3] rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => setMode('write')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'write'
                ? 'bg-[#1B365D] text-[#FAF8F4]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setMode('preview')}
            className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'preview'
                ? 'bg-[#1B365D] text-[#FAF8F4]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Inline Link Insertion Panel */}
      {linkPopoverOpen && (
        <div className="p-4 bg-[#FFFFFF] border-b border-[#E5DFD3] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4 space-y-1">
            <label className="block text-xs font-medium text-[#1C1917]">
              Link Text
            </label>
            <input
              type="text"
              value={linkText}
              onChange={(e) => setLinkText(e.target.value)}
              placeholder="Read Psalm 23"
              className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
            />
          </div>
          <div className="sm:col-span-5 space-y-1">
            <label className="block text-xs font-medium text-[#1C1917]">
              Destination URL
            </label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.org"
              className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
            />
          </div>
          <div className="sm:col-span-3 flex gap-2">
            <button
              type="button"
              onClick={handleInsertLink}
              className="flex-1 px-3 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
            >
              Insert
            </button>
            <button
              type="button"
              onClick={() => setLinkPopoverOpen(false)}
              className="px-2.5 py-2 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Inline Image Insertion Panel */}
      {imagePopoverOpen && (
        <div className="p-4 bg-[#FFFFFF] border-b border-[#E5DFD3] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5 space-y-1">
            <label className="block text-xs font-medium text-[#1C1917]">
              Select Platform Image or URL
            </label>
            <select
              value={imageSrc}
              onChange={(e) => setImageSrc(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
            >
              {availableImages.map((img) => (
                <option key={img.src} value={img.src}>
                  {img.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-4 space-y-1">
            <label className="block text-xs font-medium text-[#1C1917]">
              Caption / Alt Description
            </label>
            <input
              type="text"
              value={imageCaption}
              onChange={(e) => setImageCaption(e.target.value)}
              placeholder="e.g. Open Bible in morning light"
              className="w-full px-3 py-2 text-xs bg-[#FAF8F4] border border-[#E5DFD3] rounded-lg text-[#1C1917]"
            />
          </div>
          <div className="sm:col-span-3 flex gap-2">
            <button
              type="button"
              onClick={handleInsertImage}
              className="flex-1 px-3 py-2 text-xs font-semibold bg-[#1B365D] text-[#FAF8F4] rounded-lg hover:bg-[#122643] cursor-pointer"
            >
              Add Image
            </button>
            <button
              type="button"
              onClick={() => setImagePopoverOpen(false)}
              className="px-2.5 py-2 text-xs text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Editor Body or Live Preview */}
      {mode === 'write' ? (
        <textarea
          ref={textareaRef}
          rows={12}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Write your Christian article, devotional, or study outline here. Use the toolbar above for headings, bold/italic emphasis, lists, links, quotations, and images."
          className="w-full p-4 sm:p-5 text-sm sm:text-base bg-[#FFFFFF] text-[#1C1917] leading-relaxed placeholder:text-[#57534E]/60 focus:outline-none min-h-[280px]"
        />
      ) : (
        <div className="p-5 sm:p-7 bg-[#FFFFFF] min-h-[280px]">
          {value.trim() ? (
            <RichContentRenderer content={value} />
          ) : (
            <p className="text-sm text-[#57534E] italic">
              Nothing written yet. Switch back to Write mode to begin composing your article.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
