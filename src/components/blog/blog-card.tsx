import React from 'react';
import Image from 'next/image';
type BlogCardProps = {
  title: string;
  excerpt: string;
  image: string;
  category: string;
  date: string;
  readTime: string;
  author: {
    name: string;
    avatar: string;
  };
  slug: string;
};

export default function BlogCard({
  title,
  excerpt,
  image,
  category,
  date,
  readTime,
  author,
  slug,
}: BlogCardProps) {
  return (
    <div className="rounded-lg border p-4 shadow-sm transition hover:shadow-md">
      <div className="relative mb-4 h-48 w-full overflow-hidden rounded">
        <Image src={image} alt={title} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
      </div>
      <span className="text-sm font-medium text-accent">{category}</span>
      <h3 className="mt-2 text-xl font-semibold text-heading">{title}</h3>
      {/* <p className="mt-1 text-sm text-body">{excerpt}</p> */}
      <div
        className="text-sm text-body mt-1"
        dangerouslySetInnerHTML={{ __html: excerpt }}
      />
      <div className="mt-4 flex items-center">
        <div className="relative mr-2 h-8 w-8 overflow-hidden rounded-full">
          <Image
            src={author.avatar}
            alt={author.name}
            fill
            className="object-cover"
            sizes="32px"
          />
        </div>
        <div className="text-xs text-body">
          {author.name} · {date} · {readTime}
        </div>
      </div>
    </div>
  );
}
