import type { RadarEvent } from '@/types/radar';
import { parseDaysLeft } from '@/lib/eventSignals';

/** True when an event lists a free registration fee (excludes "not free"). */
export function isFreeEntry(event: RadarEvent): boolean {
  const fee = (event.registrationFee || '').trim().toLowerCase();
  return fee.includes('free') && !fee.includes('not free');
}

/**
 * True when an event has a real cash prize pool AND fewer than 500 builders
 * (and is not already closed) — useful for spotting high-odds hackathons.
 */
export function isHiddenGem(event: RadarEvent): boolean {
  if (!event.prizePoolInr || event.prizePoolInr <= 0) return false;
  if (!event.participantsCount || event.participantsCount <= 0) return false;
  if (event.participantsCount >= 500) return false;
  const days = parseDaysLeft(event.endDate, event.deadlineLabel);
  if (days !== null && days < 0) return false;
  return true;
}

/** Approximate INR prize pool per registered builder, rounded to nearest rupee. */
export function getPrizePerBuilder(event: RadarEvent): number | null {
  if (!event.prizePoolInr || event.prizePoolInr <= 0) return null;
  if (!event.participantsCount || event.participantsCount <= 0) return null;
  return Math.round(event.prizePoolInr / event.participantsCount);
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    } else {
      line = test;
    }
  }
  const consumed = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const remainder = words.slice(consumed).join(' ');
  if (remainder) {
    let last = remainder;
    while (ctx.measureText(last).width > maxWidth && last.length > 3) {
      last = last.slice(0, -1);
    }
    if (last !== remainder) last = `${last.trimEnd()}…`;
    lines.push(last);
  } else if (line) {
    lines.push(line);
  }
  return lines.slice(0, maxLines);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates a crisp 1080×1080 PNG share card for WhatsApp / Instagram Stories
 * entirely in the browser (no server calls or external assets).
 */
export async function shareOrDownloadEventCard(
  event: RadarEvent
): Promise<'shared' | 'downloaded' | 'failed'> {
  try {
    const size = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'failed';

    // Dark obsidian backdrop
    const bg = ctx.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, '#05070D');
    bg.addColorStop(0.55, '#0B1220');
    bg.addColorStop(1, '#050505');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Subtle radar rings on top-right
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.16)';
    ctx.lineWidth = 2;
    for (const radius of [160, 260, 360, 460]) {
      ctx.beginPath();
      ctx.arc(size - 120, 140, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Outer inner frame
    drawRoundedRect(ctx, 48, 48, size - 96, size - 96, 44);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Top badge row
    ctx.font = '700 28px Inter, system-ui, sans-serif';
    const badgeLabel = `${event.platform.toUpperCase()}  •  ${event.category.toUpperCase()}`;
    const badgeWidth = Math.min(ctx.measureText(badgeLabel).width + 56, size - 220);
    drawRoundedRect(ctx, 96, 108, badgeWidth, 58, 29);
    ctx.fillStyle = 'rgba(37, 99, 235, 0.25)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#93C5FD';
    ctx.fillText(badgeLabel, 124, 147);

    // Event title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 68px "Bricolage Grotesque", Inter, system-ui, sans-serif';
    const titleLines = wrapLines(ctx, event.title, size - 192, 3);
    let y = 278;
    for (const line of titleLines) {
      ctx.fillText(line, 96, y);
      y += 82;
    }

    // Organizer
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '500 32px Inter, system-ui, sans-serif';
    ctx.fillText(
      wrapLines(ctx, `by ${event.organizer || 'Organizer'}`, size - 192, 1)[0] || '',
      96,
      y + 18
    );

    // 2×2 Stat tiles
    const days = parseDaysLeft(event.endDate, event.deadlineLabel);
    const deadlineText =
      days === null
        ? event.deadlineLabel || 'Open'
        : days < 0
          ? 'Closed'
          : days === 0
            ? 'Closing today'
            : `${days} days left`;

    const stats: Array<{ label: string; value: string; accent: string }> = [
      {
        label: 'PRIZE POOL',
        value: event.prizePool || 'Not listed',
        accent: '#FBBF24',
      },
      {
        label: 'DEADLINE',
        value: deadlineText,
        accent: days !== null && days >= 0 && days < 14 ? '#FF6B35' : '#34D399',
      },
      {
        label: 'MODE & CITY',
        value: event.city || event.location || event.mode,
        accent: '#60A5FA',
      },
      {
        label: 'ENTRY',
        value: event.registrationFee && event.registrationFee !== 'Not listed' ? event.registrationFee : 'Check link',
        accent: '#E4E4E7',
      },
    ];

    const tileW = (size - 192 - 28) / 2;
    const tileH = 148;
    const gridTop = 580;

    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx = 96 + col * (tileW + 28);
      const ty = gridTop + row * (tileH + 28);

      drawRoundedRect(ctx, tx, ty, tileW, tileH, 24);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#94A3B8';
      ctx.font = '600 22px Inter, system-ui, sans-serif';
      ctx.fillText(st.label, tx + 28, ty + 48);

      ctx.fillStyle = st.accent;
      ctx.font = '700 36px Inter, system-ui, sans-serif';
      const valLine = wrapLines(ctx, st.value, tileW - 56, 1)[0] || st.value;
      ctx.fillText(valLine, tx + 28, ty + 104);
    });

    // Bottom branding strip
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.moveTo(96, size - 134);
    ctx.lineTo(size - 96, size - 134);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 34px "Bricolage Grotesque", Inter, system-ui, sans-serif';
    ctx.fillText('HackRadar', 96, size - 82);

    ctx.fillStyle = '#60A5FA';
    ctx.font = '600 26px Inter, system-ui, sans-serif';
    const domain = 'hackradar.scalyth.tech';
    const dw = ctx.measureText(domain).width;
    ctx.fillText(domain, size - 96 - dw, size - 82);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) return 'failed';

    const filename = `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'hackradar'}-card.png`;
    const file = new File([blob], filename, { type: 'image/png' });

    if (
      typeof navigator !== 'undefined' &&
      'canShare' in navigator &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: event.title,
        text: `${event.title} — ${deadlineText} on HackRadar`,
        files: [file],
      });
      return 'shared';
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}
