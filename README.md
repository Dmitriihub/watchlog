# WatchLog - 드라마 / 쇼 시청 기록 (React + TypeScript)

TVMaze 공개 API로 작품을 검색하고, 내가 본 기록(상태, 별점, 한줄평)을 관리하는 웹서비스.

## 기술
React 18, TypeScript, Vite 5, React Router, TanStack Query, Axios, Context API + useReducer, localStorage

## 실행
```
npm install
npm run dev      # 개발 서버 (http://localhost:5173)
npm run build    # 배포용 빌드
npm test         # 자동 테스트
```

## 기능
- 작품 검색 (TVMaze API, 디바운스, 주소 ?q= 반영)
- 내 목록에 추가 / 상태 변경 / 별점 / 한줄평 수정 / 삭제
- 내 목록 탭 필터, 검색, 정렬, 통계(개수, 평균 별점)
- 작품 상세 정보 (줄거리, 장르, 방송사, 평점)
- 로딩 / 오류 / 빈 상태 처리, 반응형 UI, 새로고침해도 데이터 유지
