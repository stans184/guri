// Research checked 2026-12-31 KST. Separate sunrise data; existing venue IDs stay intact.
// Drive times for new records are broad planning estimates, NOT live route results.
const gg = 'https://ggtour.or.kr/gto/notice/news/f490bbf6-b345-11ee-815b-0242ac120002?type=NOTI_REPORT';
const news = 'https://gnews.gg.go.kr/news/news_detail.do?SchMonth=&SchYear=&number=202612291000047874C049&page=1&s_code=C049';
const oldNews = 'https://gnews.gg.go.kr/news/news_detail.do?number=201712291453197055C049&s_code=C049';
const familyNews = 'https://gnews.gg.go.kr/news/news_detail.do?newsType=N&number=202212291011061968C049&s_code=C049';
const details = (point, parking, dog, source, extra={})=>({point,parking,dog,source,...extra});
export const sunriseDetails = {
  'banghwasuryujeong':details('용연 수변의 동남쪽이 트인 쪽에서 성곽과 아침 하늘을 함께 감상. 나무나 성벽 때문에 해가 늦게 보일 수 있어요.','연무동 공영주차장 · 장안구 경수대로743번길 57, 24시간. 용연까지 짧게 이동.','누각에 오르지 않고 야외 수변에서 짧게. 구리는 안거나 가방에 넣어 이동.','https://www.welfarehello.com/community/hometownNews/%EC%88%98%EC%9B%90%EC%8B%9C-%EC%9D%BC%EC%B6%9C-%EC%96%B4%EB%94%94%EC%84%9C-%EB%B3%BC%EA%B9%8C-%EC%88%98%EC%9B%90-%ED%95%B4%EB%A7%9E%EC%9D%B4-%EB%AA%85%EC%86%8C-%EC%86%8C%EA%B0%9C--6dc4fb68-1f35-4848-bf71-6b2bb36a1104',{rank:1,kind:'성곽·연못',range:'10~20분',walk:'짧은 평지 위주',nav:'연무동 공영주차장',status:'연무대 공식 행사 취소. 용연 개별 방문은 현장 통제 확인.',photoLink:'https://www.suwon.go.kr/sw-www/sw-visitsuwon/sw-visitsuwon-02/sw-visitsuwon-02-05/sw-visitsuwon-02-05-03.jsp'}),
  'gwanggyo-lake':details('신대호수 정다운다리에서 호수를 가로질러 떠오르는 해를 감상. 과거 해맞이 영상 확인.','행복한들 제2주차장 · 영통구 광교호수로 165, 24시간. 다리까지 수변길 이동 필요.','야외 목줄 이용. 얼어붙은 목재데크와 수변 강풍에 주의.','https://www.youtube.com/watch?v=-CSMkqwqksk',{rank:4,kind:'호수',range:'20~35분',walk:'수변길 이동',nav:'광교 행복한들 공영주차장',photoLink:'https://www.youtube.com/watch?v=-CSMkqwqksk',photoLabel:'과거 실제 해맞이 영상',status:'주차장 공식 안내: https://gglakepark.or.kr/theme/sample28/html/d4.php'}),
  'manseok-park':details('집 가까운 후보. 호수 북서쪽에서 동남쪽 하늘을 확인해 보세요. 실제 일출 촬영 위치는 확인되지 않았고 건물에 가릴 수 있어요.','만석공원 공영주차장 · 장안구 정조로 1037 또는 송정로 9. 새벽 진입은 현장 확인.','평소 산책하듯 야외에서 잠깐. 수변 데크가 얼면 접근하지 않기.','https://jangan.suwon.go.kr/sub_view.asp?menu_id=sub01120103',{rank:3,kind:'호수 · 조망 미확인',range:'5~15분',walk:'짧은 평지',nav:'만석공원 공영주차장',status:'일출 명소로 검증된 곳은 아니에요. 가까운 대안입니다.'})
};

