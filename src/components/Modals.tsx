import { useRef, type ReactNode } from "react";
import { Backpack, Download, FileText, Monitor, Plus, Trash2, Upload, UserRound, X } from "lucide-react";
import type { ExperienceItem, SiteContent, WorkItem } from "../types/content";

export type ModalKey = "resume" | "works" | "experience" | null;

type Props = {
  active: ModalKey;
  onClose: () => void;
  content: SiteContent;
  onChangeContent: (next: SiteContent) => void;
};

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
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
      aria-labelledby="modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-in fade-in zoom-in-95 relative max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[2rem] border border-white/30 bg-white/75 shadow-2xl duration-300">
        <div className="flex items-start justify-between gap-4 border-b border-room-accent/20 px-6 pb-4 pt-6 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-room-bg text-room-accent ring-1 ring-room-accent/30">
              {icon}
            </span>
            <h2 id="modal-title" className="text-xl font-bold text-room-ink sm:text-2xl">
              {title}
            </h2>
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

function Input({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-room-accent/25 bg-white/80 px-3 py-2 text-sm text-room-ink outline-none focus:border-room-accent"
    />
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={3}
      className="w-full rounded-xl border border-room-accent/25 bg-white/80 px-3 py-2 text-sm text-room-ink outline-none focus:border-room-accent"
    />
  );
}

function detectWorkType(file: File): WorkItem["type"] {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type === "application/pdf") return "pdf";
  return "link";
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      resolve(result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function WorkEditor({
  item,
  onChange,
  onDelete,
}: {
  item: WorkItem;
  onChange: (next: WorkItem) => void;
  onDelete: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <article className="space-y-3 rounded-2xl border border-room-accent/20 bg-white/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-room-ink">作品条目</p>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600"
        >
          <Trash2 className="h-3.5 w-3.5" /> 删除
        </button>
      </div>

      <Input value={item.title} onChange={(v) => onChange({ ...item, title: v })} placeholder="标题" />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <select
          value={item.type}
          onChange={(e) => onChange({ ...item, type: e.target.value as WorkItem["type"] })}
          className="rounded-xl border border-room-accent/25 bg-white/80 px-3 py-2 text-sm text-room-ink outline-none"
        >
          <option value="image">图片</option>
          <option value="video">视频</option>
          <option value="pdf">PDF</option>
          <option value="link">站外链接</option>
        </select>
        {item.type !== "link" ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-room-accent/30 bg-room-bg px-3 py-2 text-sm font-medium text-room-ink"
          >
            <Upload className="h-4 w-4" /> 上传文件
          </button>
        ) : (
          <div className="rounded-xl border border-room-accent/20 bg-room-bg/70 px-3 py-2 text-xs text-room-ink/75">
            站外链接无需上传文件
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept={item.type === "image" ? "image/*" : item.type === "video" ? "video/*" : "application/pdf"}
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const result = await fileToDataUrl(file);
              onChange({
                ...item,
                url: result,
                title: item.title || file.name.replace(/\.[^.]+$/, ""),
                type: detectWorkType(file),
              });
            } catch (error) {
              console.warn("读取文件失败", error);
            } finally {
              e.target.value = "";
            }
          }}
        />
      </div>

      <Input value={item.url} onChange={(v) => onChange({ ...item, url: v })} placeholder="资源链接（图片/视频/PDF/站外链接）" />
      <Textarea value={item.description ?? ""} onChange={(v) => onChange({ ...item, description: v })} placeholder="简介" />
    </article>
  );
}

function ExperienceEditor({
  item,
  onChange,
  onDelete,
}: {
  item: ExperienceItem;
  onChange: (next: ExperienceItem) => void;
  onDelete: () => void;
}) {
  return (
    <article className="space-y-3 rounded-2xl border border-room-accent/20 bg-white/70 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-room-ink">经历条目</p>
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600"
        >
          <Trash2 className="h-3.5 w-3.5" /> 删除
        </button>
      </div>

      <Input value={item.title} onChange={(v) => onChange({ ...item, title: v })} placeholder="标题" />
      <Input value={item.org} onChange={(v) => onChange({ ...item, org: v })} placeholder="组织/学校/公司" />
      <Input value={item.period} onChange={(v) => onChange({ ...item, period: v })} placeholder="时间段" />
      <Textarea value={item.description} onChange={(v) => onChange({ ...item, description: v })} placeholder="经历描述" />
      <Input
        value={item.tags?.join(", ") ?? ""}
        onChange={(v) => onChange({ ...item, tags: v.split(",").map((t) => t.trim()).filter(Boolean) })}
        placeholder="标签（用逗号分隔）"
      />
    </article>
  );
}

