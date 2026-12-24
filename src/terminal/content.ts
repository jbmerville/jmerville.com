export const SITE = {
  handle: 'jean',
  host: 'jmerville',
  domain: 'jmerville.com',
  name: 'Jean Merville',
  resume: '/jbmerville-resume.pdf',
};

export const INTRO = {
  headline: 'Jean Merville',
  role: 'software engineer and founder of',
  company: 'Memoir',
  bio: [
    "I spent five years at Amazon Prime Video, in London and then Atlanta. I led a team of six engineers on the launch of ad-free Prime Video, and before that I looked after one of Amazon's largest DynamoDB tables.",
    "Now I'm building Memoir, an app that turns the photos on your phone into a printed album. AI drafts the pages, and I build the rest: the apps, the website, the backend and the printing side.",
    "I'm open to software engineering roles and freelance work. Email is the best way to reach me.",
  ],
};

export interface Job {
  dates: string;
  company: string;
  role: string;
  location: string;
  description: string;
  url?: string;
}

export const CAREER_INTRO = 'Five years at Amazon Prime Video, then my own company. Newest first.';

export const CAREER: Job[] = [
  {
    dates: '2026–now',
    company: 'Memoir',
    role: 'Founder and Software Engineer',
    location: 'Paris area, FR',
    description:
      'I design and build the whole product: the iPhone app on the App Store, the Android app (in testing), the website, the checkout and the AI that drafts each album. A paid order becomes a print-ready file with no manual step.',
    url: 'https://memoirprint.com',
  },
  {
    dates: '2025–2026',
    company: 'Amazon Prime Video',
    role: 'Software Development Engineer II',
    location: 'Atlanta, US',
    description:
      'Moved to Atlanta to build the internal tools behind thousands of Prime Video Channels subscriptions: pricing, promotions and channel launches. Setting up a new channel went from a month and a half to 8 days, and getting code to production went from 3 days to 1.',
  },
  {
    dates: '2023–2025',
    company: 'Amazon Prime Video',
    role: 'Software Development Engineer II',
    location: 'London, UK',
    description:
      "Led a team of six engineers across three countries to launch ad-free Prime Video, which reached nine countries in 2024. I also built the cheaper plan people are offered when they go to cancel, and helped cut the team's on-call tickets by 80%.",
  },
  {
    dates: '2021–2023',
    company: 'Amazon Prime Video',
    role: 'Software Development Engineer',
    location: 'London, UK',
    description:
      'Worked on the service that remembers every film and show a customer has bought or rented. I ran its load tests and scaled it to 11,000 requests a second for the busiest days. Promoted in April 2023.',
  },
  {
    dates: '2020–2021',
    company: 'York University',
    role: 'Teaching Assistant',
    location: 'Toronto, CA',
    description:
      'Taught weekly labs of 15 or more computer science students, on object-oriented programming for mobile apps. I also marked their projects and held office hours.',
    url: 'https://www.yorku.ca/',
  },
  {
    dates: '2020',
    company: 'Amazon Prime Video',
    role: 'Software Engineer Intern',
    location: 'London, UK',
    description:
      'Built a search tool covering hundreds of Prime Video channels and their offers, with Elasticsearch, AWS and React. Load times halved, and I got a full-time offer at the end.',
  },
  {
    dates: '2019–2020',
    company: 'Srvice Inc.',
    role: 'Mobile Engineer Intern',
    location: 'Toronto, CA',
    description:
      'My first engineering job. I shipped more than ten features on an app for booking local services, including the welcome screens and the booking confirmation.',
  },
];

export const EDUCATION = {
  school: 'York University',
  degree: 'Computer Science (B.Sc. Honours programme)',
  place: '2017–2021, Toronto, Canada',
  note: 'Left to join Amazon full time.',
};

export const MEMOIR = {
  tagline: 'Turn the photos on your phone into a printed album.',
  paragraphs: [
    'I started Memoir in June 2026, after Amazon. You pick photos on your phone, AI drafts the album, you change whatever you like, and a printed book arrives at your door.',
    "The AI goes through hundreds of photos, picks the ones worth printing, writes captions and lays out the pages. It's how every new album starts, unless you'd rather do it by hand.",
    "My favourite bug: I had only tested it with hundreds of photos. Then my family tried it with a handful, and it put one photo on every page to reach the page count I'd asked for. Now it cares about how the pages look first, and the app tells you while you're picking if you have too few photos or too many duplicates.",
    'I design and build all of it. When someone orders, the print file makes itself.',
  ],
  stack: [
    { k: 'language', v: 'TypeScript' },
    { k: 'apps', v: 'React Native / Expo (iOS live, Android in testing)' },
    { k: 'web', v: 'Next.js' },
    { k: 'checkout', v: 'Shopify' },
    { k: 'ai', v: "Claude, through Anthropic's API (Amazon Bedrock as backup)" },
    { k: 'backend', v: 'AWS CDK, Lambda, DynamoDB, S3, SES' },
  ],
  links: [
    { label: 'memoirprint.com', url: 'https://memoirprint.com' },
    { label: 'get the app', url: 'https://memoirprint.com/get-the-app' },
  ],
};

export interface Project {
  slug: string;
  title: string;
  description: string;
  repo?: string;
  url?: string;
}

const gh = (name: string) => `https://github.com/jbmerville/${name}`;

