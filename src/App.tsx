import React, { useEffect, useState } from 'react';
import {
  AcornTransaction,
  BgmTrack,
  GuestbookEntry,
  IlchonNote,
  MinimiConfig,
  MyArtworkItem,
  PinItem,
  RoomConfig,
  TasteItem,
  UserHompy
} from './types';
import {
  DEFAULT_BGM_TRACKS,
  FICTIONAL_HOMPY_IDS,
  INITIAL_MY_ARTWORKS,
  INITIAL_TASTE_ITEMS,
  NEIGHBOR_HOMPIES,
  isFictionalAuthor
} from './data/defaultData';
import { audio } from './utils/audio';
import { withBaseUrl } from './utils/assetUrl';
import { HeaderNav } from './components/HeaderNav';
import { LeftProfile } from './components/LeftProfile';
import { MiniRoomCanvas } from './components/MiniRoomCanvas';
import { MyArtworksSection } from './components/MyArtworksSection';
import { TasteGallery } from './components/TasteGallery';
import { MyRoomEditor } from './components/MyRoomEditor';
import { WishlistScrap } from './components/WishlistScrap';
import { Jukebox } from './components/Jukebox';
import { Guestbook } from './components/Guestbook';
import { CreditsSection } from './components/CreditsSection';
import { WaveSurferModal } from './components/WaveSurferModal';
import { AcornModal } from './components/AcornModal';

type SectionId =
  | 'section-home'
  | 'section-myworks'
  | 'section-gallery'
  | 'section-myroom'
  | 'section-wishlist'
  | 'section-jukebox'
  | 'section-guestbook'
  | 'section-credits';

interface SectionDef {
  id: SectionId;
  shortLabel: string;
  number: string;
  title: string;
  subtitle: string;
}

const SECTIONS: SectionDef[] = [
  {
    id: 'section-home',
    shortLabel: '홈',
    number: '01',
    title: '홈 & 미니룸',
    subtitle: '미니룸 산책 · 최근 취향 · 일촌평 한눈에 보기'
  },
  {
    id: 'section-myworks',
    shortLabel: '내 작품',
    number: '02',
    title: '내가 만든 이미지 3점',
    subtitle: '직접 제작한 이미지 전시 & 내 파일 업로드 교체'
  },
  {
    id: 'section-gallery',
    shortLabel: '사진첩',
    number: '03',
    title: '취향 사진첩 & 3D 뷰어',
    subtitle: '2000년대 감성 아이템 핀 & 360° 3D 의상 스튜디오'
  },
  {
    id: 'section-myroom',
    shortLabel: '마이룸',
    number: '04',
    title: '마이룸 & 미니미 꾸미기',
    subtitle: '미니미 코디 · 벽지/바닥 · 도토리 가구 배치'
  },
  {
    id: 'section-wishlist',
    shortLabel: '찜',
    number: '05',
    title: '찜 보관함 & 무드보드',
    subtitle: '스크랩한 상품 핀과 취향 콜라주 보드'
  },
  {
    id: 'section-jukebox',
    shortLabel: '쥬크박스',
    number: '06',
    title: '레트로 쥬크박스 BGM',
    subtitle: '2000년대 감성 신디사이저 BGM 재생 & 상점'
  },
  {
    id: 'section-guestbook',
    shortLabel: '방명록',
    number: '07',
    title: '일촌평 & 방명록',
    subtitle: '가상 인물 샘플 기록 및 도토리 선물 남기기'
  },
  {
    id: 'section-credits',
    shortLabel: '크레딧',
    number: '08',
    title: 'Credits · AI 사용 & 출처',
    subtitle: '팬 메이드 고지 · 생성형 AI 활용 범위 · 리소스 출처'
  }
];

