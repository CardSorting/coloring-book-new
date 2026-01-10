
// types.ts

export interface Metadata {
  title: string;
  subtitle?: string;
  author: string;
  brand?: string;
  language: string;
  keywords: string[];
  audience: 'kids' | 'teens' | 'adults' | 'all-ages';
  copyright_year?: number;
}

export interface Trim {
  units: 'in' | 'mm';
  size: string;
  custom?: {
    width: number;
    height: number;
  };
  bleed?: {
    enabled: boolean;
    amount: number;
  };
  margins?: {
    inner: number;
    outer: number;
    top: number;
    bottom: number;
  };
}

export interface Pagination {
  sidedness: 'single-sided' | 'double-sided';
  insert_blank_backs: boolean;
  page_numbering: {
    enabled: boolean;
    format: string;
    position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'none';
    start_at: number;
  };
}

export interface Section {
  id: string;
  type: 'front_matter' | 'gallery' | 'activities' | 'back_matter';
  title: string;
  notes?: string;
}

export interface Page {
  id: string;
  section_id: string;
  kind: 'title' | 'copyright' | 'instructions' | 'coloring_page' | 'activity_page' | 'blank' | 'about_author';
  title: string;
  caption?: string;
  art?: {
    source: 'generated' | 'imported' | 'none';
    prompt?: string;
    model?: string;
    imageUrl?: string;
    line_art?: {
      method: 'edge_detect' | 'vector_trace' | 'model_lineart' | 'manual_ink';
      remove_background: boolean;
    };
  };
  qc?: {
    status: 'pending' | 'pass' | 'fail' | 'needs_review';
  };
}

export interface Book {
  metadata: Metadata;
  trim: Trim;
  pagination: Pagination;
  content: {
    sections: Section[];
    pages: Page[];
  };
}

export interface Project {
  compiler_version: string;
  book: Book;
  workflow: {
    stages: Array<{
      id: string;
      type: string;
      enabled: boolean;
    }>;
  };
}

export const DEFAULT_PROJECT: Project = {
  compiler_version: "1.0.0",
  book: {
    metadata: {
      title: "Untitled Project",
      author: "Unknown Author",
      language: "en",
      keywords: [],
      audience: "all-ages"
    },
    trim: {
      units: "in",
      size: "8.5x11",
      bleed: { enabled: false, amount: 0.125 }
    },
    pagination: {
      sidedness: "single-sided",
      insert_blank_backs: true,
      page_numbering: {
        enabled: true,
        format: "{n}",
        position: "bottom-center",
        start_at: 1
      }
    },
    content: {
      sections: [
        { id: "s1", type: "front_matter", title: "Front Matter" },
        { id: "s2", type: "gallery", title: "Main Gallery" }
      ],
      pages: []
    }
  },
  workflow: {
    stages: [
      { id: "stg_idea", type: "idea_generator", enabled: true },
      { id: "stg_img", type: "image_generator", enabled: true }
    ]
  }
};
