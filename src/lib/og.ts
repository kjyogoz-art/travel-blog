import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// 공유 미리보기(og:image) 크기. 카카오톡, 페이스북, X가 모두 1.91:1 비율을 크게 보여줍니다.
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/**
 * 표지 이미지를 공유 미리보기용 1200x630 JPG로 바꿉니다.
 * 카카오톡·페이스북·X는 SVG를 미리보기 이미지로 쓰지 않기 때문에 빌드할 때 변환합니다.
 * @param file 프로젝트 폴더 기준 경로 (예: public/covers/a.svg)
 */
export async function renderOgImage(file: string): Promise<Uint8Array<ArrayBuffer>> {
  const input = await readFile(path.join(process.cwd(), file));
  const output = await sharp(input)
    .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover' })
    // 투명한 부분이 검게 보이는 앱이 있어 흰 배경을 깝니다.
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  return new Uint8Array(output);
}

export function jpegResponse(body: Uint8Array<ArrayBuffer>): Response {
  return new Response(body, { headers: { 'Content-Type': 'image/jpeg' } });
}
