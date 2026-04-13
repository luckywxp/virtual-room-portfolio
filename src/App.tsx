import { useEffect, useState } from "react";
import contentData from "./data/content.json";
import type { SiteContent } from "./types/content";
import type { ModalKey } from "./components/Modals";
import { RoomScene } from "./components/RoomScene";
import { fetchPublishedContent } from "./lib/contentStore";
import { PublicModals } from "./components/PublicModals";

const DEFAULT_CONTENT = contentData as SiteContent;

export default function App() {
  const [modal, setModal] = useState<ModalKey>(null);
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const remote = await fetchPublishedContent();
        if (mounted && remote) setContent(remote);
      } catch (error) {
        console.warn("Failed to load published content", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="flex min-h-full flex-col bg-room-bg">
      <header className="mx-auto w-full max-w-5xl px-4 pb-2 pt-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-room-accent">
          欢迎来到wxp的数字小屋，不断学习和探索中，希望小屋能越来越大
        </p>
        <h1 className="mt-2 text-center text-3xl font-bold text-room-ink md:text-4xl">{content.profile.name}</h1>
        <p className="mx-auto mt-3 max-w-2xl rounded-2xl bg-white/70 px-4 py-3 text-sm leading-relaxed text-room-ink/80 shadow-sm ring-1 ring-room-accent/15 backdrop-blur-sm">
          你好呀，很高兴认识你，这是我使用gemini和MJ生图，并用cursor制作的小网页，点击不同的物品，一起来了解这个女孩吧！
        </p>

        {loading ? <p className="mt-2 text-xs text-room-ink/60">正在加载已发布内容...</p> : null}
      </header>

      <main className="flex flex-1 flex-col justify-center px-4 pb-12 pt-4">
        <RoomScene
          content={content}
          onOpenModal={(key) => {
            setModal(key);
          }}
        />
      </main>

      <PublicModals active={modal} onClose={() => setModal(null)} content={content} />
    </div>
  );
}
