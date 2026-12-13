const NOT_FOUND_STATUS_NUMBER = 404;
const REDIRECT_STATUS_NUMBER = 302;
const WELL_KNOWN_PREFIX = '/.well-known/';

export function homeRedirect(requestUrl: string): Response {
  const target = new URL(requestUrl);
  target.hash = '';
  target.pathname = '/';
  return Response.redirect(target.href, REDIRECT_STATUS_NUMBER);
}

export function missingFileResponse(requestUrl: string): Response {
  if (new URL(requestUrl).pathname.startsWith(WELL_KNOWN_PREFIX)) {
    return new Response(null, { status: NOT_FOUND_STATUS_NUMBER });
  }
  return homeRedirect(requestUrl);
}

const worker = {
  fetch(request: Request): Response {
    return missingFileResponse(request.url);
  },
};

export default worker;
