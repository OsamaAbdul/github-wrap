/**
 * Developer personality — a transparent, rule-based verdict derived strictly
 * from the user's own numbers. No randomness, no invented traits: every line
 * of the output references a value that is displayed alongside it.
 */

export interface PersonalityInput {
  activeDays: number;
  totalDays: number;
  longestStreak: number;
  totalContributions: number;
  commits: number;
  pullRequests: number | null;
  reviews: number | null;
  issues: number | null;
  topLanguage: string | null;
  weekendShare: number;
  mostActiveWeekday: string | null;
  topRepoShare: number;
  ownedRepoTotal: number;
}

export interface PersonalityVerdict {
  title: string;
  tagline: string;
  description: string;
  traits: Array<{ label: string; value: string }>;
  evidence: string[];
}

type Bucket = { key: string; adjective: string; noun: string; label: string; detail: string };

const CONSISTENCY_BUCKETS: Bucket[] = [
  {
    key: "daily",
    adjective: "Relentless",
    noun: "Committer",
    label: "Daily presence",
    detail: "You show up almost every single day.",
  },
  {
    key: "steady",
    adjective: "Steady",
    noun: "Craftsperson",
    label: "Steady rhythm",
    detail: "You keep a regular, dependable rhythm.",
  },
  {
    key: "burst",
    adjective: "High-Velocity",
    noun: "Sprinter",
    label: "Burst mode",
    detail: "You work in intense, focused bursts.",
  },
  {
    key: "occasional",
    adjective: "Strategic",
    noun: "Contributor",
    label: "Focused drops",
    detail: "You make focused appearances that count.",
  },
];

const COLLABORATION_BUCKETS: Array<{ key: string; phrase: string; label: string }> = [
  { key: "team", phrase: "you build with a team", label: "Team player" },
  { key: "balanced", phrase: "you balance solo craft with teamwork", label: "Balanced builder" },
  { key: "solo", phrase: "you are at your best heads-down", label: "Solo architect" },
];

function consistencyBucket(ratio: number, longestStreak: number): Bucket {
  if (ratio >= 0.55 || longestStreak >= 30) return CONSISTENCY_BUCKETS[0];
  if (ratio >= 0.3) return CONSISTENCY_BUCKETS[1];
  if (ratio >= 0.12) return CONSISTENCY_BUCKETS[2];
  return CONSISTENCY_BUCKETS[3];
}

function collaborationBucket(input: PersonalityInput): { key: string; phrase: string; label: string } {
  const prs = input.pullRequests ?? 0;
  const reviews = input.reviews ?? 0;
  const ratio = (prs + reviews) / Math.max(1, input.commits);
  if (ratio >= 0.35) return COLLABORATION_BUCKETS[0];
  if (ratio >= 0.12) return COLLABORATION_BUCKETS[1];
  return COLLABORATION_BUCKETS[2];
}

export function derivePersonality(input: PersonalityInput): PersonalityVerdict {
  const ratio = input.activeDays / Math.max(1, input.totalDays);
  const consistency = consistencyBucket(ratio, input.longestStreak);
  const collaboration = collaborationBucket(input);

  const title = `The ${consistency.adjective} ${collaboration.label === "Team player" ? "Collaborator" : consistency.noun}`;
  const tagline = `${consistency.label} · ${collaboration.label}`;

  const parts: string[] = [];
  parts.push(
    `You contributed on ${input.activeDays} of ${input.totalDays} days and kept a ${input.longestStreak}-day streak alive.`,
  );
  if (input.topLanguage) {
    parts.push(`${input.topLanguage} carried most of your work`);
    parts.push(`${collaboration.phrase}.`);
  } else {
    parts.push(`You write code ${collaboration.phrase}.`);
  }

  const description = parts.join(", ").replace(", you ", ". You ");

  const traits: Array<{ label: string; value: string }> = [
    { label: "Consistency", value: consistency.label },
    { label: "Collaboration", value: collaboration.label },
    { label: "Top language", value: input.topLanguage ?? "Not enough data" },
    {
      label: "Weekend share",
      value: `${Math.round(input.weekendShare * 100)}%`,
    },
  ];

  const evidence: string[] = [
    `Active on ${input.activeDays} of ${input.totalDays} days (${Math.round(ratio * 100)}%) → ${consistency.label}: ${consistency.detail}`,
    `Longest streak: ${input.longestStreak} days`,
    `${input.pullRequests ?? 0} pull requests + ${input.reviews ?? 0} reviews against ${input.commits} commits → ${collaboration.label}`,
    `${Math.round(input.weekendShare * 100)}% of your contributions landed on weekends`,
  ];
  if (input.topLanguage) {
    evidence.push(`Most-used language: ${input.topLanguage}`);
  }
  if (input.mostActiveWeekday) {
    evidence.push(`Most active day: ${input.mostActiveWeekday}`);
  }

  return { title, tagline, description, traits, evidence };
}
