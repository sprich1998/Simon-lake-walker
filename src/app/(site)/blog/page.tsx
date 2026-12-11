import type { Metadata } from "next";
import Link from "next/link";
import { formatPostDate, getPosts } from "@/content/blog";
import "./blog.css";

export const metadata: Metadata = {
  title: "Blog",
  description: "Writing from Simon’s portfolio.",
};

export default async function BlogIndex() {
  const posts = await getPosts();
  return (
    <main className="journal">
      <h1>Blog</h1>
      {posts.length ? (
        <ul className="post-list">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={"/blog/" + post.slug}>
                {post.cover && (
                  <picture>
                    <img src={post.cover} alt="" loading="lazy" />
                  </picture>
                )}
                <div>
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  <h2>{post.title}</h2>
                  {post.subtitle && <p>{post.subtitle}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>No posts yet.</p>
      )}
    </main>
  );
}
