export type ExperienceStage =
  | 'passcode'
  | 'boxes'
  | 'memories'
  | 'playlist'
  | 'flowers'
  | 'letter'
  | 'love_game'
  | 'rose_reveal'
  | 'cake_wish';

export type BoxSurpriseKey = 'memories' | 'playlist' | 'flowers' | 'finale';

export const BOX_SURPRISE_ORDER: BoxSurpriseKey[] = [
  'memories',
  'playlist',
  'flowers',
  'finale',
];

export const BOX_SURPRISE_LABELS: Record<BoxSurpriseKey, string> = {
  memories: 'Memory Camera',
  playlist: 'Birthday Playlist',
  flowers: 'Sakura Garden',
  finale: 'Letter & Finale',
};

export type LightingMood = 'aurora' | 'rosegold' | 'party' | 'candlelight';

export type IllustratedSceneKey = 'cafe' | 'sunset' | 'rooftop' | 'blossom';

export interface StageMeta {
  id: ExperienceStage;
  stepNumber: number;
  shortLabel: string;
  title: string;
}

export const EXPERIENCE_STAGES: StageMeta[] = [
  { id: 'boxes', stepNumber: 1, shortLabel: 'Surprises', title: '4 Surprise Gift Boxes' },
  { id: 'memories', stepNumber: 2, shortLabel: 'Memories', title: 'Birthday Camera Reel' },
  { id: 'playlist', stepNumber: 3, shortLabel: 'Playlist', title: 'A Playlist Made For You' },
  { id: 'flowers', stepNumber: 4, shortLabel: 'Sakura', title: 'Cherry Blossom Garden' },
  { id: 'letter', stepNumber: 5, shortLabel: 'Letter', title: 'A Letter From My Heart' },
  { id: 'love_game', stepNumber: 6, shortLabel: 'Love Game', title: 'Do You Love Me?' },
  { id: 'rose_reveal', stepNumber: 7, shortLabel: 'Rose', title: 'I Love You Too' },
  { id: 'cake_wish', stepNumber: 8, shortLabel: 'Cake Wish', title: 'Make a Birthday Wish' },
];

export interface GiftBoxDescriptor {
  id: number;
  label: string;
  hint: string;
  boxColor: number;
  ribbonColor: number;
  accentHex: string;
}

export const GIFT_BOXES: GiftBoxDescriptor[] = [
  {
    id: 0,
    label: 'Box 01',
    hint: 'Open Memories',
    boxColor: 0xa5d8ff,
    ribbonColor: 0xff6b9d,
    accentHex: '#74C0FC',
  },
  {
    id: 1,
    label: 'Box 02',
    hint: 'Open Memories',
    boxColor: 0xffb3c6,
    ribbonColor: 0xffd166,
    accentHex: '#FF8FAB',
  },
  {
    id: 2,
    label: 'Box 03',
    hint: 'Open Memories',
    boxColor: 0xe5b8ff,
    ribbonColor: 0xff758f,
    accentHex: '#D09EFF',
  },
  {
    id: 3,
    label: 'Box 04',
    hint: 'Open Memories',
    boxColor: 0xffcab0,
    ribbonColor: 0xff5c97,
    accentHex: '#FFA885',
  },
];

export interface PhotoMemory {
  id: string;
  title: string;
  dateLabel: string;
  caption: string;
  sceneKey?: IllustratedSceneKey;
  customImageUrl?: string;
}

export interface MixtapeTrack {
  id: string;
  title: string;
  artist: string;
  subtitle: string;
  durationSec: number;
  bpm: number;
  coverGradient: string;
  accentHex: string;
  audioUrl?: string;
}

export interface GiftConfig {
  recipientName: string;
  senderName: string;
  passcode: string;
  passcodeHint: string;
  headline: string;
  subheadline: string;
  portraitImageUrl?: string;
  letterGreeting: string;
  letterBody: string;
  letterClosing: string;
  memories: PhotoMemory[];
}

export const LIGHTING_MOODS: { id: LightingMood; label: string; swatch: string }[] = [
  { id: 'aurora', label: 'Sakura Dawn', swatch: 'linear-gradient(135deg, #FF7AA8, #FFB7C5, #FFE4EC)' },
  { id: 'rosegold', label: 'Rose Gold', swatch: 'linear-gradient(135deg, #FF85A1, #FFD199, #FFC2D1)' },
  { id: 'party', label: 'Spring Petal', swatch: 'linear-gradient(135deg, #FF5C97, #FFA6C9, #FFE082)' },
  { id: 'candlelight', label: 'Golden Hour', swatch: 'linear-gradient(135deg, #FFB076, #FF85A1, #FFE5B4)' },
];

