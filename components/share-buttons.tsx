"use client";

import { Button } from "./ui/button";

type Props = { title: string; url: string };

export function ShareButtons({ title, url }: Props) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild variant="outline">
        <a
          href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`}
          target="_blank"
          rel="noreferrer"
        >
          Deel op LinkedIn
        </a>
      </Button>
      <Button asChild variant="outline">
        <a
          href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noreferrer"
        >
          Deel op X
        </a>
      </Button>
    </div>
  );
}
