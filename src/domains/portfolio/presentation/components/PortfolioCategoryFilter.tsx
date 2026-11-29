import { PortfolioCategory } from '../../domain/enums/portfolio-category.enum';
import { FilterSelect } from '@/shared/ui/filter';

export interface CategoryFilterItem {
  id: string;
  label: string;
  count?: number;
}

const PORTFOLIO_CATEGORY_TABS: CategoryFilterItem[] = [
  { id: 'all', label: 'All Projects' },
  { id: PortfolioCategory.WEB, label: 'Web Applications' },
  { id: PortfolioCategory.MOBILE, label: 'Mobile Apps' },
  { id: PortfolioCategory.SAAS, label: 'SaaS Platforms' },
  { id: PortfolioCategory.AI, label: 'AI & Data Systems' },
  { id: PortfolioCategory.ENTERPRISE, label: 'Enterprise Core' },
];

export interface PortfolioCategoryFilterProps {
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  counts?: Record<string, number>;
}

export function PortfolioCategoryFilter({
  selectedCategory,
  onSelectCategory,
  counts = {},
}: PortfolioCategoryFilterProps) {
  return (
    <div className="w-full sm:w-64">
      <FilterSelect
        aria-label="Filter projects by category"
        value={selectedCategory}
        onChange={(e) => onSelectCategory(e.target.value)}
        options={PORTFOLIO_CATEGORY_TABS.map((tab) => ({
          value: tab.id,
          label: tab.label,
          count: counts[tab.id],
        }))}
      />
    </div>
  );
}
