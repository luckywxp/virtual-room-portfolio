/**
 * 扁平手绘风房间底图（纯装饰，不响应点击）
 * viewBox 与场景比例 10:7 对齐
 */
export function RoomBackdrop() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1000 700"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
        <linearGradient id="deskWood" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFEFD0" />
          <stop offset="50%" stopColor="#FFE4B5" />
          <stop offset="100%" stopColor="#FFD89A" />
        </linearGradient>
        <pattern
          id="wallDots"
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="4" cy="4" r="1.2" fill="#EC4899" opacity="0.07" />
        </pattern>
      </defs>

      {/* 墙 */}
      <rect x="0" y="0" width="1000" height="546" fill="#FFF5F7" />
      <rect x="0" y="0" width="1000" height="546" fill="url(#wallDots)" />

      {/* 墙裙线 — 手绘感轻微起伏 */}
      <path
        d="M0 528 Q120 524 250 528 T500 526 T750 529 T1000 527 L1000 546 L0 546 Z"
        fill="#FEEFF2"
        opacity="0.65"
      />
      <path
        d="M0 526 Q200 522 400 527 T800 525 T1000 528"
        fill="none"
        stroke="#4A4A4A"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.2"
      />

      {/* 挂画 */}
      <g transform="translate(620, 72)">
        <rect
          x="0"
          y="0"
          width="112"
          height="88"
          rx="6"
          fill="white"
          stroke="#4A4A4A"
          strokeWidth="2.5"
        />
        <circle cx="36" cy="38" r="16" fill="#EC4899" opacity="0.85" />
        <rect
          x="58"
          y="22"
          width="36"
          height="40"
          rx="4"
          fill="#FFF176"
          stroke="#4A4A4A"
          strokeWidth="1.8"
        />
        <path
          d="M14 72 L56 48 L98 72 Z"
          fill="#93C5FD"
          stroke="#4A4A4A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </g>

      {/* 小星星装饰 */}
      <path
        d="M520 48 L524 58 L534 58 L526 64 L530 76 L520 70 L510 76 L514 64 L506 58 L516 58 Z"
        fill="#FFF176"
        stroke="#4A4A4A"
        strokeWidth="1.4"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <path
        d="M720 120 L722 126 L728 126 L723 130 L725 138 L720 134 L715 138 L717 130 L712 126 L718 126 Z"
        fill="#F9A8D4"
        stroke="#4A4A4A"
        strokeWidth="1.2"
        opacity="0.85"
      />

      {/* 窗户 + 窗帘 */}
      <g transform="translate(80, 70)">
        <rect
          x="-12"
          y="-10"
          width="304"
          height="286"
          rx="18"
          fill="white"
          stroke="#4A4A4A"
          strokeWidth="3"
        />
        <rect
          x="0"
          y="0"
          width="280"
          height="266"
          rx="14"
          fill="url(#skyGrad)"
          stroke="#4A4A4A"
          strokeWidth="2"
        />
        <circle cx="220" cy="48" r="18" fill="#FFF176" stroke="#4A4A4A" strokeWidth="2" />
        <path
          d="M40 200 Q70 175 100 195 T160 188 T220 200"
          fill="none"
          stroke="white"
          strokeWidth="14"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M50 210 Q90 185 130 205 T210 195"
          fill="none"
          stroke="white"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.55"
        />
        <line
          x1="140"
          y1="8"
          x2="140"
          y2="258"
          stroke="white"
          strokeWidth="3"
          opacity="0.85"
        />
        <line
          x1="12"
          y1="130"
          x2="268"
          y2="130"
          stroke="white"
          strokeWidth="3"
          opacity="0.85"
        />
        <path
          d="M-6 0 Q-28 80 -10 200 L44 200 Q20 100 36 0 Z"
          fill="#FBCFE8"
          stroke="#4A4A4A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M286 0 Q308 80 290 200 L236 200 Q260 100 244 0 Z"
          fill="#FBCFE8"
          stroke="#4A4A4A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="0" y="258" width="280" height="10" rx="3" fill="#FEEFF2" stroke="#4A4A4A" strokeWidth="1.8" />
      </g>

      {/* 地面 */}
      <rect x="0" y="546" width="1000" height="154" fill="#FEEFF2" />
      <line
        x1="0"
        y1="546"
        x2="1000"
        y2="546"
        stroke="#EC4899"
        strokeWidth="2"
        opacity="0.12"
      />

      {/* 地毯 */}
      <ellipse
        cx="500"
        cy="628"
        rx="200"
        ry="42"
        fill="#FDF2F8"
        stroke="#4A4A4A"
        strokeWidth="2"
        opacity="0.9"
      />
      <ellipse
        cx="500"
        cy="628"
        rx="168"
        ry="30"
        fill="none"
        stroke="#EC4899"
        strokeWidth="1.5"
        strokeDasharray="6 10"
        opacity="0.35"
      />

      {/* 书桌 */}
      <g>
        <rect
          x="248"
          y="568"
          width="36"
          height="78"
          rx="4"
          fill="#F59E0B"
          stroke="#4A4A4A"
          strokeWidth="2.2"
        />
        <rect
          x="688"
          y="568"
          width="36"
          height="78"
          rx="4"
          fill="#F59E0B"
          stroke="#4A4A4A"
          strokeWidth="2.2"
        />
        <path
          d="M210 518 L790 528 L798 572 L202 562 Z"
          fill="url(#deskWood)"
          stroke="#4A4A4A"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M202 562 Q500 575 798 572"
          fill="none"
          stroke="#4A4A4A"
          strokeWidth="1.8"
          opacity="0.25"
        />
      </g>

      {/* 台灯 */}
      <g transform="translate(720, 472)">
        <rect x="34" y="48" width="10" height="38" rx="2" fill="#4A4A4A" />
        <path
          d="M20 48 L58 48 L52 18 L26 18 Z"
          fill="#FFF176"
          stroke="#4A4A4A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <ellipse cx="39" cy="52" rx="22" ry="8" fill="#FFF176" opacity="0.35" />
      </g>

      {/* 马克杯 */}
      <g transform="translate(420, 498)">
        <rect x="0" y="8" width="36" height="28" rx="6" fill="#EC4899" stroke="#4A4A4A" strokeWidth="2" />
        <path
          d="M36 16 Q48 16 48 28 Q48 38 36 38"
          fill="none"
          stroke="#4A4A4A"
          strokeWidth="2"
        />
        <ellipse cx="18" cy="8" rx="14" ry="5" fill="white" stroke="#4A4A4A" strokeWidth="1.8" />
      </g>

      {/* 键盘块 */}
      <rect
        x="320"
        y="538"
        width="140"
        height="22"
        rx="5"
        fill="#E5E7EB"
        stroke="#4A4A4A"
        strokeWidth="2"
      />
      <line x1="332" y1="545" x2="448" y2="545" stroke="#4A4A4A" strokeWidth="1.2" opacity="0.25" />
      <line x1="332" y1="552" x2="448" y2="552" stroke="#4A4A4A" strokeWidth="1.2" opacity="0.25" />

      {/* 绿植 */}
      <g transform="translate(72, 520)">
        <path
          d="M24 96 L8 132 H88 L72 96 Z"
          fill="#D97706"
          stroke="#4A4A4A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M48 96 Q28 48 12 72 Q36 40 48 20 Q60 40 84 72 Q68 48 48 96"
          fill="#86EFAC"
          stroke="#4A4A4A"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M48 96 Q40 56 52 32 Q56 64 48 96"
          fill="#4ADE80"
          opacity="0.5"
        />
      </g>

      {/* 书包旁地面阴影 */}
      <ellipse
        cx="200"
        cy="648"
        rx="56"
        ry="12"
        fill="#4A4A4A"
        opacity="0.06"
      />
      <ellipse
        cx="820"
        cy="652"
        rx="64"
        ry="14"
        fill="#4A4A4A"
        opacity="0.06"
      />
    </svg>
  );
}
