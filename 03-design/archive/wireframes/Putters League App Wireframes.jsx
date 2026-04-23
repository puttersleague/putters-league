import { useState } from "react";

// Color palette
const colors = {
  primary: "#1B5E20",
  primaryLight: "#2E7D32",
  accent: "#4CAF50",
  bg: "#F5F5F5",
  white: "#FFFFFF",
  text: "#212121",
  textSecondary: "#757575",
  border: "#E0E0E0",
  divider: "#EEEEEE",
  danger: "#E53935",
  warning: "#F57C00",
  success: "#2E7D32",
  gold: "#FFD600",
  silver: "#B0BEC5",
  bronze: "#8D6E63",
  tabInactive: "#9E9E9E",
};

// Shared components
const StatusBar = () => (
  <div style={{ display: "flex", justifyContent: "space-between", padding: "6px 16px", fontSize: 12, color: colors.text, background: colors.white }}>
    <span style={{ fontWeight: 600 }}>9:41</span>
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <span>●●●●○</span>
      <span>WiFi</span>
      <span>🔋 87%</span>
    </div>
  </div>
);

const NavBar = ({ title, showBack, onBack, rightAction }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: colors.primary, color: colors.white }}>
    <div style={{ width: 60, textAlign: "left" }}>
      {showBack && <span onClick={onBack} style={{ cursor: "pointer", fontSize: 16 }}>← Back</span>}
    </div>
    <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: 0.3 }}>{title}</span>
    <div style={{ width: 60, textAlign: "right", fontSize: 14 }}>{rightAction}</div>
  </div>
);

const TabBar = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: "events", label: "Events", icon: "📅" },
    { id: "leaderboard", label: "Leaderboard", icon: "🏆" },
    { id: "scorecard", label: "Scorecard", icon: "📝" },
    { id: "profile", label: "Profile", icon: "👤" },
  ];
  return (
    <div style={{ display: "flex", borderTop: `1px solid ${colors.border}`, background: colors.white, position: "sticky", bottom: 0 }}>
      {tabs.map(t => (
        <div key={t.id} onClick={() => onTabChange(t.id)} style={{
          flex: 1, textAlign: "center", padding: "8px 0 6px", cursor: "pointer",
          color: activeTab === t.id ? colors.primary : colors.tabInactive,
          borderTop: activeTab === t.id ? `2px solid ${colors.primary}` : "2px solid transparent",
        }}>
          <div style={{ fontSize: 20 }}>{t.icon}</div>
          <div style={{ fontSize: 10, fontWeight: activeTab === t.id ? 700 : 400, marginTop: 2 }}>{t.label}</div>
        </div>
      ))}
    </div>
  );
};

const Badge = ({ text, color = colors.accent }) => (
  <span style={{ display: "inline-block", padding: "2px 8px", borderRadius: 12, fontSize: 11, fontWeight: 600, background: color + "20", color }}>{text}</span>
);

const Button = ({ children, variant = "primary", onClick, full }) => {
  const styles = {
    primary: { background: colors.primary, color: colors.white, border: "none" },
    outline: { background: "transparent", color: colors.primary, border: `1.5px solid ${colors.primary}` },
    danger: { background: colors.danger, color: colors.white, border: "none" },
  };
  return (
    <button onClick={onClick} style={{
      ...styles[variant], padding: "12px 24px", borderRadius: 8, fontWeight: 600, fontSize: 15,
      cursor: "pointer", width: full ? "100%" : "auto", letterSpacing: 0.3,
    }}>{children}</button>
  );
};

