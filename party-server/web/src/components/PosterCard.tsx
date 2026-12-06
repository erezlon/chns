import type { PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { getTitle, tmdbImage, type MediaItem } from '@/lib/tmdb';
import { cn } from '@/lib/utils';

interface PosterCardProps {
  item: MediaItem;
  className?: string;
}

const MAX_TILT_DEG = 12;

/** Lean the card toward the pointer and move the glossy highlight with it. */
const onTiltMove = (e: PointerEvent<HTMLAnchorElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const nx = (e.clientX - r.left) / r.width - 0.5;
  const ny = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty('--ry', `${nx * 2 * MAX_TILT_DEG}deg`);
  el.style.setProperty('--rx', `${-ny * 2 * MAX_TILT_DEG}deg`);
  el.style.setProperty('--sx', `${(nx + 0.5) * 100}%`);
  el.style.setProperty('--sy', `${(ny + 0.5) * 100}%`);
  el.style.setProperty('--lift', '1');
};

const onTiltLeave = (e: PointerEvent<HTMLAnchorElement>) => {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
  el.style.setProperty('--lift', '0');
};

export const PosterCard = ({ item, className }: PosterCardProps) => {
  const poster = tmdbImage(item.poster_path, 'w300');
  const type = item.media_type === 'tv' ? 'tv' : 'movie';
  return (
    <Link
      to={`/title/${type}/${item.id}`}
      onPointerMove={onTiltMove}
      onPointerLeave={onTiltLeave}
      onPointerCancel={onTiltLeave}
      onPointerUp={onTiltLeave}
      onFocus={(e) => e.currentTarget.style.setProperty('--lift', '1')}
      onBlur={(e) => e.currentTarget.style.setProperty('--lift', '0')}
      className={cn(
        'tilt-3d relative block w-[120px] shrink-0 overflow-hidden rounded-xl border-2 border-white bg-muted sm:w-[150px]',
        className,
      )}
    >
      {poster ? (
        <img
          src={poster}
          alt={getTitle(item)}
          className="aspect-[2/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[2/3] items-center justify-center px-2 text-center text-xs text-muted-foreground">
          {getTitle(item)}
        </div>
      )}
      <span className="tilt-shine pointer-events-none absolute inset-0" aria-hidden />
    </Link>
  );
};
