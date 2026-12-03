/** Blog posts come from the admin public API (see docs/PUBLIC_API_INTEGRATION.md). */

/** Posts per list page. The admin API allows up to 50. */
export const BLOG_PAGE_SIZE = 12;

/** Highest list page number the site will ask for. */
export const BLOG_MAX_PAGE = 100;

/** One cache tag for every blog answer (lists, posts, sitemap). */
export const BLOG_CACHE_TAG = "blog";

/** Video and poster size served to phones and desktops (Cloudinary URL transform). */
export const BLOG_VIDEO_TRANSFORM = "q_auto,vc_auto,w_1280,c_limit";
export const BLOG_POSTER_TRANSFORM = "so_0,q_auto,w_1280,c_limit";
