const ban = 'https://files.ban-life.com/';
const kto = 'https://tong.visitkorea.or.kr/cms/resource/';
const guide = 'https://ban-life.com/content/16409';

export const namhaeTrip = {
  id: 'namhae',
  title: '구리랑 남해 4박 5일',
  seasonLabel: '봄 · 3월 말~4월 유채꽃',
  defaultStatus: 'planned',
  heroImg: './hero.svg',
  heroTitleHtml: '구리랑 남해 <br>4박 5일',
  heroSubtitle: '유채꽃 피는 봄에 천천히 돌아요',
  facts: [
    ['광주 들러 가기', '첫날과 마지막 날에 볼일'],
    ['조금만 걸어요', '계단과 모래밭은 피해서'],
    ['숙소는 한 곳', '4박 내내 짐 안 옮기기']
  ],
  days: [
    {
      title: '1일차', short: '광주', head: '광주 들러서 남해로',
      lead: '광주에서 볼일을 보고 남해로 넘어가요. 많이 타는 날이라 저녁엔 푹 쉬어요.',
      start: ['수원에서 08:30 출발', '약 3시간 30분'],
      stops: [
        { time: '13:00', name: '광주 볼일', rest: true, coords: [35.1595, 126.8526], text: '12시쯤 도착해서 점심부터 먹고 볼일을 봐요.' },
        {
          time: '16:30', move: '차로 약 2시간', name: '바래온', kind: '수제어묵 · 로컬마켓', scene: 'cottage', optional: true,
          q: '바래온 남해', coords: [34.8374, 127.8926],
          photos: [ban + 'content/2023/05/content_1683514960.jpg', ban + 'content/2023/05/body_1683514930.jpg', ban + 'content/2023/05/body_1683514825.jpg'],
          credit: '반려생활', source: 'https://ban-life.com/content/9966',
          text: '남해읍에 있는 수제어묵 가게예요. 음료도 팔아서 숙소 가기 전에 쉬어 가기 좋아요. 늦어지면 건너뛰세요.',
          pet: ['bag', '실내 가능 · 안거나 케이지'], rule: '어묵 진열대 근처는 갈 수 없고 마당 자리도 있어요. 2023년 안내라 들어가기 전에 물어보세요.',
          walk: '거의 안 걸어요', hours: '11:00–18:00'
        },
        { time: '18:00', move: '숙소에 따라 15~30분', name: '숙소 체크인', rest: true, coords: [34.7253, 128.0172], text: '저녁은 숙소에서 바비큐나 포장으로. 장 볼 거라면 남해읍에서 미리 사 두면 편해요.' }
      ]
    },
    {
      title: '2일차', short: '유채꽃', head: '유채꽃과 다랭이논',
      lead: '남쪽 바닷길을 따라가요. 날씨가 흐리면 파라다랑스만 4일차로 미뤄도 돼요. 힘들면 첫 번째 정원은 건너뛰어도 돼요.',
      rainy: [
        { name: '남해읍 로컬마켓·유자빵 포장 드라이브', text: '비가 오면 다랭이마을·섬이정원 산책 대신 해안도로 드라이브 후 바래온 어묵·남해 유자빵을 포장해 숙소에서 여유롭게 쉬어요.', q: '남해 바래온' },
        { name: '해바라기맛집 (이동가방 실내 여부 전화 확인)', text: '비 오는 날 멸치쌈밥 포장이나 실내 동반 가능 여부를 미리 전화(055-862-8743)로 확인해 두세요.', q: '해바라기맛집 남해 다랭이마을' }
      ],
      stops: [
        {
          time: '10:00', move: '숙소에 따라 10~35분', name: '섬이정원', kind: '바다가 보이는 정원', scene: 'arboretum', optional: true,
          q: '섬이정원 남해', tel: '010-2255-3577', coords: [34.7495, 127.8685],
          photos: [kto + '51/3304451_image2_1.jpg'], credit: '한국관광공사', source: 'https://bemypet.kr/pet-places/3928',
          text: '다랑논과 돌담을 살려 만든 유럽풍 정원이에요. 연못에 하늘이 비치는 곳이 사진 명소예요.',
          pet: ['out', '9kg 이하 · 일부 구역'], rule: '목줄과 배변봉투가 필요해요.', walk: '비탈길이 있어요', hours: '09:00–18:00', fee: '어른 5,000~6,000원'
        },
        {
          time: '11:20', move: '차로 15분', name: '다랭이마을', kind: '계단식 논과 바다', scene: 'terrace', video: '1 · 2',
          q: '남해 다랭이마을', coords: [34.7277, 127.8933],
          photos: [ban + 'content/2025/08/body_1755373315.JPG', ban + 'content/2025/08/body_1755373364.JPG', ban + 'content/2025/08/body_1755373363.JPG', ban + 'content/2025/08/body_1755373362.jpg'],
          credit: '반려생활', source: guide,
          text: '바다로 내려가는 논이 한눈에 보여요. 마을 안은 계단이 많으니 위쪽 전망대에서 보고 오는 걸 추천해요.',
          pet: ['ok', '크기 제한 없음'], rule: '마을 안까지 내려간다면 이동가방이 편해요.', walk: '전망대만 보면 짧아요', hours: '언제나'
        },
        {
          time: '12:10', move: '같은 마을', name: '해바라기맛집', kind: '점심 · 멸치쌈밥', scene: 'veranda',
          q: '해바라기맛집 남해 다랭이마을', tel: '055-862-8743', coords: [34.7283, 127.8938],
          source: 'https://peton.me/bbs/board.php?bo_table=addPlace&wr_id=257485',
          text: '다랭이마을에서 오래 장사한 밥집이에요. 직접 키운 채소로 반찬을 내요.',
          pet: ['bag', '소형견 · 이동가방'], rule: '실내에 들어갈 수 있다고 하지만 2025년 정보예요. 전화로 먼저 물어보세요.', walk: '마을 길 조금', hours: '전화로 확인'
        },
        {
          time: '13:45', move: '차로 25분', name: '파라다랑스', kind: '유채꽃밭 · 카페', scene: 'blooms', video: '2',
          q: '파라다랑스 남해', coords: [34.7219, 127.9912],
          photos: [kto + '04/3500704_image2_1.jpg', kto + '03/3500703_image2_1.JPG', kto + '00/3500700_image2_1.jpg', kto + '01/3500701_image2_1.jpg'],
          credit: '한국관광공사', source: 'https://www.ardentnews.co.kr/news/articleView.html?idxno=12343',
          text: '다랑논 3만 평에 봄이면 유채꽃이 펴요. 강아지 놀이터도 있고, 카페에서 유자라떼도 마실 수 있어요.',
          pet: ['ok', '강아지 동반 가능'], rule: '2025년 행사 때는 키 40cm까지였어요. 아래쪽 주차장이 카페와 가까워요.',
          walk: '꽃밭 산책 조금', hours: '공원 언제나 · 카페 09:00–18:00', fee: '무료', extra: '카페는 겨울에 쉬고 꽃 피는 3월에 다시 열어요'
        },
        {
          time: '15:15', move: '차로 5분', name: '상주은모래비치', kind: '소나무 숲길', scene: 'sea',
          q: '상주은모래비치', coords: [34.7217, 127.9881],
          photos: [ban + 'content/2025/08/body_1755373654.JPG', ban + 'content/2025/08/body_1755373588.JPG', ban + 'content/2025/08/body_1755373820.JPG', ban + 'content/2025/08/body_1755373812.JPG'],
          credit: '반려생활', source: guide,
          text: '모래밭 바로 뒤가 소나무 숲이에요. 모래를 밟지 않고 그늘에서 바다를 볼 수 있어요.',
          pet: ['ok', '크기 제한 없음'], rule: '리드줄과 배변봉투만 챙기면 돼요.', walk: '평평한 숲길', hours: '언제나', fee: '무료'
        }
      ]
    },
    {
      title: '3일차', short: '독일마을', head: '독일마을 날',
      lead: '가게들이 모여 있어서 차를 거의 안 타요. 숙소에서 느긋하게 나와도 돼요.',
      rainy: [
        { name: '김식당 실내/포장 (화요일 휴무)', text: '비 오는 날엔 뜨끈한 해물라면이 제격! 이동가방 실내 가능 여부를 전화(0507-1390-6999)로 먼저 확인하세요.', q: '남해 김식당 해물라면' },
        { name: '독일마을 수제 소시지·맥주 포장', text: '우산 쓰고 언덕 걷기 힘들면 독일마을 상단 주차장에서 잠깐 바다 뷰만 보고 소시지·슈바인학센을 포장해 숙소에서 즐겨요.', q: '남해 독일마을' }
      ],
      stops: [
        {
          time: '11:00', move: '숙소에 따라 15~30분', name: '김식당', kind: '점심 · 해물라면', scene: 'retro', video: '1',
          q: '남해 김식당 해물라면', tel: '0507-1390-6999', coords: [34.7955, 128.0427],
          source: 'https://www.diningcode.com/profile.php?rid=WXw43z5UA3rd',
          text: '해물이 가득 든 라면으로 알려진 동네 식당이에요. 테라스 자리도 있고 고양이들이 살아요.',
          pet: ['bag', '실내 가능 · 이동가방이나 유모차'], rule: '지금도 실내에 들어갈 수 있는지 전화로 물어보세요.',
          walk: '거의 안 걸어요', hours: '10:00–19:00 · 화요일 휴무', extra: '평일 오후 3시 반부터 1시간 넘게 쉬어요'
        },
        {
          time: '12:10', move: '차로 5분', name: '남해의숲', kind: '잔디마당 카페', scene: 'arboretum', video: '1',
          q: '남해의숲 카페', tel: '010-6434-2793', coords: [34.7924, 128.0445],
          photos: [ban + 'store/2022/06/1600014b3ec828-039e-4be3-a991-55d5a20705f7.jpg', ban + 'store/2022/06/160002aa247540-3eac-4938-abff-a396def88c39.jpg', ban + 'store/2022/06/160003b533f876-86c2-4de2-97a3-ed93bcf31404.jpg', ban + 'store/2022/06/160004c7880c08-2dc0-4454-884a-600ab8807f86.jpg'],
          credit: '반려생활', source: 'https://www.ban-life.com/store/view?type=s&id=16000',
          text: '현무암 돌담이 있는 숲속 카페예요. 강아지는 천연잔디 마당에서 같이 쉴 수 있어요.',
          pet: ['out', '마당만 · 12kg 미만'], rule: '예방접종을 마친 강아지만 들어갈 수 있어요. 실내와 인조잔디는 안 돼요.',
          walk: '잔디밭에서 놀기', hours: '10:00–18:00'
        },
        {
          time: '14:00', move: '차로 5분', name: '독일마을', kind: '주황 지붕과 바다', scene: 'cottage', video: '1 · 2',
          q: '남해 독일마을', coords: [34.7966, 128.0442],
          photos: [ban + 'content/2025/08/body_1755372749.JPG', ban + 'content/2025/08/body_1755372932.jpg', ban + 'content/2025/08/body_1755372936.jpg', ban + 'content/2025/08/body_1755372940.JPG', ban + 'content/2025/08/body_1755372923.JPG'],
          credit: '반려생활', source: guide,
          text: '위쪽 주차장에서 바다까지 내려다보여요. 영상 1에 나온 옥토버 카페도 이 길에 있어요.',
          pet: ['ok', '크기 제한 없음'], rule: '가게마다 규정이 달라요. 간식은 포장해서 바깥에서 먹으면 편해요.', walk: '언덕길 · 유모차 추천', hours: '언제나'
        },
        {
          time: '15:15', move: '걸어서 5분', name: '원예예술촌', kind: '집집마다 다른 정원', scene: 'blooms',
          q: '남해 원예예술촌', tel: '055-867-4702', coords: [34.7989, 128.0468],
          photos: [ban + 'content/2025/08/body_1755373034.JPG', ban + 'content/2025/08/body_1755373106.JPG', ban + 'content/2025/08/body_1755373111.JPG', ban + 'content/2025/08/body_1755373119.JPG'],
          credit: '반려생활', source: guide,
          text: '나라별로 꾸민 정원 마을이에요. 한 바퀴 도는 데 30분에서 1시간 걸려요.',
          pet: ['bag', '이동가방이나 유모차'], rule: '안쪽에 강아지와 앉을 수 있는 테라스 카페가 있어요.',
          walk: '유모차로 한 바퀴', hours: '09:00–18:00 · 화요일 휴관', fee: '최근 안내로는 무료', extra: '오후 5시까지 들어가야 해요'
        }
      ]
    },
    {
      title: '4일차', short: '쉬는 날', head: '쉬엄쉬엄 보내는 날',
      lead: '늦잠 자고 가까운 곳만 둘러봐요. 전날까지 못 본 유채꽃이 있으면 오늘 가요.',
      rainy: [
        { name: '물미해안도로 드라이브 + 차 안 바다멍', text: '독일마을~미조항으로 이어지는 물미해안도로는 차에서 내리지 않아도 바다 풍경이 정말 좋아요.', q: '남해 물미해안도로' },
        { name: '숙소에서 구리랑 빗소리 쉬기', text: '독채 애견펜션 장점을 살려 오후엔 일찍 들어가 따뜻한 차 한 잔 하며 짐을 미리 챙겨요.' }
      ],
      stops: [
        {
          time: '10:30', move: '숙소에 따라 10~30분', name: '크란츠러 카페', kind: '브런치 · 바다 테라스', scene: 'veranda', video: '1',
          q: '크란츠러 카페 남해', tel: '055-867-8382', coords: [34.7959, 128.0439],
          source: 'http://bbsj.kr/sijang/store.php?sto_idx=477',
          text: '독일마을 언덕 중간에 있어요. 수제 소시지와 핫도그, 커피를 바다를 보면서 먹을 수 있어요.',
          pet: ['out', '야외 테라스'], rule: '바람이 불면 추우니 담요를 챙기세요.', walk: '거의 안 걸어요', hours: '09:00–22:00'
        },
        {
          time: '12:30', move: '차로 10분', name: '바람흔적미술관', kind: '저수지 옆 바람개비', scene: 'reservoir',
          q: '남해 바람흔적미술관', tel: '010-7542-3034', coords: [34.8154, 128.0273],
          photos: [kto + '14/3558614_image2_1.jpg'], credit: '한국관광공사', source: 'https://bemypet.kr/pet-places/3079',
          text: '사람보다 큰 바람개비가 서 있는 작은 미술관이에요. 저수지를 보며 바깥만 둘러봐도 좋아요.',
          pet: ['out', '바깥만 · 크기 제한 없음'], rule: '실내 전시실은 강아지가 못 들어가요. 한 명씩 번갈아 보세요.', walk: '짧은 산책', hours: '10:00–18:00 · 월·화요일 휴관', fee: '무료'
        },
        {
          time: '14:15', move: '차로 25분', name: '설리스카이워크', kind: '바다 위 전망대', scene: 'sea', optional: true,
          q: '설리스카이워크', tel: '055-867-4252', coords: [34.7166, 128.0182],
          photos: [ban + 'content/2025/08/body_1755373759.jpg', ban + 'content/2025/08/body_1755373802.jpg'],
          credit: '반려생활', source: guide,
          text: '바다 쪽으로 길게 뻗은 전망대예요. 경사로와 엘리베이터가 있어서 유모차로도 갈 수 있어요.',
          pet: ['bag', '리드줄 · 상황에 따라 이동가방'], rule: '바닥에 유리가 있어서 무서워하면 안고 걸으세요.',
          walk: '유모차로 잠깐', hours: '09:00–18:00 · 화요일 휴무', fee: '어른 2,000원'
        },
        { time: '15:30', move: '숙소에 따라 5~35분', name: '숙소에서 푹 쉬기', rest: true, coords: [34.7253, 128.0172], text: '마지막 밤이에요. 짐을 미리 싸 두면 내일 아침이 편해요.' }
      ]
    },
    {
      title: '5일차', short: '집으로', head: '광주 들러서 집으로',
      lead: '아침에 일찍 나와서 광주에 들렀다가 올라가요.',
      start: ['남해 숙소에서 09:00 출발', '약 2시간 20분'],
      stops: [
        { time: '11:30', name: '광주 볼일', rest: true, coords: [35.1595, 126.8526], text: '볼일 보고 점심 먹은 다음 올라가요.' }
      ],
      end: ['수원까지 약 3시간 30분', '점심 먹고 출발하면 저녁 전에 도착해요. 중간에 한두 번 쉬어 가세요.']
    }
  ],
  staysTitle: '숙소',
  stays: [
    {
      name: '댕댕이 애견 펜션 블루', tag: '추천', q: '남해 댕댕이 애견 펜션 블루',
      link: 'https://ban-life.com/accommodation/7270', linkText: '요금·예약 보기',
      photo: ban + 'content/2025/08/body_1755373410.JPG', scene: 'sea',
      text: '8kg 미만 강아지 전용이에요. 객실마다 개별 운동장이 있고 식기와 샴푸도 있어요.',
      facts: '미조면 · 강아지 1박 2만원 · 15시 입실 11시 퇴실', near: '상주은모래비치 5분, 독일마을 15분'
    },
    {
      name: '라온휴', tag: '영상 1 숙소', q: '라온휴 남해',
      link: 'https://youtu.be/G1tDvhqmH6k', linkText: '영상에서 보기', scene: 'cabin',
      text: '영상에서 2박을 묵은 독채 펜션이에요. 강아지 규정과 요금은 찾지 못해서 예약 전에 물어봐야 해요.',
      facts: '남면 덕월리', near: '섬이정원 10분, 독일마을 30분'
    }
  ],
  pack: [
    '예방접종 증명서 (사진으로 찍어 두기)',
    '이동가방이나 유모차',
    '리드줄 · 배변봉투',
    '담요나 겉옷 (바닷바람)',
    '먹던 사료 · 물그릇',
    '발 닦을 수건'
  ],
  notes: [
    ['식당은 전화 먼저.', '2026년 3월부터 기준을 갖추고 신고한 음식점만 강아지와 실내에 들어갈 수 있어요. 예전 후기와 다를 수 있어요.'],
    ['유채꽃은 3월 말~4월 중순.', '해마다 조금씩 달라서, 가기 일주일 전에 최근 사진을 찾아보세요.'],
    ['광주 볼일이 먼저예요.', '시간을 정한 다음 숙소를 잡으세요.'],
    ['화요일은 쉬는 곳이 있어요.', '김식당, 원예예술촌, 설리스카이워크, 바람흔적미술관이 쉬어요. 순서를 바꿀 때 확인하세요.']
  ],
  videos: [
    { url: 'https://youtu.be/G1tDvhqmH6k', thumb: 'https://i.ytimg.com/vi/G1tDvhqmH6k/mqdefault.jpg', title: '영상 1', sub: '하늘벼리와 행복이 · 2박 3일 · 2023년 10월' },
    { url: 'https://youtu.be/1AhdSlEck_4', thumb: 'https://i.ytimg.com/vi/1AhdSlEck_4/mqdefault.jpg', title: '영상 2', sub: '오늘의 몽 · 2박 3일 · 2026년 5월' }
  ],
  footer: '이동 시간은 도로 경로로 계산한 대략적인 시간이에요. 운영 시간과 동반 규정은 2026년 12월에 찾아본 내용이라 가기 전에 한 번 더 확인해 주세요. 사진은 반려생활과 한국관광공사에 올라온 사진이에요.'
};