export const MIXTAPE_TRACKS: MixtapeTrack[] = [
  {
    id: 'bahen-khol-pukaru',
    title: 'Bahein Khol Pukaru',
    artist: 'tera ummi · Vinyl Edition',
    subtitle: 'Main Bahein Khol Pukaru Tu Aake Lag Ja Gale',
    durationSec: 28,
    bpm: 96,
    coverGradient: 'linear-gradient(135deg, #FF4D94 0%, #FF85B3 52%, #F7B267 100%)',
    accentHex: '#FF5CA8',
    audioUrl: '/music/bahen-khol-pukaru.mp3',
  },
  {
    id: 'our-special-song',
    title: 'Our Special Reel',
    artist: 'tera ummi · Side B',
    subtitle: 'For Lallu baby 😘 · Favorite Moment',
    durationSec: 30,
    bpm: 92,
    coverGradient: 'linear-gradient(135deg, #FF7AA8 0%, #C084FC 55%, #FFD166 100%)',
    accentHex: '#C084FC',
    audioUrl: '/music/instagram-song.mp4',
  },
  {
    id: 'voice-note-song',
    title: 'Dil Ki Baat',
    artist: 'tera ummi · Special Track',
    subtitle: 'Dedicated to Lallu baby 😘',
    durationSec: 30,
    bpm: 90,
    coverGradient: 'linear-gradient(135deg, #FF8E53 0%, #FF5CA8 55%, #FFD166 100%)',
    accentHex: '#FFD166',
    audioUrl: '/music/whatsapp-love-song.mp3',
  },
];

