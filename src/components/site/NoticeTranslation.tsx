import { useState, type ReactNode } from "react";
import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  LANGUAGE_OPTIONS,
  noticeDisplay,
  type DemoNotice,
  type NoticeLanguage,
} from "@/lib/registry-demo";

type Display = ReturnType<typeof noticeDisplay>;

export function NoticeTranslation({
  notice,
  language,
  children,
}: {
  notice: DemoNotice;
  language: NoticeLanguage;
  children: (display: Display, control: ReactNode) => ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const selected = noticeDisplay(notice, language);
  const showOriginal = selected.translated && (hovered || pinned);
  const display = showOriginal ? noticeDisplay(notice, "original") : selected;
  const control = selected.translated ? (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-1.5 text-xs text-muted-foreground"
          aria-label={`Translate — ${showOriginal ? `show ${LANGUAGE_OPTIONS[language]}` : `view original ${LANGUAGE_OPTIONS[notice.originalLanguage]} text`}`}
          aria-pressed={pinned}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") setHovered(true);
          }}
          onPointerLeave={() => setHovered(false)}
          onClick={() => {
            setPinned((value) => !value);
            setHovered(false);
          }}
        >
          <Languages />
          <span>Translate</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {showOriginal
          ? `Show ${LANGUAGE_OPTIONS[language]}`
          : `Show the original ${LANGUAGE_OPTIONS[notice.originalLanguage]} text`}
      </TooltipContent>
    </Tooltip>
  ) : null;
  return children(display, control);
}
