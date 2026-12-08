import { Fragment, ReactNode } from 'react';
import { EditorialImage } from './EditorialImage';

interface RichContentRendererProps {
  content: string;
  enableDropCap?: boolean;
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/src/assets/images/')
  );
}

function renderInlineFormatting(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Match links [text](url), bold **text**, or italic *text*
  const tokenRegex =
    /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <Fragment key={`t-${keyIdx++}`}>
          {text.slice(lastIndex, match.index)}
        </Fragment>
      );
    }

    if (match[2] && match[3]) {
      const linkLabel = match[2];
      const linkUrl = match[3].trim();
      if (isSafeUrl(linkUrl)) {
        nodes.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1B365D] font-medium underline decoration-[#9A6B2F]/60 underline-offset-2 hover:text-[#9A6B2F] transition-colors"
          >
            {linkLabel}
          </a>
        );
      } else {
        nodes.push(<Fragment key={`s-${keyIdx++}`}>{linkLabel}</Fragment>);
      }
    } else if (match[4]) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[#1C1917]">
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {match[5]}
        </em>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <Fragment key={`e-${keyIdx++}`}>{text.slice(lastIndex)}</Fragment>
    );
  }

  return nodes;
}

export function RichContentRenderer({
  content,
  enableDropCap = true,
}: RichContentRendererProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let firstParagraphRendered = false;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    // Image block: ![alt](src)
    const imageMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line);
    if (imageMatch) {
      const alt = imageMatch[1].trim() || 'Article illustration';
      const src = imageMatch[2].trim();
      if (isSafeUrl(src)) {
        blocks.push(
          <figure key={`img-${i}`} className="my-7">
            <EditorialImage
              src={src}
              alt={alt}
              fallbackTitle={alt}
              className="w-full aspect-[4/3] object-cover rounded-lg border border-[#E5DFD3]"
            />
            {imageMatch[1].trim() && (
              <figcaption className="mt-2 text-xs font-serif italic text-[#57534E]">
                {imageMatch[1].trim()}
              </figcaption>
            )}
          </figure>
        );
      }
      i++;
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] pt-4 pb-1 leading-snug"
        >
          {renderInlineFormatting(line.slice(4))}
        </h3>
      );
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] pt-5 pb-1 leading-tight"
        >
          {renderInlineFormatting(line.slice(3))}
        </h2>
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <blockquote
          key={`q-${i}`}
          className="my-7 py-5 px-6 border-y border-[#E5DFD3] bg-[#F2EDE4]/55 text-center"
        >
          <p className="font-serif italic text-lg sm:text-xl text-[#1B365D] leading-relaxed">
            {renderInlineFormatting(quoteLines.join(' '))}
          </p>
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const items: string[] = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))
      ) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="list-disc pl-6 space-y-2 text-[#1C1917] leading-[1.75]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="list-decimal pl-6 space-y-2 text-[#1C1917] leading-[1.75]"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Standard Paragraph (collect consecutive non-empty plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('> ') &&
      !lines[i].trim().startsWith('- ') &&
      !lines[i].trim().startsWith('* ') &&
      !/^\d+\.\s/.test(lines[i].trim()) &&
      !/^!\[([^\]]*)\]\(([^)]+)\)$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }

    const applyDropCap = enableDropCap && !firstParagraphRendered;
    firstParagraphRendered = true;

    blocks.push(
      <p
        key={`p-${i}`}
        className={`text-base sm:text-[17px] text-[#1C1917] leading-[1.78] ${
          applyDropCap
            ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:text-[#1B365D] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none'
            : ''
        }`}
      >
        {renderInlineFormatting(paraLines.join(' '))}
      </p>
    );
  }

  return <div className="space-y-5 max-w-prose">{blocks}</div>;
}
