import { MDXRemote } from "next-mdx-remote/rsc";
import { isValidElement, type ComponentPropsWithoutRef, type ReactNode } from "react";
import rehypePrettyCode from "rehype-pretty-code";
import remarkGfm from "remark-gfm";
import { createSlugger } from "@/lib/blogs";
import MdxPre from "./MdxPre";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function createMdxComponents() {
  const slugify = createSlugger();

  function HeadingAnchor({
    Tag,
    children,
    className = "",
    ...props
  }: ComponentPropsWithoutRef<"h2"> & { Tag: "h2" | "h3" }) {
    const id = slugify(extractText(children));
    return (
      <Tag id={id} className={`group scroll-mt-20 ${className}`} {...props}>
        <a
          href={`#${id}`}
          className="relative inline-flex items-baseline gap-2 !no-underline !text-inherit"
        >
          <span>{children}</span>
          <span
            aria-hidden="true"
            className="font-mono text-xs text-accent opacity-0 transition-opacity group-hover:opacity-100"
          >
            #
          </span>
        </a>
      </Tag>
    );
  }

  return {
    pre: MdxPre,
    h2: (props: ComponentPropsWithoutRef<"h2">) => <HeadingAnchor Tag="h2" {...props} />,
    h3: (props: ComponentPropsWithoutRef<"h3">) => <HeadingAnchor Tag="h3" {...props} />,
  };
}

export default function MdxRenderer({ source }: { source: string }) {
  const components = createMdxComponents();

  return (
    <div className="prose-swiss">
      <MDXRemote
        source={source}
        components={components}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [
              [
                rehypePrettyCode,
                {
                  theme: {
                    dark: "github-dark-default",
                    light: "github-light",
                  },
                  keepBackground: false,
                },
              ],
            ],
          },
        }}
      />
    </div>
  );
}
