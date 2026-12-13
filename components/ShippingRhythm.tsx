/**
 * Shipping Rhythm: REAL GitHub contribution data, fetched on the server
 * and revalidated daily (ISR), rendered with the Panelo contribution
 * chart (Calendar + 3D views, graph only — no stats or extra text).
 * If the fetch fails we say so honestly and link to GitHub; we never
 * render fake or seeded data.
 */
import { ContributionChart, type Day as ChartDay } from "@/components/panelo-ui/blocks/charts/contribution-chart";

type ApiDay = { date: string; count: number; level: number };

async function getContributions(): Promise<ChartDay[] | null> {
  try {
    const res = await fetch(
      "https://github-contributions-api.jogruber.de/v4/maaz-n?y=last",
      { next: { revalidate: 86400 } }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { contributions?: ApiDay[] };
    if (!data.contributions?.length) return null;

    // The chart slots days by index (weekday from the first day), so hand
    // it a contiguous UTC day range first→last, filling any API gap with 0.
    const byDate = new Map<string, number>();
    for (const d of data.contributions) byDate.set(d.date, d.count);
    const DAY_MS = 86_400_000;
    const first = Date.parse(data.contributions[0].date + "T00:00:00Z");
    const last = Date.parse(
      data.contributions[data.contributions.length - 1].date + "T00:00:00Z"
    );
    if (!Number.isFinite(first) || !Number.isFinite(last)) return null;
    const days: ChartDay[] = [];
    for (let t = first; t <= last; t += DAY_MS) {
      const key = new Date(t).toISOString().slice(0, 10);
      days.push({ date: t, count: byDate.get(key) ?? 0 });
    }
    return days.length ? days : null;
  } catch {
    return null;
  }
}

export default async function ShippingRhythm() {
  const days = await getContributions();
  return (
    <section id="activity">
      <h2 className="sec">Shipping Rhythm</h2>
      <p className="sec-sub">
        Every commit, fix and pull request from the past year, pulled live
        from GitHub. Even my procrastinating days.
      </p>
      <div className="sec-body">
        {days ? (
          <div className="cc-scope">
            <ContributionChart days={days} accent="#7cbc54" />
          </div>
        ) : (
          <p className="heat-fallback">
            The graph didn&apos;t load. It&apos;s still at{" "}
            <a
              href="https://github.com/maaz-n"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-[3px]"
            >
              github.com/maaz-n
            </a>{" "}
            if you want to check my work.
          </p>
        )}
      </div>
    </section>
  );
}
