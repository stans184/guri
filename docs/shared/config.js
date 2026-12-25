// 삼구리네 공통 설정
// Supabase 실시간 동기화를 모든 기기에서 기본으로 켜고 싶으면 아래 값을 채워 커밋하세요.
// 비워 두어도 앱 화면의 [부부 동기화 > 실시간 동기화]에서 입력하거나 링크로 연결할 수 있어요.
export const SUPABASE_CONFIG = {
  url: '',      // 예: 'https://xxxx.supabase.co'
  anonKey: '',  // Supabase Project Settings > API > anon public key
  roomId: 'samguri'
};

export const ORIGIN_SUWON = {
  name: '정자3동 행정복지센터',
  lat: 37.3025,
  lng: 126.9935
};
