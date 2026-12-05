import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export interface Destination {
  name: string;
  slug: string;
  count: number;
}

/** 게시된 글을 최신순(FR-01)으로 돌려줍니다. draft 글은 개발 서버에서만 보입니다. */
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => (import.meta.env.PROD ? !data.draft : true));
  return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** 글에 쓰인 여행지 목록(FR-08). */
export function getDestinations(posts: Post[]): Destination[] {
  const map = new Map<string, Destination>();
  for (const { data } of posts) {
    const current = map.get(data.destinationSlug);
    if (current) current.count += 1;
    else map.set(data.destinationSlug, { name: data.destination, slug: data.destinationSlug, count: 1 });
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
}

export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** 글 썸네일 주소. src/pages/thumbnails/[id].jpg.ts가 빌드할 때 만듭니다. */
export function thumbnailPath(post: Post): string {
  return withBase(`/thumbnails/${post.id}.jpg`);
}
/** 사이트를 하위 경로에 배포해도 링크가 깨지지 않게 base 경로를 붙입니다. */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
