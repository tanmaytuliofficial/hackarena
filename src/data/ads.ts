export interface SponsoredAd {
  id: string;
  badge: string;
  sponsor: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  accent: 'amber' | 'sky' | 'emerald';
}

export const BANNER_ADS: SponsoredAd[] = [
  {
    id: 'ad-banner-hacklab-sponsor',
    badge: 'SPONSORED • PARTNER SPOT',
    sponsor: 'HackRadar Ads',
    title: 'Promote your Hackathon, DevTool, or Hiring Challenge to 10,000+ builders.',
    description:
      'Pin your event at the top of HackRadar’s hourly feed with India-first targeting and direct registration tracking.',
    ctaLabel: 'Book Ad Slot',
    href: 'mailto:sponsors@hacklab.dev?subject=HackRadar%20Sponsorship%20Inquiry',
    accent: 'amber',
  },
];

export const NATIVE_FEED_ADS: SponsoredAd[] = [
  {
    id: 'ad-native-cloud',
    badge: 'SPONSORED',
    sponsor: 'Cloud Partner Slot',
    title: 'Ship your hackathon MVP on edge serverless with free builder credits.',
    description:
      'Zero cold starts, instant global deploy, and built-in KV/D1 storage for 24-hour & 36-hour sprints.',
    ctaLabel: 'Claim Credits',
    href: 'https://workers.cloudflare.com/',
    accent: 'sky',
  },
  {
    id: 'ad-native-settlr',
    badge: 'ECOSYSTEM AD',
    sponsor: 'SETTLR by HackLab',
    title: 'Traveling with your hackathon squad? Split travel, food & stays effortlessly.',
    description:
      'Settle group expenses in 1 tap with HackLab’s official squad expense tracker.',
    ctaLabel: 'Open SETTLR',
    href: 'https://settlr-b2l.pages.dev/',
    accent: 'emerald',
  },
  {
    id: 'ad-native-promote',
    badge: 'AD SLOT AVAILABLE',
    sponsor: 'College & Brand Partners',
    title: 'Hosting a college techfest, ideathon, or national hackathon?',
    description:
      'Feature your event directly inside HackRadar’s discovery grid and boost team registrations.',
    ctaLabel: 'Sponsor Now',
    href: 'mailto:sponsors@hacklab.dev?subject=Feature%20Hackathon%20on%20HackRadar',
    accent: 'amber',
  },
];
