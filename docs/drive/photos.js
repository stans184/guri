// Venue photos shown from each place's 반려생활 listing, and park photos from Wikimedia
// Commons (both credited and linked in the detail sheet). First photo = listing's main photo.
// A place without an entry, or a photo that fails to load, keeps its illustration.
const base = 'https://files.ban-life.com/store/';
const listing = id => 'https://ban-life.com/store/view?id=' + id + '&type=s';
const entry = (id, ...files) => ({credit:'반려생활', link:listing(id), urls:files.map(f => base + f)});
// Photos from a 반려생활 visit story (not a listing).
const story = (id, ...files) => ({credit:'반려생활', link:'https://ban-life.com/content/' + id, urls:files.map(f => 'https://files.ban-life.com/content/' + f)});
// Freely licensed photos of parks and landmarks from Wikimedia Commons, as 'hash path/file name'.
const commons = (credit, ...files) => ({credit,
  link:'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(files[0].split('/')[2]),
  urls:files.map(f => {
    const [x, xy, name] = f.split('/'), file = encodeURIComponent(name);
    return 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + x + '/' + xy + '/' + file + '/960px-' + file;
  })});

export const photos = {
  // 고매커피
  '1990580267': entry(12139,
    '2020/07/1213921594281583.jpg',
    '2020/07/1213911594281585.jpg',
    '2020/07/1213931594281581.jpg',
    '2020/07/1213941594281577.jpg',
    '2025/09/121395d1da489c-5ab6-4d1d-b537-5fbb877d7777.jpg'),
  // 한옥 카페 감뜰
  '1450712156': entry(26742,
    '2025/10/2674214d0af126-645c-4982-a94e-ea0c0052621d.jpg',
    '2025/10/2674228b0a3ed8-60d5-4e20-b062-41cc6b90c2a0.jpg',
    '2025/10/2674235a88b998-5ace-4bd4-aef1-44107e4b5abe.jpg',
    '2024/07/267421921da062-e7ec-4d5d-a884-640864652a7b.jpg',
    '2025/10/267425cda16307-c154-4823-a861-af5d65295a3c.jpg'),
  // CMC 카페모던코드
  '1774195386': entry(26745,
    '2024/07/26745110ee95c3-1299-4e2d-9ef9-bf29fadbc803.jpg',
    '2025/11/267452578478da-5f50-4dae-9797-99f968a9beb2.jpg',
    '2025/11/26745378401032-9595-49d0-b30a-c86fba3c5e3a.jpg',
    '2025/11/2674548c6f60e5-cc03-459d-aa6f-9b0b2ea0b5ce.jpg',
    '2025/11/2674559aad82b5-90ac-4d63-b61f-389d694e026e.png'),
  // 화림원
  '1682976505': entry(24350,
    '2023/08/243507c3d3a5ba-1934-4d64-b8f1-c65db6294f84.jpg',
    '2025/09/243502a4fb9e06-cbe0-4a32-a932-02ba2014af2b.jpg',
    '2023/08/2435097992e9b9-56b5-4c57-b4ca-204f57c7b829.jpg',
    '2023/08/243502f2acdaee-b650-42d3-b5d9-5ca27ed5d950.jpg',
    '2023/08/243503b8a5bf85-f07e-4146-b4d1-cd0df3e2ad58.jpg'),
  // 도나스데이 본점
  '1656762571': entry(31556,
    '2026/06/315561c5e995aa-0e09-4863-82f6-e3e28736b059.jpg',
    '2026/06/315562d6cc892c-9d9b-4c6b-b638-6ed5e4f2bf34.jpg',
    '2026/06/3155630c6635ea-409e-4b8c-8476-e8ec7f67d65f.jpg',
    '2026/06/31556499e1fb35-fa9d-4901-b0cf-1cb2db55f966.jpg',
    '2026/06/315564f70230f7-c5f8-4408-9776-39b1df09e3b6.jpg'),
  // 테이퍼커피
  '1106293619': entry(23699,
    '2025/08/236991e44e6be9-4555-46d7-8c44-8c848e1d905d.jpg',
    '2025/08/2369927522538f-a73a-4fac-9bcc-508614c5f2c2.jpg',
    '2025/08/2369933bc5c3f0-6e34-4979-bee4-88762a6b47d6.jpg',
    '2025/08/236994f533e170-eaf1-4ab5-93f4-07454fdd4091.jpg',
    '2025/08/23699526431195-cd8f-4af1-b3d8-a3d3ec220b49.jpg'),
  // 몽뻬르베이커리카페
  '1182668249': entry(24433,
    '2025/10/2443312adb0e4f-78df-4d8e-a34a-341f149fd3a4.jpg',
    '2025/10/24433243339fec-cdbe-41c5-8705-feb97cce4c04.jpg',
    '2025/10/24433363f5b515-acf2-48fa-8e0b-cf9ed8f88d5e.jpg',
    '2025/10/244334de6ba105-3d78-4c83-b0a6-b0e87c982102.jpg',
    '2025/10/24433521d6dde5-e523-4372-803c-eb42e36f1b14.jpg'),
  // 웁스어데이지 의왕점
  '1950148018': entry(15333,
    '2024/07/15333142cf1327-e902-40bd-85b7-ef57feb326c3.jpg',
    '2024/07/153332ff953bd6-2f8d-44ab-9544-8519799110f3.jpg'),
  // 가배정원
  '1355181960': entry(15957,
    '2023/08/1595711fd0c40b-d971-426c-98f2-8652148eafa5.jpg',
    '2023/08/1595726d58fdf5-1d49-46b1-9640-1bb2947eafe1.jpg',
    '2023/08/159573404bd658-2e1d-4d79-a288-2690a170269f.jpg',
    '2023/08/159574766b51a5-73bb-47ee-bd83-70763ae022d8.jpg',
    '2023/08/15957597d8b487-a0ba-4241-b4d4-57c1bf07a925.jpg'),
  // 고풍차
  '1015143556': entry(22600,
    '2023/05/226001c283cc07-1aa5-4b4a-9fc4-e7e9c833f02b.jpg',
    '2023/05/22600235f6ed07-d47c-44a9-a66a-f099fab1bdad.jpg',
    '2023/05/22600347389145-8dd7-4fe0-ad42-2864ccbbade0.jpg',
    '2023/05/226004c1f57f40-6d64-4546-938f-d8a6e24052ae.jpg',
    '2023/05/2260051ad753c5-59ad-4a9d-84eb-b9bc9a80a890.jpg'),
  // 산골수목원
  '1879138051': entry(29480,
    '2025/07/294801a0a422d1-3f0a-4446-a79f-b9c79623415e.jpg',
    '2025/07/29480219dfa1da-df15-4376-9035-02b99a6586a8.jpg',
    '2025/07/29480367843bc9-959f-473b-b514-3b67c5996a89.png',
    '2025/07/2948040e4d0d45-a4da-4c87-b5cb-6cd6e32196a2.png',
    '2025/07/29480522b983ed-affe-4294-82ad-a84ad330936f.jpg'),
  // 청화공간
  '1966484868': entry(15175,
    '2022/04/151751b6dabecb-a42c-4173-b3c6-83f87f897878.jpg',
    '2022/04/1517529719a4e3-964c-4c6e-8f7f-8311362b9239.jpg',
    '2022/04/151753697c6a28-f533-4b22-9728-4fd5ffa6f9d9.jpg',
    '2022/04/151754bc56f594-5d49-4f99-90b3-4e3e2d8f2922.jpg',
    '2022/04/15175545bf9679-59e3-4515-86ab-00cd49dc07a7.jpg'),
  // 카페 제니래빗
  '1683981649': entry(22212,
    '2023/04/222121c7422cec-cfcd-4c95-b6fe-06cb7dbdf10d.jpg',
    '2023/04/222122cddabf0b-6837-4bd6-9654-944844985f8a.jpg',
    '2023/04/22212317be4956-b555-4608-b016-e3655d8c610c.jpg',
    '2023/04/222124f915a055-253b-4f1f-8ebb-173af65100c4.jpg',
    '2023/04/222125ff3e25ed-8528-4eb6-b5a2-97d056a0db3c.jpg'),
  // 어흥당
  '1618915558': entry(28020,
    '2024/11/2802013a164b0a-5ff9-446c-b90d-6953ccb56ad3.jpg',
    '2025/11/2802028e43c13d-47ef-4b90-888c-e3c59b619bf3.jpg',
    '2025/11/2802038d9c6de5-d89f-4556-a5aa-c58c19b43cb7.jpg',
    '2025/11/280204b398987c-010b-4346-aeb4-7d0a4872c8a0.jpg',
    '2025/11/2802053f0cd5e5-9b62-4c6f-b384-007469527704.jpg'),
  // 사이숲
  '1366372089': entry(22766,
    '2023/07/227661fd050229-ec35-430f-861b-a469fb96d1f4.jpg',
    '2023/07/227662b53a9c53-5214-4ef1-8651-9699474e4f95.jpg',
    '2023/07/227663a491e130-6c1c-43cf-8539-88ad16a9f571.jpg',
    '2023/07/22766472472b34-95b5-4a3f-bc4a-4c90e13bc781.jpg',
    '2023/07/227665b7309392-e5b3-45fb-a9b8-fc3a6f5e547a.jpg'),
  // 블루웨이브커피 거북섬점
  '1037711393': entry(15955,
    '2022/06/159551cbad5847-0164-4f77-a62d-167707498d66.jpg',
    '2022/06/1595527f0cbb6e-f914-48bb-ab87-efeaed7b564e.jpg',
    '2022/06/159553764f4623-22f1-4fe3-8f6a-09b8367650e6.jpg',
    '2022/06/15955458924b52-eb58-42d9-baf8-6698f65f74c1.jpg',
    '2022/06/159555e62d8dee-f253-4bd2-9bb0-456a91e401b6.jpg'),
  // 코울러
  '1173042676': entry(17166,
    '2022/08/17166110cf65ba-bdbb-4428-a79b-60cd3a206b48.jpg',
    '2022/08/1716625760f8f5-c4a6-4307-8489-7ec9bac91d45.jpg'),
  // 러셀브런치
  '1240832908': entry(18968,
    '2023/01/189681b775dd3a-29e7-4572-82fd-9f791aae5c35.jpeg',
    '2023/01/189682cef2b6bb-2ad4-4ac8-8385-0b0248dbe893.jpeg',
    '2023/01/1896836c9ecaea-1a24-4b31-896f-450ec8ef59d2.jpeg',
    '2023/01/18968467c508d4-b06c-49fa-a229-c87785e25ab1.jpeg',
    '2023/01/1896856bd81106-34ea-48f4-905f-c6d6bd18781e.jpeg'),
  // 기븐조잇 광교본점
  '1869054456': entry(22158,
    '2023/04/22158136d63c53-85ce-4c34-8d59-e027c1eaa177.jpg',
    '2023/04/22158238b58f0a-baec-4403-b633-bda6ec137f9f.jpg',
    '2023/04/221583afa24e8d-38f2-44f4-85d0-6cc1f98c3150.jpg',
    '2023/04/22158435bc47d7-a5e2-45f6-9110-840920578678.jpg',
    '2023/04/221585d3a65ca4-5dc6-4ecc-abc1-45a46e08798a.jpg'),
  // 버브
  '1061672879': entry(30468,
    '2025/11/3046812f10ca2c-a683-4820-b706-05c9c7381b3a.jpg',
    '2025/11/30468205b25760-8bd4-4903-aa32-bb12c59cc4d5.jpg',
    '2025/11/304683ca8ed4b2-00ff-4f57-8459-b5e5b7dce111.jpg',
    '2025/11/304684b9297247-2c2a-49e6-b39c-413120d84445.jpg',
    '2025/11/30468559f0e484-6bed-47a4-aac8-1b7dcb8e8c6f.jpg'),
  // 맨션1102 동탄점
  '1817618720': entry(19523,
    '2024/07/1952314c7ff9bf-6777-47a7-8839-e39be4f881ff.jpg',
    '2025/10/19523258d28744-186c-47f5-bd8e-6854ec0e18f8.jpg',
    '2022/11/1952318d10ddc6-6cb8-4eca-8243-c5d0e6399c0f.jpg',
    '2022/11/1952325a2d376a-7444-4092-940c-1fb9da97e0d0.jpg',
    '2022/11/1952339249560e-27ba-4a75-ac8c-09a213b4ecfb.jpg'),
  // 렐리쉬 안산
  '1969460212': entry(23685,
    '2023/07/23685186915f3c-1d7c-4ba2-88c0-3b002eecff40.jpg',
    '2023/07/236852b6724d05-b541-43be-92ec-000bbbd761c4.jpg',
    '2023/07/2368537f679582-fe15-4e9c-a4d3-3c0bd616021e.jpg',
    '2023/07/2368548eb13fb1-720e-4ef2-9ac4-f665f68c0c55.jpg',
    '2023/07/236855947b7b49-67e0-431a-a3f1-d10a006bf600.jpg'),
  // 카페하루
  '1342948721': entry(15959,
    '2022/07/1595912600d9a7-ded2-4f20-9c8d-7c39e851585d.jpg',
    '2022/07/15959201ef7ee0-6962-453a-9d4e-3f2ce9992d32.jpg',
    '2022/07/1595933f4201ec-7473-4ee5-9edc-88220ce7a2ce.jpg',
    '2022/07/159594a92209b9-c4af-4eb4-8e6f-484f0ee825d5.jpg',
    '2022/07/1595952a5d8aa2-e429-46e8-9a7f-5de756a25204.jpg'),
  // 인유어코너
  '1998519406': entry(26328,
    '2024/06/263282ff9b701e-13d4-4f12-b45c-462556a7bf46.jpg',
    '2024/06/26328104875fac-9af4-46c4-9ac8-d3699563a2a6.jpg',
    '2025/10/263283372fbb99-4f83-4025-8c46-23e5ffe11fd8.jpg',
    '2025/10/263284c5f91483-09c9-4fd3-94e1-7f0ea123de28.jpg',
    '2025/10/263285e7f3f410-3bae-4a5e-8e4b-770a92bb8113.jpg'),
  // 카페써밋
  'cafe-summit': entry(19766,
    '2023/01/197661c8df5e6d-a87c-45e9-b764-6a0f6f2c0d7e.jpg',
    '2023/01/197662a3f472ed-7a5f-4bee-ad78-5ae1eeef6e1c.jpg',
    '2023/01/197663d45f14b5-0c41-4c8d-b637-b8c47b41698a.jpg',
    '2023/01/1976646e251f67-fef1-4e1a-8440-6b54908daa3b.jpg'),
  // 버트
  'beoteu': entry(26924,
    '2024/08/2692412a6067df-64ca-4d81-96e8-179939819f13.jpg',
    '2024/08/2692420d7b291b-efb0-4ef5-853e-5ff592c9e258.jpg',
    '2024/08/269243829eb359-acaa-4592-a7b8-18bfe21a9104.jpg',
    '2024/08/26924449615250-a52c-4c05-89e0-d8559dc35d95.jpg'),
  // 광교호수공원
  'gwanggyo-lake': commons('Moonhayun · CC BY-SA 4.0',
    'b/b0/광교호수공원.jpg'),
  // 수원화성 성곽길
  'hwaseong-fortress': commons('Bernard Gagnon · CC0',
    'b/bc/Changnyongmun_(East_Gate)_01.jpg',
    '5/54/Changnyongmun_(East_Gate)_02.jpg',
    '7/76/Hwaseong_Fortress_03.jpg',
    'd/d2/Hwaseong_Fortress_05.jpg'),
  // 방화수류정·용연
  'banghwasuryujeong': commons('Jpbarrass · Bernard Gagnon · CC0/PD',
    '7/7a/Banghwasuryujeong_-_Hwaseong_Fortress_-_Daytime_-_2008-10-17.JPG',
    '3/35/Hwaseong_Fortress_02.jpg'),
  // 독산성 세마대지
  'doksanseong': commons('Korearoadtour · CC BY-SA 4.0',
    'a/a4/독산성과-세마대지-1.jpg',
    '0/08/독산성과-세마대지-2.jpg',
    '0/0d/독산성과-세마대지-3.jpg',
    'd/d3/독산성과-세마대지-4.jpg'),
  // 서호공원
  'seoho-park': commons('Yeoncong323 · CC BY-SA 4.0',
    '0/0e/서호공원.jpg'),
  // 만석공원
  'manseok-park': commons('수원시 · CC BY-SA 4.0',
    '8/8d/만석거.jpg'),
  // 용주사
  'yongjusa': commons('한국불교문화사업단 · CC BY-SA 4.0',
    'a/ae/용주사1.JPG'),
  // --- 식당 ---
  // 달마시안 스타필드 수원점
  'dalmatian-starfield': story(12170,
    '2024/02/body_1706970234.jpg',
    '2024/02/body_1706969881.jpg'),
  // 몽상가옥
  'mongsang-gaok': story(17243,
    '2026/08/body_1787925994.JPEG',
    '2026/08/body_1787925972.JPEG',
    '2026/08/body_1787925961.JPEG',
    '2026/08/body_1787925982.JPEG',
    '2026/08/body_1787925910.JPEG'),
  // 삼학도 광교점
  'samhakdo-gwanggyo': story(17280,
    '2026/09/body_1789992828.jpg',
    '2026/09/body_1789913850.jpg',
    '2026/09/body_1789911530.jpg',
    '2026/09/body_1789913971.jpg',
    '2026/09/body_1789910989.jpg'),
  // 마담마담
  'madam-madam': story(9032,
    '2023/01/body_1674639812.jpeg',
    '2023/01/body_1674639841.jpeg',
    '2023/01/body_1674639763.jpeg',
    '2023/01/body_1674639775.jpeg',
    '2023/01/body_1674639861.jpeg'),
  // 계미굴 행궁점
  'gyemigul': entry(22875,
    '2023/05/228755bf36d48d-88a3-46cd-a7d2-2fbc52d4d176.jpg',
    '2023/05/22875627679f72-8049-499c-a99c-c887fde34112.jpg',
    '2023/05/22875762ae8ea3-295b-4113-b883-c8e1cd091d84.jpg',
    '2023/05/228758a37767be-43a5-4480-87f1-9af45206e0cf.jpg',
    '2023/05/2287591e2201d7-1569-4e76-a83f-8c16411f3046.jpg'),
  // 오이도조개92
  'oido-jogae92': entry(25367,
    '2026/09/2536710c9a20b8-6247-4047-b313-514e84e813dc.png',
    '2024/02/2536719c6d0b3b-c79f-43f4-9b90-bb50b99aebef.jpg',
    '2024/02/25367203261a7d-d62d-48a7-8517-3b68cbd38347.jpg',
    '2024/02/253673f49c37ff-2f31-463c-8874-b523ae8be2fd.jpg',
    '2024/02/25367477b75b65-c08a-44bf-88a6-9beb94062b15.jpg'),
  // 유포리 바베큐장
  'yupori-bbq': entry(31198,
    '2026/02/3119818e2dac76-8f6b-41b4-956a-bb5372bad212.jpeg',
    '2026/02/3119823c437d60-0677-4b20-81e3-d113f77cbb05.jpeg',
    '2026/02/311983dde953f7-eb25-468f-9b9b-356be6c14a8d.jpeg',
    '2026/02/311984fc4c11ca-2413-485f-91f7-a77b583c05ec.jpeg',
    '2026/02/31198550abfd88-fbae-4ad3-abe3-7828fd18c7d7.jpeg'),
  // 고고캠
  'gogocamp': entry(28363,
    '2025/11/28363137c7a010-c572-437a-8d56-8a46fa19845e.jpg',
    '2024/12/2836312f46468e-4e38-4469-a048-bf9eb08be36d.jpg',
    '2025/11/2836339242266e-8e4f-4929-8678-9baf35ae93fa.jpg',
    '2024/12/2836349b664725-b3e9-4451-9733-e0c83110a0c9.jpg',
    '2024/12/283632fa0bac79-9f69-4d66-905e-fdd810d8ddab.jpg'),
  // 묵리숲
  'mukri-forest': entry(27043,
    '2025/07/2704312498b0f2-e6d1-413d-961d-b3e953536937.jpg',
    '2025/07/27043239f574f0-2748-4d1c-90ef-13bdde4ea4b0.jpg',
    '2025/07/270433db4992b5-d635-483b-86ce-4dc3b5bf5c90.jpg',
    '2025/07/2704346b49c706-c033-463a-aa29-90ed28069012.jpg',
    '2025/07/270435a9d505d4-f7e6-4cea-9479-702b31ec88bb.jpg'),
  // 해피버트데이
  'happy-burtday': entry(29290,
    '2025/04/292901f2cfc3ba-47ba-4cfc-857c-ed9e6347948b.jpg',
    '2025/04/292902c0548f19-26a6-4956-a450-abf2e863ba33.jpg',
    '2025/04/292903be9f1c4d-31c5-40ff-bb25-456474f07fcf.jpg',
    '2025/04/2929047c7e553e-9c0b-4a30-994a-faa82c497175.jpg',
    '2025/04/292905c466ee44-3d10-4aa1-96ab-4c26cbbd8457.jpg'),
  // 명촌 두루치기
  'myeongchon': story(9816,
    '2023/04/body_1682495817.jpg',
    '2023/04/body_1682495849.jpg',
    '2023/04/body_1682495863.jpg',
    '2023/04/body_1682495915.jpg'),
  // 약초명가
  'yakcho-myeongga': story(11148,
    '2023/09/body_1694453887.jpg',
    '2023/09/body_1694453935.jpg',
    '2023/09/body_1694453996.jpg',
    '2023/09/body_1694454254.jpg',
    '2023/09/body_1694454261.jpg'),
  // 우심 판교점
  'usim-pangyo': entry(23522,
    '2023/07/235221d5adc214-f9f6-42a6-897a-8fce2c97757e.jpg',
    '2023/07/235222522ab9ab-c2da-4afa-9270-080e3e7a80c3.jpg',
    '2023/07/2352232f5cba0c-5406-4336-84ab-a0bf4b5e0c86.jpg',
    '2023/07/235224508c2de4-b62e-4792-9c21-743e64df79ed.jpg',
    '2023/07/23522598fec032-233c-4476-b364-747220989af6.jpg'),
  // 산앤들
  'sanandeul': entry(12995,
    '2025/11/129951fd824ff1-116c-4ab7-9852-62272182832b.jpg',
    '2025/11/12995214e1347b-01b9-404d-a65d-f578dc7fe945.jpg',
    '2020/12/1299511608786531.jpg',
    '2020/12/1299521608786535.jpg',
    '2020/12/1299531608786529.jpg'),
  // 옛고을정육
  'yetgoeul': entry(31612,
    '2026/07/316121b95eb742-0299-4f05-bdf0-f90212110067.jpg',
    '2026/07/316122c339f330-6094-4ea3-9eaa-f3d2cd630e38.jpg',
    '2026/07/31612382f281bf-9d5e-453f-907c-d68fe2ba4df7.jpg',
    '2026/07/3161247cd2d8fb-6d8c-4912-9219-13193d290643.jpg',
    '2026/07/31612509970033-b4e6-4288-a2ae-f613a7b4c00b.jpg'),
  // 스케줄 동탄
  'schedule-dongtan': entry(25628,
    '2024/04/25628131a58b74-9397-4327-abd0-5d7952658066.jpg',
    '2024/04/256282b1e94ae0-d7a0-4842-9cbb-36f80255ab6f.jpg',
    '2024/04/25628302d2c00f-fff1-4927-9f8c-9436ad9267bf.png',
    '2024/04/2562841b1d2b60-9d79-4d1c-aafa-0d9d9aca8707.jpg',
    '2024/04/25628596a9f1e6-200b-4f32-81c1-7e56d194e0cf.jpg')
};
