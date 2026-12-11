import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

const directory = path.join(process.cwd(), "src/content/blog");
const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatPostDate(date: string) {
  return dateFormat.format(new Date(date));
}

export async function getPost(slug: string) {
  "use cache";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  let source: string;
  try {
    source = await readFile(path.join(directory, slug + ".md"), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }

  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  if (!header) throw new Error(`Missing front matter in ${slug}.md`);
  const fields = parse(header[1]) ?? {};
  const { title, date, subtitle, cover, coverAlt } = fields;
  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Number.isFinite(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    throw new Error(`Expected a title and a YYYY-MM-DD date in ${slug}.md`);
  for (const key of ["subtitle", "cover", "coverAlt"]) {
    if (fields[key] !== undefined && typeof fields[key] !== "string") {
      throw new Error(`Expected text for ${key} in ${slug}.md`);
    }
  }
  return {
    slug,
    title,
    date,
    subtitle: subtitle as string | undefined,
    cover: cover as string | undefined,
    coverAlt: coverAlt as string | undefined,
    body: source.slice(header[0].length),
  };
}

export async function getPosts() {
  "use cache";
  const files = await readdir(directory, { withFileTypes: true });
  const posts = await Promise.all(
    files
      .filter((file) => file.isFile() && file.name.endsWith(".md"))
      .map(async (file) => {
        const post = await getPost(file.name.slice(0, -3));
        if (!post)
          throw new Error(
            `Use a lowercase, hyphenated filename for ${file.name}`,
          );
        return post;
      }),
  );
  return posts.sort(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
  );
}
