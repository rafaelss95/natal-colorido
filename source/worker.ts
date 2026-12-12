const REDIRECT_STATUS_NUMBER = 302;

export function homeRedirect(requestUrl: string): Response {
  const target = new URL(requestUrl);
  target.hash = '';
  target.pathname = '/';
  return Response.redirect(target.href, REDIRECT_STATUS_NUMBER);
}

const worker = {
  fetch(request: Request): Response {
    return homeRedirect(request.url);
  },
};

export default worker;
