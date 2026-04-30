export type MaterialType = 'pdf' | 'video' | 'image' | 'statictest';

export type Material = {
  id: string;
  title: string;
  description?: string | null;
  type: MaterialType;
  section_id: string;
};
