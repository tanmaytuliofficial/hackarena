import { renderEventHtmlWithOg, type OgEnv } from '../_lib/eventOg';

export async function onRequestGet(context: {
  request: Request;
  env: OgEnv;
  params: { id?: string | string[] };
}) {
  const raw = Array.isArray(context.params.id)
    ? context.params.id.join('/')
    : context.params.id || '';
  return renderEventHtmlWithOg(context.request, context.env || {}, raw);
}
