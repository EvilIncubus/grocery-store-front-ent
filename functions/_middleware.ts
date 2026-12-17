// Visitor log for Cloudflare Pages.
// Runs before every page request (static files are excluded in public/_routes.json) and writes one
// JSON line per visit to the Functions log. Watch it live in the Cloudflare dashboard:
// Workers & Pages > grocery-store > Deployments > (deployment) > Functions > Real-time logs.
// The lines are not stored by Cloudflare; IP addresses are personal data, so keep any copies short-lived.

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

interface Context {
  request: Request & { cf?: CfProperties };
  next: () => Promise<Response>;
}

const BOT = /bot|crawl|spider|slurp|curl|wget|python|go-http|java\/|okhttp|scan|headless|httpclient|axios|node-fetch/i;

export const onRequest = async ({ request, next }: Context): Promise<Response> => {
  const response = await next();
  try {
    const url = new URL(request.url);
    const cf = request.cf ?? {};
    const userAgent = request.headers.get('user-agent') ?? '';
    console.log(
      JSON.stringify({
        visit: true,
        ip: request.headers.get('cf-connecting-ip'),
        country: cf.country,
        city: cf.city,
        region: cf.region,
        network: cf.asOrganization,
        asn: cf.asn,
        method: request.method,
        host: url.host,
        // The query string is left out: it can carry an email address (e.g. /verify-email?email=).
        path: url.pathname,
        status: response.status,
        likelyBot: userAgent === '' || BOT.test(userAgent),
        userAgent,
        referer: request.headers.get('referer'),
        language: request.headers.get('accept-language')?.split(',')[0],
        protocol: cf.httpProtocol,
        tls: cf.tlsVersion,
        edge: cf.colo,
      }),
    );
  } catch {
    // Logging must never break the page.
  }
  return response;
};
