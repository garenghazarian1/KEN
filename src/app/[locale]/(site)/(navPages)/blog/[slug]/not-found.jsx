import BlogNotFound from "@/components/blog/BlogNotFound";

/** A guide that is gone, or not written in this language. The proxy sends HTTP 404 first. */
export default function BlogPostNotFound() {
  return <BlogNotFound />;
}
