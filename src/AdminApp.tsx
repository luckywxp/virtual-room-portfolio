import { useCallback, useEffect, useMemo, useState } from "react";
import contentData from "./data/content.json";
import type { SiteContent } from "./types/content";
import { Modals, type ModalKey } from "./components/Modals";
import { PublicModals } from "./components/PublicModals";
import { RoomScene } from "./components/RoomScene";
import { fetchPublishedContent, savePublishedContent } from "./lib/contentStore";
import { supabase } from "./lib/supabase";

const DEFAULT_CONTENT = contentData as SiteContent;

type SaveState = "idle" | "saving" | "saved" | "error";

export default function AdminApp() {
  const [modal, setModal] = useState<ModalKey>(null);
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);

  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL ?? "";
  const isAdmin = useMemo(
    () => !!userEmail && !!adminEmail && userEmail.toLowerCase() === adminEmail.toLowerCase(),
    [adminEmail, userEmail],
  );

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const remote = await fetchPublishedContent();
        if (mounted && remote) setContent(remote);
      } catch (error) {
        console.warn("Failed to load content", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    if (supabase) {
      supabase.auth.getUser().then(({ data }) => {
        if (!mounted) return;
        setUserEmail(data.user?.email ?? null);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUserEmail(session?.user?.email ?? null);
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      mounted = false;
    };
  }, []);

  const sendMagicLink = useCallback(async () => {
    if (!supabase) {
      setAuthMsg("Supabase 未配置，无法登录");
      return;
    }

    const trimmed = email.trim();
    if (!trimmed) {
      setAuthMsg("请先输入邮箱");
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: `${window.location.origin}/admin`,
      },
    });

    setAuthMsg(error ? `发送失败：${error.message}` : "登录链接已发送，请去邮箱点击确认");
  }, [email]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthMsg("已退出登录");
  }, []);

  const handleSave = useCallback(async () => {
    if (!isAdmin) return;
    setSaveState("saving");
    setSaveError(null);
    try {
      await savePublishedContent(content);
      setSaveState("saved");
      window.setTimeout(() => setSaveState("idle"), 2200);
    } catch (error) {
      setSaveState("error");
      setSaveError(error instanceof Error ? error.message : "保存失败");
    }
  }, [content, isAdmin]);

  return (
    <div className="flex min-h-full flex-col bg-room-bg">
      <header className="mx-auto w-full max-w-5xl px-4 pb-2 pt-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-room-accent">Admin 编辑台</p>
        <h1 className="mt-2 text-3xl font-bold text-room-ink md:text-4xl">仅管理员可编辑</h1>

        <div className="mx-auto mt-4 flex max-w-2xl flex-col gap-2 rounded-2xl border border-room-accent/20 bg-white/70 p-3 text-left backdrop-blur sm:flex-row sm:items-center">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="输入管理员邮箱，发送登录链接"
            className="flex-1 rounded-xl border border-room-accent/25 bg-white/90 px-3 py-2 text-sm text-room-ink outline-none focus:border-room-accent"
          />
          <button
            type="button"
            onClick={sendMagicLink}
            className="rounded-xl bg-room-ink px-4 py-2 text-sm font-semibold text-white"
          >
            邮箱登录
          </button>
          <button
            type="button"
            onClick={signOut}
            className="rounded-xl border border-room-accent/30 bg-white px-4 py-2 text-sm font-semibold text-room-ink"
          >
            退出
          </button>
        </div>

        {authMsg ? <p className="mt-2 text-xs text-room-ink/70">{authMsg}</p> : null}
        <p className="mt-2 text-xs text-room-ink/70">
          当前登录：{userEmail ?? "未登录"} {isAdmin ? "（管理员）" : ""}
        </p>

        <div className="mx-auto mt-3 flex max-w-2xl justify-end gap-2">
          <button
            type="button"
            disabled={!isAdmin || saveState === "saving"}
            onClick={handleSave}
            className="rounded-xl bg-room-accent px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saveState === "saving" ? "保存中..." : "保存（立即对外可见）"}
          </button>
        </div>

        {!isAdmin ? <p className="mt-2 text-xs text-amber-700">仅 VITE_ADMIN_EMAIL 对应账号可编辑</p> : null}
        {loading ? <p className="mt-2 text-xs text-room-ink/60">正在加载内容...</p> : null}

        {saveState === "saved" ? <p className="mt-2 text-xs text-emerald-700">保存成功，访客页刷新后可见</p> : null}
        {saveState === "error" ? (
          <p className="mt-2 text-xs text-rose-600">保存失败：{saveError ?? "请检查配置"}</p>
        ) : null}
      </header>

      <main className="flex flex-1 flex-col justify-center px-4 pb-12 pt-4">
        <RoomScene content={content} onOpenModal={(key) => setModal(key)} />
      </main>

      {isAdmin ? (
        <Modals active={modal} onClose={() => setModal(null)} content={content} onChangeContent={setContent} />
      ) : (
        <PublicModals active={modal} onClose={() => setModal(null)} content={content} />
      )}
    </div>
  );
}
