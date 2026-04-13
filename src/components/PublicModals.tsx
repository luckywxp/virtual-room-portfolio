import { useMemo, useState, type ReactNode } from "react";
import { Backpack, Download, ExternalLink, FileText, Monitor, UserRound, X } from "lucide-react";
import type { SiteContent, WorkItem } from "../types/content";
import type { ModalKey } from "./Modals";

type Props = {
  active: ModalKey;
  onClose: () => void;
  content: SiteContent;
};

type PreviewKind = "image" | "video" | "pdf" | "link";

function getPreviewKind(item: WorkItem): PreviewKind {
  const url = (item.url ?? "").toLowerCase();

  if (item.type === "image" || url.startsWith("data:image/")) return "image";
  if (item.type === "video" || url.startsWith("data:video/")) return "video";
  if (item.type === "pdf" || url.startsWith("data:application/pdf") || /\.pdf([?#].*)?$/.test(url)) return "pdf";
  return "link";
}

function downloadResource(url: string, title: string) {
  if (!url) return;
  const a = document.createElement("a");
  a.href = url;
  a.download = title || "resource";
  a.rel = "noreferrer";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

function ModalShell({
  title,
  icon,
  children,
  onClose,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-room-ink/35 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/30 bg-white/75 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-room-accent/20 px-6 pb-4 pt-6 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-room-bg text-room-accent ring-1 ring-room-accent/30">
              {icon}
            </span>
            <h2 className="text-xl font-bold text-room-ink sm:text-2xl">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-room-ink/60 transition hover:bg-white/70 hover:text-room-ink"
            aria-label="关闭"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>
        <div className="max-h-[calc(90vh-84px)] overflow-y-auto px-6 py-5 sm:px-8 sm:py-6">{children}</div>
      </div>
    </div>
  );
}

function ResourcePreviewOverlay({ item, onClose }: { item: WorkItem; onClose: () => void }) {
  const kind = useMemo(() => getPreviewKind(item), [item]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-room-ink/65 p-4 backdrop-blur-md"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="资源预览"
    >
      <div className="relative max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-3xl border border-white/30 bg-black/80 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white sm:px-6">
          <p className="truncate text-sm font-medium sm:text-base">{item.title}</p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
            aria-label="关闭预览"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex max-h-[calc(92vh-60px)] min-h-[360px] items-center justify-center p-4 sm:p-6">
          {kind === "image" ? (
            <img src={item.url} alt={item.title} className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain" />
          ) : null}

          {kind === "video" ? (
            <video src={item.url} controls autoPlay className="max-h-[78vh] w-full rounded-xl object-contain" />
          ) : null}

          {kind === "pdf" ? (
            <div className="h-[78vh] w-full overflow-hidden rounded-xl bg-white">
              <object data={item.url} type="application/pdf" className="h-full w-full">
                <iframe title={item.title} src={item.url} className="h-full w-full" />
              </object>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function PublicModals({ active, onClose, content }: Props) {
  const [previewItem, setPreviewItem] = useState<WorkItem | null>(null);

  if (!active) return null;

  if (active === "works") {
    return (
      <>
        <ModalShell title="个人作品预览" icon={<Monitor className="h-5 w-5" />} onClose={onClose}>
          <div className="grid gap-4 sm:grid-cols-2">
            {content.works.map((work) => {
              const kind = getPreviewKind(work);
              const canPreview = kind !== "link" && !!work.url;

              return (
                <article key={work.id} className="rounded-2xl border border-room-accent/20 bg-white/70 p-4">
                  <h3 className="text-base font-semibold text-room-ink">{work.title}</h3>
                  {work.description ? <p className="mt-2 text-sm text-room-ink/75">{work.description}</p> : null}

                  {kind === "image" && work.url ? (
                    <img src={work.url} alt={work.title} className="mt-3 h-40 w-full rounded-xl object-cover" />
                  ) : null}

                  {kind === "video" && work.url ? (
                    <video src={work.url} controls className="mt-3 h-40 w-full rounded-xl object-cover" />
                  ) : null}

                  {kind === "pdf" && work.url ? (
                    <div className="mt-3 rounded-xl border border-room-accent/20 bg-room-bg/70 p-3 text-sm text-room-ink/80">
                      <p className="inline-flex items-center gap-2 font-medium">
                        <FileText className="h-4 w-4" /> PDF 文件
                      </p>
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {canPreview ? (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(work)}
                        className="inline-flex items-center gap-1 rounded-lg border border-room-accent/30 bg-white px-3 py-1.5 text-sm font-medium text-room-accent"
                      >
                        查看资源
                      </button>
                    ) : null}

                    {work.url ? (
                      <button
                        type="button"
                        onClick={() => downloadResource(work.url, work.title)}
                        className="inline-flex items-center gap-1 rounded-lg border border-room-highlight/30 bg-white px-3 py-1.5 text-sm font-medium text-room-highlight"
                      >
                        <Download className="h-4 w-4" /> 下载文件
                      </button>
                    ) : null}

                    {kind === "link" && work.url ? (
                      <a
                        href={work.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-room-accent px-3 py-1.5 text-sm font-medium text-white"
                      >
                        打开站外链接 <ExternalLink className="h-4 w-4" />
                      </a>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </ModalShell>

        {previewItem ? <ResourcePreviewOverlay item={previewItem} onClose={() => setPreviewItem(null)} /> : null}
      </>
    );
  }

  if (active === "experience") {
    return (
      <ModalShell title="校园 / 实践经历" icon={<Backpack className="h-5 w-5" />} onClose={onClose}>
        <div className="space-y-3">
          {content.experiences.map((exp) => (
            <article key={exp.id} className="rounded-2xl border border-room-accent/20 bg-white/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-room-ink">{exp.title}</h3>
                <span className="text-xs text-room-ink/60">{exp.period}</span>
              </div>
              <p className="mt-1 text-sm font-medium text-room-ink/80">{exp.org}</p>
              <p className="mt-2 text-sm text-room-ink/75">{exp.description}</p>
            </article>
          ))}
        </div>
      </ModalShell>
    );
  }

  return (
    <ModalShell title="关于我 / 个人简介" icon={<UserRound className="h-5 w-5" />} onClose={onClose}>
      <section className="rounded-3xl border border-room-highlight/20 bg-gradient-to-br from-white via-white to-room-bg p-5 sm:p-6">
        <h3 className="text-2xl font-bold text-room-ink">{content.profile.name}</h3>
        <p className="mt-1 text-sm text-room-highlight">{content.profile.title}</p>
        <p className="mt-4 leading-relaxed text-room-ink/80">{content.profile.bio}</p>
        <a
          href={content.profile.resumePdfUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-room-highlight px-5 py-2.5 text-sm font-semibold text-white"
        >
          <FileText className="h-4 w-4" /> 查看简历
        </a>
        <a
          href={content.profile.resumePdfUrl}
          download
          className="ml-2 inline-flex items-center gap-2 rounded-full border border-room-highlight/30 bg-white px-5 py-2.5 text-sm font-semibold text-room-highlight"
        >
          <Download className="h-4 w-4" /> 下载简历
        </a>
      </section>
    </ModalShell>
  );
}
