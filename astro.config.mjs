// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import rehypeSanitize from 'rehype-sanitize';

export default defineConfig({
  // 배포 주소가 정해지면 설정하세요. canonical 주소와 og:image 절대 경로에 쓰입니다.
  // site: 'https://example.com',
  markdown: {
    // NFR-06: 마크다운 안의 <script>, 이벤트 속성(onclick 등) 같은 위험한 HTML을 제거합니다.
    processor: unified({
      rehypePlugins: [rehypeSanitize],
    }),
  },
});
