import type { FriendRecord, WishingTone } from '@/src/types';

export interface ToneDefinition {
  id: WishingTone;
  label: string;
  openings: string[];
  phrases: string[];
}

export const WISHING_TONES: ToneDefinition[] = [
  {
    id: 'heartfelt',
    label: 'Heartfelt',
    openings: [
      'I just wanted to pause and tell you…',
      'Thinking of you warmly today,',
      'Wishing a genuinely good year ahead to someone who matters a lot—',
      'Before the day gets busy, I wanted you to know…',
    ],
    phrases: [
      'you make ordinary days feel lighter',
      'I’m quietly grateful to have you in my life',
      'hope this year gives you back some of the kindness you put out',
      'wishing you steady peace and small moments worth keeping',
      'the care you bring to people never goes unnoticed',
      'may the coming year feel calm, bright, and truly yours',
    ],
  },
  {
    id: 'funny',
    label: 'Funny',
    openings: [
      'Officially checking in on your birthday—',
      'Another year wiser (or at least better at pretending),',
      'Happy birthday to someone who somehow still survives my messages—',
      'Just reminding you that today counts as zero calories,',
    ],
    phrases: [
      'may your coffee stay strong and your group chats stay quiet',
      'here’s to another year of mildly questionable decisions',
      'not calling you old, just impressively well-archived',
      'hope you get at least one gift you don’t have to return',
      'wishing you Wi-Fi that works and plans that don’t get cancelled',
      'you deserve extra cake simply for making it through this year',
    ],
  },
  {
    id: 'emotional',
    label: 'Emotional',
    openings: [
      'It’s hard to fit how much you mean into one message,',
      'Some people stay close in your mind without needing to try—',
      'I don’t say this nearly often enough,',
      'Today feels like the right moment to be honest for a second:',
    ],
    phrases: [
      'you’ve been a quiet anchor more times than you know',
      'thank you for sticking around through the loud and quiet seasons',
      'I really value the honest way you show up',
      'my life genuinely feels better because you’re part of it',
      'I hope you always feel as cared for as you make others feel',
      'carrying so much gratitude for you into your new year',
    ],
  },
  {
    id: 'simple',
    label: 'Simple and genuine',
    openings: [
      'Happy birthday—',
      'Hope today treats you gently,',
      'Sending you my best wishes today,',
      'Just wanted to say happy birthday and check in,',
    ],
    phrases: [
      'hope you get a little real rest today',
      'wishing you a really good year ahead',
      'glad to know you and hope we catch up soon',
      'take today at your own pace',
      'hoping this year brings what you’ve been waiting for',
      'here’s to good health and easy mornings',
    ],
  },
  {
    id: 'playful',
    label: 'Playful',
    openings: [
      'Important announcement: it’s your day—',
      'Consider this your official permission to spoil yourself,',
      'Happy birthday to my favourite kind of chaos,',
      'Stepping in early to claim the first good wish—',
    ],
    phrases: [
      'go eat something ridiculous and call it tradition',
      'zero chores allowed until tomorrow morning',
      'save me a tiny piece of whatever you celebrate with',
      'hope your phone blows up in the best possible way',
      'treat yourself like the main character for at least 24 hours',
      'new year, same brilliant energy',
    ],
  },
  {
    id: 'respectful',
    label: 'Respectful',
    openings: [
      'Warm wishes to you on your birthday,',
      'Sending my sincere best wishes today,',
      'Wishing you a meaningful and peaceful birthday,',
      'May I add my warm wishes for your year ahead—',
    ],
    phrases: [
      'your thoughtfulness and steady presence mean a great deal',
      'wishing you continued good health, clarity, and fulfilment',
      'it is always a genuine pleasure to learn from and talk with you',
      'hope the year ahead rewards your effort and care',
      'thank you for the kindness you consistently show',
      'may this new chapter bring ease and quiet joy',
    ],
  },
  {
    id: 'nostalgic',
    label: 'Nostalgic',
    openings: [
      'Your birthday always makes me smile about the years we’ve known each other,',
      'Crazy to think how quickly another year just turned,',
      'Looking back today, I’m really glad our paths crossed—',
      'Even as time moves fast, some friendships feel timeless,',
    ],
    phrases: [
      'funny how the little moments end up staying the longest',
      'still grateful for every laugh we’ve shared along the way',
      'so much has changed, yet talking to you still feels easy',
      'here’s to everything behind us and whatever comes next',
      'hope this year gives us a few new memories to keep',
      'thank you for being part of so many good chapters',
    ],
  },
  {
    id: 'appreciation',
    label: 'Deep appreciation',
    openings: [
      'Before anything else, thank you—',
      'I wanted your birthday note to hold a little gratitude,',
      'People like you are genuinely rare,',
      'Taking a moment today to appreciate you properly,',
    ],
    phrases: [
      'thank you for always listening without rushing',
      'I notice how much effort you quietly put in',
      'knowing I can count on you is something I never take for granted',
      'you’ve made a bigger difference than you probably realise',
      'thank you for your patience, honesty, and warmth',
      'I truly hope this next year takes care of you too',
    ],
  },
];

