"use client";

import React, { useMemo } from "react";
import katex from "katex";

interface MathTextProps {
  text: string;
  className?: string;
}

function renderTexSegment(tex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(tex, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } catch {
    return tex;
  }
}

export function MathText({ text, className = "" }: MathTextProps) {
  const html = useMemo(() => {
    if (!text) return "";

    // Escape HTML entities outside math blocks first, then substitute $$...$$ and $...$
    const tokens: Array<{ type: "text" | "inline" | "display"; content: string }> = [];
    let i = 0;

    while (i < text.length) {
      if (text[i] === "$" && text[i + 1] === "$") {
        const end = text.indexOf("$$", i + 2);
        if (end !== -1) {
          tokens.push({ type: "display", content: text.slice(i + 2, end) });
          i = end + 2;
          continue;
        }
      }
      if (text[i] === "$") {
        const end = text.indexOf("$", i + 1);
        if (end !== -1 && !text.slice(i + 1, end).includes("\n")) {
          tokens.push({ type: "inline", content: text.slice(i + 1, end) });
          i = end + 1;
          continue;
        }
      }
      // Consume plain text until next $
      const nextDollar = text.indexOf("$", i + 1);
      if (nextDollar === -1) {
        tokens.push({ type: "text", content: text.slice(i) });
        break;
      } else {
        tokens.push({ type: "text", content: text.slice(i, nextDollar) });
        i = nextDollar;
      }
    }

    return tokens
      .map((tok) => {
        if (tok.type === "display") {
          return renderTexSegment(tok.content, true);
        }
        if (tok.type === "inline") {
          return renderTexSegment(tok.content, false);
        }
        // Simple bold **text** and newlines in plain text
        const escaped = tok.content
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
          .replace(/\n/g, "<br />");
        return escaped;
      })
      .join("");
  }, [text]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