export default function App() {
  // Persistence state for hompies (with migration for 3D card & fictional character flags)
  const [hompies, setHompies] = useState<UserHompy[]>(() => {
    const saved = localStorage.getItem('cy_taste_hompies_v3');
    if (saved) {
      try {
        const parsed: UserHompy[] = JSON.parse(saved);
        const card3dTemplate = INITIAL_TASTE_ITEMS.find((t) => t.id === 'taste_y2k_3d_set_card');
        return parsed.map((h) => {
          let updatedTasteItems = h.tasteItems.map((item) => {
            const normalizedItem: TasteItem = {
              ...item,
              imageUrl: withBaseUrl(item.imageUrl),
              model3dUrl: item.model3dUrl ? withBaseUrl(item.model3dUrl) : item.model3dUrl
            };
            if (normalizedItem.id === 'taste_y2k_flatlay' && !normalizedItem.model3dUrl) {
              return {
                ...normalizedItem,
                model3dUrl: withBaseUrl('/models/clothing-set.glb'),
                modelLabel: 'Y2K 핑크&라임 의상 세트 3D',
                defaultViewMode: '2d' as const
              };
            }
            if (
              normalizedItem.id === 'taste_y2k_op_plaid' &&
              (normalizedItem.model3dUrl !== withBaseUrl('/models/op-plaid-shirt.glb') ||
                normalizedItem.defaultViewMode !== '3d')
            ) {
              return {
                ...normalizedItem,
                description:
                  '핑크·옐로우·민트·라벤더 파스텔 체크 배색이 상큼한 Ocean Pacific 빈티지 반팔 셔츠. 사진을 누르면 전용 3D 체크 셔츠 모델이 핑크 스튜디오에서 바로 열립니다!',
                moodTags: ['#오션퍼시픽', '#파스텔체크', '#3D체크셔츠', '#Y2K반팔셔츠'],
                model3dUrl: withBaseUrl('/models/op-plaid-shirt.glb'),
                modelLabel: '오션 퍼시픽(Op) 파스텔 체크 셔츠 3D',
                defaultViewMode: '3d' as const,
                studioTheme: 'cyPink' as const
              };
            }
            if (
              normalizedItem.id === 'taste_y2k_nyn_polo' &&
              (normalizedItem.model3dUrl !== withBaseUrl('/models/nyn-gray-polo.glb') ||
                normalizedItem.defaultViewMode !== '3d' ||
                normalizedItem.studioTheme !== 'cream')
            ) {
              return {
                ...normalizedItem,
                description:
                  '잔꽃무늬 퀼트 이불 위에 올려둔 2000년대 빈티지 차콜 그레이 폴로 티셔츠! 사진을 누르면 전용 3D 그레이 폴로 모델이 크림 스튜디오에서 바로 열립니다.',
                moodTags: ['#빈티지폴로', '#NYN레터링', '#3D그레이폴로', '#코티지Y2K'],
                model3dUrl: withBaseUrl('/models/nyn-gray-polo.glb'),
                modelLabel: 'NYN BEE BEE 90 그레이 폴로 3D',
                defaultViewMode: '3d' as const,
                studioTheme: 'cream' as const
              };
            }
            if (
              normalizedItem.id === 'taste_y2k_pink_polka' &&
              (normalizedItem.model3dUrl !== withBaseUrl('/models/pink-polka-top.glb') ||
                normalizedItem.defaultViewMode !== '3d' ||
                normalizedItem.studioTheme !== 'cyPink')
            ) {
              return {
                ...normalizedItem,
                description:
                  '앤틱 플로럴 패치워크 퀼트와 어우러지는 사랑스러운 핫핑크 물방울 오프숄더 티셔츠! 사진을 누르면 전용 3D 핫핑크 도트 모델이 핑크 스튜디오에서 바로 열립니다.',
                moodTags: ['#핑크도트', '#오프숄더티', '#3D핑크도트', '#Y2K러블리'],
                model3dUrl: withBaseUrl('/models/pink-polka-top.glb'),
                modelLabel: '핫핑크 화이트 도트 오프숄더 3D',
                defaultViewMode: '3d' as const,
                studioTheme: 'cyPink' as const
              };
            }
            return normalizedItem;
          });

          if (h.id === 'user_me') {
            if (!updatedTasteItems.some((t) => t.id === 'taste_y2k_flatlay')) {
              updatedTasteItems = INITIAL_TASTE_ITEMS;
            } else {
              const next = [...updatedTasteItems];
              if (
                card3dTemplate &&
                !next.some((t) => t.id === 'taste_y2k_3d_set_card')
              ) {
                const flatlayIdx = next.findIndex((t) => t.id === 'taste_y2k_flatlay');
                next.splice(flatlayIdx >= 0 ? flatlayIdx + 1 : 0, 0, card3dTemplate);
              }

              const newY2kIds = [
                'taste_y2k_af_henley',
                'taste_y2k_nyn_polo',
                'taste_y2k_op_plaid',
                'taste_y2k_pink_polka'
              ];
              const missingNewItems = newY2kIds
                .map((id) => INITIAL_TASTE_ITEMS.find((t) => t.id === id))
                .filter(
                  (tpl): tpl is TasteItem =>
                    tpl !== undefined && !next.some((existing) => existing.id === tpl.id)
                );

              if (missingNewItems.length > 0) {
                const anchorIdx = next.findIndex((t) => t.id === 'taste_y2k_3d_set_card');
                const insertAt = anchorIdx >= 0 ? anchorIdx + 1 : 0;
                next.splice(insertAt, 0, ...missingNewItems);
              }

              updatedTasteItems = next;
            }
          }

          const isNeighborFictional =
            typeof h.isFictional === 'boolean' ? h.isFictional : FICTIONAL_HOMPY_IDS.has(h.id);

          return {
            ...h,
            isFictional: isNeighborFictional,
            profileImg:
              h.id === 'user_me'
                ? withBaseUrl('/assets/aistudio/image_23635061.png')
                : withBaseUrl(h.profileImg),
            tasteItems: updatedTasteItems,
            ilchonNotes: h.ilchonNotes.map((n) => ({
              ...n,
              isFictional:
                typeof n.isFictional === 'boolean'
                  ? n.isFictional
                  : isFictionalAuthor(n.authorName, n.authorHompyId)
            })),
            guestbook: h.guestbook.map((g) => ({
              ...g,
              isFictional:
                typeof g.isFictional === 'boolean'
                  ? g.isFictional
                  : isFictionalAuthor(g.authorName, g.authorHompyId)
            }))
          };
        });
      } catch (e) {
        console.error(e);
      }
    }
    return NEIGHBOR_HOMPIES;
  });

  // Creator's 3 artworks persisted in localStorage
  const [myArtworks, setMyArtworks] = useState<MyArtworkItem[]>(() => {
    const saved = localStorage.getItem('cy_my_artworks_v1');
    if (saved) {
      try {
        const parsed: MyArtworkItem[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 3) {
          return parsed.map((art) => ({
            ...art,
            imageUrl: withBaseUrl(art.imageUrl)
          }));
        }
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_MY_ARTWORKS;
  });

  const [currentHompyId, setCurrentHompyId] = useState<string>('user_me');
  const [activeSection, setActiveSection] = useState<SectionId>('section-home');
  const [pendingGalleryItemId, setPendingGalleryItemId] = useState<string | null>(null);

  // Acorn State Management
  const [userAcorns, setUserAcorns] = useState<number>(() => {
    const saved = localStorage.getItem('cy_user_acorns');
    if (saved) {
      try {
        return Number(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return 35;
  });

  const [unlockedFurnitureIds, setUnlockedFurnitureIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('cy_unlocked_furniture');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return ['crystal_chandelier'];
  });

  const [acornTransactions, setAcornTransactions] = useState<AcornTransaction[]>(() => {
    const saved = localStorage.getItem('cy_acorn_transactions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return [
      {
        id: 'tx_init_1',
        type: 'earn',
        amount: 25,
        description: '팬 메이드 미니홈피 개설 축하 도토리',
        date: '2004.10.20'
      },
      {
        id: 'tx_init_2',
        type: 'gift_receive',
        amount: 5,
        description: '준호 (가상 인물)님의 방명록 도토리 선물',
        date: '2004.10.23'
      },
      {
        id: 'tx_init_3',
        type: 'gift_receive',
        amount: 5,
        description: '민우 (가상 인물)님의 일촌평 도토리 선물',
        date: '2004.10.24'
      }
    ];
  });

  const [isAcornModalOpen, setIsAcornModalOpen] = useState(false);

  const [scrappedPins, setScrappedPins] = useState<PinItem[]>(() => {
    const saved = localStorage.getItem('cy_scrapped_pins');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_TASTE_ITEMS[0].pins.slice(0, 3);
  });

  // BGM playback state
  const [activeTrackId, setActiveTrackId] = useState<string>('bgm_y');
  const [isPlayingBgm, setIsPlayingBgm] = useState<boolean>(false);
  const [tracks, setTracks] = useState<BgmTrack[]>(() => {
    const saved = localStorage.getItem('cy_bgm_tracks_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_BGM_TRACKS;
  });

  // Wave surfing modal state
  const [isSurfing, setIsSurfing] = useState(false);
  const [targetNeighborName, setTargetNeighborName] = useState('');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('cy_taste_hompies_v3', JSON.stringify(hompies));
  }, [hompies]);

  useEffect(() => {
    try {
      localStorage.setItem('cy_my_artworks_v1', JSON.stringify(myArtworks));
    } catch (e) {
      console.error('Failed to persist artworks to localStorage:', e);
    }
  }, [myArtworks]);

  useEffect(() => {
    localStorage.setItem('cy_user_acorns', String(userAcorns));
  }, [userAcorns]);

  useEffect(() => {
    localStorage.setItem('cy_unlocked_furniture', JSON.stringify(unlockedFurnitureIds));
  }, [unlockedFurnitureIds]);

  useEffect(() => {
    localStorage.setItem('cy_acorn_transactions', JSON.stringify(acornTransactions));
  }, [acornTransactions]);

  useEffect(() => {
    localStorage.setItem('cy_scrapped_pins', JSON.stringify(scrappedPins));
  }, [scrappedPins]);

  useEffect(() => {
    localStorage.setItem('cy_bgm_tracks_v2', JSON.stringify(tracks));
  }, [tracks]);

  // IntersectionObserver Scroll-Spy for all vertically stacked sections
  useEffect(() => {
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const topId = visible[0].target.id as SectionId;
          setActiveSection(topId);
        }
      },
      {
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0.05
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Current active hompy data
  const currentHompy = hompies.find((h) => h.id === currentHompyId) || hompies[0];
  const isOwner = currentHompy.id === 'user_me';
  const activeTrack = tracks.find((t) => t.id === activeTrackId) || tracks[0];

  // Smooth scroll navigation to any section
  const scrollToSection = (sectionId: SectionId) => {
    audio.playClickSound();
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // My Artworks handlers
  const handleUpdateArtwork = (id: string, patch: Partial<MyArtworkItem>) => {
    setMyArtworks((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const handleResetArtworks = () => {
    setMyArtworks(INITIAL_MY_ARTWORKS);
  };

  // Acorn Operations
  const spendAcorns = (amount: number, reason: string): boolean => {
    if (userAcorns < amount) return false;
    setUserAcorns((prev) => prev - amount);
    const newTx: AcornTransaction = {
      id: `tx_${Date.now()}`,
      type: 'spend',
      amount: -amount,
      description: reason,
      date: '2004.10.25'
    };
    setAcornTransactions((prev) => [newTx, ...prev]);
    return true;
  };

  const earnAcorns = (amount: number, reason: string) => {
    setUserAcorns((prev) => prev + amount);
    const newTx: AcornTransaction = {
      id: `tx_${Date.now()}`,
      type: 'earn',
      amount: amount,
      description: reason,
      date: '2004.10.25'
    };
    setAcornTransactions((prev) => [newTx, ...prev]);
  };

  const giftAcorns = (amount: number, recipientId: string) => {
    if (userAcorns < amount) return;
    setUserAcorns((prev) => prev - amount);

    setHompies((prev) =>
      prev.map((h) => {
        if (h.id === recipientId) {
          const updatedAcorns = (h.acorns || 0) + amount;
          const giftEntry: GuestbookEntry = {
            id: `gb_gift_${Date.now()}`,
            authorName: '나 (미니홈피 주인)',
            authorHompyId: 'user_me',
            avatarIcon: '🌰',
            content: `도토리 ${amount}개를 선물로 보냈습니다! 예쁜 미니홈피 응원해요~^^*`,
            createdAt: '2004.10.25 18:30',
            isSecret: false,
            sticker: 'acorn',
            giftAcorns: amount,
            isFictional: false
          };
          return {
            ...h,
            acorns: updatedAcorns,
            guestbook: [giftEntry, ...h.guestbook]
          };
        }
        return h;
      })
    );

    const recipient = hompies.find((h) => h.id === recipientId);
    const recipientLabel = recipient?.isFictional
      ? `${recipient.ownerName} (가상 인물)`
      : recipient?.ownerName || '친구';
    const newTx: AcornTransaction = {
      id: `tx_${Date.now()}`,
      type: 'gift_send',
      amount: -amount,
      description: `${recipientLabel}님에게 도토리 선물`,
      date: '2004.10.25'
    };
    setAcornTransactions((prev) => [newTx, ...prev]);
  };

  const handleUnlockFurniture = (furnitureId: string, price: number): boolean => {
    const ok = spendAcorns(price, `미니룸 가구 해금 결제`);
    if (!ok) return false;
    setUnlockedFurnitureIds((prev) => [...prev, furnitureId]);
    return true;
  };

  const handleBuyTrack = (trackId: string, price: number): boolean => {
    const ok = spendAcorns(price, `쥬크박스 BGM 구매 결제`);
    if (!ok) return false;
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, isPurchased: true } : t)));
    return true;
  };

  // Wave surfing handler
  const handleRandomSurfing = () => {
    const others = hompies.filter((h) => h.id !== currentHompyId);
    const target = others.length > 0 ? others[Math.floor(Math.random() * others.length)] : hompies[0];
    setTargetNeighborName(target.isFictional ? `${target.ownerName} (가상 인물)` : target.ownerName);
    setIsSurfing(true);
    setTimeout(() => {
      setCurrentHompyId(target.id);
      scrollToSection('section-home');
      if (target.activeBgmId && isPlayingBgm) {
        setActiveTrackId(target.activeBgmId);
        audio.playBGM(target.activeBgmId);
      }
    }, 800);
  };

  const handleSelectNeighbor = (hompyId: string) => {
    const target = hompies.find((h) => h.id === hompyId);
    if (!target) return;
    setTargetNeighborName(target.isFictional ? `${target.ownerName} (가상 인물)` : target.ownerName);
    setIsSurfing(true);
    setTimeout(() => {
      setCurrentHompyId(target.id);
      scrollToSection('section-home');
    }, 800);
  };

  // BGM Controls
  const handleTogglePlayBgm = () => {
    if (isPlayingBgm) {
      audio.stopBGM();
      setIsPlayingBgm(false);
    } else {
      audio.playBGM(activeTrackId);
      setIsPlayingBgm(true);
    }
  };

  const handleNextTrack = () => {
    const purchased = tracks.filter((t) => t.isPurchased !== false);
    if (purchased.length === 0) return;
    const currentIndex = purchased.findIndex((t) => t.id === activeTrackId);
    const nextIndex = (currentIndex + 1) % purchased.length;
    const nextTrack = purchased[nextIndex];
    setActiveTrackId(nextTrack.id);
    if (isPlayingBgm) {
      audio.playBGM(nextTrack.id);
    }
  };

  const handlePlaySpecificTrack = (trackId: string) => {
    setActiveTrackId(trackId);
    setIsPlayingBgm(true);
    audio.playBGM(trackId);
  };

  const handlePauseTrack = () => {
    audio.stopBGM();
    setIsPlayingBgm(false);
  };

  const handleAddCustomTrack = (newTrack: BgmTrack) => {
    setTracks([newTrack, ...tracks]);
  };

  const handleSetRepresentativeBgm = (trackId: string) => {
    setHompies(hompies.map((h) => (h.id === currentHompy.id ? { ...h, activeBgmId: trackId } : h)));
    setActiveTrackId(trackId);
  };

  // Like & Scrap Handlers
  const handleToggleLike = (itemId: string) => {
    setHompies(
      hompies.map((h) => {
        if (h.id !== currentHompy.id) return h;
        return {
          ...h,
          tasteItems: h.tasteItems.map((item) => {
            if (item.id !== itemId) return item;
            const isLiked = !item.isLiked;
            return {
              ...item,
              isLiked,
              likesCount: item.likesCount + (isLiked ? 1 : -1)
            };
          })
        };
      })
    );
  };

  const handleToggleScrap = (itemId: string) => {
    setHompies(
      hompies.map((h) => {
        if (h.id !== currentHompy.id) return h;
        return {
          ...h,
          tasteItems: h.tasteItems.map((item) => {
            if (item.id !== itemId) return item;
            return {
              ...item,
              isScrapped: !item.isScrapped
            };
          })
        };
      })
    );
  };

  const handleAddTasteItem = (newItem: TasteItem) => {
    setHompies(
      hompies.map((h) => {
        if (h.id !== currentHompy.id) return h;
        return {
          ...h,
          tasteItems: [newItem, ...h.tasteItems]
        };
      })
    );
  };

  const handleScrapPin = (pin: PinItem) => {
    if (!scrappedPins.some((p) => p.id === pin.id)) {
      setScrappedPins([...scrappedPins, pin]);
    }
  };

  const handleRemoveScrappedPin = (pinId: string) => {
    setScrappedPins(scrappedPins.filter((p) => p.id !== pinId));
  };

  const handleRemoveScrappedPhoto = (photoId: string) => {
    handleToggleScrap(photoId);
  };

  // Minimi and Room Save
  const handleSaveRoomAndMinimi = (newRoom: RoomConfig, newMinimi: MinimiConfig) => {
    setHompies(
      hompies.map((h) => {
        if (h.id !== currentHompy.id) return h;
        return {
          ...h,
          room: newRoom,
          minimi: newMinimi
        };
      })
    );
    scrollToSection('section-home');
  };

  // Bio & Mood Update
  const handleUpdateBio = (newBio: string) => {
    setHompies(hompies.map((h) => (h.id === currentHompy.id ? { ...h, introBio: newBio } : h)));
  };

  const handleUpdateMood = (emoji: string, text: string) => {
    setHompies(
      hompies.map((h) => (h.id === currentHompy.id ? { ...h, moodEmoji: emoji, moodText: text } : h))
    );
  };

  // Ilchon & Guestbook
  const handleAddIlchonNote = (note: IlchonNote) => {
    setHompies(
      hompies.map((h) => {
        if (h.id !== currentHompy.id) return h;
        return {
          ...h,
          acorns: (h.acorns || 0) + (note.giftAcorns || 0),
          ilchonNotes: [note, ...h.ilchonNotes]
        };
      })
    );
  };

  const handleAddGuestbookEntry = (entry: GuestbookEntry) => {
    setHompies(
      hompies.map((h) => {
        if (h.id !== currentHompy.id) return h;
        return {
          ...h,
          acorns: (h.acorns || 0) + (entry.giftAcorns || 0),
          guestbook: [entry, ...h.guestbook]
        };
      })
    );
  };

  const handleDeleteGuestbookEntry = (id: string) => {
    setHompies(
      hompies.map((h) => {
        if (h.id !== currentHompy.id) return h;
        return {
          ...h,
          guestbook: h.guestbook.filter((g) => g.id !== id)
        };
      })
    );
  };

  const renderSectionHeading = (def: SectionDef) => (
    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 mb-3 border-b-2 border-dotted border-[#f497b8]">
      <div className="flex items-baseline gap-2">
        <span className="text-xs font-bold bg-[#ff7e36] text-white px-2 py-0.5 rounded-xs">
          SECTION {def.number}
        </span>
        <h2 className="text-sm sm:text-base font-bold text-[#2d3748]">{def.title}</h2>
      </div>
      <span className="text-xs text-gray-500">{def.subtitle}</span>
    </div>
  );

  return (
    <div className="min-h-screen py-3 sm:py-4 px-2 sm:px-4 flex flex-col items-center justify-start select-none">
      {/* Wave Surfer Loading Animation */}
      <WaveSurferModal
        isOpen={isSurfing}
        targetHompyName={targetNeighborName}
        onComplete={() => setIsSurfing(false)}
      />

      {/* Acorn Bank & Gifting Modal */}
      <AcornModal
        isOpen={isAcornModalOpen}
        onClose={() => setIsAcornModalOpen(false)}
        userAcorns={userAcorns}
        transactions={acornTransactions}
        onEarnAcorns={earnAcorns}
        onGiftAcorns={giftAcorns}
        neighbors={hompies}
        currentHompyId={currentHompyId}
      />

      {/* Top Fan-Made Unofficial Notice Strip */}
      <div className="w-full max-w-5xl mb-2.5 px-3 py-2 bg-[#fff5ee] border-2 border-[#cf5470] rounded-md shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs font-pixel text-[#7c2d12]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-[#cf5470] text-white font-bold px-2 py-0.5 rounded-xs">
            팬 메이드 · 공식 아님
          </span>
          <span>
            본 페이지는 2000년대 감성으로 제작된 <strong>비공식 팬 메이드 과제 페이지</strong>이며, 실제 싸이월드 공식 서비스가 아닙니다.
          </span>
        </div>
        <button
          type="button"
          onClick={() => scrollToSection('section-credits')}
          className="text-[#2b6cb0] font-bold underline hover:text-[#1e40af] cursor-pointer shrink-0"
        >
          Credits &amp; AI 출처 보기 ↓
        </button>
      </div>

      {/* Compact Mobile-Only Sticky Section Quick-Jump Bar (<= 48px height) */}
      <nav
        aria-label="섹션 빠른 이동"
        className="md:hidden sticky top-0 z-30 w-full max-w-5xl mb-2.5 bg-white/95 border-2 border-[#cf5470] rounded-md shadow-md px-2 py-1.5 overflow-x-auto font-pixel"
      >
        <div className="flex items-center gap-1.5 min-w-max">
          {SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`px-2.5 py-1 text-xs font-bold rounded-xs whitespace-nowrap border cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#ff7e36] text-white border-[#ea580c]'
                    : 'bg-[#f8fafc] text-[#334155] border-[#cbd5e1] hover:bg-orange-50'
                }`}
              >
                {sec.shortLabel}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Outer Retro Leather Binder Wrapper */}
      <div className="w-full max-w-5xl bg-[#f08098] p-2.5 sm:p-4 rounded-xl shadow-2xl border-4 border-[#cf5470] relative">
        {/* Binder Metal Ring Sprinkles (Desktop) */}
        <div className="hidden md:flex absolute top-44 left-[30.5%] -translate-x-1/2 flex-col gap-10 z-30 pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="relative flex items-center">
              <div className="w-10 h-3.5 bg-gradient-to-r from-gray-400 via-gray-100 to-gray-500 rounded-full shadow-md border border-gray-600" />
              <div className="absolute left-1 w-2 h-2 rounded-full bg-black/40" />
              <div className="absolute right-1 w-2 h-2 rounded-full bg-black/40" />
            </div>
          ))}
        </div>

        {/* Inner White Double Page Spread + Desktop Right-Edge Sticky Index Tabs */}
        <div className="w-full flex flex-col md:flex-row items-start relative">
          <div className="flex-1 min-w-0 w-full bg-white border-2 border-[#b5c7d8] rounded-md p-2.5 sm:p-4 shadow-inner flex flex-col md:flex-row gap-4 relative">
            {/* ======================================================== */}
            {/* LEFT COLUMN: Sticky Profile Pane (~29% width on desktop) */}
            {/* ======================================================== */}
            <aside className="w-full md:w-[29%] flex flex-col shrink-0 border-b md:border-b-0 md:border-r border-[#d2dbe5] pb-4 md:pb-0 md:pr-4 md:sticky md:top-4 self-start">
              <LeftProfile
                currentHompy={currentHompy}
                isOwner={isOwner}
                onUpdateBio={handleUpdateBio}
                onUpdateMood={handleUpdateMood}
                onSurfing={handleRandomSurfing}
                onSelectNeighbor={handleSelectNeighbor}
                neighborList={hompies.map((h) => ({
                  id: h.id,
                  name: h.ownerName,
                  title: h.hompyTitle,
                  isFictional: h.isFictional
                }))}
                userAcorns={userAcorns}
                onOpenAcornModal={() => setIsAcornModalOpen(true)}
              />

              {/* Quick Home Navigation if in neighbor hompy */}
              {!isOwner && (
                <button
                  onClick={() => {
                    audio.playClickSound();
                    setCurrentHompyId('user_me');
                    scrollToSection('section-home');
                  }}
                  className="mt-3 py-1.5 bg-[#ff7e36] hover:bg-[#ea580c] text-white text-xs font-bold rounded-xs cursor-pointer shadow-xs text-center font-pixel"
                >
                  🏠 내 미니홈피로 돌아가기
                </button>
              )}
            </aside>

            {/* ======================================================== */}
            {/* RIGHT COLUMN: Multi-Section Scrollable Main Content Pane */}
            {/* ======================================================== */}
            <main className="flex-1 flex flex-col min-w-0 font-pixel">
              {/* Top Navigation & BGM Strip with Fan-Made Disclaimer & Acorn Counter */}
              <HeaderNav
                hompyTitle={currentHompy.hompyTitle}
                urlPath={`fanmade-hompy.local/${currentHompy.id}`}
                activeTrack={activeTrack}
                isPlaying={isPlayingBgm}
                onTogglePlay={handleTogglePlayBgm}
                onNextTrack={handleNextTrack}
                todayTasteCount={currentHompy.tasteItems.length}
                totalTasteCount={currentHompy.tasteItems.length + 18}
                userAcorns={userAcorns}
                onOpenAcornModal={() => setIsAcornModalOpen(true)}
                onJumpToCredits={() => scrollToSection('section-credits')}
              />

              {/* Inline Section Jump Directory Bar (Desktop & Tablet overview) */}
              <div className="hidden md:flex flex-wrap items-center gap-1.5 mb-5 p-2 bg-[#f8fafc] border border-[#cbd5e1] rounded-xs text-xs">
                <span className="font-bold text-[#64748b] mr-1">섹션 바로가기:</span>
                {SECTIONS.map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className={`px-2 py-0.5 rounded-xs border cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#ff7e36] text-white border-[#ea580c] font-bold'
                          : 'bg-white text-[#334155] border-[#cbd5e1] hover:bg-orange-50'
                      }`}
                    >
                      {sec.number}. {sec.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* VERTICALLY STACKED 8 SECTIONS */}
              <div className="flex flex-col gap-10">
                {/* SECTION 01: HOME & MINI ROOM */}
                <section id="section-home" className="scroll-mt-20 flex flex-col gap-4">
                  {renderSectionHeading(SECTIONS[0])}

                  {/* Mini Room Canvas */}
                  <div className="bg-white p-2 border border-[#cbd5e1] rounded-xs shadow-xs">
                    <MiniRoomCanvas
                      room={currentHompy.room}
                      minimi={currentHompy.minimi}
                      ownerName={
                        currentHompy.isFictional
                          ? `${currentHompy.ownerName} (가상 인물)`
                          : currentHompy.ownerName
                      }
                      onEditRoom={isOwner ? () => scrollToSection('section-myroom') : undefined}
                      onEditMinimi={isOwner ? () => scrollToSection('section-myroom') : undefined}
                    />
                  </div>

                  {/* Taste Curation Highlights */}
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-1 border-b border-[#ffd2ba]">
                      <span className="font-bold text-[#ff7e36]">
                        ★ 최근 취향 사진첩 (사진을 누르면 사진첩 섹션과 상세 뷰어가 열립니다)
                      </span>
                      <button
                        type="button"
                        onClick={() => scrollToSection('section-gallery')}
                        className="text-blue-600 hover:underline cursor-pointer text-xs font-bold"
                      >
                        사진첩 섹션으로 이동 ↓
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentHompy.tasteItems.slice(0, 2).map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            setPendingGalleryItemId(item.id);
                            scrollToSection('section-gallery');
                          }}
                          className="bg-white border-2 border-[#cbd5e1] p-2 rounded-xs shadow-xs hover:border-[#ff7e36] transition-all cursor-pointer flex gap-2.5 items-center group"
                        >
                          <div className="relative w-20 h-20 shrink-0 overflow-hidden border border-gray-300 rounded-xs bg-gray-100">
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            {item.model3dUrl && (
                              <div className="absolute top-0.5 left-0.5 text-xs bg-[#ff5e99] text-white px-1 rounded-xs font-bold shadow-xs">
                                3D
                              </div>
                            )}
                            <div className="absolute bottom-0 right-0 text-xs font-mono text-[#ff9900] bg-black/70 px-1 font-bold">
                              '04
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-xs font-bold text-gray-800 truncate group-hover:text-[#ff7e36]">
                              {item.title}
                            </h3>
                            <div className="text-xs text-gray-600 mt-0.5 line-clamp-1">
                              {item.description}
                            </div>
                            <div className="text-xs text-[#ff7e36] font-semibold mt-1 flex items-center gap-1">
                              <span>📍 핀 {item.pins.length}개</span>
                              <span className="text-blue-600 underline ml-auto">
                                {item.model3dUrl ? '3D & 구매 ↗' : '구매하기 ↗'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ilchon-pyeong Preview Widget with Fictional Character Labels */}
                  <div className="flex flex-col gap-1.5 bg-[#fbfbfb] p-3 border border-[#cbd5e1] rounded-xs text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[#ff7e36] font-bold border-b border-[#ffe2cf] pb-1">
                      <span>What friends say (일촌평 미리보기 · 샘플은 가상 인물)</span>
                      <button
                        type="button"
                        onClick={() => scrollToSection('section-guestbook')}
                        className="text-blue-600 hover:underline font-normal text-xs cursor-pointer"
                      >
                        방명록 섹션으로 이동 ↓
                      </button>
                    </div>

                    <div className="flex flex-col gap-1.5 divide-y divide-dashed divide-gray-200 text-xs">
                      {currentHompy.ilchonNotes.slice(0, 3).map((note) => {
                        const fictional =
                          note.isFictional ?? isFictionalAuthor(note.authorName, note.authorHompyId);
                        return (
                          <div
                            key={note.id}
                            className="pt-1.5 flex flex-wrap items-center justify-between gap-1.5 text-gray-700"
                          >
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              <span className="text-[#3182ce] break-words">{note.content}</span>
                              <span className="text-gray-500 text-xs">
                                ({note.authorName} ★{note.relationTitle}
                                {fictional ? ' · 가상 인물' : ''})
                              </span>
                              {note.giftAcorns && note.giftAcorns > 0 && (
                                <span className="text-xs text-[#ea580c] font-bold bg-[#fff7ed] border border-[#fed7aa] px-1.5 rounded-xs">
                                  🌰 {note.giftAcorns}개 선물
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-500 shrink-0">
                              {note.createdAt.split(' ')[0]}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Quick Add Ilchon Note */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = e.currentTarget;
                        const input = form.elements.namedItem('quickIlchon') as HTMLInputElement;
                        if (input && input.value.trim()) {
                          handleAddIlchonNote({
                            id: `il_${Date.now()}`,
                            authorName: isOwner ? '나 (홈주인)' : '방문자',
                            authorHompyId: 'user_guest',
                            relationTitle: '일촌',
                            content: input.value.trim(),
                            createdAt: '2004.10.25',
                            isFictional: false
                          });
                          input.value = '';
                          audio.playAcornSound();
                        }
                      }}
                      className="mt-2 flex gap-1.5"
                    >
                      <input
                        type="text"
                        name="quickIlchon"
                        placeholder="일촌과 나누고 싶은 한마디를 남겨보세요~"
                        className="flex-1 p-1.5 text-xs border border-gray-300 rounded-xs bg-white outline-none"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-[#ff7e36] text-white text-xs font-bold rounded-xs cursor-pointer shrink-0"
                      >
                        등록
                      </button>
                    </form>
                  </div>
                </section>

                {/* SECTION 02: CREATOR'S 3 ARTWORKS EXHIBITION */}
                <section id="section-myworks" className="scroll-mt-20">
                  {renderSectionHeading(SECTIONS[1])}
                  <MyArtworksSection
                    artworks={myArtworks}
                    onUpdateArtwork={handleUpdateArtwork}
                    onResetArtworks={handleResetArtworks}
                  />
                </section>

                {/* SECTION 03: TASTE GALLERY & 3D VIEWER */}
                <section id="section-gallery" className="scroll-mt-20">
                  {renderSectionHeading(SECTIONS[2])}
                  <TasteGallery
                    items={currentHompy.tasteItems}
                    onToggleLike={handleToggleLike}
                    onToggleScrap={handleToggleScrap}
                    onAddTasteItem={handleAddTasteItem}
                    onScrapPin={handleScrapPin}
                    initialItemId={pendingGalleryItemId}
                    onClearInitialItem={() => setPendingGalleryItemId(null)}
                  />
                </section>

                {/* SECTION 04: MY ROOM & MINIMI CUSTOMIZER */}
                <section id="section-myroom" className="scroll-mt-20">
                  {renderSectionHeading(SECTIONS[3])}
                  <MyRoomEditor
                    key={currentHompy.id}
                    initialRoom={currentHompy.room}
                    initialMinimi={currentHompy.minimi}
                    ownerName={
                      currentHompy.isFictional
                        ? `${currentHompy.ownerName} (가상 인물)`
                        : currentHompy.ownerName
                    }
                    onSave={handleSaveRoomAndMinimi}
                    onClose={() => scrollToSection('section-home')}
                    userAcorns={userAcorns}
                    unlockedFurnitureIds={unlockedFurnitureIds}
                    onUnlockFurniture={handleUnlockFurniture}
                  />
                </section>

                {/* SECTION 05: WISHLIST & MOODBOARD */}
                <section id="section-wishlist" className="scroll-mt-20">
                  {renderSectionHeading(SECTIONS[4])}
                  <WishlistScrap
                    tasteItems={currentHompy.tasteItems}
                    scrappedPins={scrappedPins}
                    onRemoveScrappedPin={handleRemoveScrappedPin}
                    onRemoveScrappedPhoto={handleRemoveScrappedPhoto}
                    onViewPhoto={(photo) => {
                      setPendingGalleryItemId(photo.id);
                      scrollToSection('section-gallery');
                    }}
                  />
                </section>

                {/* SECTION 06: JUKEBOX & BGM */}
                <section id="section-jukebox" className="scroll-mt-20">
                  {renderSectionHeading(SECTIONS[5])}
                  <Jukebox
                    tracks={tracks}
                    activeTrackId={activeTrackId}
                    isPlaying={isPlayingBgm}
                    onPlayTrack={handlePlaySpecificTrack}
                    onPauseTrack={handlePauseTrack}
                    onAddCustomTrack={handleAddCustomTrack}
                    onSetRepresentativeBgm={handleSetRepresentativeBgm}
                    userAcorns={userAcorns}
                    onBuyTrack={handleBuyTrack}
                  />
                </section>

                {/* SECTION 07: GUESTBOOK & ILCHON */}
                <section id="section-guestbook" className="scroll-mt-20">
                  {renderSectionHeading(SECTIONS[6])}
                  <Guestbook
                    ilchonNotes={currentHompy.ilchonNotes}
                    guestbookEntries={currentHompy.guestbook}
                    onAddIlchonNote={handleAddIlchonNote}
                    onAddGuestbookEntry={handleAddGuestbookEntry}
                    onDeleteGuestbookEntry={handleDeleteGuestbookEntry}
                    userAcorns={userAcorns}
                    onSpendAcorns={spendAcorns}
                  />
                </section>

                {/* SECTION 08: CREDITS (AI USAGE & SOURCES) */}
                <section id="section-credits" className="scroll-mt-20">
                  {renderSectionHeading(SECTIONS[7])}
                  <CreditsSection artworks={myArtworks} />
                </section>
              </div>
            </main>
          </div>

          {/* ======================================================== */}
          {/* DESKTOP RIGHT EDGE STICKY INDEX TABS (Classic binder tabs) */}
          {/* ======================================================== */}
          <nav
            aria-label="미니홈피 섹션 인덱스"
            className="hidden md:flex flex-col gap-1 sticky top-6 -ml-[2px] z-20 font-pixel shrink-0"
          >
            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`px-3 py-2 text-xs font-bold rounded-r-sm transition-all border shadow-sm cursor-pointer whitespace-nowrap text-left ${
                    isActive
                      ? 'bg-white text-gray-900 border-[#b5c7d8] border-l-white -translate-x-0.5'
                      : 'bg-[#2b6cb0] hover:bg-[#3182ce] text-white border-[#1a365d]'
                  }`}
                >
                  {sec.shortLabel}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Outer Frame Footer Info */}
        <footer className="mt-3 text-center text-white font-pixel text-xs flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className="font-bold">FAN-MADE RETRO TASTE MINIHOMPY (팬 메이드 · 싸이월드 공식 아님)</span>
          <span>•</span>
          <span>
            내 도토리: 🌰 <b className="text-yellow-200">{userAcorns}개</b>
          </span>
          <span>•</span>
          <button
            type="button"
            onClick={() => setIsAcornModalOpen(true)}
            className="underline hover:text-yellow-200 cursor-pointer"
          >
            [도토리 충전/선물소 열기]
          </button>
          <span>•</span>
          <button
            type="button"
            onClick={() => scrollToSection('section-credits')}
            className="underline hover:text-yellow-200 cursor-pointer"
          >
            [Credits · AI 사용 &amp; 출처]
          </button>
        </footer>
      </div>
    </div>
  );
}
