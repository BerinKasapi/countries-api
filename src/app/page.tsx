"use client";
import { useState } from "react";
import styles from "./page.module.css";

export default function Home() {
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regResult, setRegResult] = useState<{ apiKey?: string; error?: string; message?: string } | null>(null);
  const [regLoading, setRegLoading] = useState(false);

  const [tryKey, setTryKey] = useState("");
  const [tryPage, setTryPage] = useState("1");
  const [tryRegion, setTryRegion] = useState("");
  const [trySearch, setTrySearch] = useState("");
  const [trySort, setTrySort] = useState("name");
  const [tryResult, setTryResult] = useState<string>("");
  const [tryLoading, setTryLoading] = useState(false);
  const [tryCached, setTryCached] = useState(false);

  async function register() {
    setRegLoading(true);
    setRegResult(null);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, email: regEmail }),
      });
      const data = await res.json();
      setRegResult(data);
    } catch {
      setRegResult({ error: "Network error – is the server running?" });
    }
    setRegLoading(false);
  }

  async function tryApi() {
    if (!tryKey) { setTryResult('{"error": "Enter your API key above first"}'); return; }
    setTryLoading(true);
    setTryCached(false);
    try {
      const params = new URLSearchParams({ page: tryPage, limit: "5", sort: trySort });
      if (tryRegion) params.set("region", tryRegion);
      if (trySearch) params.set("search", trySearch);
      const res = await fetch(`/api/countries?${params}`, {
        headers: { "x-api-key": tryKey },
      });
      const cacheHeader = res.headers.get("x-cache");
      setTryCached(cacheHeader === "HIT");
      const data = await res.json();
      setTryResult(JSON.stringify(data, null, 2));
    } catch {
      setTryResult('{"error": "Network error"}');
    }
    setTryLoading(false);
  }

  return (
    <main className={styles.main}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />
        <div className={styles.heroContent}>
          <div className={styles.badge}>🌍 REST API · Authenticated · Cached · Paginated</div>
          <h1 className={styles.title}>Countries<br /><span className={styles.titleAccent}>API Gateway</span></h1>
          <p className={styles.subtitle}>
            A production-grade API gateway wrapping 70 world countries.<br />
            Features API key auth, per-key usage quotas, response caching, pagination, and request logging.
          </p>
          <div className={styles.heroStats}>
            <div className={styles.stat}><span className={styles.statNum}>70</span><span className={styles.statLabel}>countries</span></div>
            <div className={styles.statDivider} />
            <div className={styles.stat}><span className={styles.statNum}>100</span><span className={styles.statLabel}>req/day</span></div>
            <div className={styles.statDivider} />
            <div className={styles.stat}><span className={styles.statNum}>60s</span><span className={styles.statLabel}>cache TTL</span></div>
          </div>
        </div>
      </section>

      {/* Register */}
      <section className={styles.section} id="register">
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitle}><span className={styles.step}>01</span>Get your API Key</h2>
          <p className={styles.sectionDesc}>Register below to receive a unique API key. Each key gets 100 requests per day.</p>
          <div className={styles.card}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Your name</label>
                <input className={styles.input} value={regName} onChange={e => setRegName(e.target.value)} placeholder="e.g. Arta Krasniqi" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Email address</label>
                <input className={styles.input} type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="you@example.com" />
              </div>
            </div>
            <button className={styles.btn} onClick={register} disabled={regLoading || !regName || !regEmail}>
              {regLoading ? "Creating…" : "Generate API Key →"}
            </button>
            {regResult && (
              <div className={regResult.error && !regResult.apiKey ? styles.resultError : styles.resultSuccess}>
                {regResult.apiKey && (
                  <>
                    <div className={styles.resultMsg}>✓ {regResult.message}</div>
                    <div className={styles.keyBox}>
                      <span className={styles.keyLabel}>Your API Key</span>
                      <code className={styles.keyValue}>{regResult.apiKey}</code>
                      <button className={styles.copyBtn} onClick={() => navigator.clipboard.writeText(regResult.apiKey!)}>Copy</button>
                    </div>
                  </>
                )}
                {regResult.error && <div className={styles.resultMsg}>⚠ {regResult.error}{regResult.apiKey ? ` — your existing key: ${regResult.apiKey}` : ""}</div>}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Explorer */}
      <section className={styles.section} id="explore">
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitle}><span className={styles.step}>02</span>Try the API</h2>
          <p className={styles.sectionDesc}>Paste your API key and hit the button — see live JSON responses right here.</p>
          <div className={styles.explorerGrid}>
            <div className={styles.explorerControls}>
              <div className={styles.formGroup}>
                <label className={styles.label}>API Key</label>
                <input className={styles.input} value={tryKey} onChange={e => setTryKey(e.target.value)} placeholder="Paste your key here" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Search country name</label>
                <input className={styles.input} value={trySearch} onChange={e => setTrySearch(e.target.value)} placeholder="e.g. Serbia" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Region filter</label>
                <select className={styles.input} value={tryRegion} onChange={e => setTryRegion(e.target.value)}>
                  <option value="">All regions</option>
                  <option>Africa</option><option>Americas</option><option>Asia</option>
                  <option>Europe</option><option>Oceania</option>
                </select>
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Sort by</label>
                  <select className={styles.input} value={trySort} onChange={e => setTrySort(e.target.value)}>
                    <option value="name">Name</option>
                    <option value="population">Population</option>
                    <option value="area">Area</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Page</label>
                  <input className={styles.input} type="number" min="1" value={tryPage} onChange={e => setTryPage(e.target.value)} />
                </div>
              </div>
              <button className={styles.btn} onClick={tryApi} disabled={tryLoading}>
                {tryLoading ? "Fetching…" : "Send Request →"}
              </button>
            </div>
            <div className={styles.explorerOutput}>
              {tryCached && <div className={styles.cacheBadge}>⚡ Cache HIT – served from memory</div>}
              <pre className={styles.codeBlock}>
                {tryResult || '// Your JSON response will appear here\n// after you send a request above'}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Endpoints docs */}
      <section className={styles.section} id="docs">
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitle}><span className={styles.step}>03</span>API Reference</h2>
          <p className={styles.sectionDesc}>All endpoints accept the API key via header <code className={styles.inlineCode}>x-api-key: YOUR_KEY</code> or query param <code className={styles.inlineCode}>?api_key=YOUR_KEY</code>.</p>

          {[
            {
              method: "POST", path: "/api/register", auth: false,
              desc: "Register and get an API key.",
              body: '{\n  "name": "Your Name",\n  "email": "you@example.com"\n}',
            },
            {
              method: "GET", path: "/api/countries", auth: true,
              desc: "List all countries with pagination, filtering, and sorting.",
              params: [
                { name: "page", type: "number", default: "1", desc: "Page number" },
                { name: "limit", type: "number", default: "10", desc: "Results per page (max 50)" },
                { name: "region", type: "string", default: "–", desc: "Africa · Americas · Asia · Europe · Oceania" },
                { name: "search", type: "string", default: "–", desc: "Search by country name or capital" },
                { name: "sort", type: "string", default: "name", desc: "name · population · area" },
                { name: "order", type: "string", default: "asc", desc: "asc · desc" },
              ],
            },
            {
              method: "GET", path: "/api/countries/:id", auth: true,
              desc: "Get a single country by its numeric ID (1–70).",
            },
            {
              method: "GET", path: "/api/me", auth: true,
              desc: "Check your API key info, usage stats, and recent request logs.",
            },
          ].map((ep) => (
            <div key={ep.path} className={styles.endpoint}>
              <div className={styles.endpointHeader}>
                <span className={`${styles.method} ${styles[`method_${ep.method}`]}`}>{ep.method}</span>
                <code className={styles.endpointPath}>{ep.path}</code>
                {ep.auth && <span className={styles.authTag}>🔑 requires key</span>}
                {!ep.auth && <span className={styles.openTag}>public</span>}
              </div>
              <p className={styles.endpointDesc}>{ep.desc}</p>
              {ep.params && (
                <table className={styles.paramTable}>
                  <thead><tr><th>Param</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                  <tbody>{ep.params.map(p => <tr key={p.name}><td><code>{p.name}</code></td><td>{p.type}</td><td>{p.default}</td><td>{p.desc}</td></tr>)}</tbody>
                </table>
              )}
              {ep.body && <pre className={styles.codeBlock}>{ep.body}</pre>}
            </div>
          ))}
        </div>
      </section>

      {/* Headers explained */}
      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <h2 className={styles.sectionTitle}><span className={styles.step}>04</span>Response Headers</h2>
          <div className={styles.card}>
            {[
              { h: "X-Cache", v: "HIT / MISS", desc: "Whether the response was served from cache (HIT = faster, doesn't count toward quota)." },
              { h: "X-Cache-TTL", v: "60s", desc: "How long the cache entry lives." },
            ].map(row => (
              <div key={row.h} className={styles.headerRow}>
                <code className={styles.headerName}>{row.h}: <span className={styles.headerVal}>{row.v}</span></code>
                <span className={styles.headerDesc}>{row.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>Countries API Gateway · Built with Next.js · University Project</p>
      </footer>
    </main>
  );
}
