import { BgmTrack, MyArtworkItem, TasteItem, UserHompy } from '../types';
import { withBaseUrl } from '../utils/assetUrl';
import myworkDeskImg from '../assets/images/mywork_y2k_room_desk_1796097317795.jpg';
import myworkMoodboardImg from '../assets/images/mywork_vintage_moodboard_1796097317062.jpg';

export const FICTIONAL_HOMPY_IDS = new Set(['user_hara', 'user_junho', 'user_sohee', 'user_minwoo']);
export const FICTIONAL_AUTHOR_KEYWORDS = ['하라', '준호', '소희', '민우', '익명 1촌'];

export function isFictionalAuthor(authorName: string, authorHompyId?: string, explicitFlag?: boolean): boolean {
  if (typeof explicitFlag === 'boolean') return explicitFlag;
  if (authorHompyId && FICTIONAL_HOMPY_IDS.has(authorHompyId)) return true;
  return FICTIONAL_AUTHOR_KEYWORDS.some((kw) => authorName.includes(kw));
}

export const INITIAL_MY_ARTWORKS: MyArtworkItem[] = [
  {
    id: 'mywork_1',
    indexLabel: '01',
    title: 'Y2K 핑크 & 라임 코디 플랫레이',
    medium: '직접 큐레이션 · 3D 의상 연계',
    sourceNote: '사용자 업로드 이미지',
    description: '2000년대 초반 Y2K 감성의 베이비핑크 상의, 라임 벨루어 팬츠, 바게트백 조합을 한 컷에 담아낸 취향 이미지입니다.',
    imageUrl: withBaseUrl('/assets/aistudio/image_23635061.png'),
    isCustomUploaded: false
  },
  {
    id: 'mywork_2',
    indexLabel: '02',
    title: '2004년 나의 브라운관 책상 풍경',
    medium: '레트로 룸 비주얼 · AI 보조 제작',
    sourceNote: 'AI 이미지 생성 (Gemini)',
    description: '베이지색 CRT 모니터, 분홍 폴더폰, CD 플레이어와 따뜻한 스탠드 조명이 어우러진 2000년대 초반 내 방 책상 무드입니다.',
    imageUrl: myworkDeskImg,
    isCustomUploaded: false
  },
  {
    id: 'mywork_3',
    indexLabel: '03',
    title: '밀레니엄 다이어리 & 디카 무드보드',
    medium: '감성 정물 콜라주 · AI 보조 제작',
    sourceNote: 'AI 이미지 생성 (Gemini)',
    description: '실버 컴팩트 디카, 스티커로 꾸민 손글씨 다이어리, 체크 패브릭과 찻잔으로 구성한 아날로그 취향 조각 모음입니다.',
    imageUrl: myworkMoodboardImg,
    isCustomUploaded: false
  }
];

export const DEFAULT_BGM_TRACKS: BgmTrack[] = [
  {
    id: 'bgm_y',
    title: 'Y (Please Tell Me Why)',
    artist: '프리스타일 (Free Style)',
    year: 2004,
    durationSec: 254,
    mood: '감성 발라드/힙합',
    notesData: [],
    priceAcorns: 0,
    isPurchased: true
  },
  {
    id: 'bgm_cat',
    title: '낭만고양이',
    artist: '체리필터 (Cherry Filter)',
    year: 2002,
    durationSec: 215,
    mood: '신나는 록',
    notesData: [],
    priceAcorns: 0,
    isPurchased: true
  },
  {
    id: 'bgm_loved',
    title: '사랑했나봐',
    artist: 'YB (윤도현밴드)',
    year: 2005,
    durationSec: 240,
    mood: '아련한 록발라드',
    notesData: [],
    priceAcorns: 5,
    isPurchased: false
  },
  {
    id: 'bgm_fly',
    title: 'Fly (Feat. Amin. J)',
    artist: '에픽하이 (Epik High)',
    year: 2005,
    durationSec: 202,
    mood: '희망찬 힙합',
    notesData: [],
    priceAcorns: 5,
    isPurchased: false
  },
  {
    id: 'bgm_snow',
    title: '눈의 꽃',
    artist: '박효신',
    year: 2004,
    durationSec: 338,
    mood: '겨울 감성 발라드',
    notesData: [],
    priceAcorns: 5,
    isPurchased: false
  },
  {
    id: 'bgm_thorn',
    title: '가시',
    artist: '버즈 (Buzz)',
    year: 2005,
    durationSec: 241,
    mood: '국민 록발라드',
    notesData: [],
    priceAcorns: 5,
    isPurchased: false
  },
  {
    id: 'bgm_lovely',
    title: '사랑스러워',
    artist: '김종국',
    year: 2005,
    durationSec: 218,
    mood: '귀여운 댄스팝',
    notesData: [],
    priceAcorns: 5,
    isPurchased: false
  },
  {
    id: 'bgm_address',
    title: '수취인불명',
    artist: '프리스타일 (Free Style)',
    year: 2006,
    durationSec: 260,
    mood: '아련한 힙합',
    notesData: [],
    priceAcorns: 5,
    isPurchased: false
  }
];

