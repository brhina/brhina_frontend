import type { BlogCategoryEntity } from '../../domain/entities/blog-category.entity';
import { FilterSelect } from '@/shared/ui/filter';
import { cn } from '@/shared/utils/cn';

export interface BlogCategoryFilterProps {
  categories: BlogCategoryEntity[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  className?: string;
}

export function BlogCategoryFilter({
  categories,
  selectedCategoryId,
  onSelectCategory,
  className,
}: BlogCategoryFilterProps) {
  const matched = categories.find(
    (cat) => selectedCategoryId === cat.id || selectedCategoryId === cat.slug,
  );
  const currentValue =
    !selectedCategoryId || selectedCategoryId === 'all' ? 'all' : matched?.id || selectedCategoryId;

  return (
    <div className={cn('w-full sm:w-64', className)}>
      <FilterSelect
        aria-label="Filter articles by category"
        value={currentValue}
        onChange={(e) => onSelectCategory(e.target.value)}
        options={[
          { value: 'all', label: 'All Articles' },
          ...categories.map((cat) => ({
            value: cat.id,
            label: cat.name,
          })),
        ]}
      />
    </div>
  );
}

export default BlogCategoryFilter;
