interface DizzyStarsProps {
  visible?: boolean;
  variant?: 'rail' | 'card' | 'toy';
  boosted?: boolean;
}

function ArchitecturalSpark({
  size = 18,
  kind = 'four',
}: {
  size?: number;
  kind?: 'four' | 'cross' | 'dot';
}) {
  const stroke = '#111111';
  const accentFill = '#DFC99B';

  if (kind === 'dot') {
    return (
      <svg
        width={Math.round(size * 0.55)}
        height={Math.round(size * 0.55)}
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="2.2" fill={accentFill} stroke={stroke} strokeWidth="0.9" />
      </svg>
    );
  }

  if (kind === 'cross') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 2V22M2 12H22"
          stroke={stroke}
          strokeWidth="0.9"
          strokeLinecap="square"
          opacity="0.72"
        />
        <circle cx="12" cy="12" r="2.1" fill={accentFill} stroke={stroke} strokeWidth="0.9" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 2.5C14.7 10.2 17.8 13.3 25.5 14C17.8 14.7 14.7 17.8 14 25.5C13.3 17.8 10.2 14.7 2.5 14C10.2 13.3 13.3 10.2 14 2.5Z"
        fill={accentFill}
        stroke={stroke}
        strokeWidth="1"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function DizzyStars({
  visible = true,
  variant = 'rail',
  boosted = false,
}: DizzyStarsProps) {
  if (!visible) return null;

  const layout = {
    rail: {
      positionClass: 'top-[7%] left-1/2 -translate-x-1/2 -translate-y-1/2',
      ringSize: 'w-[186px] h-[186px]',
      starBase: 17,
      tilt: 'perspective(540px) rotateX(70deg) rotateZ(-9deg)',
    },
    card: {
      positionClass: 'top-[17%] left-1/2 -translate-x-1/2 -translate-y-1/2',
      ringSize: 'w-[184px] h-[184px]',
      starBase: 16,
      tilt: 'perspective(540px) rotateX(70deg) rotateZ(-9deg)',
    },
    toy: {
      positionClass: 'top-[15%] left-1/2 -translate-x-1/2 -translate-y-1/2',
      ringSize: 'w-[240px] h-[240px]',
      starBase: 20,
      tilt: 'perspective(560px) rotateX(70deg) rotateZ(-9deg)',
    },
  }[variant];

  return (
    <div
      className={`pointer-events-none absolute z-30 flex items-center justify-center ${layout.positionClass}`}
      aria-hidden="true"
    >
      <div
        className="relative flex items-center justify-center"
        style={{
          transform: layout.tilt,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          className={`pb-orbit-ring relative ${layout.ringSize}`}
          style={boosted ? { animationDuration: '2.8s' } : undefined}
        >
          <div
            className="pb-orbit-star absolute -top-2.5 left-[46%]"
            style={{ transform: 'rotateX(-70deg)' }}
          >
            <ArchitecturalSpark size={layout.starBase + 3} kind="four" />
          </div>
          <div
            className="pb-orbit-star absolute top-[32%] -right-2"
            style={{ transform: 'rotateX(-70deg)' }}
          >
            <ArchitecturalSpark size={layout.starBase} kind="cross" />
          </div>
          <div
            className="pb-orbit-star absolute -bottom-2 left-[38%]"
            style={{ transform: 'rotateX(-70deg)' }}
          >
            <ArchitecturalSpark size={layout.starBase + 1} kind="dot" />
          </div>
          <div
            className="pb-orbit-star absolute top-[30%] -left-2"
            style={{ transform: 'rotateX(-70deg)' }}
          >
            <ArchitecturalSpark size={layout.starBase - 1} kind="four" />
          </div>
        </div>
      </div>
    </div>
  );
}
