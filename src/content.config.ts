import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, CERTAINTIES } from './lib/places';

const source = z.object({
  label: z.string(),
  url: z.url({ protocol: /^https?$/ }),
});

// FR-10: 장소 사진. public/ 아래 경로(예: /images/stays/bluen-1.webp)만 씁니다.
// 요구사항 정의서 5장에 따라 사진을 넣으면 출처(photoCredit)도 넣어야 합니다.
const photo = z.object({
  src: z.string().regex(/^\/[^/]/, 'public/ 아래 경로(/로 시작)를 써야 합니다.'),
  alt: z.string().min(1),
});

const place = z
  .object({
    name: z.string(),
    category: z.enum(CATEGORIES),
    area: z.string().optional(),
    // null이면 "확인 못 함"으로 표시합니다.
    address: z.string().nullable(),
    cost: z.string().nullable(),
    hours: z.string().nullable().optional(),
    closed: z.string().optional(),
    certainty: z.enum(CERTAINTIES),
    note: z.string().optional(),
    // 지도 검색어. 없으면 "여행지 + 장소 이름"으로 검색합니다.
    mapQuery: z.string().optional(),
    // FR-10: 장소 사진. public/ 아래 경로(예: /images/arte.jpg)를 씁니다.
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    // 아래 항목이 하나라도 있으면 장소 정보 표 위에 사진과 요약이 담긴 카드로도 보여줍니다.
    summary: z.string().optional(),
    // 예: "9.6점 (리뷰 242개)"
    rating: z.string().optional(),
    // 객실 종류와 최대 인원
    rooms: z.string().optional(),
    amenities: z.array(z.string()).optional(),
    photos: z.array(photo).optional(),
    photoCredit: source.optional(),
    sources: z.array(source).min(1),
  })
  .refine((p) => !p.image || p.imageAlt, {
    message: '사진(image)을 넣으면 대체 텍스트(imageAlt)도 넣어야 합니다.',
    path: ['imageAlt'],
  })
  .refine((p) => !p.photos?.length || p.photoCredit, {
    message: '사진(photos)을 넣으면 사진 출처(photoCredit)도 넣어야 합니다.',
    path: ['photoCredit'],
  });

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    destination: z.string(),
    destinationSlug: z.string().regex(/^[a-z0-9-]+$/, '영문 소문자, 숫자, 하이픈만 쓸 수 있습니다.'),
    period: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date(),
    researchedDate: z.coerce.date().optional(),
    // 썸네일 배경 이미지. public/ 아래 경로를 씁니다. (예: /images/covers/a.webp)
    cover: z.string().regex(/^\/[^/]/, 'public/ 아래 경로(/로 시작)를 써야 합니다.'),
    coverAlt: z.string(),
    // 썸네일 사진 위에 얹을 짧은 제목. 없으면 cover 이미지를 그대로 씁니다.
    coverText: z.string().optional(),
    // 남의 사진(Unsplash 등)을 쓰면 출처를 넣습니다. 글 상단 표지 아래에 보입니다.
    coverCredit: source.optional(),
    draft: z.boolean().default(false),
    places: z.array(place).default([]),
  }),
});

export const collections = { posts };
