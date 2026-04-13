import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { BriefcaseBusiness, Cat, Laptop, UserRound } from "lucide-react";
import type { SiteContent } from "../types/content";
import type { ModalKey } from "./Modals";

type Props = {
  content: SiteContent;
  onOpenModal: (key: Exclude<ModalKey, null>) => void;
};

const ASSETS = {
  bg: "/assets/bg.png",
  girl: "/assets/girl.png",
  computer: "/assets/computer.png",
  bag: "/assets/bag.png",
} as const;

const CAT_IMAGE_CANDIDATES = [
  "/assets/cat.png",
  "/assets/cat.webp",
  "/assets/cat.jpg",
  "/assets/cat.jpeg",
] as const;

const CAT_MEOW_AUDIO_CANDIDATES = ["/assets/cat-meow.mp3", "/assets/meow.mp3"] as const;
const COMPUTER_AUDIO_CANDIDATES = ["/assets/computer.mp3", "/assets/computer.wav", "/assets/computer.ogg"] as const;
const BAG_AUDIO_CANDIDATES = ["/assets/bag.mp3", "/assets/bag.wav", "/assets/bag.ogg"] as const;
const BGM_CANDIDATES = [
  "/assets/music.mp3",
  "/assets/music.wav",
  "/assets/music.ogg",
  "/music.mp3",
  "/music.wav",
  "/music.ogg",
] as const;

type Hotspot = "works" | "experience" | "resume";

const hotspotMeta: Record<Hotspot, { title: string; icon: ReactNode }> = {
  works: {
    title: "个人作品展示",
    icon: <Laptop className="h-3.5 w-3.5" strokeWidth={2} />,
  },
  experience: {
    title: "校园 / 实践经历",
    icon: <BriefcaseBusiness className="h-3.5 w-3.5" strokeWidth={2} />,
  },
  resume: {
    title: "哇，了解我吧！",
    icon: <UserRound className="h-3.5 w-3.5" strokeWidth={2} />,
  },
};

function HoverTag({ type }: { type: Hotspot }) {
  return (
    <span className="pointer-events-none absolute -top-10 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-room-ink opacity-0 shadow-md ring-1 ring-room-accent/30 transition duration-200 group-hover:-translate-y-1 group-hover:opacity-100">
      {hotspotMeta[type].icon}
      {hotspotMeta[type].title}
    </span>
  );
}

