import { getAggregatedRadarFeed, RADAR_TTL_SECONDS } from '../../shared/radarAggregator';

export async function onRequestGet(context: { request: Request }) {
  const url = new URL(context.request.url);
  const forceRefresh = url.searchParams.get('refresh') === '1';

  const data = await getAggregatedRadarFeed(forceRefresh);

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': forceRefresh
        ? 'no-store'
        : `public, max-age=${RADAR_TTL_SECONDS}, s-maxage=${RADAR_TTL_SECONDS}`,
      'Access-Control-Allow-Origin': '*',
    },
  });
}
