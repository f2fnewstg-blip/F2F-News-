"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Youtube from "@tiptap/extension-youtube";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Heading2,
  Heading3,
  Heading4,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Video,
  Pilcrow,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/fetcher";
import { cn } from "@/lib/utils";
import { btnPrimary, btnSecondary, btnSm, inputCls } from "./ui";

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
};

type Prompt = { kind: "link" | "youtube" | "image"; value: string } | null;

function ToolButton({
  label,
  onClick,
  active,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()} // keep editor selection
      onClick={onClick}
      className={cn(
        "rounded-md p-1.5 text-slate-600 hover:bg-slate-200 disabled:opacity-40",
        active && "bg-[#071B55] text-white hover:bg-[#071B55]",
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-slate-300" aria-hidden />;
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = useState<Prompt>(null);
  const [uploading, setUploading] = useState(false);

  // Re-render only when the toolbar-relevant state changes.
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      h4: e.isActive("heading", { level: 4 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  async function uploadImage(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("folder", "articles");
      const media = await api<{ url: string; filename: string }>("/api/admin/upload", { method: "POST", body });
      editor.chain().focus().setImage({ src: media.url, alt: media.filename.replace(/\.[^.]+$/, "") }).run();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function openPrompt(kind: NonNullable<Prompt>["kind"]) {
    setPrompt({ kind, value: kind === "link" ? ((editor.getAttributes("link").href as string) ?? "") : "" });
  }

  function applyPrompt() {
    if (!prompt) return;
    const value = prompt.value.trim();
    if (prompt.kind === "link") {
      if (!value) editor.chain().focus().unsetLink().run();
      else if (/^(https?:\/\/|mailto:|tel:|\/)/i.test(value)) {
        editor.chain().focus().extendMarkRange("link").setLink({ href: value }).run();
      } else return void toast.error("Link must start with http(s)://, mailto:, tel: or /");
    } else if (prompt.kind === "youtube") {
      if (!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(value)) {
        return void toast.error("Enter a valid YouTube URL");
      }
      editor.chain().focus().setYoutubeVideo({ src: value }).run();
    } else if (/^(https?:\/\/|\/)/i.test(value)) {
      editor.chain().focus().setImage({ src: value }).run();
    } else return void toast.error("Image URL must start with http(s):// or /");
    setPrompt(null);
  }

  return (
    <div className="border-b border-slate-200 bg-slate-50">
      <div className="flex flex-wrap items-center gap-0.5 p-2">
        <ToolButton label="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!state.canUndo}>
          <Undo2 className="size-4" />
        </ToolButton>
        <ToolButton label="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!state.canRedo}>
          <Redo2 className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton label="Paragraph" onClick={() => editor.chain().focus().setParagraph().run()}>
          <Pilcrow className="size-4" />
        </ToolButton>
        <ToolButton label="Heading 2" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
          <Heading2 className="size-4" />
        </ToolButton>
        <ToolButton label="Heading 3" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
          <Heading3 className="size-4" />
        </ToolButton>
        <ToolButton label="Heading 4" active={state.h4} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>
          <Heading4 className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton label="Bold" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold className="size-4" />
        </ToolButton>
        <ToolButton label="Italic" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic className="size-4" />
        </ToolButton>
        <ToolButton label="Underline" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <UnderlineIcon className="size-4" />
        </ToolButton>
        <ToolButton label="Strikethrough" active={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <Strikethrough className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton label="Bulleted list" active={state.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List className="size-4" />
        </ToolButton>
        <ToolButton label="Numbered list" active={state.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <ListOrdered className="size-4" />
        </ToolButton>
        <ToolButton label="Blockquote" active={state.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
          <Quote className="size-4" />
        </ToolButton>
        <ToolButton label="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
          <Minus className="size-4" />
        </ToolButton>
        <Divider />
        <ToolButton label="Add / edit link" active={state.link} onClick={() => openPrompt("link")}>
          <Link2 className="size-4" />
        </ToolButton>
        <ToolButton label="Remove link" disabled={!state.link} onClick={() => editor.chain().focus().unsetLink().run()}>
          <Link2Off className="size-4" />
        </ToolButton>
        <ToolButton label="Upload image" disabled={uploading} onClick={() => fileInput.current?.click()}>
          <ImagePlus className={cn("size-4", uploading && "animate-pulse")} />
        </ToolButton>
        <ToolButton label="Image from URL" onClick={() => openPrompt("image")}>
          <span className="text-[10px] font-bold leading-none">URL</span>
        </ToolButton>
        <ToolButton label="Embed YouTube video" onClick={() => openPrompt("youtube")}>
          <Video className="size-4" />
        </ToolButton>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])}
        />
      </div>

      {prompt && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white p-2">
          <input
            autoFocus
            value={prompt.value}
            onChange={(e) => setPrompt({ ...prompt, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyPrompt();
              }
              if (e.key === "Escape") setPrompt(null);
            }}
            placeholder={
              prompt.kind === "link"
                ? "https://example.com (empty removes link)"
                : prompt.kind === "youtube"
                  ? "https://www.youtube.com/watch?v=…"
                  : "https://… or /uploads/…"
            }
            className={cn(inputCls, "min-w-60 flex-1")}
          />
          <button type="button" onClick={applyPrompt} className={`${btnPrimary} ${btnSm}`}>
            Apply
          </button>
          <button type="button" onClick={() => setPrompt(null)} className={`${btnSecondary} ${btnSm}`}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

export function RichTextEditor({ value, onChange, placeholder = "Start writing…", minHeight = 360 }: Props) {
  const editor = useEditor({
    immediatelyRender: false, // avoid SSR hydration mismatch
    content: value,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: false }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } }),
      Image.configure({ HTMLAttributes: { loading: "lazy" } }),
      Youtube.configure({ nocookie: false, controls: true, width: 640, height: 360 }),
      Placeholder.configure({ placeholder }),
    ],
    editorProps: { attributes: { class: "outline-none" } },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });

  if (!editor) {
    return <div className="animate-pulse rounded-lg border border-slate-300 bg-slate-50" style={{ height: minHeight + 48 }} />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-[#071B55] focus-within:ring-2 focus-within:ring-[#071B55]/15">
      <Toolbar editor={editor} />
      <div className="rte-content" style={{ ["--rte-min" as string]: `${minHeight}px` }}>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
