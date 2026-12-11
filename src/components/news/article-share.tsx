"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { FacebookIcon, WhatsappIcon, XIcon } from "@/components/ui/social-icons";

type ArticleShareProps = {
  url: string;
  title: string;
  className?: string;
};

const itemClass =
  "inline-flex size-9 items-center justify-center rounded-full text-white transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2";

export function ArticleShare({ url, title, className }: ArticleShareProps) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(title);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="mr-1 text-sm font-semibold text-navy">Share</span>
      <a
        href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
        className={cn(itemClass, "bg-[#25D366]")}
      >
        <WhatsappIcon className="size-4.5" />
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
        className={cn(itemClass, "bg-[#1877F2]")}
      >
        <FacebookIcon className="size-4.5" />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
        className={cn(itemClass, "bg-black")}
      >
        <XIcon className="size-4" />
      </a>
      <button
        type="button"
        onClick={copyLink}
        aria-label={copied ? "Link copied" : "Copy link"}
        className={cn(itemClass, "bg-navy")}
      >
        {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
      </button>
    </div>
  );
}
