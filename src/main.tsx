import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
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
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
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
