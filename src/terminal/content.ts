export const SITE = {
  handle: 'jean',
  host: 'london',
  domain: 'jmerville.com',
  name: 'Jean Merville',
  resume: '/jbmerville-resume.pdf',
};

export const INTRO = {
  headline: 'Jean Merville',
  role: 'founder of',
  company: 'Memoir',
  tail: 'and software engineer in London.',
  bio: [
    'I build products end to end: mobile apps, web frontends and the serverless backends behind them. Before starting Memoir I spent five years as a Software Development Engineer at Amazon.',
    'I studied Computer Science at York University in Toronto, and moved to London in 2021.',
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

export const CAREER: Job[] = [
  {
    dates: '2026–now',
    company: 'Memoir',
    role: 'Founder',
    location: 'Paris, FR',
    description:
      'Solo founder. Designed and built iOS/Android apps, the website, Shopify checkout and an automated print pipeline for photo albums.',
    url: 'https://memoirprint.com',
  },
  {
    dates: '2021–2026',
    company: 'Amazon',
    role: 'Software Development Engineer',
    location: 'London, UK',
    // TODO: describe what you worked on at Amazon.
    description: 'Five years as a software engineer, from graduate hire in 2021 until leaving to found Memoir.',
  },
  {
    dates: '2020–2021',
    company: 'York University',
    role: 'Teaching Assistant',
    location: 'Toronto, CA',
    description:
      'Led weekly classes for undergraduate CS students on object-oriented programming for mobile development, over 4 semesters.',
    url: 'https://www.yorku.ca/',
  },
  {
    dates: '2020',
    company: 'Amazon',
    role: 'SDE Intern, Prime Video',
    location: 'London, UK',
    description:
      'Architected and built an Elasticsearch-powered search engine for subscription products: AWS pipeline, backend API and frontend table.',
  },
  {
    dates: '2019–2020',
    company: 'Srvice Inc.',
    role: 'Mobile Engineer Intern',
    location: 'Toronto, CA',
    description: 'Worked on mobile and web apps that let customers book local services.',
  },
];

export const EDUCATION = {
  school: 'York University',
  degree: 'B.Sc. Computer Science',
  place: 'Toronto, Canada',
};

export const MEMOIR = {
  tagline: 'Turn the photos on your phone into a printed album.',
  paragraphs: [
    'In June 2026 I left Amazon to found Memoir. Pick photos on your phone, arrange them into pages by hand or with AI, design a cover, and receive a printed book at your door.',
    'I design and build the whole product solo, and the print pipeline turns a paid order into a press-ready PDF with no manual step.',
    'The AI arrange engine, built on Amazon Bedrock, curates hundreds of photos, writes captions and lays out pages against a template library. It is the default path for new albums and is used on 95% of ordered books.',
  ],
  stack: [
    { k: 'apps', v: 'React Native / Expo (iOS + Android)' },
    { k: 'web', v: 'Next.js' },
    { k: 'checkout', v: 'Shopify' },
    { k: 'ai', v: 'Amazon Bedrock' },
    { k: 'backend', v: 'AWS CDK, Lambda, DynamoDB, S3, SES' },
    { k: 'cost', v: 'under €25 / month to run' },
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
    slug: 'moonvegas',
    title: 'MoonVegas',
    description:
      'On-chain raffle and coin flip games on Moonbeam, run by Solidity smart contracts with a Next.js frontend.',
    repo: gh('moonvegas'),
    url: 'https://moonvegas.app',
  },
  {
    slug: 'elrondpunks',
    title: 'ElrondPunks',
    description:
      'Website for an NFT collection on the Elrond blockchain: wallet login, a gallery you can filter by attribute, NFT profiles, and Discord role verification for holders.',
    repo: gh('elrondpunks-website'),
    url: 'https://elrondpunks.com',
  },
  {
    slug: 'trending-threads',
    title: 'Trending Threads',
    description:
      'A Python script that writes Twitter threads on trending topics, with AWS CDK infrastructure to schedule posts across several accounts.',
    repo: gh('trending-threads'),
  },
  {
    slug: 'referral-code-api',
    title: 'Referral Code API',
    description:
      'A REST API on Firebase Functions and Firestore for referral codes that link into a tree, so each action is credited to every parent code.',
    repo: gh('referral-code-api'),
    url: 'https://api-d6nu5avtaq-uc.a.run.app/api-docs/',
  },
  {
    slug: 'flowcv-colored-resumes',
    title: 'FlowCV Colored Resumes',
    description: 'A Selenium script that downloads your FlowCV resume in every accent color, to tailor applications faster.',
    repo: gh('flowcv-download-colored-resumes'),
  },
  {
    slug: 'leetcode-tracker',
    title: 'LeetCode Solution Tracker',
    description: 'A command-line tool that saves your LeetCode solutions locally in one command.',
    repo: gh('LeetCode-Solution-Tracker'),
  },
  {
    slug: 'sort-visualizer',
    title: 'Sorting Visualizer',
    description:
      'Watch common sorting algorithms run on a data set. Control the speed, pause, and follow along in pseudo-code.',
    repo: gh('sort-visualizer'),
    url: 'https://sort-visualizer.jmerville.com/',
  },
  {
    slug: 'maze-app',
    title: 'Maze App',
    description: 'Draw mazes, generate walls with different patterns, and watch path-finding algorithms solve them.',
    repo: gh('MazeApp'),
    url: 'https://path-finder.jmerville.com/',
  },
  {
    slug: 'cs-bot',
    title: 'CS Bot',
    description: 'A Messenger bot that matched people to work on Computer Science projects together.',
    repo: gh('CSBot'),
  },
  {
    slug: 'hide-your-notes',
    title: 'Hide Your Notes',
    description: 'A Google Docs add-on to hide and reveal parts of your notes, to make studying for tests easier.',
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
  'I like building whole things: the app, the API, the infrastructure, and the parts nobody sees, like dashboards, alarms and runbooks.',
  'Outside of work I spend my time working out, playing the guitar and the drums, and travelling to experience new places and cultures.',
];

export const NOW = [
  'building Memoir, full time',
  'shipping the AI arrange engine to more album templates',
  'living in London',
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

export const ART_INTRO = 'Things I make with my hands, away from a screen. Click a piece to see it larger.';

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
  painting('balloon-face', 'face'),
  painting('wine-and-apple', 'wine and an apple'),
  painting('four-fruits', 'four fruits'),
  painting('still-life-with-catan', 'still life with Catan'),
];
