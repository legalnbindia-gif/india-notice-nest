import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import {
  NOTICE_PREVIEW_CHARS,
  noticePreviewText,
  noticeTextTruncated,
} from "@/lib/notice-preview";

/**
 * Shows notice text up to 400 characters by default and reveals the rest with
 * a Read more control. Printing always expands so printed notices stay complete.
 */
export function ReadMoreText({
  text,
  className,
  initiallyExpanded = false,
  maxChars = NOTICE_PREVIEW_CHARS,
}: {
  text: string;
  className?: string;
  initiallyExpanded?: boolean;
  maxChars?: number;
}) {
  const [expanded, setExpanded] = useState(initiallyExpanded);

  useEffect(() => {
    setExpanded(initiallyExpanded);
  }, [text, initiallyExpanded]);

  useEffect(() => {
    const expandForPrint = () => {
      flushSync(() => setExpanded(true));
    };
    window.addEventListener("beforeprint", expandForPrint);
    return () => window.removeEventListener("beforeprint", expandForPrint);
  }, []);

  const canExpand = noticeTextTruncated(text, maxChars);
  const shown = expanded || !canExpand ? text : noticePreviewText(text, maxChars);

  return (
    <>
      <p className={className}>{shown}</p>
      {canExpand && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="no-print mt-3 rounded-sm"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Show less" : "Read more"}
        </Button>
      )}
    </>
  );
}
