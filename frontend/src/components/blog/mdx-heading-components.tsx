import { isValidElement, type ReactNode } from "react";
import { slugifyHeading } from "@/lib/toc";
import { cn } from "@/lib/utils";

function getTextContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getTextContent).join("");
  }

  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getTextContent(node.props.children);
  }

  return "";
}

function createHeading(level: 2 | 3) {
  const Tag = `h${level}` as const;

  return function Heading({
    children,
    className,
    ...props
  }: React.HTMLAttributes<HTMLHeadingElement>) {
    const text = getTextContent(children);
    const id = slugifyHeading(text);

    return (
      <Tag
        id={id}
        className={cn("scroll-mt-24", className)}
        {...props}
      >
        {children}
      </Tag>
    );
  };
}

export const mdxHeadingComponents = {
  h2: createHeading(2),
  h3: createHeading(3),
};