export function RoomScene({ content, onOpenModal }: Props) {
  const [bubble, setBubble] = useState<string | null>(null);
  const [catImgIndex, setCatImgIndex] = useState(0);
  const [catAudioIndex, setCatAudioIndex] = useState(0);
  const [computerAudioIndex] = useState(0);
  const [bagAudioIndex] = useState(0);
  const [catShakeSeed, setCatShakeSeed] = useState(0);
  const [bgmIndex, setBgmIndex] = useState(0);
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [bgmNeedsManualStart, setBgmNeedsManualStart] = useState(false);
  const bubbleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const catAudioRef = useRef<HTMLAudioElement | null>(null);
  const computerAudioRef = useRef<HTMLAudioElement | null>(null);
  const bagAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmRef = useRef<HTMLAudioElement | null>(null);

  const showBubble = useCallback((text: string) => {
    if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
    setBubble(text);
    bubbleTimer.current = setTimeout(() => setBubble(null), 3200);
  }, []);

  const playCatMeow = useCallback(() => {
    if (!catAudioRef.current) {
      catAudioRef.current = new Audio(CAT_MEOW_AUDIO_CANDIDATES[catAudioIndex]);
    }

    const audio = catAudioRef.current;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // ignore autoplay-related transient rejections
    });
  }, [catAudioIndex]);

  const playComputerSfx = useCallback(() => {
    if (!computerAudioRef.current) {
      computerAudioRef.current = new Audio(COMPUTER_AUDIO_CANDIDATES[computerAudioIndex]);
    }

    const audio = computerAudioRef.current;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // ignore autoplay-related transient rejections
    });
  }, [computerAudioIndex]);

  const playBagSfx = useCallback(() => {
    if (!bagAudioRef.current) {
      bagAudioRef.current = new Audio(BAG_AUDIO_CANDIDATES[bagAudioIndex]);
    }

    const audio = bagAudioRef.current;
    audio.currentTime = 0;
    void audio.play().catch(() => {
      // ignore autoplay-related transient rejections
    });
  }, [bagAudioIndex]);

  const tryStartBgm = useCallback(async () => {
    if (!bgmEnabled || !bgmRef.current) return;

    try {
      bgmRef.current.currentTime = 0;
      await bgmRef.current.play();
      setBgmNeedsManualStart(false);
    } catch {
      setBgmNeedsManualStart(true);
    }
  }, [bgmEnabled]);

  const toggleBgm = useCallback(() => {
    if (!bgmRef.current) return;

    if (bgmEnabled) {
      bgmRef.current.pause();
      setBgmEnabled(false);
      setBgmNeedsManualStart(false);
      return;
    }

    setBgmEnabled(true);
    void bgmRef.current
      .play()
      .then(() => setBgmNeedsManualStart(false))
      .catch(() => setBgmNeedsManualStart(true));
  }, [bgmEnabled]);

  useEffect(() => {
    if (!bgmEnabled) return;
    void tryStartBgm();
  }, [bgmEnabled, bgmIndex, tryStartBgm]);

  const open = useCallback(
    (key: Exclude<ModalKey, null>, line: string) => {
      showBubble(line);
      onOpenModal(key);
    },
    [onOpenModal, showBubble],
  );

  return (
    <div className="relative mx-auto aspect-[10/7] w-full max-w-5xl overflow-hidden rounded-[2rem] bg-room-bg shadow-[0_22px_60px_-15px_rgba(139,94,60,0.4)] ring-[1.5px] ring-room-accent/30">
      <img
        src={ASSETS.bg}
        alt="欧式田园风房间背景"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
      />

      <button
        type="button"
        onClick={toggleBgm}
        className="absolute right-4 top-4 z-30 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-room-ink shadow-sm ring-1 ring-room-accent/25 transition hover:bg-white"
        aria-label={bgmEnabled ? "关闭背景音乐" : "开启背景音乐"}
      >
        {bgmEnabled ? "音乐：开" : "音乐：关"}
      </button>

      {bgmNeedsManualStart ? (
        <button
          type="button"
          onClick={() => {
            if (!bgmRef.current) return;
            void bgmRef.current
              .play()
              .then(() => {
                setBgmEnabled(true);
                setBgmNeedsManualStart(false);
              })
              .catch(() => setBgmNeedsManualStart(true));
          }}
          className="absolute left-1/2 top-4 z-30 -translate-x-1/2 rounded-full bg-room-ink px-4 py-2 text-xs font-semibold text-white shadow-sm"
        >
          点击开启背景音乐
        </button>
      ) : null}

      <button
        type="button"
        className="group absolute bottom-[32%] left-[10%] z-10 w-[30%] origin-bottom transition duration-300 ease-out hover:-translate-y-2 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-room-accent"
        onMouseEnter={playComputerSfx}
        onFocus={playComputerSfx}
        onClick={() => open("works", content.bubbles.pc)}
        aria-label="打开个人作品预览"
      >
        <HoverTag type="works" />
        <img
          src={ASSETS.computer}
          alt="电脑"
          draggable={false}
          className="h-auto w-full object-contain drop-shadow-lg transition duration-300 group-hover:brightness-110 group-hover:drop-shadow-[0_0_20px_rgba(212,163,115,0.65)]"
        />
      </button>

      <button
        type="button"
        className="group absolute bottom-[5%] left-[28%] z-10 w-[35%] origin-bottom transition duration-300 ease-out hover:-translate-y-1.5 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-room-accent"
        onMouseEnter={playBagSfx}
        onFocus={playBagSfx}
        onClick={() => open("experience", content.bubbles.backpack)}
        aria-label="打开校园与实践经历"
      >
        <HoverTag type="experience" />
        <img
          src={ASSETS.bag}
          alt="书包"
          draggable={false}
          className="h-auto w-full object-contain drop-shadow-md transition duration-300 group-hover:brightness-110 group-hover:drop-shadow-[0_0_18px_rgba(139,94,60,0.45)]"
        />
      </button>

      <button
        type="button"
        className="group absolute bottom-[-15%] left-[57%] z-[5] w-[100%] -translate-x-1/2 transition duration-300 ease-out hover:-translate-y-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-room-highlight"
        onClick={() => open("resume", content.bubbles.memo)}
        aria-label="打开个人简介与简历"
      >
        <HoverTag type="resume" />
        <div className="relative flex shrink-0 flex-col items-center transition duration-300 group-hover:scale-[1.08] group-hover:brightness-110 group-hover:drop-shadow-[0_0_20px_rgba(236,72,153,0.45)]">
          {bubble ? (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-[60] flex justify-center">
              <div className="pointer-events-none absolute left-1/2 top-0 z-[60] w-max max-w-[min(260px,78vw)] -translate-x-1/2 -translate-y-[110%] animate-in fade-in zoom-in-95 duration-200">
                <div className="rounded-[1.35rem] bg-white px-4 py-2.5 text-center text-sm font-semibold leading-snug text-room-ink shadow-md ring-[1.5px] ring-room-accent/30">
                  {bubble}
                </div>
                <div className="mx-auto h-0 w-0 border-x-[10px] border-t-[10px] border-x-transparent border-t-white" />
              </div>
            </div>
          ) : null}
          <img
            src={ASSETS.girl}
            alt=""
            className="h-auto w-full max-w-none select-none drop-shadow-md"
            draggable={false}
          />
        </div>
      </button>

      <button
        type="button"
        className="group absolute bottom-[9%] right-[10%] z-[9] w-[15%] transition duration-300 ease-out hover:-translate-y-1 hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-room-accent"
        onMouseEnter={() => {
          playCatMeow();
          setCatShakeSeed((prev) => prev + 1);
        }}
        aria-label="鼠标触碰小猫会喵叫"
      >
        <span className="pointer-events-none absolute -top-9 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-room-ink opacity-0 shadow-md ring-1 ring-room-accent/30 transition duration-200 group-hover:-translate-y-1 group-hover:opacity-100">
          <Cat className="h-3.5 w-3.5" strokeWidth={2} />
          喵~
        </span>

        <img
          key={`cat-${catShakeSeed}`}
          src={CAT_IMAGE_CANDIDATES[catImgIndex]}
          alt="小猫"
          draggable={false}
          onError={() => {
            if (catImgIndex < CAT_IMAGE_CANDIDATES.length - 1) {
              setCatImgIndex((prev) => prev + 1);
            }
          }}
          className={`h-auto w-full object-contain drop-shadow-md transition duration-300 group-hover:brightness-110 group-hover:drop-shadow-[0_0_18px_rgba(236,72,153,0.35)] ${catShakeSeed > 0 ? "animate-cat-nudge" : ""}`}
        />
      </button>

      <audio
        ref={bgmRef}
        src={BGM_CANDIDATES[bgmIndex]}
        loop
        preload="auto"
        onError={() => {
          if (bgmIndex < BGM_CANDIDATES.length - 1) {
            setBgmIndex((prev) => prev + 1);
          }
        }}
        className="hidden"
        aria-hidden="true"
      />

      <audio
        src={CAT_MEOW_AUDIO_CANDIDATES[catAudioIndex]}
        onError={() => {
          if (catAudioIndex < CAT_MEOW_AUDIO_CANDIDATES.length - 1) {
            setCatAudioIndex((prev) => prev + 1);
            catAudioRef.current = null;
          }
        }}
        className="hidden"
        aria-hidden="true"
      />

    </div>
  );
}