export const INITIAL_TASTE_ITEMS: TasteItem[] = [
  {
    id: 'taste_y2k_flatlay',
    title: '2000s Y2K 핑크&라임 벨루어 OOTD 플랫레이',
    category: 'fashion',
    imageUrl: withBaseUrl('/assets/aistudio/image_23635061.png'),
    description: '침대 위에 펼쳐놓은 2000년대 정통 Y2K 틴에이저 감성 코디. 베이비핑크 레이스 티에 라임 벨루어 숏팬츠, 아이팟 나노와 퀼팅 바게트백까지 완벽한 조합!',
    author: '나 (미니홈피 주인)',
    createdAt: '2004.10.25 16:30',
    likesCount: 528,
    isLiked: true,
    isScrapped: true,
    moodTags: ['#Y2K코디', '#핑크라임', '#아이팟나노', '#바게트백', '#벨루어'],
    model3dUrl: withBaseUrl('/models/clothing-set.glb'),
    modelLabel: 'Y2K 핑크&라임 의상 세트 3D',
    defaultViewMode: '2d',
    pins: [
      {
        id: 'pin_y2k_1',
        xPercent: 49,
        yPercent: 38,
        itemName: '베이비핑크 레이스 트림 보트넥 캡소매 티',
        brand: '쥬시 꾸뛰르 (Juicy Couture Vintage)',
        price: 48000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'fashion',
        note: '밑단 레이스 레이어드와 쇄골 라인이 돋보이는 00년대 핏'
      },
      {
        id: 'pin_y2k_2',
        xPercent: 54,
        yPercent: 82,
        itemName: '라임 옐로우 테리 벨루어 드로스트링 숏팬츠',
        brand: '베이비 패트 (Baby Phat)',
        price: 39000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'fashion',
        note: '타올지처럼 부드럽고 쫀쫀한 벨루어 소재'
      },
      {
        id: 'pin_y2k_3',
        xPercent: 78,
        yPercent: 52,
        itemName: '빈티지 핑크 퀼팅 체인 숄더 바게트백',
        brand: '베라 브래들리 (Vera Bradley Vintage)',
        price: 58000,
        currency: 'KRW',
        buyUrl: 'https://www.wconcept.co.kr',
        category: 'fashion',
        note: '어깨에 딱 걸쳤을 때 겨드랑이에 쏙 들어오는 미니 숄더백'
      },
      {
        id: 'pin_y2k_4',
        xPercent: 78,
        yPercent: 41,
        itemName: '애플 아이팟 나노 (iPod Nano 1st Gen) 라임 & 키티 스트랩',
        brand: 'Apple (Vintage 2005)',
        price: 89000,
        currency: 'KRW',
        buyUrl: 'https://smartstore.naver.com',
        category: 'etc',
        note: '딸깍딸깍 클릭휠 손맛과 이어폰 줄 감성의 필수템'
      },
      {
        id: 'pin_y2k_5',
        xPercent: 18,
        yPercent: 78,
        itemName: '빅토리아 시크릿 핑크 스트라이프 코스메틱 파우치',
        brand: 'Victoria\'s Secret Pink',
        price: 26000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'etc',
        note: '반짝이 립글로스와 거울이 들어있는 휴대용 파우치'
      },
      {
        id: 'pin_y2k_6',
        xPercent: 49,
        yPercent: 12,
        itemName: '파스텔 핑크 와이드 벨벳 헤어밴드 머리띠',
        brand: '밀레니엄 틴',
        price: 14000,
        currency: 'KRW',
        buyUrl: 'https://www.wconcept.co.kr',
        category: 'fashion',
        note: '얼굴을 갸름하게 만들어주는 볼륨감 있는 헤어밴드'
      },
      {
        id: 'pin_y2k_7',
        xPercent: 88,
        yPercent: 71,
        itemName: '마크 제이콥스 데이지 플로럴 향수 (Eau So Fresh)',
        brand: 'Marc Jacobs',
        price: 74000,
        currency: 'KRW',
        buyUrl: 'https://www.oliveyoung.co.kr',
        category: 'etc',
        note: '꽃잎 캡이 사랑스러운 산뜻한 과일향 향수'
      }
    ]
  },
  {
    id: 'taste_y2k_3d_set_card',
    title: '3D 입체 Y2K 의상 세트 쇼룸 (클릭 시 3D 뷰어)',
    category: 'fashion',
    imageUrl: withBaseUrl('/assets/aistudio/image_68dd9690.png'),
    description: '사진을 클릭하면 360도 회전하고 확대해서 볼 수 있는 3D 의상 세트 스튜디오가 열립니다! 싸이월드 핑크/오렌지 조명 아래 입체 핏과 디테일을 직접 돌려보세요.',
    author: '나 (미니홈피 주인)',
    createdAt: '2004.10.25 19:00',
    likesCount: 614,
    isLiked: true,
    isScrapped: true,
    moodTags: ['#3D의상세트', '#360도뷰어', '#Y2K코디', '#입체아카이브'],
    model3dUrl: withBaseUrl('/models/clothing-set.glb'),
    modelLabel: 'Y2K 의상 세트 3D 스튜디오',
    defaultViewMode: '3d',
    pins: [
      {
        id: 'pin_3d_set_1',
        xPercent: 50,
        yPercent: 36,
        itemName: 'Y2K 빈티지 풀 코디 의상 세트 (상의 + 하의 + 소품)',
        brand: '싸이스타일 셀렉트샵',
        price: 87000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'fashion',
        note: '3D 뷰어에서 360도 회전 및 확대해 원단과 실루엣을 확인할 수 있는 세트'
      },
      {
        id: 'pin_3d_set_2',
        xPercent: 52,
        yPercent: 68,
        itemName: '레트로 2000s 포인트 이너 & 레이어드 매치 아이템',
        brand: '밀레니엄 아카이브',
        price: 42000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'fashion',
        note: '가벼운 착용감과 Y2K 실루엣이 살아있는 데일리 매칭'
      }
    ]
  },
  {
    id: 'taste_y2k_af_henley',
    title: '아베크롬비 핫핑크&화이트 스트라이프 헨리넥 롱슬리브',
    category: 'fashion',
    imageUrl: withBaseUrl('/assets/aistudio/image_1c869a35.png'),
    description: '2000년대 하이틴 룩의 정석! 가슴 핑크 무스 자수 로고와 6버튼 헨리넥, 롤업 커프스 소매가 매력적인 아베크롬비 슬림핏 스트라이프 롱슬리브입니다.',
    author: '나 (미니홈피 주인)',
    createdAt: '2004.10.25 19:20',
    likesCount: 486,
    isLiked: true,
    isScrapped: true,
    moodTags: ['#아베크롬비', '#Y2K헨리넥', '#핑크스트라이프', '#하이틴룩'],
    model3dUrl: withBaseUrl('/models/clothing-set.glb'),
    modelLabel: '아베크롬비 헨리넥 · 3D 의상 스튜디오',
    defaultViewMode: '2d',
    pins: [
      {
        id: 'pin_af_henley_1',
        xPercent: 49,
        yPercent: 46,
        itemName: '아베크롬비 핫핑크&화이트 스트라이프 6버튼 헨리넥 롱슬리브',
        brand: 'Abercrombie & Fitch Vintage',
        price: 54000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'fashion',
        note: '허리 라인을 슬림하게 잡아주는 00년대 정통 롱 기장 헨리넥 핏'
      },
      {
        id: 'pin_af_henley_2',
        xPercent: 65,
        yPercent: 31,
        itemName: 'Y2K 딥 스쿱넥 레이어드 화이트 레이스 나시 이너',
        brand: '홀리스터 빈티지 (Hollister)',
        price: 19000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'fashion',
        note: '헨리넥 단추를 2~3개 풀고 레이스 이너를 살짝 보이게 매치하면 완벽'
      }
    ]
  },
  {
    id: 'taste_y2k_nyn_polo',
    title: 'NYN BEE BEE 90 빈티지 그레이 카라 캡소매 티셔츠',
    category: 'fashion',
    imageUrl: withBaseUrl('/assets/aistudio/image_90a99465.png'),
    description: '잔꽃무늬 퀼트 이불 위에 올려둔 2000년대 빈티지 차콜 그레이 폴로 티셔츠! 사진을 누르면 전용 3D 그레이 폴로 모델이 크림 스튜디오에서 바로 열립니다.',
    author: '나 (미니홈피 주인)',
    createdAt: '2004.10.25 19:35',
    likesCount: 412,
    isLiked: false,
    isScrapped: true,
    moodTags: ['#빈티지폴로', '#NYN레터링', '#3D그레이폴로', '#코티지Y2K'],
    model3dUrl: withBaseUrl('/models/nyn-gray-polo.glb'),
    modelLabel: 'NYN BEE BEE 90 그레이 폴로 3D',
    defaultViewMode: '3d',
    studioTheme: 'cream',
    pins: [
      {
        id: 'pin_nyn_polo_1',
        xPercent: 50,
        yPercent: 48,
        itemName: 'NYN BEE BEE 90 차콜 그레이 빅카라 캡소매 폴로 티셔츠',
        brand: 'NYN Vintage 2000s',
        price: 38000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'fashion',
        note: '로우라이즈 데님이나 미니 플리츠 스커트와 찰떡인 레트로 스포티 핏'
      },
      {
        id: 'pin_nyn_polo_2',
        xPercent: 18,
        yPercent: 22,
        itemName: '빈티지 잔꽃무늬 코튼 퀼트 침구 스프레드',
        brand: '메종 드 빈티지',
        price: 68000,
        currency: 'KRW',
        buyUrl: 'https://ohou.se',
        category: 'interior',
        note: '옷 플랫레이 사진 배경으로도 사랑받는 포근한 플로럴 퀼트'
      }
    ]
  },
  {
    id: 'taste_y2k_op_plaid',
    title: '오션 퍼시픽(Op) 파스텔 멀티 체크 슬림 반팔 셔츠',
    category: 'fashion',
    imageUrl: withBaseUrl('/assets/aistudio/image_a82553a5.png'),
    description: '핑크·옐로우·민트·라벤더 파스텔 체크 배색이 상큼한 Ocean Pacific 빈티지 반팔 셔츠. 사진을 누르면 전용 3D 체크 셔츠 모델이 핑크 스튜디오에서 바로 열립니다!',
    author: '나 (미니홈피 주인)',
    createdAt: '2004.10.25 19:50',
    likesCount: 539,
    isLiked: true,
    isScrapped: true,
    moodTags: ['#오션퍼시픽', '#파스텔체크', '#3D체크셔츠', '#Y2K반팔셔츠'],
    model3dUrl: withBaseUrl('/models/op-plaid-shirt.glb'),
    modelLabel: '오션 퍼시픽(Op) 파스텔 체크 셔츠 3D',
    defaultViewMode: '3d',
    studioTheme: 'cyPink',
    pins: [
      {
        id: 'pin_op_plaid_1',
        xPercent: 50,
        yPercent: 52,
        itemName: '오션 퍼시픽(Op) 파스텔 컬러블록 체크 슬림 반팔 셔츠',
        brand: 'Ocean Pacific Vintage',
        price: 46000,
        currency: 'KRW',
        buyUrl: 'https://www.wconcept.co.kr',
        category: 'fashion',
        note: '가벼운 면 체크 원단과 퍼프 캡소매, 허리 잘록한 클래식 프렙 핏'
      },
      {
        id: 'pin_op_plaid_2',
        xPercent: 37,
        yPercent: 38,
        itemName: 'Y2K 레이어드 화이트 리브드 크롭 탱크탑 이너',
        brand: '밀레니엄 셀렉트',
        price: 18000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'fashion',
        note: '단추를 살짝 오픈해 아우터처럼 걸쳐도 예쁜 데일리 이너'
      }
    ]
  },
  {
    id: 'taste_y2k_pink_polka',
    title: '핫핑크 화이트 도트 오프숄더 7부 튜닉 티셔츠',
    category: 'fashion',
    imageUrl: withBaseUrl('/assets/aistudio/image_6e0e768c.png'),
    description: '앤틱 플로럴 패치워크 퀼트와 어우러지는 사랑스러운 핫핑크 물방울 오프숄더 티셔츠! 사진을 누르면 전용 3D 핫핑크 도트 모델이 핑크 스튜디오에서 바로 열립니다.',
    author: '나 (미니홈피 주인)',
    createdAt: '2004.10.25 20:05',
    likesCount: 574,
    isLiked: true,
    isScrapped: true,
    moodTags: ['#핑크도트', '#오프숄더티', '#3D핑크도트', '#Y2K러블리'],
    model3dUrl: withBaseUrl('/models/pink-polka-top.glb'),
    modelLabel: '핫핑크 화이트 도트 오프숄더 3D',
    defaultViewMode: '3d',
    studioTheme: 'cyPink',
    pins: [
      {
        id: 'pin_pink_polka_1',
        xPercent: 49,
        yPercent: 48,
        itemName: '핫핑크 화이트 폴카도트 오프숄더 7부 튜닉 티셔츠',
        brand: '2000s 빈티지 셀렉트',
        price: 42000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'fashion',
        note: '넓은 밑단 밴딩과 7부 소매로 데님·미니스커트 어디에나 잘 어울림'
      },
      {
        id: 'pin_pink_polka_2',
        xPercent: 82,
        yPercent: 80,
        itemName: '앤틱 플로럴 패치워크 코튼 퀼트 베드 커버',
        brand: '로라애슐리 빈티지',
        price: 79000,
        currency: 'KRW',
        buyUrl: 'https://ohou.se',
        category: 'interior',
        note: '블루·베이지·플로럴 패치워크가 감성적인 빈티지 퀼트'
      }
    ]
  },
  {
    id: 'taste_retro_room_crt',
    title: '90s-00s 브라운관 CRT 모니터 & 앤틱 우드 침실',
    category: 'room',
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80',
    description: '어릴 적 싸이월드 로그인하고 바람의나라 켜놓던 시절의 방! 아날로그 브라운관 모니터와 따뜻한 주황 조명이 있는 빈티지 방.',
    author: '나 (미니홈피 주인)',
    createdAt: '2004.10.22 19:10',
    likesCount: 642,
    isLiked: true,
    isScrapped: true,
    moodTags: ['#90년대방', '#CRT모니터', '#빈티지인테리어', '#레트로컴퓨터'],
    pins: [
      {
        id: 'pin_crt_1',
        xPercent: 45,
        yPercent: 45,
        itemName: '레트로 베이지 CRT 볼록이 모니터 & 키보드 세트',
        brand: '삼성 매직스테이션 감성',
        price: 120000,
        currency: 'KRW',
        buyUrl: 'https://smartstore.naver.com',
        category: 'etc',
        note: '딸깍딸깍 기계식 버클링 스프링 키보드 소리가 일품'
      },
      {
        id: 'pin_crt_2',
        xPercent: 75,
        yPercent: 32,
        itemName: '바우하우스 오렌지 버섯 글래스 데스크 램프',
        brand: '아르떼미데 네시노',
        price: 185000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'interior',
        note: '어두운 방에서 켜면 00년대 필름 영화 느낌 연출'
      },
      {
        id: 'pin_crt_3',
        xPercent: 35,
        yPercent: 75,
        itemName: '레트로 체커보드 핸드메이드 파일 러그',
        brand: '빈티지 홈',
        price: 49000,
        currency: 'KRW',
        buyUrl: 'https://ohou.se',
        category: 'interior',
        note: '의자 바퀴 아래 깔아두기 좋은 포근한 러그'
      }
    ]
  },
  {
    id: 'taste_vintage_floral_sofa',
    title: '00년대 꽃무늬 레이스 패브릭 소파 & 원목 거실',
    category: 'furniture',
    imageUrl: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef5?auto=format&fit=crop&w=1000&q=80',
    description: '엄마 아빠 세대부터 물려받은 듯한 따스한 빈티지 플로럴 원목 가구들과 레이스 커튼이 어우러진 코지 인테리어.',
    author: '소희 (아늑한 원룸)',
    createdAt: '2004.10.15 14:20',
    likesCount: 318,
    isLiked: false,
    isScrapped: true,
    moodTags: ['#빈티지소파', '#꽃무늬원목', '#앤틱가구', '#코지홈'],
    pins: [
      {
        id: 'pin_sofa_1',
        xPercent: 52,
        yPercent: 58,
        itemName: '앤틱 플로럴 2인 패브릭 패치워크 원목 소파',
        brand: '로라애슐리 빈티지',
        price: 320000,
        currency: 'KRW',
        buyUrl: 'https://ohou.se',
        category: 'furniture',
        note: '구스다운 방석이 내장되어 폭신폭신한 착좌감'
      },
      {
        id: 'pin_sofa_2',
        xPercent: 25,
        yPercent: 42,
        itemName: '프렌치 레이스 러플 린넨 창문 커튼',
        brand: '메종 드 빈티지',
        price: 54000,
        currency: 'KRW',
        buyUrl: 'https://ohou.se',
        category: 'interior',
        note: '바람 불 때 살랑거리는 빈티지 레이스 패턴'
      },
      {
        id: 'pin_sofa_3',
        xPercent: 78,
        yPercent: 48,
        itemName: '황동 앤틱 갓스탠드 플로어 조명',
        brand: '일광조명',
        price: 89000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'interior',
        note: '줄을 당겨 켜는 클래식 풀체인 스위치'
      }
    ]
  },
  {
    id: 'taste_ulzzang_streetwear',
    title: '2000s 얼짱 반윤희 감성 벙거지 & 카고 바지 코디',
    category: 'fashion',
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80',
    description: '그 시절 싸이월드를 주름잡던 본더치 모자, 롤업 카고 팬츠, 컨버스 척테일러, 애니콜 폴더폰 목걸이 조합! 레트로의 정석.',
    author: '하라 (Y2K 빈티지)',
    createdAt: '2004.10.10 17:40',
    likesCount: 472,
    isLiked: false,
    isScrapped: false,
    moodTags: ['#얼짱룩', '#반윤희감성', '#카고팬츠', '#본더치', '#싸이월드스타'],
    pins: [
      {
        id: 'pin_street_1',
        xPercent: 52,
        yPercent: 20,
        itemName: '본더치 (Von Dutch) 레트로 자수 패치 트러커 캡',
        brand: 'Von Dutch Vintage',
        price: 52000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'fashion',
        note: '챙을 살짝 구부려 비스듬히 쓰는 게 포인트!'
      },
      {
        id: 'pin_street_2',
        xPercent: 48,
        yPercent: 42,
        itemName: '오버핏 레트로 바시티 후드 집업',
        brand: '클럽 모나코 빈티지',
        price: 68000,
        currency: 'KRW',
        buyUrl: 'https://www.musinsa.com',
        category: 'fashion',
        note: '소매통이 넓어서 손을 덮는 보호본능 핏'
      },
      {
        id: 'pin_street_3',
        xPercent: 50,
        yPercent: 75,
        itemName: '카키 멀티 스트링 카고 롤업 팬츠',
        brand: '카고 마스터',
        price: 59000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'fashion',
        note: '밑단 스트링을 조여 조거 또는 와이드로 투웨이 연출'
      }
    ]
  },
  {
    id: 'taste_vintage_turntable_desk',
    title: '아날로그 LP 턴테이블 & 오크 원목 오디오 데스크',
    category: 'furniture',
    imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1000&q=80',
    description: '작은 방 한 켠에 완성한 나만의 아날로그 음악 공간. LP판 돌려놓고 다이어리 쓰면 시간 가는 줄 몰라요.',
    author: '민우 (레트로 LP 디깅)',
    createdAt: '2004.10.05 21:05',
    likesCount: 512,
    isLiked: false,
    isScrapped: true,
    moodTags: ['#홈카페', '#턴테이블', '#LP수집', '#우드데스크'],
    pins: [
      {
        id: 'pin_4_1',
        xPercent: 32,
        yPercent: 42,
        itemName: '오디오테크니카 아날로그 턴테이블 LP 플레이어',
        brand: '오디오테크니카',
        price: 219000,
        currency: 'KRW',
        buyUrl: 'https://smartstore.naver.com',
        category: 'etc',
        note: '초보자도 쓰기 쉬운 완전 자동 구동식'
      },
      {
        id: 'pin_4_2',
        xPercent: 75,
        yPercent: 55,
        itemName: '빈티지 마샬 액톤 블루투스/AUX 스피커',
        brand: '마샬 (Marshall)',
        price: 369000,
        currency: 'KRW',
        buyUrl: 'https://www.29cm.co.kr',
        category: 'etc',
        note: '아날로그 황동 노브와 깊은 중저음 사운드'
      },
      {
        id: 'pin_4_3',
        xPercent: 45,
        yPercent: 70,
        itemName: '솔리드 오크 2단 모듈러 북쉘프 서랍장',
        brand: '빌라레코드',
        price: 290000,
        currency: 'KRW',
        buyUrl: 'https://ohou.se',
        category: 'furniture',
        note: 'LP 수납에 딱 맞는 규격의 내추럴 우드'
      }
    ]
  }
];