export function Modals({ active, onClose, content, onChangeContent }: Props) {
  const worksBulkInputRef = useRef<HTMLInputElement | null>(null);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);

  if (!active) return null;

  if (active === "works") {
    return (
      <ModalShell title="个人作品预览（可编辑）" icon={<Monitor className="h-5 w-5" />} onClose={onClose}>
        <div className="mb-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => worksBulkInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-room-accent/30 bg-room-bg px-3 py-2 text-sm font-medium text-room-ink"
          >
            <Upload className="h-4 w-4" /> 批量上传图片/视频/PDF
          </button>
          <input
            ref={worksBulkInputRef}
            type="file"
            accept="image/*,video/*,application/pdf"
            multiple
            className="hidden"
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              if (!files.length) return;

              const nextItems: WorkItem[] = [];
              for (const file of files) {
                try {
                  const url = await fileToDataUrl(file);
                  nextItems.push({
                    id: uid("work"),
                    title: file.name.replace(/\.[^.]+$/, ""),
                    type: detectWorkType(file),
                    url,
                    description: "",
                  });
                } catch (error) {
                  console.warn("批量上传读取失败", error);
                }
              }

              if (nextItems.length) {
                onChangeContent({ ...content, works: [...content.works, ...nextItems] });
              }

              e.target.value = "";
            }}
          />

          <button
            type="button"
            onClick={() => {
              const next: WorkItem = {
                id: uid("work"),
                title: "新站外链接",
                type: "link",
                url: "",
                description: "",
              };
              onChangeContent({ ...content, works: [...content.works, next] });
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-room-accent px-3 py-2 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4" /> 新增站外链接
          </button>
        </div>

        <div className="space-y-4">
          {content.works.map((w) => (
            <WorkEditor
              key={w.id}
              item={w}
              onChange={(nextItem) => {
                onChangeContent({
                  ...content,
                  works: content.works.map((it) => (it.id === w.id ? nextItem : it)),
                });
              }}
              onDelete={() => {
                onChangeContent({
                  ...content,
                  works: content.works.filter((it) => it.id !== w.id),
                });
              }}
            />
          ))}
        </div>
      </ModalShell>
    );
  }

  if (active === "experience") {
    return (
      <ModalShell title="校园 / 实践经历（可编辑）" icon={<Backpack className="h-5 w-5" />} onClose={onClose}>
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={() => {
              const next: ExperienceItem = {
                id: uid("exp"),
                title: "新经历",
                org: "",
                period: "",
                description: "",
                tags: [],
              };
              onChangeContent({ ...content, experiences: [...content.experiences, next] });
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-room-accent px-3 py-2 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4" /> 新增经历
          </button>
        </div>

        <div className="space-y-4">
          {content.experiences.map((exp) => (
            <ExperienceEditor
              key={exp.id}
              item={exp}
              onChange={(nextItem) => {
                onChangeContent({
                  ...content,
                  experiences: content.experiences.map((it) => (it.id === exp.id ? nextItem : it)),
                });
              }}
              onDelete={() => {
                onChangeContent({
                  ...content,
                  experiences: content.experiences.filter((it) => it.id !== exp.id),
                });
              }}
            />
          ))}
        </div>
      </ModalShell>
    );
  }

  if (active === "resume") {
    const { profile } = content;

    return (
      <ModalShell title="关于我 / 个人名片（可编辑）" icon={<UserRound className="h-5 w-5" />} onClose={onClose}>
        <section className="space-y-3 rounded-3xl border border-room-highlight/20 bg-gradient-to-br from-white via-white to-room-bg p-5 sm:p-6">
          <Input
            value={profile.name}
            onChange={(v) => onChangeContent({ ...content, profile: { ...profile, name: v } })}
            placeholder="姓名"
          />
          <Input
            value={profile.title}
            onChange={(v) => onChangeContent({ ...content, profile: { ...profile, title: v } })}
            placeholder="头衔"
          />
          <Textarea
            value={profile.bio}
            onChange={(v) => onChangeContent({ ...content, profile: { ...profile, bio: v } })}
            placeholder="自我介绍"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              value={profile.resumePdfUrl}
              onChange={(v) => onChangeContent({ ...content, profile: { ...profile, resumePdfUrl: v } })}
              placeholder="简历 PDF 链接"
            />
            <button
              type="button"
              onClick={() => resumeInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-room-highlight/30 bg-white/80 px-3 py-2 text-sm font-medium text-room-highlight"
            >
              <Upload className="h-4 w-4" /> 上传简历 PDF
            </button>
            <input
              ref={resumeInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const result = await fileToDataUrl(file);
                  onChangeContent({
                    ...content,
                    profile: {
                      ...profile,
                      resumePdfUrl: result,
                    },
                  });
                } catch (error) {
                  console.warn("简历上传失败", error);
                } finally {
                  e.target.value = "";
                }
              }}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-room-highlight">highlights</p>
            {profile.highlights.map((h, idx) => (
              <div key={`${h}-${idx}`} className="flex items-center gap-2">
                <Input
                  value={h}
                  onChange={(v) => {
                    const next = [...profile.highlights];
                    next[idx] = v;
                    onChangeContent({ ...content, profile: { ...profile, highlights: next } });
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    onChangeContent({
                      ...content,
                      profile: {
                        ...profile,
                        highlights: profile.highlights.filter((_, i) => i !== idx),
                      },
                    });
                  }}
                  className="rounded-lg border border-rose-300 bg-rose-50 p-2 text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                onChangeContent({
                  ...content,
                  profile: { ...profile, highlights: [...profile.highlights, "新标签"] },
                });
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-room-highlight/30 bg-white/80 px-3 py-1.5 text-sm text-room-highlight"
            >
              <Plus className="h-4 w-4" /> 新增标签
            </button>
          </div>

          <a
            href={profile.resumePdfUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-2 rounded-full bg-room-highlight px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-95"
          >
            <FileText className="h-4 w-4" /> 查看 PDF 简历
          </a>
          <a
            href={profile.resumePdfUrl}
            download
            className="inline-flex items-center gap-2 rounded-full border border-room-highlight/30 bg-white px-5 py-2.5 text-sm font-semibold text-room-highlight"
          >
            <Download className="h-4 w-4" /> 下载 PDF 简历
          </a>
        </section>
      </ModalShell>
    );
  }

  return null;
}
