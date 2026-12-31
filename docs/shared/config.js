// 삼구리네 공통 설정
// Supabase 이메일 인증 + 2인 화이트리스트 RLS(docs/shared/supabase.sql)가 적용되어 있으므로
// 아래에 Project URL과 anon public key를 채워 커밋해도 제3자는 데이터에 접근할 수 없어요.
// 비워 두어도 앱 화면의 [부부 동기화 > 이메일 로그인]에서 입력할 수 있습니다.
export const SUPABASE_CONFIG = {
  url: '',      // 예: 'https://xxxx.supabase.co'
  anonKey: '',  // Supabase Project Settings > API > anon public key
  roomId: 'samguri'
};

export const ORIGIN_SUWON = {
  name: '정자3동 행정복지센터',
  lat: 37.2956071,
  lng: 126.9926293
};
