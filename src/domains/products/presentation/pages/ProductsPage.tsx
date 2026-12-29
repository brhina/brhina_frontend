import { useState, useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight, Box, Pencil } from 'lucide-react';
import { useAuthStore } from '@/core/auth/auth.store';
import { useProducts } from '../../application/use-cases/useProducts';
import { useCreateProduct } from '../../application/use-cases/useCreateProduct';
import { useUpdateProduct } from '../../application/use-cases/useUpdateProduct';
import { useDeleteProduct } from '../../application/use-cases/useDeleteProduct';
import type { ProductEntity } from '../../domain/entities/product.entity';
import type { CreateProductDto, UpdateProductDto } from '../../infrastructure/products.dto';
import { ProductForm } from '../components/ProductForm';
import { Drawer } from '@/shared/ui/drawer';
import { Modal } from '@/shared/ui/modal';
import { Button } from '@/shared/ui/button';
import { RevealSection } from '@/shared/ui/motion';

function summaryExcerpt(text: string, max = 140): string {
  const first = text.split('\n\n')[0] ?? text;
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const idx = cut.lastIndexOf(' ');
  return `${cut.slice(0, idx > 60 ? idx : max).trim()}…`;
}

export function ProductsPage() {
  const { user } = useAuthStore();
  const isStaff = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('products:read'));
  const canWrite = user?.isAdmin || (Array.isArray(user?.permissions) && user.permissions.includes('products:write'));

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductEntity | null>(null);
  const [productToDelete, setProductToDelete] = useState<ProductEntity | null>(null);

  const { data, isLoading, isError, refetch } = useProducts({
    isAdminView: isStaff,
    limit: 100,
  });

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const deleteMutation = useDeleteProduct();

  const products = useMemo(() => {
    const list = [...(data?.products || [])];
    list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || a.order - b.order);
    return list;
  }, [data?.products]);

  const liveCount = products.filter((p) => p.status === 'live').length;
  const betaCount = products.filter((p) => p.status === 'beta').length;

  const flagship = products[0] ?? null;
  const liveGrid = flagship ? products.filter((p) => p.id !== flagship.id && p.status !== 'beta') : [];
  const betaRow = flagship ? products.filter((p) => p.id !== flagship.id && p.status === 'beta') : [];

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (product: ProductEntity) => {
    setEditingProduct(product);
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setEditingProduct(null);
  };

  const handleFormSubmit = (dto: CreateProductDto | UpdateProductDto) => {
    if (editingProduct?.id) {
      updateMutation.mutate({ id: editingProduct.id, dto }, { onSuccess: handleCloseDrawer });
    } else {
      createMutation.mutate(dto as CreateProductDto, { onSuccess: handleCloseDrawer });
    }
  };

  const handleConfirmDelete = () => {
    if (!productToDelete?.id) return;
    deleteMutation.mutate(productToDelete.id, { onSuccess: () => setProductToDelete(null) });
  };

  return (
    <div className="w-full bg-white dark:bg-carbon-950">
      {/* Editorial Hero */}
      <section className="w-full border-b border-concrete-200 dark:border-carbon-800">
        <div className="max-w-7xl mx-auto w-full flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-10 px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-brand-700 dark:text-brand-400">
              Products
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.06] tracking-[-0.035em] text-carbon-950 dark:text-white text-balance">
              Software built to ship &amp; scale.
            </h1>
          </div>

          <div className="flex flex-col lg:items-end gap-3 max-w-sm">
            <p className="text-[15px] leading-6 text-graphite-600 dark:text-slate-300 lg:text-right">
              Platforms designed and run by Veyroo Tech for teams and daily operations.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {liveCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.05em] text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  {liveCount} Live
                </span>
              )}
              {betaCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.05em] text-amber-700 dark:border-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                  {betaCount} Beta
                </span>
              )}
              {canWrite && (
                <Button type="button" variant="primary" size="sm" onClick={handleOpenCreate}>
                  Add Product
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {isError && products.length === 0 ? (
          <div role="alert" className="space-y-3 py-12 text-center">
            <p className="text-graphite-600 dark:text-slate-300">Could not load the latest products. Please try again.</p>
            <Button size="sm" onClick={() => refetch()}>Try again</Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-6">
            <div className="h-80 animate-pulse rounded-[20px] bg-concrete-100 dark:bg-carbon-900" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl bg-concrete-100 dark:bg-carbon-900" />
              ))}
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-concrete-300 p-12 text-center dark:border-carbon-800">
            <Box className="mx-auto h-10 w-10 text-graphite-500 mb-2" />
            <h3 className="font-display text-lg font-bold text-carbon-950 dark:text-white">No products found</h3>
            {canWrite && (
              <Button type="button" variant="primary" size="sm" onClick={handleOpenCreate} className="mt-4">
                Add First Product
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-10">
            {/* Flagship Carbon Spotlight */}
            {flagship && (
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-11 rounded-[20px] bg-carbon-950 p-6 sm:p-9 text-white dark:border dark:border-carbon-800">
                <div className="flex flex-col justify-between gap-7 lg:col-span-5">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-800 bg-emerald-950/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                        {flagship.status === 'beta' ? 'Beta' : 'Live'}
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-zinc-400">
                        Flagship &middot; {flagship.category}
                      </span>
                    </div>
                    <h2 className="font-display text-3xl sm:text-[38px] font-extrabold leading-tight tracking-[-0.03em] text-white">
                      {flagship.name}
                    </h2>
                    <p className="text-[15px] leading-6 text-zinc-400">
                      {summaryExcerpt(flagship.description, 140)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      to={`/products/${flagship.slug}`}
                      className="inline-flex items-center gap-2 rounded-[10px] bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                    >
                      <span>View {flagship.name}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {canWrite && (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(flagship)}
                        className="inline-flex items-center gap-1.5 rounded-[10px] border border-carbon-800 px-4 py-3 font-mono text-xs text-zinc-300 hover:border-zinc-500 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                    )}
                  </div>
                </div>

                <Link
                  to={`/products/${flagship.slug}`}
                  className="lg:col-span-7 group block overflow-hidden rounded-[14px] bg-carbon-900"
                >
                  <div className="h-60 sm:h-72 overflow-hidden">
                    <img
                      src={flagship.screenshots?.[0] || '/visuals/platform-architecture.jpg'}
                      alt={flagship.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                  </div>
                </Link>
              </div>
            )}

            {/* Live Products Grid */}
            {liveGrid.length > 0 && (
              <RevealSection>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {liveGrid.map((product) => (
                      <div
                        key={product.id || product.slug}
                        className="group flex h-full flex-col justify-between gap-5 rounded-2xl border border-concrete-200 border-t-2 border-t-brand-500/80 bg-white p-6 transition-colors hover:border-concrete-300 dark:border-carbon-800 dark:border-t-brand-500/80 dark:bg-carbon-900 dark:hover:border-zinc-600"
                      >
                        <div className="space-y-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-graphite-500 dark:text-zinc-400">
                              {product.category}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                              Live
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-carbon-950 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                              <Link to={`/products/${product.slug}`}>{product.name}</Link>
                            </h3>
                            <p className="text-[13px] leading-5 text-graphite-600 dark:text-slate-300 line-clamp-2">
                              {product.tagline}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-concrete-200 pt-4 dark:border-carbon-800">
                          <Link
                            to={`/products/${product.slug}`}
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-carbon-950 hover:text-brand-700 dark:text-white dark:hover:text-brand-400"
                          >
                            <span>Details</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                          </Link>
                          {canWrite && (
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(product)}
                              className="font-mono text-[11px] font-semibold text-graphite-500 hover:text-carbon-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      </div>
                  ))}
                </div>
              </RevealSection>
            )}

            {/* Beta Workspace Row */}
            {betaRow.length > 0 && (
              <RevealSection delay={0.05}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {betaRow.map((product) => (
                      <div
                        key={product.id || product.slug}
                        className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-concrete-200 bg-concrete-100/80 p-6 transition-colors hover:border-concrete-300 dark:border-carbon-800 dark:bg-carbon-900"
                      >
                        <div className="flex flex-col gap-2 flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2.5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.05em] text-graphite-500 dark:text-zinc-400">
                              {product.category}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-700 dark:border-amber-900 dark:bg-amber-950/70 dark:text-amber-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                              Beta
                            </span>
                          </div>
                          <h3 className="font-display text-xl font-bold text-carbon-950 dark:text-white">
                            <Link to={`/products/${product.slug}`} className="hover:text-brand-700 dark:hover:text-brand-300 transition-colors">
                              {product.name}
                            </Link>
                          </h3>
                          <p className="text-[13px] leading-5 text-graphite-600 dark:text-slate-300 line-clamp-2">
                            {product.tagline}
                          </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-concrete-200 pt-3.5 dark:border-carbon-800">
                          <Link
                            to={`/products/${product.slug}`}
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                          >
                            <span>View product</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                          {canWrite && (
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(product)}
                              className="font-mono text-[11px] font-semibold text-graphite-500 hover:text-carbon-950 dark:text-zinc-400 cursor-pointer"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      </div>
                  ))}
                </div>
              </RevealSection>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Product Drawer */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        description={editingProduct ? `Editing "${editingProduct.name}"` : 'Configure proprietary software specifications, lifecycle status, and repositories.'}
        size="xl"
      >
        <ProductForm
          key={editingProduct?.id ?? 'new'}
          initialData={editingProduct}
          onSubmit={handleFormSubmit}
          onCancel={handleCloseDrawer}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(productToDelete)}
        onClose={() => setProductToDelete(null)}
        title="Delete Product"
        description="Are you sure you want to permanently delete this product? This action cannot be reversed."
      >
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">"{productToDelete?.name}"</p>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setProductToDelete(null)} disabled={deleteMutation.isPending}>
              Cancel
            </Button>
            <Button type="button" variant="danger" size="sm" onClick={handleConfirmDelete} isLoading={deleteMutation.isPending}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProductsPage;
export { ProductsPage as Component };
