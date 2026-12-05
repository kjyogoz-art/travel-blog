import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from 'astro';
import { getPublishedPosts } from '../../../lib/posts';
import { jpegResponse, renderOgImage } from '../../../lib/og';

// 글마다 공유 미리보기 이미지를 /og/posts/<글 id>.jpg 로 만듭니다. 표지(cover)를 그대로 씁니다.
export const getStaticPaths = (async () => {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ params: { id: post.id }, props: { cover: post.data.cover } }));
}) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props }) => jpegResponse(await renderOgImage(`public${props.cover}`));
