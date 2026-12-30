import { NOTICE_TAXONOMY, TAXONOMY_GROUPS } from "./notice-taxonomy";
import { INDIAN_STATES } from "./notices";

export type PublicFilterFacets = {
  states: string[];
  categories: string[];
  subcategories: Record<string, string[]>;
  sources: string[];
};

export type PublicFilterFacetInput = {
  states: string[];
  categories: string[];
  subcategories: Array<{ category: string; subcategory: string }>;
  sources: string[];
};

const SOURCE_ORDER = ["user", "newspaper"] as const;

/** Keeps only values present in the data, in the preferred display order. */
function orderByPreferred(values: string[], preferred: readonly string[]): string[] {
  const available = new Set(values.map((value) => value.trim()).filter(Boolean));
  const ordered = preferred.filter((value) => available.has(value));
  const preferredSet = new Set(preferred);
  const extra = [...available]
    .filter((value) => !preferredSet.has(value))
    .sort((a, b) => a.localeCompare(b));
  return [...ordered, ...extra];
}

/**
 * Builds filter dropdowns from published-notice data so options without any
 * notices are hidden. Canonical ordering is retained for known values.
 */
export function buildPublicFilterFacets(input: PublicFilterFacetInput): PublicFilterFacets {
  const states = orderByPreferred(input.states, INDIAN_STATES);
  const categories = orderByPreferred(input.categories, TAXONOMY_GROUPS);

  const subcategoriesByCategory = new Map<string, Set<string>>();
  for (const pair of input.subcategories) {
    const category = pair.category.trim();
    const subcategory = pair.subcategory.trim();
    if (!category || !subcategory) continue;
    const existing = subcategoriesByCategory.get(category) ?? new Set<string>();
    existing.add(subcategory);
    subcategoriesByCategory.set(category, existing);
  }

  const subcategories: Record<string, string[]> = {};
  for (const category of categories) {
    const values = subcategoriesByCategory.get(category);
    if (!values?.size) continue;
    const taxonomy = NOTICE_TAXONOMY.find((group) => group.name === category);
    subcategories[category] = orderByPreferred([...values], taxonomy?.subcategories ?? []);
  }

  return {
    states,
    categories,
    subcategories,
    sources: orderByPreferred(input.sources, SOURCE_ORDER),
  };
}
