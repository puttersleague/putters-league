export const revalidate = 60;

type LeaderboardRow = {
  rank: number;
  playerId: string;
  playerName: string;
  roundsPlayed: number;
  totalPoints: number;
  avgPerRound: number;
};

function requireSheetId(): string {
  const sheetId = process.env.NEXT_PUBLIC_SHEET_ID;
  if (!sheetId) throw new Error('NEXT_PUBLIC_SHEET_ID is not set');
  return sheetId;
}

async function fetchGviz(url: string): Promise<any> {
  const res = await fetch(url, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`gviz fetch failed: ${res.status}`);
  const raw = await res.text();
  const start = raw.indexOf('(');
  const end = raw.lastIndexOf(')');
  if (start < 0 || end <= start) throw new Error('Unexpected gviz payload');
  return JSON.parse(raw.slice(start + 1, end));
}

async function fetchLeaderboard(): Promise<LeaderboardRow[]> {
  const sheetId = requireSheetId();
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=Leaderboard&headers=1`;
  const payload = await fetchGviz(url);

  const rows = payload?.table?.rows ?? [];
  const out: LeaderboardRow[] = [];
  for (const r of rows) {
    const cells = r.c ?? [];
    const rank = Number(cells[0]?.v ?? NaN);
    const playerId = String(cells[1]?.v ?? '').trim();
    const playerName = String(cells[2]?.v ?? '').trim();
    const roundsPlayed = Number(cells[3]?.v ?? 0);
    const totalPoints = Number(cells[4]?.v ?? 0);
    const avgPerRound = Number(cells[5]?.v ?? 0);
    if (!playerId) continue;
    out.push({ rank, playerId, playerName, roundsPlayed, totalPoints, avgPerRound });
  }
  return out;
}

// Latest submitted_at on the Scores tab, matching the same `F IS NOT NULL`
// guard the Leaderboard QUERY uses. Column G holds the ISO timestamp written
// by doPost / onFormSubmitHandler. Returns null when no scores exist.
async function fetchLastScoreAt(): Promise<Date | null> {
  const sheetId = requireSheetId();
  const tq = encodeURIComponent('select G where F is not null order by G desc limit 1');
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:json&sheet=Scores&tq=${tq}`;
  const payload = await fetchGviz(url);
  const cell = payload?.table?.rows?.[0]?.c?.[0]?.v;
  if (cell === undefined || cell === null || cell === '') return null;
  const d = new Date(String(cell));
  return isNaN(d.getTime()) ? null : d;
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function displayName(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}`;
}

function formatAsOf(d: Date | null): string | null {
  if (!d) return null;
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(d);
  return `As of ${formatted} ET`;
}

export default async function LeaderboardPage() {
  let rows: LeaderboardRow[] = [];
  let lastScoreAt: Date | null = null;
  let error: string | null = null;
  try {
    [rows, lastScoreAt] = await Promise.all([
      fetchLeaderboard(),
      fetchLastScoreAt().catch(() => null),
    ]);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const asOf = formatAsOf(lastScoreAt);
  const top3 = rows.slice(0, 3);
  const podium = {
    first: top3[0],
    second: top3[1],
    third: top3[2],
  };

  return (
    <div className="device-frame">
      <header className="app-header">
        <div className="wordmark-row">
          <span className="wordmark-dot" aria-hidden="true" />
          <span className="wordmark-text">Putters League</span>
        </div>
        <h1 className="page-title">Puttshack — Midtown ATL — June League</h1>
        <div className="page-subtitle">Season Standings</div>
      </header>

      <div className="status-strip">
        <div className="status-left">
          <span className="live-indicator">
            <span className="live-dot" />
            <span className="live-text">Live</span>
          </span>
          <span className="status-label">
            {error ? 'Data unavailable' : rows.length === 0 ? 'No scores yet' : `${rows.length} players in the league`}
          </span>
        </div>
        {asOf && <span className="updated-time">{asOf}</span>}
      </div>

      {error && (
        <div className="empty-state">
          <h3>Can&apos;t load leaderboard</h3>
          <p>{error}</p>
        </div>
      )}

      {!error && rows.length === 0 && (
        <div className="empty-state">
          <h3>No scores yet</h3>
          <p>The leaderboard will appear as scores are entered during league night.</p>
        </div>
      )}

      {!error && rows.length > 0 && (
        <>
          <div className="podium-wrap">
            <div className="section-label">Top of the table</div>
            <div className="podium">
              {podium.second && (
                <div className="podium-spot second">
                  <div className="podium-medal">2nd</div>
                  <div className="podium-avatar">{initials(podium.second.playerName)}</div>
                  <div className="podium-name">{displayName(podium.second.playerName)}</div>
                  <div className="podium-points">
                    <span>{podium.second.totalPoints.toLocaleString()}</span>
                    <span className="pt-label">pts</span>
                  </div>
                </div>
              )}
              {podium.first && (
                <div className="podium-spot first">
                  <div className="podium-medal">Leading</div>
                  <div className="podium-avatar">{initials(podium.first.playerName)}</div>
                  <div className="podium-name">{displayName(podium.first.playerName)}</div>
                  <div className="podium-points">
                    <span>{podium.first.totalPoints.toLocaleString()}</span>
                    <span className="pt-label">pts</span>
                  </div>
                </div>
              )}
              {podium.third && (
                <div className="podium-spot third">
                  <div className="podium-medal">3rd</div>
                  <div className="podium-avatar">{initials(podium.third.playerName)}</div>
                  <div className="podium-name">{displayName(podium.third.playerName)}</div>
                  <div className="podium-points">
                    <span>{podium.third.totalPoints.toLocaleString()}</span>
                    <span className="pt-label">pts</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="legend">
            <strong>Scoring:</strong> Puttshack points format — higher total wins. Supertubes add up to 50 bonus points per round. Scores aggregate across both 9-hole courses each night.
          </div>

          <div className="standings-wrap">
            <div className="section-label">Full standings</div>
            <div className="standings-card">
              <div className="standings-header">
                <span>#</span>
                <span>Player</span>
                <span>Points</span>
                <span>Rds</span>
              </div>
              {rows.map((r) => (
                <div key={r.playerId} className="standing-row">
                  <div className="standing-rank">{r.rank}</div>
                  <div className="standing-player">
                    <div className="standing-avatar">{initials(r.playerName)}</div>
                    <div className="standing-name-wrap">
                      <div className="standing-name">{displayName(r.playerName)}</div>
                      <div className="standing-meta">
                        {r.roundsPlayed} round{r.roundsPlayed === 1 ? '' : 's'} · avg{' '}
                        {r.avgPerRound.toFixed(0)}
                      </div>
                    </div>
                  </div>
                  <div className="standing-points">{r.totalPoints.toLocaleString()}</div>
                  <div className="standing-movement">{r.roundsPlayed}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <footer className="foot">
        <div className="foot-cta">
          Not in the league yet? <a href="https://puttersleague.com">Join the next season →</a>
        </div>
        <div className="foot-tag">Putting League · Built for competitive play</div>
      </footer>
    </div>
  );
}
