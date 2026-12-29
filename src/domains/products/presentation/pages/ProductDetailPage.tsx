import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { isFallbackId } from '@/core/cache/fallback.utils';
import { useProduct } from '../../application/use-cases/useProduct';
import { useUpdateProduct } from '../../application/use-cases/useUpdateProduct';
import { useDeleteProduct } from '../../application/use-cases/useDeleteProduct';
import type { UpdateProductDto } from '../../infrastructure/products.dto';
import { ProductStatusBadge } from '../components/ProductStatusBadge';
import { ProductForm } from '../components/ProductForm';
import {
  RevealSection,
} from '@/shared/ui/motion';
import { PermissionGate } from '@/core/auth/guards/PermissionGate';
import { NotFoundError } from '@/core/errors/AppError';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card';
import { sanitizeHref } from '@/shared/utils/url';
import { parseStructuredNarrative } from '@/shared/utils/string';
import { CheckCircle2 } from 'lucide-react';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const { data: product, isLoading, error, refetch } = useProduct(slug);
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();

  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const handleUpdate = (dto: UpdateProductDto) => {
    if (!product?.id) return;
    updateMutation.mutate({ id: product.id, dto }, {
      onSuccess: (saved) => {
        setIsEditDrawerOpen(false);
        if (saved.status === 'retired') {
          navigate('/products', { replace: true });
        } else if (saved.slug !== slug) {
          navigate(`/products/${saved.slug}`, { replace: true });
        }
      },
    });
  };

  const handleDelete = () => {
    if (!product?.id) return;
    deleteMutation.mutate(product.id, {
      onSuccess: () => navigate('/products', { replace: true }),
    });
  };

  if (isLoading) {
    return (
      <div className="w-full px-4 py-16 text-center">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-3 border-brand-500 border-t-transparent" />
        <p className="mt-3 text-sm text-slate-500">Loading product details...</p>
      </div>
    );
  }

  if ((error instanceof NotFoundError) || !product || (error && isLoading)) {
    const missing = error instanceof NotFoundError;
    return (
      <div role="alert" className="mx-auto max-w-xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {missing ? 'Product Not Found' : 'Could not load this product'}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {missing ? 'This product is no longer available at this address.' : 'Please try again to see the latest details.'}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          {!missing && <Button size="sm" onClick={() => refetch()}>Try again</Button>}
          <Link to="/products">
            <Button variant="primary" size="sm">
              <span>Back to Products</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isFallback = isFallbackId(product.id);
  const parsedDescription = parseStructuredNarrative(product.description || '');
  const hasScreenshot = Boolean(product.screenshots && product.screenshots.length > 0);

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Staff Control Header */}
      {!isFallback && (
      <PermissionGate permission="products:write">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-800/50 dark:bg-brand-950/20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-800 dark:text-brand-300">
              Staff Controls:
            </span>
            <ProductStatusBadge status={product.status} />
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setIsEditDrawerOpen(true)}
            >
              <span>Edit Product</span>
            </Button>

            <PermissionGate permission="products:delete">
              <Button
                type="button"
                variant="danger"
                size="xs"
                onClick={() => setIsDeleteModalOpen(true)}
              >
                <span>Delete</span>
              </Button>
            </PermissionGate>
          </div>
        </div>
      </PermissionGate>
      )}

      {/* Hero Header */}
      <div className={hasScreenshot ? 'grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 border-b border-concrete-200 dark:border-carbon-800 pb-8' : 'space-y-4 border-b border-concrete-200 dark:border-carbon-800 pb-8'}>
        <div className={hasScreenshot ? 'lg:col-span-6 space-y-4' : 'space-y-4'}>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral" size="sm" className="uppercase font-mono text-[10px]">
              {product.category}
            </Badge>
            <ProductStatusBadge status={product.status} />
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-carbon-950 sm:text-5xl dark:text-white text-balance">
            {product.name}
          </h1>

          <p className="text-lg text-graphite-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
            {product.tagline}
          </p>
        </div>

        {hasScreenshot && (
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl bg-concrete-100 dark:bg-carbon-900">
              <img
                src={product.screenshots![0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Grid: Left Overview & Highlights, Right Access Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Overview */}
          <RevealSection>
            <section className="space-y-4 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
              <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
                Overview
              </h2>
              <div className="space-y-3 text-sm sm:text-[15px] text-graphite-600 dark:text-zinc-300 leading-relaxed">
                {parsedDescription.overview.length > 0 ? (
                  parsedDescription.overview.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))
                ) : (
                  <p className="whitespace-pre-line">{product.description}</p>
                )}
              </div>
            </section>
          </RevealSection>

          {/* Structured Highlights & Capabilities */}
          {parsedDescription.sections.map((section, sIdx) => (
            <RevealSection key={section.title} delay={0.05 * (sIdx + 1)}>
              <section className="space-y-4 rounded-2xl border border-concrete-200 bg-white p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
                <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
                  {section.title}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {section.items.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl border border-concrete-200/80 bg-concrete-100 p-3.5 text-xs sm:text-[13px] text-carbon-900 dark:border-carbon-800 dark:bg-carbon-950/60 dark:text-zinc-200"
                    >
                      <CheckCircle2 className="h-4 w-4 text-brand-600 dark:text-brand-400 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </RevealSection>
          ))}

          {/* Outcome */}
          {parsedDescription.outcome && (
            <RevealSection delay={0.12}>
              <section className="space-y-2 rounded-2xl border border-concrete-200 bg-concrete-100/80 p-6 sm:p-8 dark:border-carbon-800 dark:bg-carbon-900">
                <h2 className="font-display text-lg font-bold text-carbon-950 dark:text-white">
                  Outcome
                </h2>
                <p className="text-sm sm:text-[15px] text-graphite-600 dark:text-zinc-300 leading-relaxed">
                  {parsedDescription.outcome}
                </p>
              </section>
            </RevealSection>
          )}
        </div>

        {/* Right Action Summary (4 Columns — Sticky Dark Carbon Panel) */}
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
          <Card className="border-carbon-800 bg-carbon-950 text-white shadow-xl">
            <CardHeader className="pb-3 border-b border-carbon-800">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-brand-400">
                Access
              </p>
              <CardTitle className="font-display text-lg text-white">Try {product.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-2.5">
                {product.demoUrl && (
                  <a
                    href={sanitizeHref(product.demoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full block"
                  >
                    <Button variant="primary" size="md" className="w-full flex items-center justify-center">
                      <span>Launch Demo</span>
                    </Button>
                  </a>
                )}

                {product.productUrl && (
                  <a
                    href={sanitizeHref(product.productUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full block"
                  >
                    <Button variant="outline" size="md" className="w-full flex items-center justify-center border-carbon-800 bg-carbon-900 text-white hover:bg-carbon-800 hover:text-white">
                      <span>Visit Live Platform</span>
                    </Button>
                  </a>
                )}

                <Link
                  to={`/consultations?book=true&product=${encodeURIComponent(product.slug)}`}
                  className="w-full block"
                >
                  <Button variant="outline" size="md" className="w-full border-carbon-800 bg-carbon-900 text-white hover:bg-carbon-800 hover:text-white">
                    <span>Request a Walkthrough</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Product Drawer */}
      <Drawer
        isOpen={isEditDrawerOpen}
        onClose={() => setIsEditDrawerOpen(false)}
        title="Edit Product"
        description={`Updating "${product.name}"`}
        size="xl"
      >
        <ProductForm
          key={product.id}
          initialData={product}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditDrawerOpen(false)}
          isLoading={updateMutation.isPending}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Product"
        description="Are you sure you want to permanently delete this product? This action cannot be reversed."
      >
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            "{product.name}"
          </p>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteModalOpen(false)}
              disabled={deleteMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleDelete}
              isLoading={deleteMutation.isPending}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProductDetailPage;
export { ProductDetailPage as Component };
