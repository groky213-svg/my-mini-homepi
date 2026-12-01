/**
 * Data types for Cyworld Taste Minihompy
 */

export interface PinItem {
  id: string;
  xPercent: number; // 0 to 100% on image
  yPercent: number; // 0 to 100% on image
  itemName: string;
  brand: string;
  price: number;
  currency: string;
  buyUrl: string;
  category: 'fashion' | 'furniture' | 'interior' | 'etc';
  note?: string;
}

export interface TasteItem {
  id: string;
  title: string;
  category: 'fashion' | 'furniture' | 'room' | 'desk';
  imageUrl: string;
  description: string;
  author: string;
  createdAt: string;
  likesCount: number;
  isLiked: boolean;
  isScrapped: boolean;
  pins: PinItem[];
  moodTags: string[];
  model3dUrl?: string;
  modelLabel?: string;
  defaultViewMode?: '2d' | '3d';
  studioTheme?: 'cyPink' | 'cyOrange' | 'cream';
}

export interface MinimiConfig {
  gender: 'female' | 'male';
  skinTone: 'light' | 'natural' | 'tan';
  hairStyle: 'classic_bob' | 'short_cut' | 'twintail' | 'shaggy_y2k' | 'wavy_long' | 'cap_style';
  hairColor: string;
  top: 'retro_hoodie' | 'vintage_knit' | 'denim_jacket' | 'stripe_t' | 'school_look' | 'pink_cardigan';
  bottom: 'cargo_pants' | 'pleated_skirt' | 'wide_denim' | 'track_pants' | 'check_skirt';
  accessory: 'headphones' | 'glasses' | 'beanie' | 'scarf' | 'retro_camera' | 'none';
  moodExpression: 'happy' | 'smile' | 'wink' | 'cool' | 'sleepy' | 'crying';
  bubbleMessage: string;
}

export interface PlacedFurniture {
  id: string;
  furnitureId: string;
  name: string;
  x: number; // relative pos in room
  y: number;
  icon: string;
  category: 'furniture' | 'plant' | 'deco' | 'lighting' | 'appliance';
}

export interface FurnitureItem {
  id: string;
  name: string;
  category: 'furniture' | 'plant' | 'deco' | 'lighting' | 'appliance';
  icon: string;
  priceAcorns?: number; // 0 if free/default, > 0 if requires unlock
}

export interface RoomConfig {
  theme: 'retro_pink' | 'cozy_wood' | 'y2k_cyber' | 'vintage_cafe';
  wallpaperColor: string;
  wallpaperPattern: 'none' | 'hearts' | 'stripes' | 'dots' | 'wood' | 'stars';
  floorType: 'wood_parquet' | 'check_tile' | 'pink_carpet' | 'beige_mat' | 'retro_mosaic';
  furniture: PlacedFurniture[];
}

export interface BgmTrack {
  id: string;
  title: string;
  artist: string;
  year: number;
  durationSec: number;
  mood: string;
  notesData: Array<{ note: string; duration: number }>;
  priceAcorns?: number; // Price in acorns (usually 5)
  isPurchased?: boolean; // Whether the user owns this track
}

export interface IlchonNote {
  id: string;
  authorName: string;
  authorHompyId: string;
  relationTitle: string; // e.g. "영원한 일촌", "쇼핑메이트", "동창"
  content: string;
  createdAt: string;
  giftAcorns?: number; // Acorns gifted with this note
  isFictional?: boolean; // Marks demo/sample character
}

export interface GuestbookEntry {
  id: string;
  authorName: string;
  authorHompyId: string;
  avatarIcon: string;
  content: string;
  createdAt: string;
  isSecret: boolean;
  sticker: 'acorn' | 'heart' | 'star' | 'coffee' | 'camera' | 'smile';
  giftAcorns?: number; // Acorns gifted with this guestbook entry
  isFictional?: boolean; // Marks demo/sample character
}

export interface AcornTransaction {
  id: string;
  type: 'earn' | 'spend' | 'gift_send' | 'gift_receive';
  amount: number;
  description: string;
  date: string;
}

export interface MyArtworkItem {
  id: string;
  indexLabel: string;
  title: string;
  medium: string;
  sourceNote: string;
  description: string;
  imageUrl: string;
  isCustomUploaded?: boolean;
}

export interface UserHompy {
  id: string;
  ownerName: string;
  hompyTitle: string;
  profileImg: string;
  todayCount: number;
  totalCount: number;
  introBio: string;
  moodEmoji: string;
  moodText: string;
  activeBgmId: string;
  acorns?: number; // Current acorns received/held by this hompy
  isFictional?: boolean; // Marks demo neighbor character
  minimi: MinimiConfig;
  room: RoomConfig;
  tasteItems: TasteItem[];
  ilchonNotes: IlchonNote[];
  guestbook: GuestbookEntry[];
}
