import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import {
  Code2,
} from 'lucide-react';
import { useProduct } from '../../application/use-cases/useProduct';
import { useUpdateProduct } from '../../application/use-cases/useUpdateProduct';
import { useDeleteProduct } from '../../application/use-cases/useDeleteProduct';
import type { UpdateProductDto } from '../../infrastructure/products.dto';
import { ProductStatusBadge } from '../components/ProductStatusBadge';
import { ProductScreenshots } from '../components/ProductScreenshots';
import { ProductForm } from '../components/ProductForm';
import { PermissionGate } from '@/core/auth/guards/PermissionGate';
import { NotFoundError } from '@/core/errors/AppError';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card';
import { sanitizeHref } from '@/shared/utils/url';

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

  if (error || !product) {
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

  return (
    <div className="max-w-7xl mx-auto w-full px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Staff Control Header */}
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

      {/* Hero Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="neutral" size="sm" className="uppercase font-mono text-[10px]">
            {product.category}
          </Badge>
          <ProductStatusBadge status={product.status} />
          {product.isFeatured && (
            <Badge variant="warning" size="sm">
              Spotlight Product
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-black text-slate-900 sm:text-5xl dark:text-white">
          {product.name}
        </h1>

        <p className="text-lg font-medium text-brand-600 dark:text-brand-400 max-w-3xl">
          {product.tagline}
        </p>
      </div>

      {/* Main Grid: Left Specs & Screenshots, Right Action Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Overview */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Product Overview &amp; Capabilities
            </h2>
            <div className="prose prose-slate dark:prose-invert max-w-none text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          </section>

          {/* Interactive Screenshots */}
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Interface &amp; Visual Tour
            </h2>
            <ProductScreenshots
              screenshots={product.screenshots}
              productName={product.name}
            />
          </section>

          {/* Tech Stack */}
          {product.techStack && product.techStack.length > 0 && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="h-5 w-5 text-brand-500" />
                <span>Architecture &amp; Core Dependencies</span>
              </h2>
              <div className="flex flex-wrap gap-2 pt-2">
                {product.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-brand-500/10 border border-brand-500/20 px-3 py-1.5 text-xs font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400 dark:border-brand-500/30"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right Action Summary (1 Column) */}
        <div className="space-y-6">
          <Card className="sticky top-20 border-slate-200 dark:border-slate-800">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Product Access</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Access live instances, sandboxed interactive demos, and pricing models.
              </p>

              <div className="space-y-2 pt-2">
                {product.demoUrl && (
                  <a
                    href={sanitizeHref(product.demoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full block"
                  >
                    <Button variant="primary" size="md" className="w-full flex items-center justify-center">
                      <span>Launch Interactive Demo</span>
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
                    <Button variant="outline" size="md" className="w-full flex items-center justify-center">
                      <span>Visit Live Platform</span>
                    </Button>
                  </a>
                )}

                {product.pricingUrl && (
                  <a
                    href={sanitizeHref(product.pricingUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full block"
                  >
                    <Button variant="ghost" size="sm" className="w-full flex items-center justify-center text-xs">
                      <span>View Commercial Pricing</span>
                    </Button>
                  </a>
                )}
              </div>

              <div className="rounded-lg bg-slate-50 p-3 text-[11px] text-slate-500 dark:text-slate-400 dark:bg-slate-800/50">
                Maintained &amp; engineered with enterprise security adherence by Veyroo Tech.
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