export const DEFAULT_GIFT_CONFIG: GiftConfig = {
  recipientName: 'Lallu baby 😘',
  senderName: 'tera ummi',
  passcode: '0126',
  passcodeHint: 'The month we actually meet',
  headline: 'Happy Birthday, Lallu baby 😘',
  subheadline: 'With all my heart, forever yours',
  portraitImageUrl: '/main-portrait.jpg',
  letterGreeting: 'My Dearest Lallu baby 😘,',
  letterBody:
    'You make my life feel more beautiful and meaningful, and I feel so lucky to have you. I love you wholeheartedly, and I can’t wait to continue loving you for the rest of my life.\n\nYou make me smile, you make me feel safe, and you bring so much happiness into my world. I know I tell you this every day, but you truly are the most beautiful person in my eyes.\n\nThank you for being you and for filling my heart with so much love. No matter what happens, I will always choose you.',
  letterClosing: 'Always, forever.',
  memories: [
    {
      id: 'mem-01',
      title: 'Where It All Started',
      dateLabel: 'Chapter 01',
      caption: 'Sunrise on the ridge, our bike, and the happiest beginning.',
      customImageUrl: '/memories/mem-01.jpg',
    },
    {
      id: 'mem-01b',
      title: 'Puppy Love in the Hills',
      dateLabel: 'Sweet Pause',
      caption: 'Holding a tiny mountain pup with the brightest smile.',
      customImageUrl: '/memories/mem-01b.jpg',
    },
    {
      id: 'mem-02',
      title: 'Quiet Afternoon',
      dateLabel: 'Chapter 02',
      caption: 'Resting in the grass, holding on, never wanting the day to end.',
      customImageUrl: '/memories/mem-02.jpg',
    },
    {
      id: 'mem-03',
      title: 'Peace & Smiles',
      dateLabel: 'Chapter 03',
      caption: 'A little sunshine, your warm smile, and my favorite peace sign.',
      customImageUrl: '/memories/mem-03.jpg',
    },
    {
      id: 'mem-03b',
      title: 'Evening Glow & Smiles',
      dateLabel: 'Sweet Moment',
      caption: 'Your brightest smile lighting up the night, looking as lovely as ever.',
      customImageUrl: '/memories/mem-03b.jpg',
    },
    {
      id: 'mem-04',
      title: 'Holi Colors With You',
      dateLabel: 'Chapter 04',
      caption: 'Every bright color on our faces, and you still outshone them all.',
      customImageUrl: '/memories/mem-04.jpg',
    },
    {
      id: 'mem-05',
      title: 'My Favorite Laugh',
      dateLabel: 'Chapter 05',
      caption: 'That sunlit smile I fall in love with all over again every single time.',
      customImageUrl: '/memories/mem-05.jpg',
    },
    {
      id: 'mem-06',
      title: 'Mirror Keepsake',
      dateLabel: 'Chapter 06',
      caption: 'Stealing a quiet moment together in front of the mirror.',
      customImageUrl: '/memories/mem-06.jpg',
    },
    {
      id: 'mem-07',
      title: 'Hills & Palms',
      dateLabel: 'Chapter 07',
      caption: 'Standing close with the mountains behind us and everything ahead.',
      customImageUrl: '/memories/mem-07.jpg',
    },
    {
      id: 'mem-08',
      title: 'Hold My Hand',
      dateLabel: 'Chapter 08',
      caption: 'On the train doorway, your hand in mine — my safest place.',
      customImageUrl: '/memories/mem-08.jpg',
    },
    {
      id: 'mem-08b',
      title: 'Under the Green Canopy',
      dateLabel: 'Sweet Moment',
      caption: 'Standing close under the trees, smiling at each other without a care.',
      customImageUrl: '/memories/mem-08b.jpg',
    },
    {
      id: 'mem-09',
      title: 'Vrindavan Together',
      dateLabel: 'Chapter 09',
      caption: 'Tilak on our foreheads and gratitude in our hearts.',
      customImageUrl: '/memories/mem-09.jpg',
    },
    {
      id: 'mem-10',
      title: 'Pink Glow & Jhumkas',
      dateLabel: 'Chapter 10',
      caption: 'Up close in the temple lights — every little detail I adore.',
      customImageUrl: '/memories/mem-10.jpg',
    },
    {
      id: 'mem-11',
      title: 'Prem Mandir',
      dateLabel: 'Chapter 11',
      caption: 'Standing together in front of Prem Mandir, blessed and smiling.',
      customImageUrl: '/memories/mem-11.jpg',
    },
    {
      id: 'mem-12',
      title: 'Looking Ahead',
      dateLabel: 'Chapter 12',
      caption: 'Side by side, looking up at the same sky.',
      customImageUrl: '/memories/mem-12.jpg',
    },
    {
      id: 'mem-13',
      title: 'Heart Hands',
      dateLabel: 'Chapter 13',
      caption: 'Two hands making one heart — always yours, forever mine.',
      customImageUrl: '/memories/mem-13.jpg',
    },
    {
      id: 'mem-14',
      title: 'Rolls, Fanta & Us',
      dateLabel: 'Chapter 14',
      caption: 'Good food, golden sun through the trees, and endless laughter.',
      customImageUrl: '/memories/mem-14.jpg',
    },
    {
      id: 'mem-15',
      title: 'Our Iconic Challan Ride',
      dateLabel: 'Chapter 15',
      caption: 'Even a traffic camera couldn’t resist capturing us riding together.',
      customImageUrl: '/memories/mem-15.jpg',
    },
    {
      id: 'mem-15a',
      title: 'Golden Night Together',
      dateLabel: 'Special Evening',
      caption: 'Dressed up, smiling at each other under the sunflower lights.',
      customImageUrl: '/memories/mem-15a.jpg',
    },
    {
      id: 'mem-15b',
      title: 'Mirror Kiss',
      dateLabel: 'Special Moment',
      caption: 'A sweet mirror kiss captured in our favorite cozy corner.',
      customImageUrl: '/memories/mem-15b.jpg',
    },
    {
      id: 'mem-16',
      title: 'Under the Yellow Blooms',
      dateLabel: 'Chapter 16',
      caption: 'Looking into your eyes with golden flowers all around us.',
      customImageUrl: '/memories/mem-16.jpg',
    },
    {
      id: 'mem-17',
      title: 'Warmest Hug',
      dateLabel: 'Chapter 17',
      caption: 'Wrapped in your arms where everything else just fades away.',
      customImageUrl: '/memories/mem-17.jpg',
    },
    {
      id: 'mem-18',
      title: 'Smiling Together',
      dateLabel: 'Chapter 18',
      caption: 'Two big smiles under the same yellow blossom tree.',
      customImageUrl: '/memories/mem-18.jpg',
    },
    {
      id: 'mem-19',
      title: 'Pure Laughter',
      dateLabel: 'Chapter 19',
      caption: 'Your laugh is still my absolute favorite sound in the world.',
      customImageUrl: '/memories/mem-19.jpg',
    },
    {
      id: 'mem-20',
      title: 'Looking Up Together',
      dateLabel: 'Chapter 20',
      caption: 'Heads tilted back, laughing at the sky without a care.',
      customImageUrl: '/memories/mem-20.jpg',
    },
    {
      id: 'mem-21',
      title: 'Close & Cozy',
      dateLabel: 'Chapter 21',
      caption: 'A little flower tucked in, thumbs up, and our happiest mood.',
      customImageUrl: '/memories/mem-21.jpg',
    },
    {
      id: 'mem-22',
      title: 'Forever My Favorite',
      dateLabel: 'Chapter 22',
      caption: 'Stealing a sweet kiss under the yellow blooms — always yours.',
      customImageUrl: '/memories/mem-22.jpg',
    },
  ],
};
