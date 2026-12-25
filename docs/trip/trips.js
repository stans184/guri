// 삼구리네 여행지 레지스트리
// 새 여행지를 추가할 때는 docs/trip/data/<id>.js를 만들고 여기에 한 줄 추가하면
// 여행 목록 필터와 홈의 전국 도장 지도에 자동으로 반영돼요.
export const TRIPS = [
  {
    id: 'namhae',
    title: '남해 4박 5일',
    subtitle: '광주 들러서 유채꽃과 독일마을로',
    regionKey: 'gyeongnam',
    regionName: '경남 남해',
    nights: '4박 5일',
    style: '독채·애견펜션',
    seasons: ['spring'],
    seasonLabel: '봄 · 유채꽃',
    defaultStatus: 'planned',
    href: './namhae/',
    pic: './namhae/hero.svg',
    picPos: '86% 50%'
  },
  {
    id: 'gangwon',
    title: '강원 7박 8일',
    subtitle: '캠핑카로 도는 춘천·동해·평창 루프',
    regionKey: 'gangwon',
    regionName: '강원 일주',
    nights: '7박 8일',
    style: '캠핑카 로드트립',
    seasons: ['spring', 'summer', 'autumn'],
    seasonLabel: '봄·여름·가을',
    defaultStatus: 'candidate',
    href: './gangwon/',
    pic: '../home/trip.svg',
    picPos: '50% 50%'
  }
];

export const TRIP_STATUS_META = {
  candidate: { label: '가고 싶은 후보', short: '후보', cls: 'candidate' },
  planned: { label: '계획 중', short: '계획 중', cls: 'planned' },
  done: { label: '다녀왔어요 ✅', short: '다녀옴 ✅', cls: 'done' }
};
