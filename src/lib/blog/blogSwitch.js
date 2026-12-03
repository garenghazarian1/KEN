const BLOG_POST_RE = /^\/blog\/[^/]+$/;

/**
 * Where the language button goes. `pathname` has no /en or /ar prefix.
 * A guide that is not written in the other language would be a 404 there,
 * so the button opens that language's guide list instead. `hasTarget` is
 * true when the page lists the other language (its hreflang link).
 */
export function languageSwitchPath(pathname, hasTarget) {
  return BLOG_POST_RE.test(pathname) && !hasTarget ? "/blog" : pathname;
}
