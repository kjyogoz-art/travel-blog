import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

// 썸네일과 공유 미리보기(og:image) 크기. 카카오톡, 페이스북, X가 모두 1.91:1 비율을 크게 보여줍니다.
export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const FONT = "Pretendard, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans CJK KR', sans-serif";
const ACCENT = '#2563eb';
const MARGIN = 72;
const TITLE_MAX_WIDTH = OG_WIDTH - MARGIN * 2;

interface ThumbnailOptions {
  /** 프로젝트 폴더 기준 배경 이미지 경로 (예: public/images/covers/a.webp) */
  file: string;
  /** 사진 위에 크게 얹을 제목. 없으면 이미지를 그대로 씁니다. */
  title?: string;
  /** 제목 위 파란 상자에 넣을 짧은 글 (예: 강릉 · 2026년 12월) */
  label?: string;
}

/**
 * 배경 이미지를 1200x630으로 자르고, 제목이 있으면 글자를 얹어 JPG로 만듭니다.
 * 카카오톡·페이스북·X는 SVG를 미리보기 이미지로 쓰지 않기 때문에 빌드할 때 변환합니다.
 */
export async function renderThumbnail({ file, title, label }: ThumbnailOptions): Promise<Uint8Array<ArrayBuffer>> {
  const input = await readFile(path.join(process.cwd(), file));
  let image = sharp(input)
    .rotate()
    .resize(OG_WIDTH, OG_HEIGHT, { fit: 'cover' })
    // 투명한 부분이 검게 보이는 앱이 있어 흰 배경을 깝니다.
    .flatten({ background: '#ffffff' });
  if (title) {
    image = sharp(await image.toBuffer()).composite([{ input: Buffer.from(overlaySvg(title, label)) }]);
  }
  const output = await image.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Uint8Array(output);
}

export function jpegResponse(body: Uint8Array<ArrayBuffer>): Response {
  return new Response(body, { headers: { 'Content-Type': 'image/jpeg' } });
}

/** 아래쪽을 어둡게 깔고 그 위에 라벨과 제목을 얹는 SVG. */
function overlaySvg(title: string, label?: string): string {
  const { size, lines } = fitTitle(title);
  const lineHeight = Math.round(size * 1.25);
  const lastBaseline = OG_HEIGHT - 64;
  const firstBaseline = lastBaseline - (lines.length - 1) * lineHeight;
  const titleTop = firstBaseline - size * 0.82;

  const labelSize = 26;
  const pillHeight = 46;
  const pillY = Math.round(titleTop - 24 - pillHeight);
  const pillWidth = label ? Math.round(textWidth(label, labelSize) + 40) : 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0"/>
      <stop offset="0.3" stop-color="#000" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.8"/>
    </linearGradient>
    <filter id="shadow" x="-5%" y="-20%" width="110%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="6" flood-color="#000" flood-opacity="0.45"/>
    </filter>
  </defs>
  <rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="url(#shade)"/>
  ${
    label
      ? `<rect x="${MARGIN}" y="${pillY}" width="${pillWidth}" height="${pillHeight}" rx="${pillHeight / 2}" fill="${ACCENT}"/>
  <text x="${MARGIN + 20}" y="${pillY + 32}" font-family="${FONT}" font-size="${labelSize}" font-weight="700" fill="#fff">${escapeXml(label)}</text>`
      : ''
  }
  <text font-family="${FONT}" font-size="${size}" font-weight="700" fill="#fff" filter="url(#shadow)">${lines
    .map((line, i) => `<tspan x="${MARGIN}" y="${firstBaseline + i * lineHeight}">${escapeXml(line)}</tspan>`)
    .join('')}</text>
</svg>`;
}

/** 제목이 두 줄 안에 들어가도록 글자 크기와 줄바꿈 위치를 고릅니다. */
function fitTitle(title: string): { size: number; lines: string[] } {
  const words = title.trim().split(/\s+/);
  for (const size of [76, 68, 60, 52]) {
    if (textWidth(words.join(' '), size) <= TITLE_MAX_WIDTH) return { size, lines: [words.join(' ')] };
    // 두 줄로 나눌 때는 두 줄 길이가 가장 비슷한 위치를 고릅니다.
    let best: string[] | undefined;
    let bestWidth = Infinity;
    for (let i = 1; i < words.length; i++) {
      const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
      const widest = Math.max(...pair.map((l) => textWidth(l, size)));
      if (widest <= TITLE_MAX_WIDTH && widest < bestWidth) {
        best = pair;
        bestWidth = widest;
      }
    }
    if (best) return { size, lines: best };
  }
  throw new Error(`썸네일 제목(coverText)이 너무 깁니다. 두 줄에 들어가도록 줄여 주세요: "${title}"`);
}

/** 글꼴을 읽지 않고 글자 폭을 어림합니다. 한글은 글자 크기만큼, 숫자와 영문은 그 절반 남짓입니다. */
function textWidth(text: string, size: number): number {
  let em = 0;
  for (const ch of text) {
    if (/[\u3131-\u318e\uac00-\ud7a3\u4e00-\u9fff]/.test(ch)) em += 1;
    else if (ch === ' ') em += 0.3;
    else if (/[0-9]/.test(ch)) em += 0.6;
    else if (/[A-Z]/.test(ch)) em += 0.68;
    else if (/[a-z]/.test(ch)) em += 0.56;
    else em += 0.45;
  }
  return em * size;
}

function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]!);
}
