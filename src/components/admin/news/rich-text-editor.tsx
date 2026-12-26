"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Image as ImageIcon,
  Code2,
} from "lucide-react";
import { sanitizeRichHtml } from "@/modules/news/sanitize";
import {
  MediaPickerModal,
  type MediaAssetItem,
} from "@/components/admin/media/media-picker-modal";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!sourceMode && editorRef.current) {
      if (editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || "";
      }
    }
  }, [value, sourceMode]);

  function emitCleanHtml() {
    if (!editorRef.current) return;
    onChange(sanitizeRichHtml(editorRef.current.innerHTML));
  }

  function exec(command: string, arg?: string) {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emitCleanHtml();
  }

  function handleInsertLink() {
    if (sourceMode) return;
    const url = window.prompt("Nhập URL liên kết (https://...):");
    if (url && /^https?:\/\//i.test(url.trim())) {
      exec("createLink", url.trim());
    }
  }

  function handleMediaSelected(selected: MediaAssetItem[]) {
    if (selected[0] && !sourceMode) {
      const asset = selected[0];
      editorRef.current?.focus();
      document.execCommand(
        "insertHTML",
        false,
        `<img src="${asset.publicUrl}" alt="${(asset.altText || asset.originalName).replace(/"/g, "&quot;")}" />`
      );
      emitCleanHtml();
    }
    setPickerOpen(false);
  }

  const formatButtons: Array<{
    icon: typeof Bold;
    label: string;
    action: "bold" | "italic" | "h2" | "h3" | "ul" | "ol" | "quote" | "link" | "image";
  }> = [
    { icon: Bold, label: "In đậm", action: "bold" },
    { icon: Italic, label: "In nghiêng", action: "italic" },
    { icon: Heading2, label: "Tiêu đề H2", action: "h2" },
    { icon: Heading3, label: "Tiêu đề H3", action: "h3" },
    { icon: List, label: "Danh sách", action: "ul" },
    { icon: ListOrdered, label: "Danh sách số", action: "ol" },
    { icon: Quote, label: "Trích dẫn", action: "quote" },
    { icon: Link2, label: "Chèn liên kết", action: "link" },
    { icon: ImageIcon, label: "Chèn ảnh từ Media", action: "image" },
  ];

  function handleToolbarClick(
    action: (typeof formatButtons)[number]["action"]
  ) {
    if (action === "bold") exec("bold");
    else if (action === "italic") exec("italic");
    else if (action === "h2") exec("formatBlock", "H2");
    else if (action === "h3") exec("formatBlock", "H3");
    else if (action === "ul") exec("insertUnorderedList");
    else if (action === "ol") exec("insertOrderedList");
    else if (action === "quote") exec("formatBlock", "BLOCKQUOTE");
    else if (action === "link") handleInsertLink();
    else if (action === "image") setPickerOpen(true);
  }

  return (
    <div className="overflow-hidden rounded-md border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-1 border-b border-border bg-card px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-1">
          {formatButtons.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                type="button"
                disabled={sourceMode}
                onClick={() => handleToolbarClick(btn.action)}
                title={btn.label}
                aria-label={btn.label}
                className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground disabled:opacity-40"
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSourceMode((prev) => !prev)}
          className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
            sourceMode
              ? "bg-foreground text-background"
              : "text-muted-foreground hover:bg-surface hover:text-foreground"
          }`}
        >
          <Code2 className="h-3.5 w-3.5" />
          <span>{sourceMode ? "Trình soạn thảo" : "HTML"}</span>
        </button>
      </div>

      {sourceMode ? (
        <textarea
          rows={12}
          value={value}
          onChange={(e) => onChange(sanitizeRichHtml(e.target.value))}
          placeholder={placeholder}
          className="w-full bg-surface p-3.5 font-mono text-xs text-foreground focus:outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitCleanHtml}
          onBlur={emitCleanHtml}
          data-placeholder={placeholder}
          className="prose prose-sm dark:prose-invert min-h-64 max-w-none bg-surface p-4 text-sm text-foreground focus:outline-none [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-xl [&_h3]:mt-3 [&_h3]:font-serif [&_h3]:text-lg [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_img]:my-3 [&_img]:max-h-72 [&_img]:rounded [&_a]:text-accent [&_a]:underline"
        />
      )}

      <MediaPickerModal
        open={pickerOpen}
        mode="single"
        title="Chèn ảnh vào bài viết"
        onClose={() => setPickerOpen(false)}
        onSelect={handleMediaSelected}
      />
    </div>
  );
}
