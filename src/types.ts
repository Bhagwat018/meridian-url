export type Category =
  | 'All'
  | 'Web Apps'
  | 'Mobile Apps'
  | 'NPM Packages'
  | 'Portfolio & Career'
  | 'Content & Media';

export type ViewMode = 'grid' | 'list';

export type SortOption = 'pinned' | 'name' | 'category' | 'recent';

export interface UrlItem {
  id: string;
  title: string;
  url: string;
  description: string;
  category: Exclude<Category, 'All'>;
  platform: string;
  tags: string[];
  accentColor: string;
  pinned?: boolean;
  visits?: number;
  lastVisited?: string;
  isCustom?: boolean;
}
