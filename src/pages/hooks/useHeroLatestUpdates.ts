import { useMemo, useCallback } from 'react';
import { useBlogPosts } from '@/domains/blog/application/use-cases/useBlogPosts';
import { useConsultations } from '@/domains/consultations/application/use-cases/useConsultations';
import { useProducts } from '@/domains/products/application/use-cases/useProducts';
import { useServices } from '@/domains/services/application/use-cases/useServices';
import { formatDate } from '@/shared/utils/format';
import { ConsultationType } from '@/domains/consultations/domain/enums/consultation-type.enum';

export type HeroUpdateType =
  | 'blog'
  | 'training'
  | 'consultation'
  | 'product'
  | 'service';

export interface HeroUpdateItem {
  id: string;
  type: HeroUpdateType;
  typeLabel: string;
  title: string;
  description: string;
  href: string;
  date?: string;
  dateFormatted?: string;
  isUpdated?: boolean;
  tag?: string;
  iconName: string;
  badgeVariant: 'brand' | 'neutral' | 'success' | 'warning' | 'info' | 'danger';
  image?: string;
  colorClasses: {
    badgeBg: string;
    badgeText: string;
    border: string;
    glow: string;
    iconBg: string;
    iconText: string;
    actionText: string;
  };
}

export interface UseHeroLatestUpdatesOptions {
  refetchOnWindowFocus?: boolean;
  staleTime?: number;
  refetchInterval?: number;
}

function toIsoDate(val?: string | Date | null): string | undefined {
  if (!val) return undefined;
  if (val instanceof Date) return isNaN(val.getTime()) ? undefined : val.toISOString();
  if (typeof val === 'string') {
    const d = new Date(val);
    return isNaN(d.getTime()) ? undefined : d.toISOString();
  }
  return undefined;
}

function hasBeenUpdated(updatedAt?: string | Date | null, originalDate?: string | Date | null): boolean {
  if (!updatedAt || !originalDate) return false;
  const updatedTime = new Date(updatedAt).getTime();
  const origTime = new Date(originalDate).getTime();
  return !isNaN(updatedTime) && !isNaN(origTime) && updatedTime > origTime;
}

const BRAND_HERO_COLORS = {
  badgeBg: 'bg-brand-50 dark:bg-brand-950/60',
  badgeText: 'text-brand-700 dark:text-brand-300',
  border: 'border-brand-500/30',
  glow: 'bg-brand-500/5',
  iconBg: 'bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400',
  iconText: 'text-brand-600 dark:text-brand-400',
  actionText: 'text-brand-600 dark:text-brand-400 hover:text-brand-700',
};

const SLATE_HERO_COLORS = {
  badgeBg: 'bg-slate-100 dark:bg-slate-800/80',
  badgeText: 'text-slate-700 dark:text-slate-200',
  border: 'border-slate-300/80 dark:border-slate-700',
  glow: 'bg-slate-500/5',
  iconBg: 'bg-brand-100 text-brand-600 dark:bg-brand-900/50 dark:text-brand-400',
  iconText: 'text-brand-600 dark:text-brand-400',
  actionText: 'text-brand-600 dark:text-brand-400 hover:text-brand-700',
};