export const PROJECTS: Project[] = [
  {
    slug: 'elrondpunks',
    title: 'ElrondPunks',
    description:
      'The first NFT collection minted on the Elrond blockchain, in 2021. I built the smart contract and the website. All 3,141 sold out, and we later sold the project.',
    repo: gh('elrondpunks-website'),
    url: 'https://elrondpunks.com',
  },
  {
    slug: 'moonvegas',
    title: 'MoonVegas',
    description:
      'A raffle and a coin flip game that run entirely on smart contracts, on the Moonbeam blockchain. Written in Solidity, with a Next.js site on top.',
    repo: gh('moonvegas'),
    url: 'https://moonvegas.app',
  },
  {
    slug: 'trending-threads',
    title: 'Trending Threads',
    description: 'A Python script that writes Twitter threads about whatever is trending, and uses AWS to post them on a schedule.',
    repo: gh('trending-threads'),
  },
  {
    slug: 'referral-code-api',
    title: 'Referral Code API',
    description: 'An API for referral codes that remembers who invited whom, so everyone up the chain gets credit. Built on Firebase.',
    repo: gh('referral-code-api'),
    url: 'https://api-d6nu5avtaq-uc.a.run.app/api-docs/',
  },
  {
    slug: 'sort-visualizer',
    title: 'Sorting Visualizer',
    description: 'Watch sorting algorithms work through a list, with the pseudo-code next to them. You can slow them down or pause.',
    repo: gh('sort-visualizer'),
    url: 'https://sort-visualizer.jmerville.com/',
  },
  {
    slug: 'maze-app',
    title: 'Maze App',
    description: 'Draw a maze or generate one, then watch four path-finding algorithms look for the way out.',
    repo: gh('MazeApp'),
    url: 'https://path-finder.jmerville.com/',
  },
  {
    slug: 'cs-bot',
    title: 'CS Bot',
    description: 'A Messenger bot that asked what you wanted to build, then found you people to build it with.',
    repo: gh('CSBot'),
  },
  {
    slug: 'hide-your-notes',
    title: 'Hide Your Notes',
    description: 'A Google Docs add-on that hides parts of your notes so you can quiz yourself.',
    repo: gh('HideYourNotes'),
  },
  {
    slug: 'jmerville.com',
    title: 'jmerville.com',
    description: 'This site. Currently pretending to be a terminal.',
    repo: gh('jmerville.com'),
  },
];

export const ABOUT = [
  "I'm French, I studied in Toronto, and I've worked in London and Atlanta. I speak French and English.",
  'I like building whole things: the app, the API, the infrastructure, and the parts nobody sees, like dashboards, alarms and runbooks. I also like helping other engineers get better. I taught labs at university and mentored people on my team at Amazon.',
  "These days I'm most interested in AI that makes a product better for the person using it, which mostly comes down to careful engineering around the model.",
  'Outside work I paint, play guitar and drums, work out, and travel whenever I can.',
];

export const NOW = [
  'building Memoir, and getting its Android app ready for Google Play',
  'open to software engineering roles and freelance work',
];

export const CONNECT = [
  { label: 'email', value: 'jb.merville@gmail.com', url: 'mailto:jb.merville@gmail.com' },
  { label: 'github', value: 'github.com/jbmerville', url: 'https://github.com/jbmerville' },
  { label: 'linkedin', value: 'linkedin.com/in/jbmerville', url: 'https://www.linkedin.com/in/jbmerville/' },
  { label: 'resume', value: 'jbmerville-resume.pdf', url: '/jbmerville-resume.pdf' },
];

export type ArtKind = 'ceramics' | 'art';

export interface Piece {
  title: string;
  kind: ArtKind;
  // Path under public/, e.g. 'images/art/blue-vase.jpg'. Leave out to show an ASCII placeholder.
  image?: string;
  medium?: string;
  year?: string;
  // Placeholder sketch shown when there is no image.
  sketch?: 'vase' | 'bowl' | 'mug' | 'plate' | 'canvas' | 'sketchbook';
}

export const ART_INTRO = "I paint when I'm away from a screen. Click a painting to see it larger.";

const painting = (slug: string, title: string): Piece => ({ title, kind: 'art', image: `images/art/${slug}.jpg` });

// TODO: rename these working titles, and add medium/year, e.g. { ...painting(...), medium: 'oil pastel on canvas', year: '2025' }.
export const ART: Piece[] = [
  painting('heart-balloon', 'heart balloon'),
  painting('portrait-in-red', 'portrait in red'),
  painting('after-vermeer', 'after Vermeer'),
  painting('poppies', 'poppies'),
  painting('cafe', 'café'),
  painting('ballerina', 'spotlight'),
  painting('cherry-dessert', 'cherry dessert'),
  painting('karaoke', 'karaoke night'),
  painting('dinner-with-lilies', 'dinner with lilies'),
  painting('checkered-road', 'checkered road'),
  painting('pinata', 'piñata'),
  painting('bouquet-and-bottle', 'bouquet and bottle'),
  painting('queen-of-hearts', 'queen of hearts'),
  painting('beach-chairs', 'beach chairs'),
  painting('red-convertible', 'red convertible'),
  painting('small-heart', 'small heart'),
  painting('blue-cowboy', 'blue cowboy'),
  painting('night-flowers', 'flowers on green'),
  painting('horned-skull', 'horned skull'),
  painting('balloon-face', 'balloon face'),
  painting('wine-and-apple', 'wine and an apple'),
  painting('four-fruits', 'four fruits'),
  painting('still-life-with-catan', 'still life with Catan'),
];
