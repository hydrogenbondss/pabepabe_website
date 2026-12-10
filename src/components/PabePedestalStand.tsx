import { useEffect, useState } from 'react';
import { STACKED_AMBIGRAM_LOGO } from '../data/catalog';
import { getBakedPedestalSprites, PedestalBakedSprites } from '../utils/pedestalBaker';

interface PabePedestalStandProps {
  /** Horizontal strap attachment apex in % [0..100] */
  hangXPercent: number;
  /** Width of saddle tailored tightly inside bag handle arch */
  saddleWidthPx?: number;
  /** Vertical offset so saddle top lip nestles directly under the inner arch of the strap */
  saddleTopOffsetPx?: number;
  /** Whether this stand is currently hovered/active */
  isFocused: boolean;
  /** Unique ID per item */
  standId: string;
}

/**
 * Photorealistic PabePabe® Showroom Pedestal:
 * Tightly framed PBR brushed stainless steel saddle, crisp extruded square column +
 * telescopic collar with thumbscrew, and grounded sea-green tempered frosted glass plinth.
 */
export function PabePedestalStand({
  hangXPercent,
  saddleWidthPx = 42,
  saddleTopOffsetPx = 3,
  isFocused,
  standId,
}: PabePedestalStandProps) {
  const [sprites, setSprites] = useState<PedestalBakedSprites | null>(null);

  useEffect(() => {
    let active = true;
    getBakedPedestalSprites().then((res) => {
      if (active && res) setSprites(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const safeId = standId.replace(/[^a-zA-Z0-9_-]/g, '');
  const saddleH = Math.round(saddleWidthPx * (260 / 440));

  return (
    <div
      aria-hidden="true"
      data-pedestal-id={safeId}
      className="pointer-events-none absolute inset-0 overflow-visible select-none"
    >
      {/* Stand Axis Aligned Precisely to Bag Handle Apex */}
      <div
        className="absolute bottom-0 flex flex-col items-center"
        style={{
          top: `${saddleTopOffsetPx}px`,
          left: `${hangXPercent}%`,
          width: '176px',
          transform: 'translateX(-50%)',
        }}
      >
        {/* PART 1: Brushed Stainless Saddle + Soft Leather Contact Shade */}
        <div
          className="relative z-10 shrink-0 -mb-[8px]"
          style={{ width: `${saddleWidthPx}px`, height: `${saddleH}px` }}
        >
          {/* Realistic strap-underside ambient occlusion crescent along top curve of saddle */}
          <div
            className="pointer-events-none absolute -top-[1px] left-1/2 -translate-x-1/2 w-[82%] h-[5px] rounded-full blur-[1.5px] z-20"
            style={{
              background: 'rgba(6, 10, 22, 0.65)',
            }}
          />
          {/* Soft brushed-steel front flange rim gleam */}
          <div
            className="pointer-events-none absolute bottom-[2px] left-1/2 -translate-x-1/2 w-[92%] h-[1.5px] rounded-full z-20"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.75) 50%, transparent 100%)',
            }}
          />
          {sprites?.saddleUrl ? (
            <img
              src={sprites.saddleUrl}
              alt=""
              draggable={false}
              className="w-full h-full object-contain"
              style={{
                filter: isFocused
                  ? 'drop-shadow(0 6px 12px rgba(7,15,36,0.38))'
                  : 'drop-shadow(0 4px 8px rgba(7,15,36,0.24))',
              }}
            />
          ) : (
            <div
              className="w-full h-full rounded-t-full border border-[#64748B]/70"
              style={{
                background:
                  'linear-gradient(180deg, #CFD5DC 0%, #98A1AC 70%, #647080 100%)',
              }}
            />
          )}
        </div>

        {/* PART 2: Square Extruded Brushed Stainless Shaft + Telescopic Collar */}
        <div className="relative flex-1 flex flex-col items-center -mb-[30px] z-10">
          {sprites?.shaftUrl ? (
            <img
              src={sprites.shaftUrl}
              alt=""
              draggable={false}
              className="w-[7px] h-[48%] object-fill"
              style={{ filter: 'drop-shadow(1px 0 3px rgba(6,12,28,0.22))' }}
            />
          ) : (
            <div
              className="w-[4.5px] h-[48%]"
              style={{
                background:
                  'linear-gradient(90deg, #98A4B3 0%, #FFFFFF 36%, #5B6675 64%, #D2DAE4 86%, #455060 100%)',
              }}
            />
          )}

          {/* Machined Steel Sleeve Collar + Right-Side Knurled Thumbscrew */}
          <div className="relative -my-[4px] flex items-center justify-center">
            {sprites?.collarUrl ? (
              <img
                src={sprites.collarUrl}
                alt=""
                draggable={false}
                className="w-[17px] h-[17px] object-contain -mr-[4px]"
              />
            ) : (
              <div className="w-[7px] h-[14px] bg-[#788492] border border-[#475569]" />
            )}
          </div>

          {sprites?.shaftUrl ? (
            <img
              src={sprites.shaftUrl}
              alt=""
              draggable={false}
              className="w-[9.5px] flex-1 object-fill"
              style={{ filter: 'drop-shadow(1px 0 4px rgba(6,12,28,0.26))' }}
            />
          ) : (
            <div
              className="w-[6px] flex-1"
              style={{
                background:
                  'linear-gradient(90deg, #7C8796 0%, #F8FAFC 34%, #475363 70%, #C6D0DC 100%)',
              }}
            />
          )}
        </div>

        {/* PART 3: Grounded Sea-Green Frosted Tempered Glass Base + Plinth Floor Shadow */}
        <div className="relative shrink-0 w-[166px] h-[74px] flex items-end justify-center z-10">
          <div
            className="pointer-events-none absolute -bottom-[4px] left-1/2 -translate-x-1/2 w-[144px] h-[14px] rounded-full blur-[5px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(14,24,44,0.28) 0%, rgba(14,24,44,0.10) 58%, transparent 100%)',
            }}
          />
          {sprites?.baseUrl ? (
            <img
              src={sprites.baseUrl}
              alt=""
              draggable={false}
              className="relative z-10 w-[166px] h-[74px] object-contain"
              style={{
                filter: isFocused
                  ? 'drop-shadow(0 8px 12px rgba(14,24,44,0.22))'
                  : 'drop-shadow(0 5px 8px rgba(14,24,44,0.14))',
              }}
            />
          ) : (
            <div
              className="relative z-10 w-[144px] h-[42px] border border-[#8EB8B4] flex items-center justify-center"
              style={{
                background:
                  'linear-gradient(180deg, rgba(190,224,220,0.52) 0%, rgba(152,202,196,0.42) 100%)',
              }}
            >
              <img
                src={STACKED_AMBIGRAM_LOGO}
                alt=""
                className="h-[16px] w-auto brightness-0 invert opacity-90"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
