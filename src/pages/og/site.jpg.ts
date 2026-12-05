import type { APIRoute } from 'astro';
import { jpegResponse, renderThumbnail } from '../../lib/og';

// 첫 화면과 여행지 목록을 공유할 때 쓰는 기본 미리보기 이미지입니다.
export const GET: APIRoute = async () => jpegResponse(await renderThumbnail({ file: 'src/assets/og-site.svg' }));
