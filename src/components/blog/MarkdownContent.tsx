import { Children, isValidElement, type ReactElement, type ComponentProps } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

interface MarkdownContentProps {
  content: string;
}

export const MarkdownContent = ({ content }: MarkdownContentProps) => {
  return (
    <div className="prose prose-lg max-w-none prose-headings:font-serif prose-headings:font-bold prose-h2:text-3xl md:prose-h2:text-4xl prose-h2:mt-12 prose-h2:mb-5 prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-p:leading-relaxed prose-p:text-foreground prose-li:text-foreground prose-strong:text-foreground prose-a:text-accent-deep prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-4 prose-blockquote:border-accent prose-blockquote:bg-secondary prose-blockquote:py-1 prose-blockquote:px-6 prose-blockquote:not-italic prose-blockquote:font-serif prose-blockquote:text-foreground prose-img:rounded-md prose-hr:my-12 prose-hr:border-border">
      <ReactMarkdown
        components={{
          p({ children }) {
            // A paragraph containing just photos becomes a wide still or a comparison.
            const parts = Children.toArray(children).filter(
              (part) => typeof part !== "string" || part.trim() !== "",
            );
            const images = parts.filter(
              (part): part is ReactElement<ComponentProps<"img">> => isValidElement(part) && part.type === "img",
            );
            if (!images.length || images.length !== parts.length) return <p>{children}</p>;
            return (
              <div className={`not-prose my-10 grid gap-5 lg:-mx-20 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
                {images.map((image, index) => {
                  const { src, alt, title } = image.props;
                  return (
                    <figure key={index} className="m-0">
                      <img
                        src={src}
                        alt={alt ?? ""}
                        loading="lazy"
                        decoding="async"
                        className="w-full rounded-md"
                        style={{ aspectRatio: "auto 16 / 9" }}
                      />
                      {title && (
                        <figcaption className="mt-3 border-l-2 border-accent pl-3 text-sm leading-relaxed text-muted-foreground">
                          {title}
                        </figcaption>
                      )}
                    </figure>
                  );
                })}
              </div>
            );
          },
        }}
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [
            rehypeAutolinkHeadings,
            {
              behavior: "wrap",
              properties: { className: ["heading-anchor"] },
            },
          ],
        ]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownContent;
