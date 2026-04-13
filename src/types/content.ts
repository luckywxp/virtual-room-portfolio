export type WorkItem = {
  id: string;
  title: string;
  type: "video" | "image" | "pdf" | "link";
  url: string;
  description?: string;
  techStack?: string[];
};

export type ExperienceItem = {
  id: string;
  title: string;
  org: string;
  period: string;
  description: string;
  tags?: string[];
};

export type SiteContent = {
  profile: {
    name: string;
    title: string;
    bio: string;
    resumePdfUrl: string;
    highlights: string[];
  };
  works: WorkItem[];
  experiences: ExperienceItem[];
  bubbles: {
    memo: string;
    pc: string;
    backpack: string;
  };
};
