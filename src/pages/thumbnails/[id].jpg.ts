import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from 'astro';
import { getPublishedPosts } from '../../lib/posts';
import { jpegResponse, renderThumbnail } from '../../lib/og';

// 글마다 썸네일을 /thumbnails/<글 id>.jpg 로 만듭니다.
// 글 목록, 글 상단 표지, 공유 미리보기(og:image)에 모두 이 이미지를 씁니다.
export const getStaticPaths = (async () => {
  const posts = await getPublishedPosts();
  return posts.map(({ id, data }) => ({
    params: { id },
    props: { cover: data.cover, title: data.coverText, label: `${data.destination} · ${data.period}` },
  }));
}) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = async ({ props }) =>
  jpegResponse(await renderThumbnail({ file: `public${props.cover}`, title: props.title, label: props.title && props.label }));
