// Older catalogs use only category. Multi-category records keep that primary
// category first so older clients and canonical guide breadcrumbs stay valid.
export const categoryMemberships = row => row.categories ?? [row.category];

export function validCategoryMemberships(row, hasCategory) {
  if (!hasCategory(row.category)) return false;
  if (row.categories === undefined) return true;
  const list = row.categories;
  return Array.isArray(list) && list.length >= 2 &&
    list[0] === row.category && new Set(list).size === list.length &&
    list.every(id => typeof id === 'string' && hasCategory(id)) &&
    !list.includes('core');
}
