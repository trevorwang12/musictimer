export type CharadesDifficulty = 'all' | 'easy' | 'medium' | 'wild';

export interface CharadesWordItem {
  id: string;
  word: string;
  difficulty: 'easy' | 'medium' | 'wild';
  categoryId: string;
}

export interface CharadesCategory {
  id: string;
  name: string;
  description: string;
  accent: string;
  words: Array<{ text: string; d: 'easy' | 'medium' | 'wild' }>;
}

export const CHARADES_CATEGORIES: CharadesCategory[] = [
  {
    id: 'animals',
    name: 'Animals & Nature',
    description: 'Crowd-favorite creatures great for families and kids.',
    accent: '#059669',
    words: [
      { text: 'Penguin', d: 'easy' },
      { text: 'Kangaroo', d: 'easy' },
      { text: 'Elephant', d: 'easy' },
      { text: 'Monkey', d: 'easy' },
      { text: 'Frog', d: 'easy' },
      { text: 'Cat', d: 'easy' },
      { text: 'Chicken', d: 'easy' },
      { text: 'Giraffe', d: 'easy' },
      { text: 'Octopus', d: 'medium' },
      { text: 'Flamingo', d: 'medium' },
      { text: 'Crab', d: 'easy' },
      { text: 'Sloth', d: 'medium' },
      { text: 'Gorilla', d: 'easy' },
      { text: 'Shark', d: 'easy' },
      { text: 'Peacock', d: 'medium' },
      { text: 'T-Rex', d: 'easy' },
      { text: 'Butterfly', d: 'easy' },
      { text: 'Squirrel', d: 'medium' },
      { text: 'Seal', d: 'medium' },
      { text: 'Chameleon', d: 'wild' },
      { text: 'Scorpion', d: 'wild' },
      { text: 'Thunderstorm', d: 'medium' },
      { text: 'Volcano', d: 'wild' },
      { text: 'Sunflower', d: 'easy' },
      { text: 'Jellyfish', d: 'medium' },
      { text: 'Ostrich', d: 'wild' },
      { text: 'Owl', d: 'medium' },
      { text: 'Bat', d: 'medium' },
      { text: 'Cobra', d: 'medium' },
      { text: 'Raccoon', d: 'wild' },
    ],
  },
  {
    id: 'actions',
    name: 'Actions & Daily Life',
    description: 'Hilarious everyday gestures everyone recognizes instantly.',
    accent: '#2563eb',
    words: [
      { text: 'Brushing teeth', d: 'easy' },
      { text: 'Taking a selfie', d: 'easy' },
      { text: 'Walking a dog', d: 'easy' },
      { text: 'Typing fast', d: 'easy' },
      { text: 'Sneezing', d: 'easy' },
      { text: 'Blowing candles', d: 'easy' },
      { text: 'Driving a car', d: 'easy' },
      { text: 'Folding laundry', d: 'medium' },
      { text: 'Parallel parking', d: 'wild' },
      { text: 'Assembling IKEA furniture', d: 'wild' },
      { text: 'Threading a needle', d: 'medium' },
      { text: 'Stubbing your toe', d: 'medium' },
      { text: 'Checking your watch', d: 'easy' },
      { text: 'Ironing a shirt', d: 'medium' },
      { text: 'Catching a fly', d: 'medium' },
      { text: 'Shoveling snow', d: 'medium' },
      { text: 'Hailing a taxi', d: 'easy' },
      { text: 'Opening a gift', d: 'easy' },
      { text: 'Stepping on a Lego', d: 'wild' },
      { text: 'Trying on tight shoes', d: 'medium' },
      { text: 'Swatting a mosquito', d: 'easy' },
      { text: 'Blow-drying hair', d: 'easy' },
      { text: 'Searching for lost keys', d: 'medium' },
      { text: 'Slipping on ice', d: 'medium' },
      { text: 'Painting a wall', d: 'easy' },
      { text: 'Mowing the lawn', d: 'medium' },
      { text: 'Reading a map', d: 'medium' },
      { text: 'Applying mascara', d: 'medium' },
      { text: 'Washing windows', d: 'easy' },
      { text: 'Walking a tightrope', d: 'wild' },
    ],
  },
  {
    id: 'food',
    name: 'Food & Kitchen',
    description: 'Cooking fails, snacks, and tasty pantomimes.',
    accent: '#d97706',
    words: [
      { text: 'Eating spaghetti', d: 'easy' },
      { text: 'Flipping a pancake', d: 'medium' },
      { text: 'Peeling a banana', d: 'easy' },
      { text: 'Eating watermelon', d: 'easy' },
      { text: 'Cutting onions', d: 'medium' },
      { text: 'Opening a pickle jar', d: 'medium' },
      { text: 'Sipping hot soup', d: 'easy' },
      { text: 'Making pizza dough', d: 'medium' },
      { text: 'Cracking an egg', d: 'easy' },
      { text: 'Brain freeze', d: 'wild' },
      { text: 'Bubble tea', d: 'easy' },
      { text: 'Eating spicy noodles', d: 'medium' },
      { text: 'Popcorn popping', d: 'medium' },
      { text: 'Drinking with a straw', d: 'easy' },
      { text: 'Whisking cream', d: 'medium' },
      { text: 'Chopping carrots', d: 'easy' },
      { text: 'Biting a sour lemon', d: 'easy' },
      { text: 'Spinning cotton candy', d: 'wild' },
      { text: 'Rolling sushi', d: 'medium' },
      { text: 'Ice cream melting', d: 'easy' },
      { text: 'Using chopsticks', d: 'medium' },
      { text: 'Pouring champagne', d: 'wild' },
      { text: 'Toasting marshmallows', d: 'medium' },
      { text: 'Making espresso', d: 'wild' },
      { text: 'Shelling peanuts', d: 'easy' },
      { text: 'Grating cheese', d: 'medium' },
      { text: 'Eating corn on the cob', d: 'easy' },
      { text: 'Blowing on hot coffee', d: 'easy' },
      { text: 'Tasting something salty', d: 'medium' },
      { text: 'Flipping burgers', d: 'easy' },
    ],
  },
  {
    id: 'sports',
    name: 'Sports & Hobbies',
    description: 'High-energy moves for teams, gyms, and parties.',
    accent: '#e11d48',
    words: [
      { text: 'Basketball dunk', d: 'easy' },
      { text: 'Fishing', d: 'easy' },
      { text: 'Golf swing', d: 'easy' },
      { text: 'Bowling strike', d: 'easy' },
      { text: 'Rock climbing', d: 'medium' },
      { text: 'Surfing', d: 'medium' },
      { text: 'Ice skating', d: 'medium' },
      { text: 'Archery', d: 'easy' },
      { text: 'Boxing match', d: 'easy' },
      { text: 'Weightlifting', d: 'easy' },
      { text: 'Table tennis', d: 'easy' },
      { text: 'Tennis serve', d: 'easy' },
      { text: 'Jumping rope', d: 'easy' },
      { text: 'Skateboarding', d: 'medium' },
      { text: 'Fencing', d: 'wild' },
      { text: 'Skiing downhill', d: 'medium' },
      { text: 'Hula hoop', d: 'easy' },
      { text: 'Karate chop', d: 'easy' },
      { text: 'Yoga tree pose', d: 'medium' },
      { text: 'Playing guitar', d: 'easy' },
      { text: 'Playing drums', d: 'easy' },
      { text: 'Playing violin', d: 'easy' },
      { text: 'Rowing a boat', d: 'easy' },
      { text: 'Badminton smash', d: 'easy' },
      { text: 'Knitting a scarf', d: 'medium' },
      { text: 'Juggling', d: 'wild' },
      { text: 'Soccer goalkeeper', d: 'medium' },
      { text: 'Swimming butterfly', d: 'wild' },
      { text: 'Riding a bull', d: 'wild' },
      { text: 'Chess checkmate', d: 'medium' },
    ],
  },
  {
    id: 'roles',
    name: 'Movies & Roles',
    description: 'Characters, jobs, and dramatic movie tropes.',
    accent: '#7c3aed',
    words: [
      { text: 'Astronaut', d: 'easy' },
      { text: 'Pirate', d: 'easy' },
      { text: 'Superhero landing', d: 'easy' },
      { text: 'Ballet dancer', d: 'easy' },
      { text: 'Magician', d: 'medium' },
      { text: 'Firefighter', d: 'easy' },
      { text: 'Conductor', d: 'medium' },
      { text: 'Robot', d: 'easy' },
      { text: 'Zombie', d: 'easy' },
      { text: 'Vampire', d: 'medium' },
      { text: 'Ninja', d: 'easy' },
      { text: 'Detective', d: 'medium' },
      { text: 'Chef tasting soup', d: 'medium' },
      { text: 'Cowboy', d: 'easy' },
      { text: 'Fashion model', d: 'medium' },
      { text: 'Opera singer', d: 'wild' },
      { text: 'Mummy', d: 'medium' },
      { text: 'Surgeon', d: 'wild' },
      { text: 'Traffic cop', d: 'easy' },
      { text: 'DJ scratching', d: 'medium' },
      { text: 'Photographer', d: 'easy' },
      { text: 'Wizard casting spell', d: 'medium' },
      { text: 'Mime in a glass box', d: 'wild' },
      { text: 'News anchor', d: 'medium' },
      { text: 'Flight attendant', d: 'wild' },
      { text: 'King or Queen', d: 'easy' },
      { text: 'Stand-up comedian', d: 'medium' },
      { text: 'Ghost', d: 'easy' },
      { text: 'Sumo wrestler', d: 'medium' },
      { text: 'Paparazzi', d: 'wild' },
    ],
  },
  {
    id: 'esl',
    name: 'Kids & ESL Easy',
    description: 'Simple, clear words designed for classrooms and language learners.',
    accent: '#0d9488',
    words: [
      { text: 'Sleep', d: 'easy' },
      { text: 'Jump', d: 'easy' },
      { text: 'Swim', d: 'easy' },
      { text: 'Dance', d: 'easy' },
      { text: 'Cry', d: 'easy' },
      { text: 'Laugh', d: 'easy' },
      { text: 'Fly', d: 'easy' },
      { text: 'Run', d: 'easy' },
      { text: 'Read a book', d: 'easy' },
      { text: 'Write', d: 'easy' },
      { text: 'Drink water', d: 'easy' },
      { text: 'Open a door', d: 'easy' },
      { text: 'Ride a bike', d: 'easy' },
      { text: 'Wave hello', d: 'easy' },
      { text: 'Clap hands', d: 'easy' },
      { text: 'Wash hands', d: 'easy' },
      { text: 'Eat rice', d: 'easy' },
      { text: 'Sing a song', d: 'easy' },
      { text: 'Kick a ball', d: 'easy' },
      { text: 'Sit down', d: 'easy' },
      { text: 'Cold', d: 'easy' },
      { text: 'Hot', d: 'easy' },
      { text: 'Surprised', d: 'easy' },
      { text: 'Angry', d: 'easy' },
      { text: 'Umbrella', d: 'easy' },
      { text: 'Airplane', d: 'easy' },
      { text: 'Train', d: 'easy' },
      { text: 'Rabbit', d: 'easy' },
      { text: 'Baby', d: 'easy' },
      { text: 'Teacher', d: 'easy' },
    ],
  },
];

