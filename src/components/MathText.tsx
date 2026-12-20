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

    const normalizedText = text
      .replace(/\\\((.+?)\\\)/gs, (_, inner) => `$${inner}$`)
      .replace(/\\\[(.+?)\\\]/gs, (_, inner) => `$$${inner}$$`);

    // Escape HTML entities outside math blocks first, then substitute $$...$$ and $...$
    const tokens: Array<{ type: "text" | "inline" | "display"; content: string }> = [];
    let i = 0;

    while (i < normalizedText.length) {
      if (normalizedText[i] === "$" && normalizedText[i + 1] === "$") {
        const end = normalizedText.indexOf("$$", i + 2);
        if (end !== -1) {
          tokens.push({ type: "display", content: normalizedText.slice(i + 2, end) });
          i = end + 2;
          continue;
        }
      }
      if (normalizedText[i] === "$") {
        const end = normalizedText.indexOf("$", i + 1);
        if (end !== -1 && !normalizedText.slice(i + 1, end).includes("\n")) {
          tokens.push({ type: "inline", content: normalizedText.slice(i + 1, end) });
          i = end + 1;
          continue;
        }
      }
      // Consume plain text until next $
      const nextDollar = normalizedText.indexOf("$", i + 1);
      if (nextDollar === -1) {
        tokens.push({ type: "text", content: normalizedText.slice(i) });
        break;
      } else {
        tokens.push({ type: "text", content: normalizedText.slice(i, nextDollar) });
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
