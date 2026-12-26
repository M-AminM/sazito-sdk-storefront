import { Skeleton } from "@/components/ui/skeleton";
import { BlogHeading } from "./blog-heading";

export default function BlogLoading() {
  return <div className="blog-index">
    <BlogHeading />
    <p className="sr-only" role="status">در حال بارگیری نوشته‌های وبلاگ…</p>
    <div className="blog-post-card" aria-hidden="true">
      <div className="blog-post-body blog-post-loading">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-6 w-3/5" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-24" />
      </div>
    </div>
  </div>;
}
