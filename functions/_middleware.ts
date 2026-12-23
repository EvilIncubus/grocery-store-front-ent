// Visitor log for Cloudflare Pages.
// Runs before every page request (static files are excluded in public/_routes.json). For each visit it
// 1. writes one JSON line to the Functions log (live view: Workers & Pages > grocery-store > Deployments >
//    (deployment) > Functions > Real-time logs), and
// 2. saves a row to the D1 database bound as VISITS, when that binding exists (Settings > Bindings).
// Rows older than RETENTION_DAYS are deleted; IP addresses are personal data, so they are not kept for long.
// Changing what is saved, or for how long? Update src/features/privacy/PrivacyPage.tsx too.

interface CfProperties {
  country?: string;
  city?: string;
  region?: string;
  asn?: number;
  asOrganization?: string;
  colo?: string;
  httpProtocol?: string;
  tlsVersion?: string;
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(sql: string): D1Statement;
  exec(sql: string): Promise<unknown>;
}

interface Context {
  request: Request & { cf?: CfProperties };
  env: { VISITS?: D1Database };
  next: () => Promise<Response>;
  waitUntil: (work: Promise<unknown>) => void;
}

const BOT = /bot|crawl|spider|slurp|curl|wget|python|go-http|java\/|okhttp|scan|headless|httpclient|axios|node-fetch/i;
const RETENTION_DAYS = 30;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS visits (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     at TEXT NOT NULL,
     ip TEXT, country TEXT, city TEXT, region TEXT, network TEXT, asn INTEGER,
     method TEXT, host TEXT, path TEXT, status INTEGER, likely_bot INTEGER,
     user_agent TEXT, referer TEXT, language TEXT)`,
  'CREATE INDEX IF NOT EXISTS visits_at ON visits (at)',
  'CREATE INDEX IF NOT EXISTS visits_ip ON visits (ip)',
];

// Created once per worker instance; CREATE ... IF NOT EXISTS makes repeats harmless.
let schemaReady: Promise<unknown> | null = null;

type Visit = ReturnType<typeof describe>;

function describe(request: Context['request'], status: number) {
  const url = new URL(request.url);
  const cf = request.cf ?? {};
  const userAgent = request.headers.get('user-agent') ?? '';
  return {
    at: new Date().toISOString(),
    ip: request.headers.get('cf-connecting-ip'),
    country: cf.country ?? null,
    city: cf.city ?? null,
    region: cf.region ?? null,
    network: cf.asOrganization ?? null,
    asn: cf.asn ?? null,
    method: request.method,
    host: url.host,
    // The query string is left out: it can carry an email address (e.g. /verify-email?email=).
    path: url.pathname,
    status,
    likelyBot: userAgent === '' || BOT.test(userAgent),
    userAgent,
    referer: request.headers.get('referer'),
    language: request.headers.get('accept-language')?.split(',')[0] ?? null,
    protocol: cf.httpProtocol ?? null,
    tls: cf.tlsVersion ?? null,
    edge: cf.colo ?? null,
  };
}

async function save(db: D1Database, visit: Visit): Promise<void> {
  schemaReady ??= Promise.all(SCHEMA.map((sql) => db.prepare(sql).run())).catch((error) => {
    schemaReady = null;
    throw error;
  });
  await schemaReady;
  await db
    .prepare(
      `INSERT INTO visits (at, ip, country, city, region, network, asn, method, host, path, status, likely_bot,
                           user_agent, referer, language)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      visit.at, visit.ip, visit.country, visit.city, visit.region, visit.network, visit.asn, visit.method,
      visit.host, visit.path, visit.status, visit.likelyBot ? 1 : 0, visit.userAgent, visit.referer,
      visit.language,
    )
    .run();
  // Done on every visit so the 30 days promised on the privacy page hold; the index on "at" keeps it cheap.
  await db
    .prepare("DELETE FROM visits WHERE at < strftime('%Y-%m-%dT%H:%M:%fZ', 'now', ?)")
    .bind(`-${RETENTION_DAYS} days`)
    .run();
}

export const onRequest = async ({ request, env, next, waitUntil }: Context): Promise<Response> => {
  const response = await next();
  try {
    const visit = describe(request, response.status);
    console.log(JSON.stringify({ visit: true, ...visit }));
    if (env.VISITS) {
      // Saved after the page is sent, so visitors never wait for the database.
      waitUntil(save(env.VISITS, visit).catch((error) => console.error('visit not saved', String(error))));
    }
  } catch {
    // Logging must never break the page.
  }
  return response;
};
