import { parseDocument } from "htmlparser2";
import { createElement, type ReactNode } from "react";
import { storefrontHref, webUrl } from "@/lib/storefront-content";

type HtmlNode = ReturnType<typeof parseDocument>["children"][number];

const allowedTags = new Set([
  "abbr", "b", "blockquote", "br", "caption", "code", "dd", "del", "div", "dl", "dt", "em",
  "figcaption", "figure", "h2", "h3", "h4", "h5", "h6", "hr", "i", "kbd", "li", "mark",
  "ol", "p", "pre", "s", "small", "span", "strong", "sub", "sup", "table", "tbody", "td",
  "tfoot", "th", "thead", "tr", "u", "ul",
]);
const discardedTags = new Set(["iframe", "math", "noscript", "object", "svg", "template"]);

export function CmsContent({ html, base }: { html: string; base?: string }) {
  return <div className="cms-prose">{parseDocument(html).children.map(renderNode)}</div>;

  function renderNode(node: HtmlNode, index: number): ReactNode {
    if (node.type === "text") return node.data;
    if (node.type !== "tag" || discardedTags.has(node.name)) return null;

    const { name, attribs } = node;
    const id = attribs.id;
    if (name === "img") {
      const src = webUrl(attribs.src, base);
      // CMS image hosts are managed by the shop.
      return src ? createElement("img", { key: index, id, src: src.href, alt: attribs.alt ?? "", loading: "lazy" }) : null;
    }

    const children = node.children.map(renderNode);
    if (name === "a") {
      const href = storefrontHref(attribs.href ?? "", base);
      return <a key={index} id={id} href={href}>{children}</a>;
    }

    const tag = name === "h1" ? "h2" : name;
    if (!allowedTags.has(tag)) return <span key={index}>{children}</span>;
    if (tag === "br" || tag === "hr") return createElement(tag, { key: index, id });
    const dir = ["rtl", "ltr", "auto"].includes(attribs.dir) ? attribs.dir : undefined;
    const span = (value: string) => /^[1-9]\d?$/.test(value) ? Number(value) : undefined;
    const cells = tag === "td" || tag === "th"
      ? { colSpan: span(attribs.colspan), rowSpan: span(attribs.rowspan) }
      : {};
    return createElement(tag, { key: index, id, dir, ...cells }, children);
  }
}
