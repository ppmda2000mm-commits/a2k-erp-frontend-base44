import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Italic,
  List,
  ListOrdered,
  Underline,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/utils";

type CommandKey =
  | "bold"
  | "italic"
  | "underline"
  | "insertUnorderedList"
  | "insertOrderedList"
  | "justifyLeft"
  | "justifyCenter"
  | "justifyRight";

const TOOLBAR_ITEMS: {
  command: CommandKey;
  label: string;
  icon: typeof Bold;
}[] = [
  { command: "bold", label: "Bold", icon: Bold },
  { command: "italic", label: "Italic", icon: Italic },
  { command: "underline", label: "Underline", icon: Underline },
  { command: "insertUnorderedList", label: "Bulleted list", icon: List },
  { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
  { command: "justifyLeft", label: "Align left", icon: AlignLeft },
  { command: "justifyCenter", label: "Align center", icon: AlignCenter },
  { command: "justifyRight", label: "Align right", icon: AlignRight },
];

type RichTextEditorProps = {
  id: string;
  label: string;
  value: string;
  onChange: (html: string) => void;
};

/** Compact contentEditable rich-text editor used for supplier Remarks. */
export function RichTextEditor({ id, label, value, onChange }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [activeCommands, setActiveCommands] = useState<Partial<Record<CommandKey, boolean>>>({});

  // Keep the DOM in sync when the editor mounts (e.g. after a tab switch) or value changes externally.
  useEffect(() => {
    const editor = editorRef.current;
    if (editor && editor.innerHTML !== value) editor.innerHTML = value;
  }, [value]);

  const refreshActiveCommands = () => {
    const next: Partial<Record<CommandKey, boolean>> = {};
    for (const item of TOOLBAR_ITEMS) {
      try {
        next[item.command] = document.queryCommandState(item.command);
      } catch {
        next[item.command] = false;
      }
    }
    setActiveCommands(next);
  };

  const runCommand = (command: CommandKey) => {
    editorRef.current?.focus();
    document.execCommand(command, false);
    onChange(editorRef.current?.innerHTML ?? "");
    refreshActiveCommands();
  };

  return (
    <div className="border-border bg-card overflow-hidden rounded-[6px] border shadow-sm">
      <div
        role="toolbar"
        aria-label={`${label} formatting`}
        aria-controls={id}
        className="border-border bg-section-header/70 flex flex-wrap items-center gap-0.5 border-b px-2 py-1.5"
      >
        {TOOLBAR_ITEMS.map((item, index) => {
          const Icon = item.icon;
          const active = activeCommands[item.command] === true;
          return (
            <span key={item.command} className="inline-flex items-center">
              {(index === 3 || index === 5) && (
                <span className="bg-border mx-1 h-4 w-px" aria-hidden="true" />
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn(
                  "size-7",
                  active && "bg-primary/15 text-primary",
                )}
                aria-label={item.label}
                aria-pressed={active}
                title={item.label}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => runCommand(item.command)}
              >
                <Icon className="size-3.5" />
              </Button>
            </span>
          );
        })}
      </div>
      <div
        id={id}
        ref={editorRef}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable
        suppressContentEditableWarning
        onInput={(event) => {
          onChange(event.currentTarget.innerHTML);
          refreshActiveCommands();
        }}
        onKeyUp={refreshActiveCommands}
        onMouseUp={refreshActiveCommands}
        className="theme-3-focus text-foreground min-h-[280px] w-full px-3.5 py-3 text-sm leading-relaxed outline-none [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  );
}