// ===== SCREEN 1: EVENT LIST =====
const EventListScreen = ({ onSelectEvent }) => {
  const [filter, setFilter] = useState("upcoming");
  const events = [
    { id: 1, name: "Puttshack Atlanta League", type: "League", date: "Every Tuesday", weeks: "Week 3 of 8", location: "Puttshack, Atlanta GA", division: "All Divisions", fee: "$25/week", status: "In Progress", players: 42 },
    { id: 2, name: "PLC Spring Championship", type: "Tournament", date: "Mar 15, 2026", location: "The Fringe, Roswell GA", division: "Pro • Amateur • Women's", fee: "$185 / $65", status: "Registration Open", players: 28 },
    { id: 3, name: "Myrtle Beach Invitational", type: "Tournament", date: "Apr 5–6, 2026", location: "Mt. Atlanticus, Myrtle Beach SC", division: "Pro • Amateur", fee: "$185 / $65", status: "Registration Open", players: 16 },
    { id: 4, name: "PopStroke Houston League", type: "League", date: "Every Wednesday", weeks: "Starts Mar 4", location: "PopStroke, Houston TX", division: "All Divisions", fee: "$20/week", status: "Enrollment Open", players: 0 },
  ];
  return (
    <div>
      <div style={{ padding: "12px 16px", background: colors.white }}>
        <div style={{ display: "flex", gap: 8 }}>
          {["upcoming", "in progress", "past"].map(f => (
            <div key={f} onClick={() => setFilter(f)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: "pointer",
              background: filter === f ? colors.primary : colors.divider,
              color: filter === f ? colors.white : colors.textSecondary,
            }}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: "8px 16px", display: "flex", flexDirection: "column", gap: 12 }}>
        {events.map(e => (
          <div key={e.id} onClick={() => onSelectEvent(e)} style={{
            background: colors.white, borderRadius: 12, padding: 16, cursor: "pointer",
            border: `1px solid ${colors.border}`, boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: colors.text, marginBottom: 4 }}>{e.name}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <Badge text={e.type} color={e.type === "League" ? "#1565C0" : colors.primaryLight} />
                  <Badge text={e.status} color={e.status === "In Progress" ? colors.warning : colors.success} />
                </div>
              </div>
              {e.players > 0 && <span style={{ fontSize: 12, color: colors.textSecondary }}>{e.players} players</span>}
            </div>
            <div style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.6 }}>
              <div>📅 {e.date} {e.weeks && <span style={{ color: colors.warning, fontWeight: 600 }}>• {e.weeks}</span>}</div>
              <div>📍 {e.location}</div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>🏌️ {e.division}</span>
                <span style={{ fontWeight: 700, color: colors.primary }}>{e.fee}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ===== SCREEN 2: EVENT DETAIL =====
const EventDetailScreen = ({ event, onBack, onStartScoring }) => {
  const ev = event || { name: "PLC Spring Championship", type: "Tournament", date: "Mar 15, 2026", location: "The Fringe, Roswell GA", division: "Pro • Amateur • Women's", fee: "$185 / $65", status: "Registration Open", players: 28 };
  return (
    <div>
      <div style={{ background: colors.primary, padding: "0 16px 20px", color: colors.white }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <Badge text={ev.type} color="#81C784" />
          <Badge text={ev.status} color="#FFD54F" />
        </div>
        <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 700 }}>{ev.name}</h2>
        <div style={{ fontSize: 13, opacity: 0.9, lineHeight: 1.6 }}>
          <div>📅 {ev.date}</div>
          <div>📍 {ev.location}</div>
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `1px solid ${colors.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: colors.text }}>Event Details</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 13 }}>
            <div><span style={{ color: colors.textSecondary }}>Divisions</span><div style={{ fontWeight: 600 }}>{ev.division}</div></div>
            <div><span style={{ color: colors.textSecondary }}>Entry Fee</span><div style={{ fontWeight: 600 }}>{ev.fee}</div></div>
            <div><span style={{ color: colors.textSecondary }}>Rounds</span><div style={{ fontWeight: 600 }}>3 rounds, 18 holes each</div></div>
            <div><span style={{ color: colors.textSecondary }}>Players</span><div style={{ fontWeight: 600 }}>{ev.players} registered</div></div>
            <div><span style={{ color: colors.textSecondary }}>Format</span><div style={{ fontWeight: 600 }}>Stroke Play</div></div>
            <div><span style={{ color: colors.textSecondary }}>Scoring</span><div style={{ fontWeight: 600 }}>Hole-by-hole</div></div>
          </div>
        </div>

        <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `1px solid ${colors.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Your Status</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: colors.accent + "30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>✓</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>Registered — Amateur Division</div>
              <div style={{ fontSize: 12, color: colors.textSecondary }}>Payment confirmed • $65.00</div>
            </div>
          </div>
          <div style={{ background: colors.divider, borderRadius: 8, padding: 12, fontSize: 13 }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Round 1 — In Progress</div>
            <div style={{ color: colors.textSecondary }}>Partner: Sarah Mitchell</div>
            <div style={{ color: colors.textSecondary }}>Through hole 9 of 18 • Score: +3</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}><Button full onClick={onStartScoring}>Continue Scoring →</Button></div>
          <div style={{ flex: 1 }}><Button variant="outline" full>View Leaderboard</Button></div>
        </div>

        <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `1px solid ${colors.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>Course: The Fringe — Back 18</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {[3,2,3,2,3,2,3,2,3,3,2,3,2,3,2,3,2,3].map((par, i) => (
              <div key={i} style={{ width: 28, height: 36, borderRadius: 4, background: colors.divider, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 10 }}>
                <span style={{ fontWeight: 700 }}>{i + 1}</span>
                <span style={{ color: colors.textSecondary, fontSize: 9 }}>P{par}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: colors.textSecondary }}>18 holes • Par 45</div>
        </div>
      </div>
    </div>
  );
};

// ===== SCREEN 3: HOLE-BY-HOLE SCORECARD =====
const HoleByHoleScorecard = ({ onBack }) => {
  const [currentHole, setCurrentHole] = useState(10);
  const [scores, setScores] = useState({1:3,2:2,3:4,4:2,5:3,6:2,7:4,8:3,9:3,10:0,11:0,12:0,13:0,14:0,15:0,16:0,17:0,18:0});
  const pars = {1:3,2:2,3:3,4:2,5:3,6:2,7:3,8:2,9:3,10:3,11:2,12:3,13:2,14:3,15:2,16:3,17:2,18:3};

  const total = Object.values(scores).reduce((a,b) => a+b, 0);
  const parTotal = Object.entries(pars).filter(([h]) => scores[h] > 0).reduce((a,[,p]) => a+p, 0);
  const diff = total - parTotal;

  const scoreColor = (hole) => {
    if (scores[hole] === 0) return colors.border;
    const d = scores[hole] - pars[hole];
    if (d <= -2) return "#FFD600";
    if (d === -1) return "#F44336";
    if (d === 0) return colors.accent;
    if (d === 1) return "#42A5F5";
    return "#AB47BC";
  };

  return (
    <div>
      <div style={{ background: colors.primary, padding: "0 16px 16px", color: colors.white }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, opacity: 0.9, marginBottom: 8 }}>
          <span>Round 1 of 3 • PLC Spring Championship</span>
          <Badge text="LIVE" color="#F44336" />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Your Score</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{total} <span style={{ fontSize: 16, fontWeight: 400 }}>({diff > 0 ? "+" : ""}{diff})</span></div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Hole</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{currentHole}</div>
            <div style={{ fontSize: 11, opacity: 0.7 }}>of 18 • Par {pars[currentHole]}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Partner</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>S. Mitchell</div>
            <div style={{ fontSize: 13 }}>25 (+2)</div>
          </div>
        </div>
      </div>

      <div style={{ padding: 16 }}>
        <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `1px solid ${colors.border}`, marginBottom: 16 }}>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>Hole {currentHole} • Par {pars[currentHole]}</div>
            <div style={{ fontSize: 48, fontWeight: 800, color: scores[currentHole] > 0 ? colors.text : colors.border }}>
              {scores[currentHole] || "—"}
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 16 }}>
            {[1,2,3,4,5,6].map(s => (
              <div key={s} onClick={() => setScores(prev => ({...prev, [currentHole]: s}))} style={{
                width: 44, height: 44, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 700, cursor: "pointer",
                background: scores[currentHole] === s ? colors.primary : colors.divider,
                color: scores[currentHole] === s ? colors.white : colors.text,
                border: `2px solid ${scores[currentHole] === s ? colors.primary : colors.border}`,
              }}>{s}</div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 6, fontSize: 11, color: colors.textSecondary }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: "#FFD600", display: "inline-block" }}></span>Eagle</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: "#F44336", display: "inline-block" }}></span>Birdie</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: colors.accent, display: "inline-block" }}></span>Par</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: "#42A5F5", display: "inline-block" }}></span>Bogey</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}><span style={{ width: 10, height: 10, borderRadius: 5, background: "#AB47BC", display: "inline-block" }}></span>Dbl+</span>
          </div>
        </div>

        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          <Button variant="outline" full onClick={() => setCurrentHole(h => Math.max(1, h - 1))}>← Prev Hole</Button>
          <Button full onClick={() => setCurrentHole(h => Math.min(18, h + 1))}>Next Hole →</Button>
        </div>

        <div style={{ background: colors.white, borderRadius: 12, padding: 12, border: `1px solid ${colors.border}` }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: colors.textSecondary, marginBottom: 8 }}>ALL HOLES</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 4 }}>
            {Array.from({length: 18}, (_, i) => i + 1).map(h => (
              <div key={h} onClick={() => setCurrentHole(h)} style={{
                textAlign: "center", padding: "4px 0", borderRadius: 6, cursor: "pointer",
                background: h === currentHole ? colors.primary + "15" : "transparent",
                border: h === currentHole ? `2px solid ${colors.primary}` : `1px solid ${colors.border}`,
              }}>
                <div style={{ fontSize: 9, color: colors.textSecondary }}>{h}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: scores[h] > 0 ? colors.text : colors.border }}>
                  {scores[h] || "·"}
                </div>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: scoreColor(h), margin: "2px auto 0" }}></div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 12, padding: 12, background: "#FFF3E0", borderRadius: 8, fontSize: 12, color: colors.warning, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>📶</span>
          <span><strong>Offline mode:</strong> Scores saved locally. Will sync when connected.</span>
        </div>
      </div>
    </div>
  );
};

// ===== SCREEN 4: ROUND-TOTAL SCORECARD (PUTTSHACK POINTS MODE) =====
const RoundTotalScorecard = ({ onBack, onSubmit }) => {
  const [round1, setRound1] = useState("285");
  const [round2, setRound2] = useState("");
  const [editing, setEditing] = useState(null);
  const [showPointRef, setShowPointRef] = useState(false);

  const r1 = parseInt(round1) || 0;
  const r2 = parseInt(round2) || 0;
  const total = r1 + r2;

  const pointTable = [
    { shots: "HIO", pts: 50 }, { shots: "2", pts: 40 }, { shots: "3", pts: 35 },
    { shots: "4", pts: 30 }, { shots: "5", pts: 25 }, { shots: "6", pts: 20 },
    { shots: "7", pts: 18 }, { shots: "8", pts: 16 }, { shots: "9+", pts: 15 },
  ];

  return (
    <div>
      <div style={{ background: colors.primary, padding: "0 16px 16px", color: colors.white }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, opacity: 0.9, marginBottom: 8 }}>
          <span>Week 3 • Puttshack Atlanta League</span>
          <Badge text="Points Mode" color="#FFD54F" />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Total Points</div>
            <div style={{ fontSize: 28, fontWeight: 800 }}>{total > 0 ? total : "—"}</div>
            <div style={{ fontSize: 11, opacity: 0.7 }}>Higher = better</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 12, opacity: 0.7 }}>Partner</div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>J. Rodriguez</div>
            <div style={{ fontSize: 13 }}>{r1 > 0 ? `${270} pts (Rd 1)` : "No score yet"}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ background: "#E3F2FD", borderRadius: 8, padding: 12, fontSize: 13, color: "#1565C0" }}>
          Enter your point total from the Puttshack scoreboard after each 9-hole course. Your partner will verify your score.
        </div>

        {/* Round 1 input */}
        <div style={{ background: colors.white, borderRadius: 12, padding: 20, border: `1px solid ${r1 > 0 ? colors.success : colors.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, textAlign: "center" }}>Course 1 — Holes 1-9</div>
          <div style={{ fontSize: 12, color: colors.textSecondary, textAlign: "center", marginBottom: 16 }}>Enter point total from venue scoreboard</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12 }}>
            <input
              type="number"
              inputMode="numeric"
              value={round1}
              onChange={e => setRound1(e.target.value)}
              placeholder="0"
              style={{
                width: 140, height: 64, fontSize: 40, fontWeight: 800, textAlign: "center",
                border: `2px solid ${r1 > 0 ? colors.success : colors.border}`, borderRadius: 12,
                outline: "none", fontFamily: "inherit", color: colors.text,
              }}
            />
            <span style={{ fontSize: 16, fontWeight: 600, color: colors.textSecondary }}>pts</span>
          </div>
          {r1 > 0 && (
            <div style={{ textAlign: "center" }}>
              <Badge text={"Course 1 entered"} color={colors.success} />
            </div>
          )}
        </div>

        {/* Round 2 input */}
        <div style={{ background: colors.white, borderRadius: 12, padding: 20, border: `1px solid ${r2 > 0 ? colors.success : colors.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, textAlign: "center" }}>Course 2 — Holes 10-18</div>
          <div style={{ fontSize: 12, color: colors.textSecondary, textAlign: "center", marginBottom: 16 }}>Enter point total from venue scoreboard</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 12 }}>
            <input
              type="number"
              inputMode="numeric"
              value={round2}
              onChange={e => setRound2(e.target.value)}
              placeholder="0"
              style={{
                width: 140, height: 64, fontSize: 40, fontWeight: 800, textAlign: "center",
                border: `2px solid ${r2 > 0 ? colors.success : colors.border}`, borderRadius: 12,
                outline: "none", fontFamily: "inherit", color: colors.text,
              }}
            />
            <span style={{ fontSize: 16, fontWeight: 600, color: colors.textSecondary }}>pts</span>
          </div>
          {r2 > 0 && (
            <div style={{ textAlign: "center" }}>
              <Badge text={"Course 2 entered"} color={colors.success} />
            </div>
          )}
        </div>

        {/* Combined total */}
        {(r1 > 0 && r2 > 0) && (
          <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `2px solid ${colors.primary}` }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 13, color: colors.textSecondary }}>Combined 18-Hole Points</div>
              <div style={{ fontSize: 36, fontWeight: 800, color: colors.primary }}>{total}</div>
              <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>Includes Supertube bonuses</div>
            </div>
          </div>
        )}

        <Button full onClick={r1 > 0 && r2 > 0 ? onSubmit : undefined}>
          {(r1 > 0 && r2 > 0) ? "Submit Score for Verification" : "Enter Both Courses to Submit"}
        </Button>

        {/* Point reference (collapsible) */}
        <div style={{ background: colors.white, borderRadius: 12, border: `1px solid ${colors.border}`, overflow: "hidden" }}>
          <div
            onClick={() => setShowPointRef(!showPointRef)}
            style={{ padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: colors.textSecondary }}>Puttshack Point Reference</span>
            <span style={{ fontSize: 12, color: colors.textSecondary }}>{showPointRef ? "Hide" : "Show"}</span>
          </div>
          {showPointRef && (
            <div style={{ padding: "0 16px 12px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                {pointTable.map(p => (
                  <div key={p.shots} style={{ textAlign: "center", padding: 6, background: colors.divider, borderRadius: 6 }}>
                    <div style={{ fontSize: 11, color: colors.textSecondary }}>{p.shots} {p.shots === "HIO" ? "" : p.shots === "9+" ? "shots" : "shots"}</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: colors.primary }}>+{p.pts}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 8, fontSize: 11, color: colors.textSecondary, textAlign: "center" }}>
                Supertubes: up to +50 bonus points per course
              </div>
            </div>
          )}
        </div>

        <div style={{ padding: 12, background: "#FFF3E0", borderRadius: 8, fontSize: 12, color: colors.warning, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 16 }}>📶</span>
          <span><strong>Offline mode:</strong> Scores saved locally. Will sync when connected.</span>
        </div>
      </div>
    </div>
  );
};

// ===== SCREEN 4B: PARTNER VERIFICATION =====
const PartnerVerificationScreen = ({ onBack }) => {
  const [state, setState] = useState("pending"); // pending, confirmed, disputed

  return (
    <div>
      <div style={{ background: colors.primary, padding: "0 16px 16px", color: colors.white }}>
        <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 8 }}>Week 3 • Puttshack Atlanta League</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>Verify Partner Score</div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        {state === "pending" && (
          <>
            <div style={{ background: "#FFF3E0", borderRadius: 8, padding: 12, fontSize: 13, color: colors.warning }}>
              J. Rodriguez submitted their score. Please verify it matches the Puttshack scoreboard.
            </div>

            <div style={{ background: colors.white, borderRadius: 12, padding: 20, border: `1px solid ${colors.border}` }}>
              <div style={{ textAlign: "center", marginBottom: 16 }}>
                <div style={{ width: 56, height: 56, borderRadius: 28, background: colors.primary + "15", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>JR</div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>J. Rodriguez</div>
                <div style={{ fontSize: 12, color: colors.textSecondary }}>Amateur Division</div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
                <div style={{ textAlign: "center", padding: 12, background: colors.divider, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: colors.textSecondary }}>Course 1</div>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>270</div>
                  <div style={{ fontSize: 10, color: colors.textSecondary }}>pts</div>
                </div>
                <div style={{ textAlign: "center", padding: 12, background: colors.divider, borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: colors.textSecondary }}>Course 2</div>
                  <div style={{ fontSize: 22, fontWeight: 800 }}>295</div>
                  <div style={{ fontSize: 10, color: colors.textSecondary }}>pts</div>
                </div>
                <div style={{ textAlign: "center", padding: 12, background: colors.primary + "10", borderRadius: 8, border: `1px solid ${colors.primary}` }}>
                  <div style={{ fontSize: 11, color: colors.primary }}>Total</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: colors.primary }}>565</div>
                  <div style={{ fontSize: 10, color: colors.primary }}>pts</div>
                </div>
              </div>

              <div style={{ fontSize: 13, color: colors.textSecondary, textAlign: "center", marginBottom: 16 }}>
                Does this match what you saw on the Puttshack scoreboard?
              </div>
            </div>

            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ flex: 1 }}><Button variant="danger" full onClick={() => setState("disputed")}>Dispute</Button></div>
              <div style={{ flex: 2 }}><Button full onClick={() => setState("confirmed")}>Confirm Score</Button></div>
            </div>
          </>
        )}

        {state === "confirmed" && (
          <div style={{ background: colors.white, borderRadius: 12, padding: 24, border: `2px solid ${colors.success}`, textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>&#10003;</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: colors.success, marginBottom: 8 }}>Score Verified</div>
            <div style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 16 }}>
              J. Rodriguez's score of 565 pts has been confirmed and finalized.
            </div>
            <div style={{ padding: 12, background: colors.divider, borderRadius: 8, fontSize: 13 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Your score status</div>
              <div style={{ color: colors.warning }}>Waiting for J. Rodriguez to verify your score...</div>
            </div>
          </div>
        )}

        {state === "disputed" && (
          <div style={{ background: colors.white, borderRadius: 12, padding: 20, border: `2px solid ${colors.danger}` }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: colors.danger, marginBottom: 12, textAlign: "center" }}>Score Disputed</div>
            <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 16, textAlign: "center" }}>
              This score will be sent to a PL admin for review. You can add an optional note.
            </div>
            <textarea
              placeholder="What seems wrong? (optional)"
              style={{
                width: "100%", minHeight: 80, border: `1px solid ${colors.border}`, borderRadius: 8,
                padding: 12, fontSize: 14, fontFamily: "inherit", resize: "vertical", boxSizing: "border-box",
              }}
            />
            <div style={{ marginTop: 12 }}>
              <Button variant="danger" full>Submit Dispute to Admin</Button>
            </div>
            <div style={{ marginTop: 8, textAlign: "center" }}>
              <span onClick={() => setState("pending")} style={{ fontSize: 13, color: colors.primary, cursor: "pointer" }}>Cancel — Go Back</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ===== SCREEN 4C: SCORE SUBMITTED — AWAITING VERIFICATION =====
const ScoreSubmittedScreen = ({ onBack }) => {
  const [partnerVerified, setPartnerVerified] = useState(false);

  return (
    <div>
      <div style={{ background: colors.primary, padding: "0 16px 16px", color: colors.white }}>
        <div style={{ fontSize: 13, opacity: 0.9, marginBottom: 8 }}>Week 3 • Puttshack Atlanta League</div>
        <div style={{ fontSize: 18, fontWeight: 700 }}>Score Submitted</div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ background: colors.white, borderRadius: 12, padding: 20, border: `1px solid ${colors.border}`, textAlign: "center" }}>
          <div style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>Your 18-Hole Points</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: colors.primary }}>560</div>
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 12, fontSize: 13, color: colors.textSecondary }}>
            <span>Course 1: <strong>280</strong></span>
            <span>Course 2: <strong>280</strong></span>
          </div>
        </div>

        {/* Verification status */}
        <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `1px solid ${colors.border}` }}>
          <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Verification Status</div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${colors.divider}` }}>
            <div style={{ width: 32, height: 32, borderRadius: 16, background: colors.success + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: colors.success }}>&#10003;</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>You submitted your score</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>Sent to J. Rodriguez for verification</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${colors.divider}` }}>
            <div style={{ width: 32, height: 32, borderRadius: 16, background: partnerVerified ? colors.success + "20" : colors.warning + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: partnerVerified ? colors.success : colors.warning }}>
              {partnerVerified ? "✓" : "..."}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{partnerVerified ? "Partner verified your score" : "Waiting for partner verification"}</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>{partnerVerified ? "Score finalized" : "J. Rodriguez has been notified"}</div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0" }}>
            <div style={{ width: 32, height: 32, borderRadius: 16, background: colors.success + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: colors.success }}>&#10003;</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>You verified partner's score</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>J. Rodriguez: 565 pts confirmed</div>
            </div>
          </div>
        </div>

        {!partnerVerified && (
          <div style={{ padding: 12, background: "#FFF3E0", borderRadius: 8, fontSize: 12, color: colors.warning }}>
            Score auto-locks in 28 minutes if partner doesn't respond. If there's a conflict, it will escalate to an admin.
          </div>
        )}

        {/* Toggle for demo purposes */}
        <div onClick={() => setPartnerVerified(!partnerVerified)} style={{ textAlign: "center", fontSize: 12, color: colors.textSecondary, cursor: "pointer", padding: 8 }}>
          [Demo: tap to toggle partner verification]
        </div>

        {partnerVerified && (
          <div style={{ background: "#E8F5E9", borderRadius: 12, padding: 16, textAlign: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: colors.success, marginBottom: 4 }}>All Scores Finalized</div>
            <div style={{ fontSize: 13, color: colors.textSecondary }}>Your score is now on the leaderboard.</div>
          </div>
        )}

        <Button variant="outline" full>View Leaderboard</Button>
      </div>
    </div>
  );
};

