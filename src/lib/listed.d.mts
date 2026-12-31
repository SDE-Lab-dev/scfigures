type Row = { id: string } & Record<string, any>;
type Kind = 'papers' | 'methods' | 'tools' | 'datasets' | 'figures' | 'usages' | 'workflows' | 'guides';
export function selectListed(all: Record<Kind, Row[]>): Record<Kind, Set<string>> & { cover: Map<string, string> };