export const NEIGHBOR_HOMPIES: UserHompy[] = [
  {
    id: 'user_me',
    ownerName: '미니홈피 주인',
    hompyTitle: '..♥。나만의 취향 일기장 ˚₊·',
    profileImg: withBaseUrl('/assets/aistudio/image_23635061.png'),
    todayCount: 1428,
    totalCount: 45290,
    introBio: '2000년대 Y2K 옷과 가구, 방 인테리어를 사랑해요. 사진 속 핫스팟 핀을 누르면 구매 정보가 뜬답니다. 퍼가실 땐 댓글 필수~^^*',
    moodEmoji: '🍒',
    moodText: '기분 짱조음',
    activeBgmId: 'bgm_y',
    acorns: 45,
    isFictional: false,
    minimi: {
      gender: 'female',
      skinTone: 'light',
      hairStyle: 'classic_bob',
      hairColor: '#4a2511',
      top: 'pink_cardigan',
      bottom: 'pleated_skirt',
      accessory: 'retro_camera',
      moodExpression: 'happy',
      bubbleMessage: '오늘도 들러주셔서 감사해요! 퍼가요~♡'
    },
    room: {
      theme: 'retro_pink',
      wallpaperColor: '#ffe4ea',
      wallpaperPattern: 'hearts',
      floorType: 'wood_parquet',
      furniture: [
        { id: 'f_1', furnitureId: 'bed_pink', name: '앤틱 하트 침대', x: 22, y: 35, icon: '🛏️', category: 'furniture' },
        { id: 'f_2', furnitureId: 'desk_wood', name: '원목 공부책상', x: 68, y: 40, icon: '💻', category: 'furniture' },
        { id: 'f_3', furnitureId: 'fireplace', name: '벽난로 & 양초', x: 45, y: 25, icon: '🪵', category: 'furniture' },
        { id: 'f_4', furnitureId: 'carpet_rose', name: '장미 무늬 러그', x: 46, y: 62, icon: '🌸', category: 'deco' },
        { id: 'f_5', furnitureId: 'plant_pot', name: '초록 몬스테라 화분', x: 82, y: 55, icon: '🪴', category: 'plant' },
        { id: 'f_6', furnitureId: 'stand_lamp', name: '앤틱 갓스탠드 조명', x: 15, y: 50, icon: '💡', category: 'lighting' }
      ]
    },
    tasteItems: INITIAL_TASTE_ITEMS,
    ilchonNotes: [
      { id: 'il_1', authorName: '하라 (Y2K 빈티지)', authorHompyId: 'user_hara', relationTitle: '영원한 단짝', content: '오늘 핑크&라임 벨루어 착장 대박! 아이팟 나노 보고 추억돋아 기절 ㅠㅠ', createdAt: '2004.10.25 16:45', giftAcorns: 3, isFictional: true },
      { id: 'il_2', authorName: '준호 (미드센추리)', authorHompyId: 'user_junho', relationTitle: '가구메이트', content: 'CRT 모니터 방 분위기 진짜 미쳤네요 옛날 감성 그대로!', createdAt: '2004.10.24 20:11', giftAcorns: 2, isFictional: true },
      { id: 'il_3', authorName: '소희 (원룸감성)', authorHompyId: 'user_sohee', relationTitle: '일촌 1호', content: '미니룸 벽지 넘 러블리해~ 미니미 옷도 취향저격 >_<', createdAt: '2004.10.22 14:05', giftAcorns: 1, isFictional: true },
      { id: 'il_4', authorName: '민우 (LP디깅)', authorHompyId: 'user_minwoo', relationTitle: '음악동호회', content: 'BGM 프리스타일 Y 센스 무엇... 감성에 젖는다', createdAt: '2004.10.20 22:30', giftAcorns: 5, isFictional: true }
    ],
    guestbook: [
      {
        id: 'gb_1',
        authorName: '하라',
        authorHompyId: 'user_hara',
        avatarIcon: '🎀',
        content: '언니 미니홈피 리뉴얼 축하해! 플랫레이에 있는 바게트백이랑 립글로스 어디서 샀는지 구매링크 보고 바로 찜함 >_< 조만간 빈티지샵 투어 고고씽!!',
        createdAt: '2004.10.25 17:02',
        isSecret: false,
        sticker: 'heart',
        giftAcorns: 3,
        isFictional: true
      },
      {
        id: 'gb_2',
        authorName: '준호',
        authorHompyId: 'user_junho',
        avatarIcon: '☕',
        content: '소문 듣고 파도타기로 놀러왔습니다. 올려주신 미드센추리 조명 정보 덕분에 방 인테리어 바꿨어요. 도토리 5개 선물함!',
        createdAt: '2004.10.23 21:40',
        isSecret: false,
        sticker: 'acorn',
        giftAcorns: 5,
        isFictional: true
      },
      {
        id: 'gb_3',
        authorName: '익명 1촌',
        authorHompyId: '',
        avatarIcon: '💌',
        content: '비밀글입니다. 오늘 올린 핑크 티셔츠 너무 예쁜데 사이즈 정보 좀 여쭤봐도 될까요?',
        createdAt: '2004.10.22 09:15',
        isSecret: true,
        sticker: 'star',
        isFictional: true
      }
    ]
  },
  {
    id: 'user_hara',
    ownerName: '하라 (Y2K 빈티지)',
    hompyTitle: '★_HARA’s 밀레니엄 빈티지 아카이브_★',
    profileImg: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
    todayCount: 894,
    totalCount: 31200,
    introBio: '2000년대 얼짱 스트릿과 카고 팬츠는 진리! 일본 빈티지 디깅 팁 공유해요.',
    moodEmoji: '🎧',
    moodText: '신나는 중',
    activeBgmId: 'bgm_cat',
    isFictional: true,
    minimi: {
      gender: 'female',
      skinTone: 'natural',
      hairStyle: 'shaggy_y2k',
      hairColor: '#1e1e1e',
      top: 'denim_jacket',
      bottom: 'cargo_pants',
      accessory: 'headphones',
      moodExpression: 'cool',
      bubbleMessage: 'Rock N Roll~! 체리필터 노래 짱!'
    },
    room: {
      theme: 'y2k_cyber',
      wallpaperColor: '#e0f2fe',
      wallpaperPattern: 'stripes',
      floorType: 'check_tile',
      furniture: [
        { id: 'hf_1', furnitureId: 'speaker_set', name: '대형 모니터 스피커', x: 20, y: 35, icon: '📻', category: 'appliance' },
        { id: 'hf_2', furnitureId: 'sofa_leather', name: '실버 사이버 소파', x: 55, y: 40, icon: '🛋️', category: 'furniture' },
        { id: 'hf_3', furnitureId: 'skateboard', name: '빈티지 스케이트보드', x: 75, y: 65, icon: '🛹', category: 'deco' }
      ]
    },
    tasteItems: INITIAL_TASTE_ITEMS.filter((item) =>
      ['taste_y2k_flatlay', 'taste_y2k_af_henley', 'taste_y2k_nyn_polo', 'taste_ulzzang_streetwear'].includes(item.id)
    ),
    ilchonNotes: [
      { id: 'h_il_1', authorName: '미니홈피 주인', authorHompyId: 'user_me', relationTitle: '영원한 단짝', content: '체리필터 BGM 찰떡이다 하라야 ㅋㅋㅋ', createdAt: '2004.10.24 17:10' }
    ],
    guestbook: [
      {
        id: 'h_gb_1',
        authorName: '미니홈피 주인',
        authorHompyId: 'user_me',
        avatarIcon: '🍒',
        content: '하라야! 파도타기 타고 왔지롱~ 스케이트보드 소품 넘 힙하다! 퍼가요~♡',
        createdAt: '2004.10.24 17:15',
        isSecret: false,
        sticker: 'heart'
      }
    ]
  },
  {
    id: 'user_junho',
    ownerName: '준호 (미드센추리)',
    hompyTitle: 'Bauhaus & Wood Interior Diary',
    profileImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    todayCount: 650,
    totalCount: 22800,
    introBio: '가구의 형태와 기능을 사랑합니다. 미드센추리 가구 복원 및 룸스타일링.',
    moodEmoji: '☕',
    moodText: '사색에 잠김',
    activeBgmId: 'bgm_loved',
    isFictional: true,
    minimi: {
      gender: 'male',
      skinTone: 'natural',
      hairStyle: 'short_cut',
      hairColor: '#30261f',
      top: 'vintage_knit',
      bottom: 'wide_denim',
      accessory: 'glasses',
      moodExpression: 'smile',
      bubbleMessage: '좋은 가구는 평생을 함께합니다.'
    },
    room: {
      theme: 'cozy_wood',
      wallpaperColor: '#fef3c7',
      wallpaperPattern: 'wood',
      floorType: 'wood_parquet',
      furniture: [
        { id: 'jf_1', furnitureId: 'bookshelf_wood', name: '바우하우스 책장', x: 25, y: 30, icon: '📚', category: 'furniture' },
        { id: 'jf_2', furnitureId: 'lounge_chair', name: '원목 암체어', x: 60, y: 45, icon: '🪑', category: 'furniture' },
        { id: 'jf_3', furnitureId: 'floor_lamp', name: '황동 플로어 스탠드', x: 75, y: 35, icon: '💡', category: 'lighting' }
      ]
    },
    tasteItems: INITIAL_TASTE_ITEMS.filter((item) =>
      ['taste_retro_room_crt', 'taste_vintage_turntable_desk'].includes(item.id)
    ),
    ilchonNotes: [
      { id: 'j_il_1', authorName: '미니홈피 주인', authorHompyId: 'user_me', relationTitle: '가구메이트', content: '형님 방 분위기 진짜 언제 봐도 최고네요!', createdAt: '2004.10.23 22:00' }
    ],
    guestbook: [
      {
        id: 'j_gb_1',
        authorName: '미니홈피 주인',
        authorHompyId: 'user_me',
        avatarIcon: '🍒',
        content: '준호님 서재 보고 바로 원목 책장 찜했어요! 앞으로도 예쁜 인테리어 사진 많이 올려주세요~',
        createdAt: '2004.10.23 22:05',
        isSecret: false,
        sticker: 'smile'
      }
    ]
  },
  {
    id: 'user_sohee',
    ownerName: '소희 (아늑한 원룸)',
    hompyTitle: '˚✧₊ 퐁당퐁당 러블리 홈카페 ₊✧˚',
    profileImg: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    todayCount: 1120,
    totalCount: 38400,
    introBio: '작은 방이지만 내가 좋아하는 것들로 가득 채운 공간. 파스텔 톤 가구 정보 알려드려요~',
    moodEmoji: '🌷',
    moodText: '행복만땅',
    activeBgmId: 'bgm_snow',
    isFictional: true,
    minimi: {
      gender: 'female',
      skinTone: 'light',
      hairStyle: 'twintail',
      hairColor: '#7c3f00',
      top: 'school_look',
      bottom: 'check_skirt',
      accessory: 'beanie',
      moodExpression: 'happy',
      bubbleMessage: '오늘의 메뉴: 달달한 바닐라 라떼!'
    },
    room: {
      theme: 'retro_pink',
      wallpaperColor: '#fce7f3',
      wallpaperPattern: 'dots',
      floorType: 'pink_carpet',
      furniture: [
        { id: 'sf_1', furnitureId: 'cafe_table', name: '화이트 원형 테이블', x: 30, y: 45, icon: '🪑', category: 'furniture' },
        { id: 'sf_2', furnitureId: 'coffee_machine', name: '에스프레소 머신', x: 65, y: 35, icon: '☕', category: 'appliance' },
        { id: 'sf_3', furnitureId: 'tulip_vase', name: '튤립 꽃병', x: 45, y: 60, icon: '🌷', category: 'deco' }
      ]
    },
    tasteItems: INITIAL_TASTE_ITEMS.filter((item) =>
      ['taste_vintage_floral_sofa', 'taste_y2k_pink_polka', 'taste_y2k_op_plaid', 'taste_y2k_flatlay'].includes(item.id)
    ),
    ilchonNotes: [
      { id: 's_il_1', authorName: '미니홈피 주인', authorHompyId: 'user_me', relationTitle: '일촌 1호', content: '소희 방에서 살고 싶다 ㅠㅠ 넘 포근해', createdAt: '2004.10.22 15:30' }
    ],
    guestbook: [
      {
        id: 's_gb_1',
        authorName: '미니홈피 주인',
        authorHompyId: 'user_me',
        avatarIcon: '🍒',
        content: '소희야! 튤립 꽃병 쇼핑링크 공유해줘서 고마워 바로 질렀다 >_<',
        createdAt: '2004.10.22 15:35',
        isSecret: false,
        sticker: 'acorn'
      }
    ]
  }
];