const make = (id,name,area,address,minutes,scene,coords,sunrise,extra={})=>({
  id,name,area,address,minutes,est:true,scene,coords,query:name,category:sunrise.kind,tags:['산책','물가'],
  access:'out',tip:'야외 · 동반 규정 현장 확인',description:sunrise.point,
  policy:sunrise.dog,hours:'야외 개방·새벽 출입 현장 확인',parking:sunrise.parking,source:sunrise.source,
  sunriseOnly:true,sunrise,...extra
});
export const sunrisePlaces = [
  make('sunrise-wangsong','왕송호수공원','의왕 월암','의왕시 왕송못동로 307',20,'lake',[37.305617311452,126.9537683373],
    details('레일바이크 중간정차장 인근. 호수 위로 해가 올라오는 검증된 해맞이 장소.','1/1 행사 안내상 스마트시티길 옆 임시 지하주차장. 일반 주차는 왕송호수공원 주차장. 혼잡 예상.','야외 공원에서 동반 가능 여부와 현장 행사 제한 확인. 드럼 공연·인파를 피하고 차 가까이 대기.',news,{rank:2,kind:'호수',range:'15~30분',walk:'주차장에 따라 다름',nav:'왕송호수 레일바이크 중간정차장',status:'12/29 안내: 1/1 07:10~08:30 해맞이 행사 예정, 일출 07:46. 출발 전 취소 여부 재확인.',photo:'./sunrise-images/wangsong.jpg',photoCredit:'의왕시 제공 · 경기도 뉴스포털(공공누리 제1유형 안내)',photoLink:news,photoLabel:'과거 왕송호수 실제 일출'})),
  make('sunrise-banwol','반월호수 수변공원','군포 둔대','군포시 호수로 92',35,'lake',[37.32458238,126.8899642],
    details('수변공원에서 산등성이 뒤로 올라오는 해를 감상. 매년 해맞이 행사 장소.','호수 주변 공영주차장 이용. 행사 당일 주차난 예상, 새벽 진입/자리 미확인.','야외 동반 여부 현장 확인. 행사 소음과 혼잡을 피하고, 공사로 통제된 데크에는 들어가지 않기.',news,{rank:7,kind:'호수',range:'25~45분',walk:'공사·주차에 따라 다름',nav:'반월호수 수변공원',status:'1/1 07:00 행사 예정 보도. 물넘이~교량 끝 데크는 2027년 말까지 통제. 취소 여부는 출발 전 재확인.',photoLink:news,photoLabel:'공식 행사 포스터·자료'})),
  make('sunrise-sihwa','시화나래휴게소','안산 대부','안산시 단원구 대부황금로 1927',65,'sea',[37.310944,126.608575],
    details('휴게소 맞은편 공원주차장에서 시화호 동쪽 물 위의 해돋이. 산에 오르지 않아도 되는 명소.','시화나래휴게소 주차장(대부동동 2109 일대), 공공기관 안내 24시간 무료 개방.','차 안에서 기다렸다 짧게 관람. 실내 동반은 미확인. 강풍·방조제 결빙 시 방문 보류.',oldNews,{rank:5,kind:'바다·시화호',range:'50~80분',walk:'차 가까이',nav:'시화나래휴게소 주차장',status:'기상청 1/1 강풍·한파 전망. 달전망대 실내는 새벽 운영을 기대하지 마세요.',photoLink:oldNews,photoLabel:'경기관광공사 실제 일출 사진(원문)',parkingSource:'https://www.alioplus.go.kr/facilities/facltDetail.do?facltSeq=4291&typ=region'})),
  make('sunrise-geobuk','거북섬 시화호 수변','시흥 정왕','시흥시 거북섬로 113',55,'sea',[37.3227231,126.682783],
    details('시화호 동남쪽으로 시야가 트인 공개 수변에서 관람. 마리나의 서쪽 노을 포인트와는 구분.','MTV P16 공영주차장 후보(거북섬공원로 5, 정왕동 2698-1). 새벽 개방/빈자리 확인 필요.','야외만, 시설별 규정 확인. 수변 강풍이 매우 강하면 가지 않기.',gg,{rank:6,kind:'바다·시화호',range:'45~70분',walk:'주차 위치에 따라 다름',nav:'거북섬 MTV P16 공영주차장',status:'2027년 첫날 강풍 예보. 해돋이 시야와 주차가 확실한 시화나래 쪽을 우선 고려.',photoLink:gg,photoLabel:'관광공사 시화호 일출 안내'})),
  make('sunrise-gosam','고삼호수','안성 고삼','안성시 고삼면 봉산리 679',65,'lake',null,
    details('잔잔한 저수지와 물안개 위로 해가 올라오는 경기관광공사 추천 출사지. 물안개는 날마다 달라요.','2026.12.31~2027.1.3 임시 공영주차장 개방 보도: 고삼면 월향리 283-1, 133면. 공사 중.','동반 규정 미확인. 사유 낚시터·공사 구역·얼음 위에는 들어가지 말고 공개 수변만.',gg,{rank:8,kind:'호수',range:'50~80분',walk:'공사 상황에 따라 다름',nav:'안성 고삼면 월향리 283-1',status:'공사 중이므로 포인트 통행·주차와 안전을 현장에서 확인.',photoLink:'https://www.kogl.or.kr/recommend/recommendDivView.do?division=img&recommendIdx=62910',photoLabel:'공공누리 고삼호수 일출 사진 원문',parkingSource:'https://www.ggtimes.co.kr/news/articleView.html?idxno=401190'})),
  make('sunrise-pyeongtaek','평택호 모래톱공원','평택 현덕','평택시 현덕면 평택호길 159',75,'lake',[36.9214466,126.9222469],
    details('모래톱공원에서 호수 건너 구릉 너머로 오르는 해. 옛 해맞이 행사 장소.','평택호 관광단지 주차장. 모래톱공원 가까운 곳을 선택, 당일 개방 확인.','관광시설 동반 규정은 미확인. 공개 야외 보행구간만 후보이며 입장 제한 시 돌아오기.',gg,{rank:9,kind:'호수',range:'60~90분',walk:'주차장 가까운 수변',nav:'평택호관광단지 모래톱공원',status:'올해 행사 여부 미확인. 관광단지 개발 공사 및 통행 안내 확인.',photoLink:gg,photoLabel:'경기관광공사 일출 명소 소개'})),
  make('sunrise-dumul','두물머리','양평 양서','양평군 양서면 두물머리길 145',85,'lake',[37.53362262,127.3174715],
    details('느티나무와 두 강이 만나는 나루터 쪽에서 떠오르는 해를 감상. 사진작가들의 일출 명소.','교량 하부 무료 공영주차장 또는 느티나무 가까운 유료주차장. 새벽 운영·요금은 확인 필요.','공개 수변 산책로에서 목줄·이동가방, 시설 안 동반은 별도 확인. 얼음이나 물가 접근 금지.',oldNews,{rank:10,kind:'강·물안개',range:'70~110분',walk:'가까운 주차장 선택',nav:'두물머리 주차장',status:'1시간 이상 드라이브 후보. 산·안개 때문에 실제 해가 보이는 시각은 늦어질 수 있어요.',photo:'./sunrise-images/dumulmeori.jpg',photoCredit:'경기도청 · 경기도 뉴스포털(공공누리 제1유형)',photoLink:familyNews,photoLabel:'두물머리 현장 사진'})),
  make('sunrise-waemok','왜목마을 해변','당진 석문','충남 당진시 석문면 왜목길 9',110,'sea',[37.044581,126.526096],
    details('동쪽 바다가 열린 서해 일출 명소. 노적봉·장고항 방향에서 올라오는 해가 유명해요.','왜목마을 공영주차장 · 석문면 교로리 847-71. 행사일 차량 통제 및 대체 주차 확인.','해변 야외 동반 규정은 현장 확인. 인파·갯바위·방파제 접근 금지. 강풍·주의보 때는 방문 보류.','https://www.dangjin.go.kr/prog/tursmCn/tour2/sub02_01_03/view.do?cntno=81',{rank:11,kind:'바다',range:'90~130분',walk:'해변 인근 주차',nav:'왜목마을 공영주차장',status:'먼 거리 후보. 올해 별도 공식 행사 미개최 보도(12/31). 당진시 안전관리 시행, 통제·주차 최신 공지 확인. 이번 한파에는 가까운 내륙을 추천.',photoLink:'https://www.dangjin.go.kr/prog/tursmCn/tour/sub04_01_15/view.do?cntno=130',photoLabel:'당진시 관광자료·해맞이 소개'}))
];

