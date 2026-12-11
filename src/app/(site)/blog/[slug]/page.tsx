import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Markdown from "react-markdown";
import { formatPostDate, getPost, getPosts } from "@/content/blog";
import "../blog.css";

type Props = PageProps<"/blog/[slug]">;

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return { title: post.title, description: post.subtitle };
}

async function Article({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <main className="journal">
      <Link className="back-to-blog" href="/blog">
        ← All posts
      </Link>
      <article>
        <header className="post-header">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          <h1>{post.title}</h1>
          {post.subtitle && <p>{post.subtitle}</p>}
        </header>
        {post.cover && (
          <picture className="post-cover">
            <img src={post.cover} alt={post.coverAlt || ""} />
          </picture>
        )}
        <div className="post-body">
          <Markdown>{post.body}</Markdown>
        </div>
      </article>
    </main>
  );
}

export default function BlogPost(props: Props) {
  return (
    <Suspense
      fallback={
        <main aria-busy="true">
          <Link href="/blog">← All posts</Link>
        </main>
      }
    >
      <Article {...props} />
    </Suspense>
  );
}
