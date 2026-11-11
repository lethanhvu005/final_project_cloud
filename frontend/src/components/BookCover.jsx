import { useEffect, useState } from "react";
import {
  buildGeneratedCover,
  COVER_PRESETS,
  resolveBookCoverUrl,
} from "../services/covers";

export { buildGeneratedCover, COVER_PRESETS, resolveBookCoverUrl };

export default function BookCover({
  book = {},
  index = 0,
  size = "md",
  className = "",
}) {
  const primarySrc = resolveBookCoverUrl(book, index);
  const fallbackSrc = buildGeneratedCover({
    title: book.title || book.book_title,
    author: book.author,
    category: book.category || book.book_category,
    index: book.id ?? index,
  });
  const [failedUrl, setFailedUrl] = useState(null);

  useEffect(() => {
    setFailedUrl(null);
  }, [primarySrc]);

  const src = failedUrl === primarySrc ? fallbackSrc : primarySrc;
  const title = book.title || book.book_title || "Sách";

  return (
    <span className={`book-cover-frame size-${size} ${className}`.trim()}>
      <img
        src={src}
        alt={`Bìa sách ${title}`}
        loading="lazy"
        onError={() => {
          if (failedUrl !== primarySrc) setFailedUrl(primarySrc);
        }}
      />
    </span>
  );
}
