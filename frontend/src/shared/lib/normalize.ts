import { Material } from '@/entities/material/model/types';
import { Section } from '@/entities/section/model/types';

type ItemsLike =
  | { sections?: Section[]; materials?: Material[] }
  | { items?: any[] }
  | any[];

export function normalizeItemsResponse(data: ItemsLike): { sections: Section[]; materials: Material[] } {
  if (!data) return { sections: [], materials: [] };

  // 1) {sections, materials}
  const maybe = data as any;
  if (maybe.sections || maybe.materials) {
    return {
      sections: Array.isArray(maybe.sections) ? maybe.sections : [],
      materials: Array.isArray(maybe.materials) ? maybe.materials : []
    };
  }

  // 2) {items: [...]}
  if (Array.isArray(maybe.items)) {
    return splitItems(maybe.items);
  }

  // 3) [...]
  if (Array.isArray(maybe)) {
    return splitItems(maybe);
  }

  return { sections: [], materials: [] };
}

function splitItems(items: any[]): { sections: Section[]; materials: Material[] } {
  const sections: Section[] = [];
  const materials: Material[] = [];

  for (const it of items) {
    if (!it) continue;
    // эвристика: у секции есть name и parent_id; у материала есть title и section_id
    if (typeof it.name === 'string' && 'parent_id' in it) sections.push(it as Section);
    else if (typeof it.title === 'string' && 'section_id' in it) materials.push(it as Material);
  }

  return { sections, materials };
}
