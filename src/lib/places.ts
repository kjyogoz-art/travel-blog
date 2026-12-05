// 요구사항 FR-06의 장소 분류. 이 순서대로 글 상세 페이지에 표시됩니다.
export const CATEGORIES = ['숙소', '맛집', '카페', '사진 명소', '핫스팟'] as const;

// 장소 정보의 확실성 표시.
export const CERTAINTIES = ['확인됨', '일부 확인', '확인 못 함'] as const;

export const CERTAINTY_CLASS: Record<(typeof CERTAINTIES)[number], string> = {
  '확인됨': 'ok',
  '일부 확인': 'part',
  '확인 못 함': 'no',
};

// FR-07: 지도 검색 링크. 장소 이름으로 검색하는 주소라서 좌표를 따로 관리하지 않아도 됩니다.
export function mapLinks(query: string) {
  const q = encodeURIComponent(query);
  return {
    naver: `https://map.naver.com/p/search/${q}`,
    kakao: `https://map.kakao.com/?q=${q}`,
  };
}
