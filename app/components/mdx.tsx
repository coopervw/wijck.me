import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import { type MDXComponents, MDXRemote, type MDXRemoteProps } from "next-mdx-remote-client/rsc";
import { type ComponentPropsWithoutRef, isValidElement, type ReactNode } from "react";
import { highlight } from "sugar-high";

type TableProps = {
  data: {
    headers: ReactNode[];
    rows: ReactNode[][];
  };
};

// The table is static MDX content, so a cell's position is its identity.
function Table({ data }: TableProps) {
  const headers = data.headers.map((header, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: static content, see above
    <th key={index}>{header}</th>
  ));
  const rows = data.rows.map((row, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: static content, see above
    <tr key={index}>
      {row.map((cell, cellIndex) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static content, see above
        <td key={cellIndex}>{cell}</td>
      ))}
    </tr>
  ));

  return (
    <table>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

function CustomLink(props: ComponentPropsWithoutRef<"a">) {
  const href = props.href ?? "";

  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {props.children}
      </Link>
    );
  }

  if (href.startsWith("#")) {
    return <a {...props} />;
  }

  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}

function RoundedImage(props: ImageProps) {
  return <Image className="rounded-lg" {...props} alt={props.alt} />;
}

function Code({ children, ...props }: ComponentPropsWithoutRef<"code">) {
  const codeHTML = highlight(textContent(children));
  // biome-ignore lint/security/noDangerouslySetInnerHtml: sugar-high escapes the source and only adds <span>s
  return <code dangerouslySetInnerHTML={{ __html: codeHTML }} {...props} />;
}

/** The plain text inside a React node, e.g. a heading that contains `code`. */
function textContent(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(textContent).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return textContent(node.props.children);
  }
  return "";
}

export function slugify(str: string) {
  return str
    .toString()
    .toLowerCase()
    .trim() // Remove whitespace from both ends of a string
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/&/g, "-and-") // Replace & with 'and'
    .replace(/[^\w-]+/g, "") // Remove all non-word characters except for -
    .replace(/--+/g, "-"); // Replace multiple - with single -
}

type HeadingProps = { children?: ReactNode };

/** A heading with an id and a hover "#" anchor link, for deep-linking. */
function Heading({ level, children }: HeadingProps & { level: 1 | 2 | 3 | 4 | 5 | 6 }) {
  const Tag = `h${level}` as const;
  const slug = slugify(textContent(children));
  return (
    <Tag id={slug}>
      {/* biome-ignore lint/a11y/useAnchorContent: decorative "#" shown on hover (CSS adds it); visibility: hidden keeps it out of the a11y tree */}
      <a href={`#${slug}`} className="anchor" />
      {children}
    </Tag>
  );
}

const components: MDXComponents = {
  h1: (props: HeadingProps) => <Heading level={1} {...props} />,
  h2: (props: HeadingProps) => <Heading level={2} {...props} />,
  h3: (props: HeadingProps) => <Heading level={3} {...props} />,
  h4: (props: HeadingProps) => <Heading level={4} {...props} />,
  h5: (props: HeadingProps) => <Heading level={5} {...props} />,
  h6: (props: HeadingProps) => <Heading level={6} {...props} />,
  Image: RoundedImage,
  a: CustomLink,
  code: Code,
  Table,
};

export function CustomMDX(props: MDXRemoteProps) {
  return <MDXRemote {...props} components={{ ...components, ...(props.components || {}) }} />;
}