export const ROUND_DURATION_OPTIONS: Array<{ label: string; seconds: number }> = [
  { label: '30s', seconds: 30 },
  { label: '45s', seconds: 45 },
  { label: '60s', seconds: 60 },
  { label: '90s', seconds: 90 },
  { label: '120s', seconds: 120 },
  { label: '∞', seconds: 0 },
];

export function shuffleWords<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildDeck(
  categoryId: string,
  difficulty: CharadesDifficulty,
  customText: string
): CharadesWordItem[] {
  const pool: CharadesWordItem[] = [];

  if (categoryId === 'custom') {
    const lines = customText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    lines.forEach((word, i) => {
      pool.push({
        id: `custom-${i}-${word}`,
        word,
        difficulty: 'easy',
        categoryId: 'custom',
      });
    });
    return shuffleWords(pool);
  }

  const cats =
    categoryId === 'all'
      ? CHARADES_CATEGORIES
      : CHARADES_CATEGORIES.filter((c) => c.id === categoryId);

  for (const cat of cats) {
    cat.words.forEach((w, idx) => {
      if (difficulty === 'all' || w.d === difficulty) {
        pool.push({
          id: `${cat.id}-${idx}`,
          word: w.text,
          difficulty: w.d,
          categoryId: cat.id,
        });
      }
    });
  }

  // Fallback to all words in selected category if difficulty filter is empty
  if (pool.length === 0) {
    for (const cat of cats) {
      cat.words.forEach((w, idx) => {
        pool.push({
          id: `${cat.id}-${idx}`,
          word: w.text,
          difficulty: w.d,
          categoryId: cat.id,
        });
      });
    }
  }

  return shuffleWords(pool);
}