// ===== SCREEN 5: LEADERBOARD =====
const LeaderboardScreen = () => {
  const [tier, setTier] = useState("event");
  const [division, setDivision] = useState("all");
  const players = [
    { rank: 1, name: "Mike Chen", division: "Pro", score: 41, diff: -4, thru: 18, medal: colors.gold },
    { rank: 2, name: "Alex Turner", division: "Pro", score: 42, diff: -3, thru: 18, medal: colors.silver },
    { rank: 3, name: "Sarah Mitchell", division: "Amateur", score: 43, diff: -2, thru: 18, medal: colors.bronze },
    { rank: 4, name: "Josh Searcy", division: "Amateur", score: 45, diff: 0, thru: 15, medal: null, isYou: true },
    { rank: 5, name: "Lisa Park", division: "Women's", score: 44, diff: -1, thru: 18, medal: null },
    { rank: 6, name: "David Kim", division: "Pro", score: 46, diff: +1, thru: 18, medal: null },
    { rank: 7, name: "Maria Santos", division: "Women's", score: 46, diff: +1, thru: 16, medal: null },
    { rank: 8, name: "Chris Brown", division: "Amateur", score: 47, diff: +2, thru: 18, medal: null },
    { rank: 9, name: "Emma Wilson", division: "Women's", score: 48, diff: +3, thru: 18, medal: null },
    { rank: 10, name: "Jake Adams", division: "Amateur", score: 49, diff: +4, thru: 14, medal: null },
  ];

  const filtered = division === "all" ? players : players.filter(p => p.division === division);

  return (
    <div>
      <div style={{ background: colors.primary, padding: "0 16px 16px", color: colors.white }}>
        <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
          {["event", "league", "location", "national"].map(t => (
            <div key={t} onClick={() => setTier(t)} style={{
              padding: "5px 10px", borderRadius: 16, fontSize: 11, fontWeight: 600, cursor: "pointer",
              background: tier === t ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.1)",
              color: colors.white,
            }}>{t.charAt(0).toUpperCase() + t.slice(1)}</div>
          ))}
        </div>
        <div style={{ fontSize: 13, opacity: 0.8 }}>
          {tier === "event" && "PLC Spring Championship — Round 1"}
          {tier === "league" && "Puttshack Atlanta League — Week 3 of 8"}
          {tier === "location" && "The Fringe, Roswell GA — All Time"}
          {tier === "national" && "National Standings — 2026 Season"}
        </div>
      </div>

      <div style={{ padding: "8px 16px", background: colors.white, display: "flex", gap: 6, borderBottom: `1px solid ${colors.border}` }}>
        {["all", "Pro", "Amateur", "Women's"].map(d => (
          <div key={d} onClick={() => setDivision(d)} style={{
            padding: "5px 12px", borderRadius: 16, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: division === d ? colors.primary + "15" : "transparent",
            color: division === d ? colors.primary : colors.textSecondary,
            border: `1px solid ${division === d ? colors.primary : colors.border}`,
          }}>{d === "all" ? "All" : d}</div>
        ))}
      </div>

      <div style={{ padding: "8px 16px" }}>
        <div style={{ display: "flex", padding: "8px 0", fontSize: 11, fontWeight: 700, color: colors.textSecondary, borderBottom: `1px solid ${colors.border}` }}>
          <span style={{ width: 36 }}>#</span>
          <span style={{ flex: 1 }}>Player</span>
          <span style={{ width: 50, textAlign: "center" }}>Score</span>
          <span style={{ width: 50, textAlign: "center" }}>+/−</span>
          <span style={{ width: 44, textAlign: "center" }}>Thru</span>
        </div>
        {filtered.map(p => (
          <div key={p.rank} style={{
            display: "flex", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${colors.divider}`,
            background: p.isYou ? colors.primary + "08" : "transparent",
          }}>
            <span style={{ width: 36, fontWeight: 700, fontSize: 14, color: p.medal || colors.text }}>
              {p.rank <= 3 ? ["🥇","🥈","🥉"][p.rank-1] : p.rank}
            </span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: p.isYou ? 800 : 600, fontSize: 14, color: colors.text }}>
                {p.name} {p.isYou && <span style={{ fontSize: 11, color: colors.primary }}>(You)</span>}
              </div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>{p.division}</div>
            </div>
            <span style={{ width: 50, textAlign: "center", fontWeight: 800, fontSize: 16 }}>{p.score}</span>
            <span style={{ width: 50, textAlign: "center", fontWeight: 600, fontSize: 13,
              color: p.diff < 0 ? colors.danger : p.diff === 0 ? colors.textSecondary : "#1565C0"
            }}>{p.diff > 0 ? "+" : ""}{p.diff}</span>
            <span style={{ width: 44, textAlign: "center", fontSize: 12, color: p.thru < 18 ? colors.warning : colors.textSecondary }}>
              {p.thru < 18 ? `${p.thru}*` : "F"}
            </span>
          </div>
        ))}
      </div>

      <div style={{ padding: "8px 16px", textAlign: "center", fontSize: 11, color: colors.textSecondary }}>
        Live • Updates as scores are entered • Last update: 2 min ago
      </div>
    </div>
  );
};

// ===== SCREEN 6: PLAYER PROFILE =====
const ProfileScreen = () => (
  <div>
    <div style={{ background: colors.primary, padding: "0 16px 24px", color: colors.white, textAlign: "center" }}>
      <div style={{ width: 72, height: 72, borderRadius: 36, background: "rgba(255,255,255,0.2)", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>JS</div>
      <div style={{ fontWeight: 700, fontSize: 18 }}>Josh Searcy</div>
      <div style={{ fontSize: 13, opacity: 0.8, marginTop: 2 }}>Amateur Division • Member since 2024</div>
    </div>

    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
        {[
          { label: "Events", value: "12" },
          { label: "Best Score", value: "41" },
          { label: "Avg Score", value: "46.2" },
        ].map(s => (
          <div key={s.label} style={{ background: colors.white, borderRadius: 12, padding: 16, textAlign: "center", border: `1px solid ${colors.border}` }}>
            <div style={{ fontSize: 24, fontWeight: 800, color: colors.primary }}>{s.value}</div>
            <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `1px solid ${colors.border}` }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Current Leagues</div>
        {[
          { name: "Puttshack Atlanta League", status: "Week 3 of 8", rank: "#4 of 42" },
        ].map(l => (
          <div key={l.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${colors.divider}` }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{l.name}</div>
              <div style={{ fontSize: 12, color: colors.textSecondary }}>{l.status}</div>
            </div>
            <Badge text={l.rank} color={colors.primary} />
          </div>
        ))}
      </div>

      <div style={{ background: colors.white, borderRadius: 12, padding: 16, border: `1px solid ${colors.border}` }}>
        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>Recent Results</div>
        {[
          { event: "PLC Winter Open", date: "Jan 20, 2026", score: "134 (+8)", place: "7th / 36" },
          { event: "The Fringe Classic", date: "Dec 8, 2025", score: "128 (+2)", place: "3rd / 28" },
          { event: "Puttshack League Wk 2", date: "Feb 4, 2026", score: "47 (+2)", place: "5th / 42" },
        ].map(r => (
          <div key={r.event} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${colors.divider}` }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{r.event}</div>
              <div style={{ fontSize: 12, color: colors.textSecondary }}>{r.date}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{r.score}</div>
              <div style={{ fontSize: 12, color: colors.textSecondary }}>{r.place}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: colors.white, borderRadius: 12, border: `1px solid ${colors.border}` }}>
        {["Edit Profile", "Notification Settings", "Payment History", "Help & Support", "Sign Out"].map((item, i) => (
          <div key={item} style={{
            padding: "14px 16px", borderBottom: i < 4 ? `1px solid ${colors.divider}` : "none",
            display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 14,
            color: item === "Sign Out" ? colors.danger : colors.text, cursor: "pointer",
          }}>
            <span>{item}</span>
            <span style={{ color: colors.textSecondary }}>›</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ===== MAIN APP =====
export default function PuttersLeagueWireframes() {
  const [activeTab, setActiveTab] = useState("events");
  const [screen, setScreen] = useState("list");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [scorecardMode, setScorecardMode] = useState("hole");

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "events") setScreen("list");
    else if (tab === "leaderboard") setScreen("leaderboard");
    else if (tab === "scorecard") setScreen("scorecard-pick");
    else if (tab === "profile") setScreen("profile");
  };

  const renderScreen = () => {
    switch (screen) {
      case "list":
        return (
          <>
            <NavBar title="Events" rightAction="🔍" />
            <EventListScreen onSelectEvent={(e) => { setSelectedEvent(e); setScreen("detail"); }} />
          </>
        );
      case "detail":
        return (
          <>
            <NavBar title="Event Detail" showBack onBack={() => setScreen("list")} />
            <EventDetailScreen event={selectedEvent} onBack={() => setScreen("list")} onStartScoring={() => setScreen("scorecard-hole")} />
          </>
        );
      case "scorecard-pick":
        return (
          <>
            <NavBar title="Scorecard" />
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 16 }}>
              <p style={{ fontSize: 14, color: colors.textSecondary, textAlign: "center", margin: "20px 0 0" }}>Select a scoring mode to preview:</p>
              <Button full onClick={() => setScreen("scorecard-hole")}>Hole-by-Hole Scorecard</Button>
              <Button variant="outline" full onClick={() => setScreen("scorecard-total")}>Puttshack Points Scorecard</Button>
              <div style={{ borderTop: `1px solid ${colors.border}`, paddingTop: 16, marginTop: 4 }}>
                <p style={{ fontSize: 13, color: colors.textSecondary, textAlign: "center", margin: "0 0 12px" }}>Verification flow screens:</p>
                <Button variant="outline" full onClick={() => setScreen("verify-partner")}>Partner Verification</Button>
                <div style={{ height: 8 }}></div>
                <Button variant="outline" full onClick={() => setScreen("score-submitted")}>Score Submitted Status</Button>
              </div>
            </div>
          </>
        );
      case "scorecard-hole":
        return (
          <>
            <NavBar title="Scorecard" showBack onBack={() => handleTabChange("scorecard")} rightAction="···" />
            <HoleByHoleScorecard />
          </>
        );
      case "scorecard-total":
        return (
          <>
            <NavBar title="Puttshack Points" showBack onBack={() => handleTabChange("scorecard")} rightAction="···" />
            <RoundTotalScorecard onSubmit={() => setScreen("score-submitted")} />
          </>
        );
      case "verify-partner":
        return (
          <>
            <NavBar title="Verify Score" showBack onBack={() => handleTabChange("scorecard")} />
            <PartnerVerificationScreen />
          </>
        );
      case "score-submitted":
        return (
          <>
            <NavBar title="Score Status" showBack onBack={() => handleTabChange("scorecard")} />
            <ScoreSubmittedScreen />
          </>
        );
      case "leaderboard":
        return (
          <>
            <NavBar title="Leaderboard" rightAction="🔄" />
            <LeaderboardScreen />
          </>
        );
      case "profile":
        return (
          <>
            <NavBar title="Profile" rightAction="⚙️" />
            <ProfileScreen />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: 20, background: "#E8E8E8", minHeight: "100vh", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      <div style={{ width: 375, background: colors.bg, borderRadius: 24, overflow: "hidden", boxShadow: "0 4px 24px rgba(0,0,0,0.15)", display: "flex", flexDirection: "column", height: 812, border: "8px solid #1a1a1a" }}>
        <StatusBar />
        <div style={{ flex: 1, overflowY: "auto" }}>
          {renderScreen()}
        </div>
        <TabBar activeTab={activeTab} onTabChange={handleTabChange} />
      </div>
    </div>
  );
}