// 2027-01-01 only. OSRM/OSM driving matrix queried 2026-12-31 from
// 37.2956071,126.9926293 (대평로 85). No live traffic or holiday restrictions.
// [road km, OSRM min, planned min..max, parking/walk allowance, sunrise KST minutes, endpoint]
const routePlans = {
  'banghwasuryujeong': [3.7,5.2,10,15,15,466,'연무동 공영주차장 인근'],
  'sunrise-wangsong': [4.5,6.3,10,20,30,466,'왕송못동로 공원 인근(행사 임시주차장 위치는 별도 확인)'],
  'manseok-park': [1.3,2.2,5,10,10,466,'만석공원 제5공영주차장 인근'],
  'gwanggyo-lake': [9.4,11.2,15,25,25,465,'행복한들 제2주차장 주변 광교호수로 접근도로'],
  'sunrise-sihwa': [45.9,49.4,50,70,45,467,'시화나래휴게소 주변'],
  'sunrise-geobuk': [32.2,37.0,40,55,30,467,'거북섬로 113 주변(주차장 별도 확인)'],
  'sunrise-banwol': [13.3,17.0,20,30,30,466,'반월호수 수변공원 주변'],
  'sunrise-gosam': [44.0,44.4,45,60,25,464,'고삼호수로 월향리 주변(정확한 임시주차장 좌표 미확인)'],
  'sunrise-pyeongtaek': [56.7,48.9,50,65,20,465,'모래톱공원 주변 평택호길'],
  'sunrise-dumul': [55.5,55.2,55,75,35,465,'두물머리 관광지 주변 도로'],
  'sunrise-waemok': [89.8,78.7,80,100,45,467,'왜목마을 해변 주변']
};
export const sunrisePlan = id => {
  const r = routePlans[id];
  if (!r) return null;
  const [km,routeMin,driveMin,driveMax,parkingWalk,sunrise,endpoint] = r;
  const arrive = sunrise - 20;
  const depart = Math.floor((arrive-driveMax-parkingWalk)/5)*5;
  return {km,routeMin,driveMin,driveMax,parkingWalk,sunrise,endpoint,arrive,depart};
};
