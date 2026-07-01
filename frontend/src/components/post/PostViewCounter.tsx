"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import { incrementPostViews } from "@/lib/api/views";

interface PostViewCounterProps {
  slug: string;
}

export function PostViewCounter({ slug }: PostViewCounterProps) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    incrementPostViews(slug)
      .then((data) => {
        if (active) setCount(data.viewCount);
      })
      .catch(() => {
        if (active) setCount(null);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (count === null) return null;

  return (
    <span className="flex items-center gap-1 text-sm text-muted-foreground">
      <Eye className="h-3.5 w-3.5" />
      {count} 次阅读
    </span>
  );
}
