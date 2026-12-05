// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import rehypeSanitize from 'rehype-sanitize';

export default defineConfig({
  // GitHub Pages 배포 주소: https://kjyogoz-art.github.io/travel-blog/
  // canonical 주소, og:image 절대 경로, sitemap에 쓰입니다.
  // 나중에 개인 도메인을 쓰면 site를 그 주소로 바꾸고 base를 지우세요.
  site: 'https://kjyogoz-art.github.io',
  base: '/travel-blog',
  integrations: [sitemap()],
  markdown: {
    // NFR-06: 마크다운 안의 <script>, 이벤트 속성(onclick 등) 같은 위험한 HTML을 제거합니다.
    processor: unified({
      rehypePlugins: [rehypeSanitize],
    }),
  },
});
