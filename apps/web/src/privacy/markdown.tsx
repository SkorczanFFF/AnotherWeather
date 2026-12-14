/** The Markdown the policy is written in (PRIVACY.md): headings, paragraphs, "- " lists and [links](url). */

import type React from "react";

export type Block = { kind: "h1" | "h2" | "h3" | "p"; text: string } | { kind: "ul"; items: string[] };

export const parseMarkdown = (md: string): Block[] =>
  md
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((text): Block => {
      const heading = /^(#{1,3}) (.*)$/.exec(text);
      if (heading) return { kind: `h${heading[1].length}` as "h1" | "h2" | "h3", text: heading[2] };
      if (text.startsWith("- ")) return { kind: "ul", items: text.split("\n").map((line) => line.replace(/^- /, "")) };
      return { kind: "p", text: text.replace(/\n/g, " ") };
    });

const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;
const LINKS = /(\[[^\]]+\]\([^)]+\))/;

/** A paragraph that only links the file in the other language: the page has its own switch. */
export const isLanguageLink = (block: Block): boolean =>
  block.kind === "p" && LINK.test(block.text) && block.text.endsWith(".md)");

/** Text with its links. */
const Inline = ({ text }: { text: string }): React.ReactElement => (
  <>
    {text.split(LINKS).map((part, i) => {
      const link = LINK.exec(part);
      return link ? (
        <a key={i} href={link[2]}>
          {link[1]}
        </a>
      ) : (
        part
      );
    })}
  </>
);

/** One block of a policy's text. */
export const MarkdownBlock = ({ block }: { block: Block }): React.ReactElement => {
  if (block.kind === "ul")
    return (
      <ul>
        {block.items.map((item) => (
          <li key={item}>
            <Inline text={item} />
          </li>
        ))}
      </ul>
    );
  const Tag = block.kind;
  return (
    <Tag>
      <Inline text={block.text} />
    </Tag>
  );
};
