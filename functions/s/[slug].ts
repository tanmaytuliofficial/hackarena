import { renderEventHtmlWithOg, type OgEnv } from '../_lib/eventOg';

export async function onRequestGet(context: {
  request: Request;
  env: OgEnv;
  params: { slug?: string | string[] };
}) {
  const raw = Array.isArray(context.params.slug)
    ? context.params.slug.join('/')
    : context.params.slug || '';
  return renderEventHtmlWithOg(context.request, context.env || {}, raw);
}
