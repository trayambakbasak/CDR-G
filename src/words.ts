// How words typed by an editor become part of a page. The site and the edit page share these.
/** Words from a file, safe on a page. [words](address) makes a link and *words* are set in italics. */
export const safe = (t: string) => t.replace(/&(?!#?\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/(?<![\w*])\*(?!\s)([^*]+?)(?<!\s)\*(?![\w*])/g, "<i>$1</i>");
export const say = (t: string) => safe(t).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, b) => `<a href="${web(b)}">${a}</a>`);
/** An address as people paste it: with or without https, or a bare DOI. */
export const web = (u: string) => { u = u.trim().replace(/^<(.*)>$/, "$1"); return /^(https?:|mailto:|[\w-]+\.html)/i.test(u) ? u : /^(doi:\s*)?10\.\d{4,}\//i.test(u) ? "https://doi.org/" + u.replace(/^doi:\s*/i, "") : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(u) ? "https://" + u : /^[^\s@]+@[^\s@]+$/.test(u) ? "mailto:" + u : ""; };
/** The DOI inside a link or a text. */
export const doiOf = (t: string) => t.match(/10\.\d{4,}\/[^\s"<>?#]+/)?.[0].replace(/[.,;)]+$/, "").toLowerCase() ?? "";
/** A name without its title. */
export const title = (n: string) => n.replace(/^(Dr|Prof|Professor|Mr|Ms|Mrs)\.?\s+/i, "").trim();
export const slug = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
