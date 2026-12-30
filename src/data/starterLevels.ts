import type { ComponentType } from '@/lib/grading/types';

export interface StarterOption {
  id: string;
  label: string;
  subtext: string;
  isCorrect: boolean;
  reaction: string;
  iconType?: ComponentType;
}

export interface StarterDiagramNode {
  id: string;
  type: ComponentType;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  status?: 'normal' | 'bottleneck' | 'healthy';
  isBlank?: boolean; // Renders as dotted [ ? ] slot until solved!
  isNew?: boolean;
  badge?: string;
}

export interface StarterDiagramEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  status?: 'normal' | 'congested' | 'optimized';
}

export interface StarterLevel {
  id: string;
  number: number;
  shortTitle: string;
  storyTitle: string;
  storyLine: string; // Max 1–2 short sentences!
  prompt: string; // Action question
  mode: 'pick-fix' | 'fill-blank';
  learnedConcept: string;
  learnedTakeaway: string; // 1 punchy sentence!
  practiceSlug: string;
  options: StarterOption[];
  beforeNodes: StarterDiagramNode[];
  beforeEdges: StarterDiagramEdge[];
  afterNodes: StarterDiagramNode[];
  afterEdges: StarterDiagramEdge[];
}

export const STARTER_LEVELS: StarterLevel[] = [
  {
    id: 'lvl-1-cache',
    number: 1,
    shortTitle: 'Viral Link',
    storyTitle: 'Your friend’s link just went viral',
    storyLine: '10,000 people clicked the exact same link at once — and your notebook (Database) froze.',
    prompt: 'What saves you right now?',
    mode: 'pick-fix',
    learnedConcept: 'Caching (Redis)',
    learnedTakeaway: 'Keep popular answers right on your desk in fast memory instead of digging through the filing cabinet 10,000 times.',
    practiceSlug: 'url-shortener',
    options: [
      {
        id: 'opt-cache',
        label: 'Keep popular copies on the desk',
        subtext: 'Fast temporary memory (Cache)',
        isCorrect: true,
        reaction: 'Boom! 95% of clicks get an instant reply without bothering the database.',
        iconType: 'cache',
      },
      {
        id: 'opt-logo',
        label: 'Make the logo shinier',
        subtext: 'Fresh purple gradient',
        isCorrect: false,
        reaction: 'The logo looks awesome… and the database is still on fire!',
      },
      {
        id: 'opt-delete',
        label: 'Delete half your links',
        subtext: 'Fewer links = less traffic?',
        isCorrect: false,
        reaction: 'Uh oh — angry users! And the viral link is still getting hammered.',
      },
    ],
    beforeNodes: [
      { id: 'b1-c', type: 'client', label: '10K Visitors', sublabel: 'Same link!', x: 10, y: 105 },
      { id: 'b1-s', type: 'app_server', label: 'Your Server', sublabel: 'Working hard', x: 255, y: 105 },
      { id: 'b1-d', type: 'sql_db', label: 'Database', sublabel: 'FROZEN!', x: 500, y: 105, status: 'bottleneck', badge: 'Jammed!' },
    ],
    beforeEdges: [
      { id: 'be1-1', source: 'b1-c', target: 'b1-s', label: '10K clicks', status: 'congested' },
      { id: 'be1-2', source: 'b1-s', target: 'b1-d', label: 'Same lookup!', status: 'congested' },
    ],
    afterNodes: [
      { id: 'a1-c', type: 'client', label: '10K Visitors', sublabel: 'Happy!', x: 10, y: 105, status: 'healthy' },
      { id: 'a1-s', type: 'app_server', label: 'Your Server', sublabel: 'Calm', x: 255, y: 105, status: 'healthy', badge: 'Instant!' },
      { id: 'a1-r', type: 'cache', label: 'Cache (Redis)', sublabel: 'Popular copies', x: 515, y: 25, status: 'healthy', isNew: true },
      { id: 'a1-d', type: 'sql_db', label: 'Database', sublabel: 'Relaxed', x: 515, y: 185, status: 'healthy' },
    ],
    afterEdges: [
      { id: 'ae1-1', source: 'a1-c', target: 'a1-s', label: '10K clicks', status: 'optimized' },
      { id: 'ae1-2', source: 'a1-s', target: 'a1-r', label: '95% Instant!', status: 'optimized' },
      { id: 'ae1-3', source: 'a1-s', target: 'a1-d', label: '5% Rare', status: 'normal' },
    ],
  },
  {
    id: 'lvl-2-lb',
    number: 2,
    shortTitle: 'Big Crowd',
    storyTitle: 'One checkout lane isn’t enough',
    storyLine: 'You hired 5 servers to handle 50,000 shoppers — but visitors don’t know which lane to walk into.',
    prompt: 'Drop the missing piece into the [ ? ] slot:',
    mode: 'fill-blank',
    learnedConcept: 'Load Balancer',
    learnedTakeaway: 'A traffic director spreads visitors evenly across healthy servers so none gets crushed.',
    practiceSlug: 'url-shortener',
    options: [
      {
        id: 'opt-lb',
        label: 'Load Balancer',
        subtext: 'Sends people to the shortest line',
        isCorrect: true,
        reaction: 'Perfect fit! Every server gets an even share — zero jammed doors.',
        iconType: 'load_balancer',
      },
      {
        id: 'opt-s3',
        label: 'File Storage',
        subtext: 'Big warehouse for photos',
        isCorrect: false,
        reaction: 'Good for saving cat photos, not directing live crowds!',
        iconType: 'object_storage',
      },
      {
        id: 'opt-search',
        label: 'Search Index',
        subtext: 'Finds words fast',
        isCorrect: false,
        reaction: 'Great for search bars — doesn’t balance traffic between servers.',
        iconType: 'search_index',
      },
    ],
    beforeNodes: [
      { id: 'b2-c', type: 'client', label: '50K Shoppers', sublabel: 'Who goes where?', x: 10, y: 105 },
      { id: 'b2-q', type: 'load_balancer', label: '?', sublabel: 'Missing piece', x: 265, y: 105, isBlank: true },
      { id: 'b2-s', type: 'app_server', label: '5 Servers', sublabel: 'Waiting', x: 520, y: 105 },
    ],
    beforeEdges: [
      { id: 'be2-1', source: 'b2-c', target: 'b2-q', label: '50K/sec', status: 'congested' },
      { id: 'be2-2', source: 'b2-q', target: 'b2-s', label: '???', status: 'normal' },
    ],
    afterNodes: [
      { id: 'a2-c', type: 'client', label: '50K Shoppers', sublabel: 'No waiting!', x: 10, y: 105, status: 'healthy' },
      { id: 'a2-lb', type: 'load_balancer', label: 'Load Balancer', sublabel: 'Even split', x: 265, y: 105, status: 'healthy', isNew: true },
      { id: 'a2-s', type: 'app_server', label: '5 Servers', sublabel: '10K each!', x: 520, y: 105, status: 'healthy', badge: 'Balanced!' },
    ],
    afterEdges: [
      { id: 'ae2-1', source: 'a2-c', target: 'a2-lb', label: '50K/sec', status: 'optimized' },
      { id: 'ae2-2', source: 'a2-lb', target: 'a2-s', label: '10K each', status: 'optimized' },
    ],
  },
  {
    id: 'lvl-3-rl',
    number: 3,
    shortTitle: 'Spam Bot',
    storyTitle: 'A bot is hammering your login button',
    storyLine: 'One sneaky computer is pressing "Log In" 10,000 times a minute and locking out real people.',
    prompt: 'How do you stop the bot?',
    mode: 'pick-fix',
    learnedConcept: 'Rate Limiter',
    learnedTakeaway: 'A door bouncer caps how often one caller can knock so real users always get through.',
    practiceSlug: 'rate-limiter',
    options: [
      {
        id: 'opt-turnoff',
        label: 'Turn off the website',
        subtext: 'Can’t spam if it’s closed!',
        isCorrect: false,
        reaction: 'Technically stops the bot… and kicks out every real customer too!',
      },
      {
        id: 'opt-rl',
        label: 'Add a bouncer at the door',
        subtext: 'Cap clicks per person (Rate Limiter)',
        isCorrect: true,
        reaction: 'Nice! The bot gets "Slow down!" while real humans breeze right in.',
        iconType: 'rate_limiter',
      },
      {
        id: 'opt-font',
        label: 'Hide the button in tiny font',
        subtext: 'Maybe bots can’t read?',
        isCorrect: false,
        reaction: 'Bots don’t have eyes — they send requests straight to your server!',
      },
    ],
    beforeNodes: [
      { id: 'b3-c', type: 'client', label: 'Bot + Humans', sublabel: '10K/min spam!', x: 10, y: 105, status: 'bottleneck', badge: 'Flood!' },
      { id: 'b3-s', type: 'app_server', label: 'Login Server', sublabel: 'Choking', x: 300, y: 105, status: 'bottleneck', badge: 'Locked out!' },
    ],
    beforeEdges: [
      { id: 'be3-1', source: 'b3-c', target: 'b3-s', label: '10K knocks!', status: 'congested' },
    ],
    afterNodes: [
      { id: 'a3-c', type: 'client', label: 'Bot + Humans', sublabel: 'Filtered', x: 10, y: 105 },
      { id: 'a3-rl', type: 'rate_limiter', label: 'Rate Limiter', sublabel: 'Blocks bots', x: 265, y: 105, status: 'healthy', isNew: true },
      { id: 'a3-s', type: 'app_server', label: 'Login Server', sublabel: 'Real users only', x: 525, y: 105, status: 'healthy', badge: 'Safe!' },
    ],
    afterEdges: [
      { id: 'ae3-1', source: 'a3-c', target: 'a3-rl', label: 'Knock check', status: 'normal' },
      { id: 'ae3-2', source: 'a3-rl', target: 'a3-s', label: 'Humans only', status: 'optimized' },
    ],
  },
  {
    id: 'lvl-4-cdn',
    number: 4,
    shortTitle: 'Giant Video',
    storyTitle: 'Everyone is buffering on a cat video',
    storyLine: 'Your video warehouse is in Texas — so viewers in Tokyo wait forever for every clip to fly across the ocean.',
    prompt: 'Drop the missing piece into the [ ? ] slot:',
    mode: 'fill-blank',
    learnedConcept: 'CDN (Edge Copies)',
    learnedTakeaway: 'Stash copies of heavy photos and videos in cities near users so playback starts immediately.',
    practiceSlug: 'image-hosting',
    options: [
      {
        id: 'opt-cdn',
        label: 'CDN (Nearby Copies)',
        subtext: 'Local mini-warehouses worldwide',
        isCorrect: true,
        reaction: 'Instant playback! Tokyo watches straight from Tokyo.',
        iconType: 'cdn',
      },
      {
        id: 'opt-sql',
        label: 'SQL Ledger',
        subtext: 'Strict bank-style tables',
        isCorrect: false,
        reaction: 'SQL hates giant videos — it’s built for neat text tables, not MP4s.',
        iconType: 'sql_db',
      },
      {
        id: 'opt-rl2',
        label: 'Rate Limiter',
        subtext: 'Blocks spam bots',
        isCorrect: false,
        reaction: 'Those are real cat fans, not bots! They just need a closer copy.',
        iconType: 'rate_limiter',
      },
    ],
    beforeNodes: [
      { id: 'b4-c', type: 'client', label: 'Tokyo Viewers', sublabel: 'Buffering...', x: 10, y: 105, status: 'bottleneck', badge: 'Slow!' },
      { id: 'b4-q', type: 'cdn', label: '?', sublabel: 'Missing piece', x: 265, y: 105, isBlank: true },
      { id: 'b4-s3', type: 'object_storage', label: 'Video Storage', sublabel: 'Texas only', x: 520, y: 105 },
    ],
    beforeEdges: [
      { id: 'be4-1', source: 'b4-c', target: 'b4-q', label: 'Far away', status: 'congested' },
      { id: 'be4-2', source: 'b4-q', target: 'b4-s3', label: 'Slow ocean hop', status: 'congested' },
    ],
    afterNodes: [
      { id: 'a4-c', type: 'client', label: 'Tokyo Viewers', sublabel: 'Zero buffering!', x: 10, y: 105, status: 'healthy' },
      { id: 'a4-cdn', type: 'cdn', label: 'CDN Edge', sublabel: 'Saved in Tokyo', x: 265, y: 105, status: 'healthy', isNew: true, badge: 'Fast!' },
      { id: 'a4-s3', type: 'object_storage', label: 'Video Storage', sublabel: 'Origin copy', x: 520, y: 105, status: 'healthy' },
    ],
    afterEdges: [
      { id: 'ae4-1', source: 'a4-c', target: 'a4-cdn', label: 'Nearby (~25ms)', status: 'optimized' },
      { id: 'ae4-2', source: 'a4-cdn', target: 'a4-s3', label: 'Once', status: 'normal' },
    ],
  },
  {
    id: 'lvl-5-queue',
    number: 5,
    shortTitle: 'Slow Email',
    storyTitle: 'Sign-up freezes for 5 seconds',
    storyLine: 'Your server stands still waiting for the email company to send a welcome note before letting new users in.',
    prompt: 'Drop the missing piece into the [ ? ] slot:',
    mode: 'fill-blank',
    learnedConcept: 'Message Queue',
    learnedTakeaway: 'Clip slow jobs onto a waiting rail so users get an instant reply while a helper finishes the chore.',
    practiceSlug: 'webhook-relay',
    options: [
      {
        id: 'opt-mq',
        label: 'Message Queue',
        subtext: 'Kitchen ticket rail for slow jobs',
        isCorrect: true,
        reaction: 'Snappy! Sign-up finishes in 20ms and the helper mails smoothly behind the scenes.',
        iconType: 'message_queue',
      },
      {
        id: 'opt-dns',
        label: 'DNS Phonebook',
        subtext: 'Turns domain names into IPs',
        isCorrect: false,
        reaction: 'DNS only gives directions — it can’t hold waiting email jobs.',
        iconType: 'dns',
      },
      {
        id: 'opt-cdn2',
        label: 'CDN',
        subtext: 'Caches public photos',
        isCorrect: false,
        reaction: 'Private welcome emails aren’t public images to cache worldwide!',
        iconType: 'cdn',
      },
    ],
    beforeNodes: [
      { id: 'b5-c', type: 'client', label: 'New User', sublabel: 'Waiting 5s...', x: 10, y: 105 },
      { id: 'b5-s', type: 'app_server', label: 'Sign-Up Box', sublabel: 'Stuck!', x: 240, y: 105, status: 'bottleneck', badge: '5s freeze' },
      { id: 'b5-q', type: 'message_queue', label: '?', sublabel: 'Missing piece', x: 470, y: 105, isBlank: true },
      { id: 'b5-w', type: 'worker', label: 'Email Helper', sublabel: 'Slow sender', x: 700, y: 105 },
    ],
    beforeEdges: [
      { id: 'be5-1', source: 'b5-c', target: 'b5-s', label: 'Sign up', status: 'congested' },
      { id: 'be5-2', source: 'b5-s', target: 'b5-q', label: 'Blocks!', status: 'congested' },
      { id: 'be5-3', source: 'b5-q', target: 'b5-w', label: 'Inline', status: 'normal' },
    ],
    afterNodes: [
      { id: 'a5-c', type: 'client', label: 'New User', sublabel: 'Instant welcome!', x: 10, y: 105, status: 'healthy' },
      { id: 'a5-s', type: 'app_server', label: 'Sign-Up Box', sublabel: 'Done in 20ms', x: 240, y: 105, status: 'healthy', badge: '20ms!' },
      { id: 'a5-mq', type: 'message_queue', label: 'Message Queue', sublabel: 'Safe waiting rail', x: 470, y: 105, status: 'healthy', isNew: true },
      { id: 'a5-w', type: 'worker', label: 'Email Helper', sublabel: 'Sends calmly', x: 700, y: 105, status: 'healthy' },
    ],
    afterEdges: [
      { id: 'ae5-1', source: 'a5-c', target: 'a5-s', label: 'Fast reply!', status: 'optimized' },
      { id: 'ae5-2', source: 'a5-s', target: 'a5-mq', label: 'Drop ticket', status: 'optimized' },
      { id: 'ae5-3', source: 'a5-mq', target: 'a5-w', label: 'Process', status: 'optimized' },
    ],
  },
  {
    id: 'lvl-6-lock',
    number: 6,
    shortTitle: 'Concert Seat',
    storyTitle: 'Two fans clicked Seat A1 at the exact same second',
    storyLine: 'Both screens shouted "It’s free!" and sold the exact same front-row seat twice.',
    prompt: 'What prevents double-selling?',
    mode: 'pick-fix',
    learnedConcept: 'Temporary Hold + Strict Transaction',
    learnedTakeaway: 'Let only 1 winner hold the seat for 10 minutes (Cache Lock), then verify strictly in SQL before charging.',
    practiceSlug: 'ticket-booking',
    options: [
      {
        id: 'opt-coin',
        label: 'Sell it twice and flip a coin',
        subtext: 'Surprise one fan at the stadium!',
        isCorrect: false,
        reaction: 'Instant PR disaster at the stadium gate!',
      },
      {
        id: 'opt-lock',
        label: '10-min Hold Lock + Strict SQL check',
        subtext: 'One winner holds; DB double-checks',
        isCorrect: true,
        reaction: 'Zero double-books! Fan #1 checks out calmly; Fan #2 immediately sees "Taken."',
        iconType: 'sql_db',
      },
      {
        id: 'opt-later',
        label: 'Email them next week',
        subtext: 'Sort it out manually',
        isCorrect: false,
        reaction: 'Fine for 2 tickets, impossible for a 70,000-seat stadium!',
      },
    ],
    beforeNodes: [
      { id: 'b6-f1', type: 'client', label: 'Fan #1 + Fan #2', sublabel: 'Click Seat A1!', x: 10, y: 105, status: 'bottleneck', badge: 'Same ms!' },
      { id: 'b6-db', type: 'sql_db', label: 'Seats List', sublabel: 'Sold TWICE!', x: 310, y: 105, status: 'bottleneck', badge: 'Bug!' },
    ],
    beforeEdges: [
      { id: 'be6-1', source: 'b6-f1', target: 'b6-db', label: 'Both win?!', status: 'congested' },
    ],
    afterNodes: [
      { id: 'a6-c', type: 'client', label: 'Fan #1 + Fan #2', sublabel: 'Fair result', x: 10, y: 105 },
      { id: 'a6-r', type: 'cache', label: '10-min Hold', sublabel: '1 winner only', x: 265, y: 30, status: 'healthy', isNew: true },
      { id: 'a6-db', type: 'sql_db', label: 'Strict SQL Vault', sublabel: 'Confirms sale', x: 265, y: 185, status: 'healthy', badge: '0 dupes' },
    ],
    afterEdges: [
      { id: 'ae6-1', source: 'a6-c', target: 'a6-r', label: 'Hold check', status: 'optimized' },
      { id: 'ae6-2', source: 'a6-r', target: 'a6-db', label: '1 buyer', status: 'optimized' },
    ],
  },
];
