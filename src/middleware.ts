import { defineMiddleware } from 'astro:middleware';

const HTML_CONTENT_TYPE = 'text/html';
const MODULE_SCRIPT_START = '<script type="module" src=';
const PATIENT_MODULE_SCRIPT_START = '<script type="module" fetchpriority="low" src=';
export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (response.headers.get('content-type')?.startsWith(HTML_CONTENT_TYPE) !== true) {
    return response;
  }
  const html = await response.text();
  return new Response(html.replaceAll(MODULE_SCRIPT_START, PATIENT_MODULE_SCRIPT_START), response);
});
