const TICKER_ITEMS = [
  "Your commits",
  "Your pull requests",
  "Your code reviews",
  "Your streaks",
  "Your languages",
  "Your repositories",
  "Your year in code",
];

/** Rotated ticker band — the marquee signature, in polished black & white. */
export function MarqueeBand() {
  return (
    <section aria-hidden="true" className="relative overflow-hidden py-12">
      <div className="-rotate-2 transform scale-110">
        <div className="shine flex items-center overflow-hidden py-4 shadow-2xl">
          <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
            {[0, 1, 2, 3].map((copy) => (
              <span key={copy} className="flex items-center gap-8">
                {TICKER_ITEMS.map((item) => (
                  <span key={`${copy}-${item}`} className="flex items-center gap-8">
                    <span className="text-base font-black uppercase tracking-wider sm:text-lg">
                      {item}
                    </span>
                    <span className="size-2 shrink-0 rounded-full bg-black" />
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const CHIPS = [
  "commits",
  "pull requests",
  "code reviews",
  "streaks",
  "languages",
  "issues",
  "repositories",
  "stars",
  "heatmaps",
  "trends",
  "personality",
  "share cards",
];

const ROTATIONS = ["-rotate-2", "rotate-3", "rotate-1", "-rotate-3", "rotate-2", "-rotate-1"];

/** Scattered pill chips with playful rotations. */
export function ChipCloud() {
  return (
    <section aria-label="What is inside" className="mx-auto max-w-4xl px-4">
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        {CHIPS.map((chip, index) => (
          <span
            key={chip}
            className={`shine inline-flex cursor-default items-center justify-center rounded-full px-5 py-2.5 text-sm font-extrabold shadow-md transition-transform hover:scale-105 sm:text-base ${ROTATIONS[index % ROTATIONS.length]}`}
          >
            {chip}
          </span>
        ))}
      </div>
    </section>
  );
}
