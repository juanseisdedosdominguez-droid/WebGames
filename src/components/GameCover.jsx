import {useState} from 'react';
import {Gamepad2} from 'lucide-react';

function SvgCover({svgKey, title}) {
  if (svgKey === 'pong') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full bg-[#11161D]"
        role="img"
        aria-label={`${title} geometric illustration`}
      >
        <rect width="400" height="300" fill="#11161D" />
        <line
          x1="200"
          y1="24"
          x2="200"
          y2="276"
          stroke="#26303D"
          strokeWidth="4"
          strokeDasharray="10 10"
        />
        <rect x="44" y="84" width="16" height="92" rx="4" fill="#E2E8F0" />
        <rect x="340" y="132" width="16" height="92" rx="4" fill="#D9481E" />
        <circle cx="246" cy="118" r="11" fill="#FFFFFF" />
        <line x1="210" y1="138" x2="232" y2="126" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (svgKey === 'memory') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full bg-[#192029]"
        role="img"
        aria-label={`${title} geometric illustration`}
      >
        <rect width="400" height="300" fill="#192029" />
        <rect x="64" y="42" width="76" height="96" rx="10" fill="#242E3B" stroke="#334155" strokeWidth="2" />
        <rect x="162" y="42" width="76" height="96" rx="10" fill="#122B24" stroke="#10B981" strokeWidth="2" />
        <rect x="260" y="42" width="76" height="96" rx="10" fill="#242E3B" stroke="#D9481E" strokeWidth="2" />
        <rect x="64" y="162" width="76" height="96" rx="10" fill="#122B24" stroke="#10B981" strokeWidth="2" />
        <rect x="162" y="162" width="76" height="96" rx="10" fill="#242E3B" stroke="#334155" strokeWidth="2" />
        <rect x="260" y="162" width="76" height="96" rx="10" fill="#242E3B" stroke="#334155" strokeWidth="2" />
        <circle cx="200" cy="90" r="16" fill="#34D399" />
        <circle cx="102" cy="210" r="16" fill="#34D399" />
        <polygon points="298,70 318,108 278,108" fill="#F97316" />
      </svg>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#192029] p-6 text-center">
      <Gamepad2 className="h-9 w-9 text-[#D9481E]" aria-hidden="true" />
      <span className="font-display text-base font-semibold text-white">{title}</span>
    </div>
  );
}

export function GameCover({game, className = ''}) {
  const [imgError, setImgError] = useState(false);

  if (game.thumbnail && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#192029] ${className}`}>
        <img
          src={game.thumbnail}
          alt={`${game.title} game artwork`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#192029] ${className}`}>
      <SvgCover svgKey={game.svgKey} title={game.title} />
    </div>
  );
}