export const AVAILABLE_FURNITURE_LIST: Array<{
  id: string;
  name: string;
  category: 'furniture' | 'plant' | 'deco' | 'lighting' | 'appliance';
  icon: string;
  priceAcorns: number; // 0 for default free, > 0 for acorn unlock
}> = [
  // Free / Default Starter Items
  { id: 'bed_pink', name: '앤틱 하트 침대', category: 'furniture', icon: '🛏️', priceAcorns: 0 },
  { id: 'desk_wood', name: '클래식 원목 책상', category: 'furniture', icon: '💻', priceAcorns: 0 },
  { id: 'sofa_classic', name: '앤틱 2인 패브릭 소파', category: 'furniture', icon: '🛋️', priceAcorns: 0 },
  { id: 'bookshelf_wood', name: '미드센추리 북쉘프', category: 'furniture', icon: '📚', priceAcorns: 0 },
  { id: 'fireplace', name: '벽난로 & 통나무', category: 'furniture', icon: '🪵', priceAcorns: 0 },
  { id: 'carpet_rose', name: '빈티지 장미 러그', category: 'deco', icon: '🌸', priceAcorns: 0 },
  { id: 'carpet_check', name: '체커보드 러그', category: 'deco', icon: '🏁', priceAcorns: 0 },
  { id: 'plant_pot', name: '몬스테라 화분', category: 'plant', icon: '🪴', priceAcorns: 0 },
  { id: 'stand_lamp', name: '앤틱 갓스탠드 조명', category: 'lighting', icon: '💡', priceAcorns: 0 },
  { id: 'turntable', name: '아날로그 LP 턴테이블', category: 'appliance', icon: '📻', priceAcorns: 0 },
  { id: 'wall_clock', name: '뻐꾹 뻐꾹 벽시계', category: 'deco', icon: '🕰️', priceAcorns: 0 },
  { id: 'teddy_bear', name: '포근한 곰인형', category: 'deco', icon: '🧸', priceAcorns: 0 },

  // Premium Acorn Unlockables (도토리 상점 전용 레어 가구)
  { id: 'crystal_chandelier', name: '황실 크리스탈 샹들리에', category: 'lighting', icon: '✨', priceAcorns: 8 },
  { id: 'heart_vanity', name: '공주 하트 거울 화장대', category: 'furniture', icon: '🪞', priceAcorns: 6 },
  { id: 'arcade_machine', name: '2000s 레트로 오락실 게임기', category: 'appliance', icon: '🕹️', priceAcorns: 10 },
  { id: 'retro_crt_tv', name: '앤틱 브라운관 TV 세트', category: 'appliance', icon: '📺', priceAcorns: 7 },
  { id: 'kitty_cattower', name: '아기 고양이 & 핑크 캣타워', category: 'deco', icon: '🐱', priceAcorns: 5 },
  { id: 'grand_piano', name: '클래식 로맨틱 그랜드 피아노', category: 'furniture', icon: '🎹', priceAcorns: 10 },
  { id: 'bubble_bath', name: '황금 거품 앤틱 욕조', category: 'furniture', icon: '🛁', priceAcorns: 8 },
  { id: 'gold_trophy', name: '명예의 전당 골드 트로피', category: 'deco', icon: '🏆', priceAcorns: 5 }
];
