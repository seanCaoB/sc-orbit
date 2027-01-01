import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Columns2,
  Download,
  Orbit,
  Compass,
  Bookmark,
  Search,
  Globe2,
  BriefcaseBusiness,
  Building2,
  Sun,
  Wallet,
  HeartPulse,
  Truck,
  Sprout,
  GraduationCap,
  MapPin,
  ChevronDown,
  ArrowUpRight,
  X,
  ArrowDownWideNarrow,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
type Row = [string, string, string, string, number, string, string];
const symbols = [Sun, Wallet, HeartPulse, Truck, Sprout, GraduationCap];
function App() {
  const [data, setData] = useState<Row[]>([]),
    [status, message] = useState("Loading…");
  const [saved, save] = useState<string[]>(() =>
    JSON.parse(localStorage.orbit || "[]"),
  );
  const [library, page] = useState(false),
    [jobs, tab] = useState(false),
    [q, search] = useState(""),
    [region, filter] = useState(""),
    [sort, order] = useState("Highest score"),
    [detail, open] = useState<Row>();
  type Entry = { stage?: string; note?: string };
  const [log, setLog] = useState<Record<string, Entry>>(() =>
    JSON.parse(localStorage.orbitLog || "{}"),
  );
  const [selected, pick] = useState<string[]>([]);
  const comparison = useRef<HTMLDialogElement>(null);
  const shortlist = data.filter((row) => selected.includes(row[0]));
  function record(id: string, patch: Entry) {
    const next = { ...log, [id]: { ...log[id], ...patch } };
    localStorage.orbitLog = JSON.stringify(next);
    setLog(next);
    if (!saved.includes(id)) toggle(id);
  }
  function download(rows: Row[]) {
    const content = rows
      .map(([id, title, country, sector, score, desc, action]) =>
        [
          title,
          country + " · " + sector + " · Demo score " + score + "/100",
          desc,
          action,
          log[id]?.stage,
          log[id]?.note,
        ]
          .filter(Boolean)
          .join("\n\n"),
      )
      .join("\n\n---\n\n");
    const a = document.createElement("a");
    a.download = "ORBIT-brief.txt";
    a.href = URL.createObjectURL(
      new Blob(["ORBIT / Illustrative opportunities and scores\n\n", content], {
        type: "text/plain",
      }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const demo = document.querySelector("#demo");
    if (demo) {
      setData(JSON.parse(demo.textContent!));
      message("No matches");
      return;
    }
    fetch("/api/opportunities")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        message("No matches");
      })
      .catch(() => message("Could not load opportunities. Reload to retry."));
  }, []);
  function toggle(id: string) {
    const next = saved.includes(id)
      ? saved.filter((v) => v !== id)
      : [...saved, id];
    localStorage.orbit = JSON.stringify(next);
    save(next);
  }
  function reset() {
    search("");
    filter("");
  }
  const pool = data.filter(([id]) => !library || saved.includes(id));
  const items = pool
    .filter(
      (r) =>
        r[0].startsWith("j") === jobs &&
        (!region || r[2] === region) &&
        r.slice(1).join(" ").toLowerCase().includes(q.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Highest score" ? b[4] - a[4] : a[1].localeCompare(b[1]),
    );
  return (
    <>
      <header>
        <nav>
          <strong>
            <Orbit />
            ORBIT
          </strong>
          {[false, true].map((v, i) => (
            <button
              key={i}
              className={library === v ? "active" : ""}
              onClick={() => {
                page(v);
                reset();
                tab(
                  v &&
                    saved.length > 0 &&
                    saved.every((id) => id.startsWith("j")),
                );
              }}
            >
              {v ? (
                <>
                  <Bookmark />
                  Saved ({saved.length})
                </>
              ) : (
                <>
                  <Compass />
                  Discover
                </>
              )}
            </button>
          ))}
          <small>Demo data</small>
        </nav>
      </header>
      <main>
        <section>
          <div className="label">
            <span /> OPPORTUNITY INTELLIGENCE
          </div>
          <h1>{library ? "Saved opportunities" : "Opportunity explorer"}</h1>
          <label>
            <Search />
            <input
              type="search"
              placeholder="Search opportunities, industries, countries…"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        </section>
        <div className="tools">
          <div className="tabs">
            {[false, true].map((v, i) => (
              <button
                key={i}
                className={jobs === v ? "chosen" : ""}
                onClick={() => {
                  tab(v);
                  reset();
                }}
              >
                {v ? (
                  <>
                    <BriefcaseBusiness />
                    Jobs
                  </>
                ) : (
                  <>
                    <Building2 />
                    Business
                  </>
                )}
                <b>{pool.filter((r) => r[0].startsWith("j") === v).length}</b>
              </button>
            ))}
          </div>
          <div className="filters">
            <label>
              <Globe2 />
              {region || "All countries"}
              <ChevronDown />
              <select
                aria-label="Country"
                value={region}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All countries</option>
                {[
                  ...new Set(
                    pool
                      .filter((r) => r[0].startsWith("j") === jobs)
                      .map((r) => r[2]),
                  ),
                ]
                  .sort()
                  .map((c) => (
                    <option key={c}>{c}</option>
                  ))}
              </select>
            </label>
            <label>
              <ArrowDownWideNarrow />
              {sort}
              <ChevronDown />
              <select
                aria-label="Sort"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                <option>Highest score</option>
                <option>Title A–Z</option>
              </select>
            </label>
          </div>
        </div>
        <div className="grid">
          {items.map((r) => {
            const [id, title, country, sector, score, desc] = r;
            const n = data.indexOf(r),
              Icon = symbols[n] || BriefcaseBusiness;
            return (
              <article key={id}>
                <div className="row">
                  <i className={"color" + n}>
                    <Icon />
                  </i>
                  <button
                    aria-label={"Save " + title}
                    aria-pressed={saved.includes(id)}
                    onClick={() => toggle(id)}
                  >
                    <Bookmark
                      fill={saved.includes(id) ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <h2>
                  <button
                    onClick={() => {
                      open(r);
                      modal.current?.showModal();
                    }}
                  >
                    {title}
                  </button>
                </h2>
                <div className="meta">
                  <MapPin />
                  {country} <em /> {sector}
                </div>
                <p>{desc}</p>
                {log[id]?.stage && <div className="stage">{log[id].stage}</div>}
                <footer>
                  <div
                    className="meter"
                    style={{
                      background:
                        "conic-gradient(#078678 " + score + "%,#def1eb 0)",
                    }}
                  >
                    <b>{score}</b>
                  </div>
                  Orbit score
                  <button
                    className="compare"
                    aria-pressed={selected.includes(id)}
                    disabled={selected.length >= 3 && !selected.includes(id)}
                    onClick={() =>
                      pick(
                        selected.includes(id)
                          ? selected.filter((x) => x !== id)
                          : [...selected, id],
                      )
                    }
                  >
                    <Columns2 />
                    {selected.includes(id) ? "Selected" : "Compare"}
                  </button>
                  <ArrowUpRight />
                </footer>
              </article>
            );
          })}
        </div>
        {!items.length && (
          <center>
            {library && !pool.length
              ? "Bookmark an opportunity to save it here."
              : status}{" "}
            {(q || region) && <button onClick={reset}>Clear filters</button>}
          </center>
        )}
        {!!selected.length && (
          <aside>
            <button onClick={() => pick([])}>Clear</button>
            {selected.length === 1
              ? "Select another card"
              : selected.length + " selected"}
            <button
              disabled={selected.length < 2}
              onClick={() => comparison.current?.showModal()}
            >
              Compare <Columns2 />
            </button>
          </aside>
        )}
        <dialog className="wide" ref={comparison}>
          <button
            aria-label="Close comparison"
            onClick={() => comparison.current?.close()}
          >
            <X />
          </button>
          <small>Demo data</small>
          <h2>Compare opportunities</h2>
          <div className="columns">
            {shortlist.map(
              ([id, title, country, sector, score, desc, action]) => (
                <div key={id}>
                  <strong>{score}/100</strong>
                  <h3>{title}</h3>
                  {country} · {sector}
                  <p>{desc}</p>
                  <b>Next step</b>
                  <p>{action}</p>
                  {log[id]?.stage}
                  <p>{log[id]?.note}</p>
                  <button onClick={() => toggle(id)}>
                    <Bookmark />
                    {saved.includes(id) ? "Remove from saved" : "Save"}
                  </button>
                </div>
              ),
            )}
          </div>
          <button className="save" onClick={() => download(shortlist)}>
            <Download />
            Download brief
          </button>
        </dialog>
        <dialog ref={modal}>
          <button aria-label="Close" onClick={() => modal.current?.close()}>
            <X />
          </button>
          {detail && (
            <>
              <small>Demo data · Score {detail[4]}/100</small>
              <h2>{detail[1]}</h2>
              {detail[2]} · {detail[3]}
              <p>{detail[5]}</p>
              <b>Suggested next step</b>
              <p>{detail[6]}</p>
              <div className="journal">
                <b>Research tracker</b>
                <select
                  aria-label="Progress"
                  value={log[detail[0]]?.stage || ""}
                  onChange={(e) => record(detail[0], { stage: e.target.value })}
                >
                  <option value="">Choose stage</option>
                  {(detail[0].startsWith("j")
                    ? [
                        "Interested",
                        "Applied",
                        "Interviewing",
                        "Offer",
                        "Closed",
                      ]
                    : ["Exploring", "Validating", "Pilot", "On hold", "Closed"]
                  ).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
                <textarea
                  placeholder="Add notes or source links…"
                  aria-label="Notes"
                  value={log[detail[0]]?.note || ""}
                  onChange={(e) => record(detail[0], { note: e.target.value })}
                />
                Edits bookmark this item and save on this device.
              </div>
              <button className="compare" onClick={() => download([detail])}>
                <Download />
                Brief
              </button>
              <button className="save" onClick={() => toggle(detail[0])}>
                {saved.includes(detail[0])
                  ? "Remove from saved"
                  : "Save opportunity"}
              </button>
            </>
          )}
        </dialog>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