export function useHeroLatestUpdates(options: UseHeroLatestUpdatesOptions = {}) {
  const {
    refetchOnWindowFocus = true,
    staleTime = 1000 * 30, // 30 seconds default freshness for latest hero feed
    refetchInterval,
  } = options;

  const queryOpts = {
    limit: 5,
    refetchOnWindowFocus,
    staleTime,
    ...(refetchInterval !== undefined ? { refetchInterval } : {}),
  };
  const featuredOpts = {
    ...queryOpts,
    isFeatured: true,
    sortBy: 'updatedAt',
    sortOrder: 'desc' as const,
  };

  const {
    data: blogData,
    isLoading: isLoadingBlog,
    refetch: refetchBlog,
    isFetching: isFetchingBlog,
  } = useBlogPosts(queryOpts);

  const {
    data: consultationsData,
    isLoading: isLoadingConsultations,
    refetch: refetchConsultations,
    isFetching: isFetchingConsultations,
  } = useConsultations(queryOpts);

  const {
    data: productsData,
    isLoading: isLoadingProducts,
    refetch: refetchProducts,
    isFetching: isFetchingProducts,
  } = useProducts(featuredOpts);

  const {
    data: servicesData,
    isLoading: isLoadingServices,
    refetch: refetchServices,
    isFetching: isFetchingServices,
  } = useServices(featuredOpts);

  const updates = useMemo<HeroUpdateItem[]>(() => {
    const collected: HeroUpdateItem[] = [];

    // Blog posts
    if (blogData?.posts && Array.isArray(blogData.posts)) {
      for (const post of blogData.posts) {
        const originalDate = toIsoDate(post.publishedAt) || toIsoDate(post.createdAt);
        const updatedDate = toIsoDate(post.updatedAt);
        const isUpdated = hasBeenUpdated(updatedDate, originalDate);
        const rawDate = updatedDate || originalDate;

        collected.push({
          id: `blog-${post.id}`,
          type: 'blog',
          typeLabel: 'Engineering Blog',
          title: post.title,
          description: post.excerpt || (post.content ? post.content.slice(0, 140) + '...' : ''),
          href: `/blog/${post.slug || post.id}`,
          date: rawDate,
          dateFormatted: rawDate ? formatDate(rawDate, 'MMM d, yyyy') : undefined,
          isUpdated,
          tag: post.categoryName || (post.tags && post.tags[0]) || 'Article',
          iconName: 'BookOpen',
          badgeVariant: 'neutral',
          image: post.coverImage,
          colorClasses: SLATE_HERO_COLORS,
        });
      }
    }

    // Consultation and Training
    if (consultationsData?.items && Array.isArray(consultationsData.items)) {
      for (const consultation of consultationsData.items) {
        const isTraining = (consultation.type as string) === ConsultationType.TRAINING;
        const title =
          consultation.title?.trim() ||
          (isTraining && consultation.trainingTopic?.trim()) ||
          consultation.projectDescription?.trim();
        if (!title) continue;
        const originalDate = toIsoDate(consultation.preferredDate) || toIsoDate(consultation.createdAt);
        const updatedDate = toIsoDate(consultation.updatedAt);
        const isUpdated = hasBeenUpdated(updatedDate, originalDate);
        const rawDate = updatedDate || originalDate;

        if (isTraining) {
          collected.push({
            id: `training-${consultation.id}`,
            type: 'training',
            typeLabel: 'Corporate Workshop',
            title,
            description: consultation.projectDescription || '',
            href: consultation.id ? `/consultations/${consultation.id}` : '/consultations?book=true&type=training',
            date: rawDate,
            dateFormatted: rawDate ? formatDate(rawDate, 'MMM d, yyyy') : 'Upcoming Cohort',
            isUpdated,
            tag: consultation.deliveryFormat || 'Training Workshop',
            iconName: 'GraduationCap',
            badgeVariant: 'brand',
            image: undefined,
            colorClasses: BRAND_HERO_COLORS,
          });
        } else {
          collected.push({
            id: `consultation-${consultation.id}`,
            type: 'consultation',
            typeLabel: 'Architecture Advisory',
            title,
            description: '',
            href: consultation.id ? `/consultations/${consultation.id}` : '/consultations',
            date: rawDate,
            dateFormatted: rawDate ? formatDate(rawDate, 'MMM d, yyyy') : 'Discovery Slot',
            isUpdated,
            tag: 'Technical Advisory',
            iconName: 'Video',
            badgeVariant: 'neutral',
            image: undefined,
            colorClasses: SLATE_HERO_COLORS,
          });
        }
      }
    }

    // Products
    if (productsData?.products && Array.isArray(productsData.products)) {
      for (const prod of productsData.products) {
        const originalDate = toIsoDate(prod.launchedAt) || toIsoDate(prod.createdAt);
        const updatedDate = toIsoDate(prod.updatedAt);
        const isUpdated = hasBeenUpdated(updatedDate, originalDate);
        const rawDate = updatedDate || originalDate;

        collected.push({
          id: `product-${prod.id}`,
          type: 'product',
          typeLabel: 'Product Release',
          title: prod.name,
          description: prod.tagline || prod.description,
          href: `/products/${prod.slug}`,
          date: rawDate,
          dateFormatted: rawDate ? formatDate(rawDate, 'MMM d, yyyy') : 'Live Release',
          isUpdated,
          tag: `${prod.category} Product`,
          iconName: 'Package',
          badgeVariant: 'brand',
          image: (prod.screenshots && prod.screenshots[0]) || prod.logo,
          colorClasses: BRAND_HERO_COLORS,
        });
      }
    }

    // Services
    if (servicesData?.services && Array.isArray(servicesData.services)) {
      for (const serv of servicesData.services) {
        const isTrainingService = serv.category === 'training';
        const originalDate = toIsoDate(serv.createdAt);
        const updatedDate = toIsoDate(serv.updatedAt);
        const isUpdated = hasBeenUpdated(updatedDate, originalDate);
        const rawDate = updatedDate || originalDate;

        collected.push({
          id: `service-${serv.id}`,
          type: isTrainingService ? 'training' : 'service',
          typeLabel: isTrainingService ? 'Corporate Workshop' : 'Engineering Service',
          title: serv.name,
          description: serv.tagline || serv.shortDescription || serv.description,
          href: isTrainingService
            ? `/consultations?book=true&type=training&service=${encodeURIComponent(serv.slug)}`
            : `/services/${serv.slug}`,
          date: rawDate,
          dateFormatted: rawDate ? formatDate(rawDate, 'MMM d, yyyy') : 'Available Track',
          isUpdated,
          tag: isTrainingService ? 'Workshop Syllabus' : 'Core Discipline',
          iconName: serv.icon || (isTrainingService ? 'GraduationCap' : 'Cpu'),
          badgeVariant: isTrainingService ? 'brand' : 'neutral',
          image: serv.coverImage,
          colorClasses: isTrainingService ? BRAND_HERO_COLORS : SLATE_HERO_COLORS,
        });
      }
    }

    // Sort all dynamically fetched items strictly by date descending (newest first)
    const sorted = [...collected].sort((a, b) => {
      const timeA = a.date ? new Date(a.date).getTime() : 0;
      const timeB = b.date ? new Date(b.date).getTime() : 0;
      return timeB - timeA;
    });

    // Strictly dynamic: maximum 5 latest items from any domain
    return sorted.slice(0, 5);
  }, [
    blogData,
    consultationsData,
    productsData,
    servicesData,
  ]);

  const isLoading =
    isLoadingBlog &&
    isLoadingConsultations &&
    isLoadingProducts &&
    isLoadingServices;

  const isFetching =
    Boolean(isFetchingBlog) ||
    Boolean(isFetchingConsultations) ||
    Boolean(isFetchingProducts) ||
    Boolean(isFetchingServices);

  const refetch = useCallback(async () => {
    const results = await Promise.allSettled([
      refetchBlog(),
      refetchConsultations(),
      refetchProducts(),
      refetchServices(),
    ]);
    return results;
  }, [
    refetchBlog,
    refetchConsultations,
    refetchProducts,
    refetchServices,
  ]);

  return { updates, isLoading, isFetching, refetch };
}
