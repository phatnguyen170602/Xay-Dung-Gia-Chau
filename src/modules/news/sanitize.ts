const DANGEROUS_BLOCKS =
  /<\s*(script|iframe|object|embed|style|form|input|button|textarea|select|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const DANGEROUS_SELF_CLOSING =
  /<\s*(script|iframe|object|embed|style|form|input|meta|link|base)[^>]*\/?\s*>/gi;
const EVENT_HANDLERS = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const JS_PROTOCOLS = /(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript|data):[^"]*"|'\s*(?:javascript|vbscript|data):[^']*')/gi;

/**
 * Sanitizes rich-text HTML before saving to PostgreSQL and before rendering
 * with dangerouslySetInnerHTML, stripping executable tags, event handlers,
 * and unsafe URI protocols.
 */
export function sanitizeRichHtml(input: string): string {
  if (!input) return "";
  return input
    .replace(DANGEROUS_BLOCKS, "")
    .replace(DANGEROUS_SELF_CLOSING, "")
    .replace(EVENT_HANDLERS, "")
    .replace(JS_PROTOCOLS, '$1="#"')
    .trim();
}