export const TONE_MAP: Record<WishingTone, ToneDefinition> = WISHING_TONES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<WishingTone, ToneDefinition>
);

export const MESSAGE_STRUCTURE_STEPS = [
  'Open with a warm, simple greeting that sounds like you.',
  'Mention one specific thing you appreciate about them.',
  'Add a genuine wish for the year ahead.',
  'Close naturally in your own voice.',
] as const;

export interface WishingInspirationResult {
  openings: string[];
  phrases: { text: string; toneLabel: string }[];
  prompts: string[];
}

function rotatePick<T>(items: T[], count: number, seed: number): T[] {
  if (items.length === 0) return [];
  const start = Math.abs(seed) % items.length;
  const out: T[] = [];
  for (let i = 0; i < Math.min(count, items.length); i += 1) {
    out.push(items[(start + i) % items.length]);
  }
  return out;
}

/**
 * Generates inspiration ONLY from selected tones and genuinely saved personal details.
 * Never fabricates memories or emits complete ready-to-send paragraphs.
 */
export function buildWishingInspiration(
  friend: FriendRecord,
  selectedTones: WishingTone[],
  seed = 0
): WishingInspirationResult {
  const tones: WishingTone[] =
    selectedTones.length > 0 ? selectedTones : ['heartfelt'];

  const allOpenings: string[] = [];
  const allPhrases: { text: string; toneLabel: string }[] = [];

  for (const toneId of tones) {
    const def = TONE_MAP[toneId];
    if (!def) continue;
    allOpenings.push(...def.openings);
    def.phrases.forEach((text) => allPhrases.push({ text, toneLabel: def.label }));
  }

  const prompts: string[] = [];
  const details = friend.personalDetails ?? {};

  if (friend.relationship) {
    prompts.push(
      `What does having them as your ${friend.relationship.toLowerCase()} mean to you right now?`
    );
  }
  if (details.hobbiesText?.trim()) {
    prompts.push(
      `Could you nod to their interest in “${details.hobbiesText.trim()}” in your own words?`
    );
  }
  if (details.favoriteFood?.trim()) {
    prompts.push(
      `Maybe wish them a day filled with something they love—like ${details.favoriteFood.trim()}?`
    );
  }
  if (details.favoriteColor?.trim()) {
    prompts.push(
      `You saved ${details.favoriteColor.trim()} as a favourite colour—small details like that make a card feel personal.`
    );
  }
  if (friend.tags.length > 0) {
    prompts.push(
      `Does anything connected to “${friend.tags[0]}” bring a quiet smile to mind?`
    );
  }
  if (friend.notes?.trim()) {
    prompts.push(
      'Glance at your own saved notes—is there one small detail worth echoing back warmly?'
    );
  }

  // Honest general prompts so sparse profiles still feel supported without inventing facts
  const generalPrompts = [
    'What is one thing you genuinely appreciate about this person?',
    'Is there a shared memory that makes you smile?',
    'What is something you hope they achieve or enjoy this year?',
  ];
  for (const gp of generalPrompts) {
    if (prompts.length < 4 && !prompts.includes(gp)) {
      prompts.push(gp);
    }
  }

  return {
    openings: rotatePick(allOpenings, 3, seed),
    phrases: rotatePick(allPhrases, 5, seed * 2 + 1),
    prompts: prompts.slice(0, 4),
  };
}

/**
 * Provides gentle, practical refinement suggestions for the user's OWN draft sentence
 * without replacing it with an AI-written paragraph.
 */
export function refineUserDraft(
  rawDraft: string,
  selectedTones: WishingTone[]
): string[] {
  const draft = rawDraft.trim();
  if (!draft) return [];

  const tips: string[] = [];
  const lower = draft.toLowerCase();
  const wordCount = draft.split(/\s+/).filter(Boolean).length;

  if (wordCount <= 4) {
    tips.push(
      'Try adding one short phrase explaining why they came to mind today—even five extra words makes it feel warmer.'
    );
  }
  if (!/[.!?]$/.test(draft)) {
    tips.push('Adding calm punctuation at the end can give the line a softer closing rhythm.');
  }
  if (lower.startsWith('happy birthday')) {
    tips.push(
      'Starting right after “Happy birthday” with a personal wish or small detail helps the note feel less routine.'
    );
  }
  if (lower.includes('hope you have a good') || lower.includes('all the best')) {
    tips.push(
      'Swapping a general phrase like “good” for something truer to them (e.g., “restful”, “bright”, “unhurried”) makes your voice clearer.'
    );
  }
  if (selectedTones.includes('funny') || selectedTones.includes('playful')) {
    tips.push(
      'Keeping the punchline short and ending on one warm word balances humour with genuine care.'
    );
  }
  if (selectedTones.includes('emotional') || selectedTones.includes('appreciation')) {
    tips.push(
      'Notice if saying “I appreciate…” or “Thank you for…” makes the sentence feel closer to what you actually mean.'
    );
  }
  if (tips.length === 0) {
    tips.push(
      'Read it aloud once—if it sounds like how you normally talk to them, it’s already the right sentence.'
    );
  }

  return tips.slice(0, 3);
}
