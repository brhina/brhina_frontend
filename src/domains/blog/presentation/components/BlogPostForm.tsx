import { useState, type FormEvent } from 'react';
import type { BlogPostEntity } from '../../domain/entities/blog-post.entity';
import type { CreateBlogPostDto, UpdateBlogPostDto } from '../../infrastructure/blog.dto';
import { BlogPostStatus } from '../../domain/enums/blog-post-status.enum';
import { useBlogCategories } from '../../application/use-cases/useBlogCategories';
import { BlogEditor } from './BlogEditor';
import { SeoMetaForm } from './SeoMetaForm';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Button } from '@/shared/ui/button';
import { Select } from '@/shared/ui/select';
import { Checkbox } from '@/shared/ui/checkbox';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import { MediaImageUpload } from '@/domains/media/presentation/components/MediaImageUpload';
import { MediaFolder } from '@/domains/media/domain/enums/media-folder.enum';
import type { SeoMeta } from '../../domain/value-objects/seo-meta.vo';

export interface BlogPostFormProps {
  initialData?: BlogPostEntity | null;
  onSubmit: (dto: CreateBlogPostDto | UpdateBlogPostDto) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function BlogPostForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: BlogPostFormProps) {
  const { data: categories = [] } = useBlogCategories();

  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || '');
  const [authorName, setAuthorName] = useState(initialData?.authorName || '');
  const [authorAvatar, setAuthorAvatar] = useState(initialData?.authorAvatar || '');
  const [tagsString, setTagsString] = useState((initialData?.tags || []).join(', '));
  const [status, setStatus] = useState<BlogPostStatus>(
    (initialData?.status as BlogPostStatus) || BlogPostStatus.DRAFT,
  );
  const [scheduledAt, setScheduledAt] = useState(
    initialData?.scheduledAt ? initialData.scheduledAt.substring(0, 16) : '',
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [allowComments, setAllowComments] = useState(initialData?.allowComments ?? true);
  const [seo, setSeo] = useState<SeoMeta>(initialData?.seo || {});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!title.trim()) newErrors.title = 'Title is required';
    if (!excerpt.trim()) newErrors.excerpt = 'Excerpt is required';
    if (!content.trim()) newErrors.content = 'Article body content is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const tags = tagsString
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: CreateBlogPostDto = {
      title,
      slug: slug.trim() || undefined,
      excerpt,
      content,
      coverImage: coverImage.trim() || undefined,
      categoryId: categoryId || undefined,
      authorName: authorName.trim() || undefined,
      authorAvatar: authorAvatar.trim() || undefined,
      tags,
      status,
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
      isFeatured,
      allowComments,
      seo: Object.keys(seo).length > 0 ? seo : undefined,
    };

    onSubmit(payload);
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {/* Title & Slug */}
      <FormSection>
        <Input
          label="Article Title"
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!initialData && !slug) {
              // Auto slug preview
            }
          }}
          placeholder="e.g. Scaling Distributed Kafka Pipelines at Enterprise Scale"
          error={errors.title}
        />

        <FormGrid>
          <Input
            label="Custom Slug (optional)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g. scaling-distributed-kafka-pipelines"
          />

          <Select
            label="Category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            options={[
              { value: '', label: 'Select a Category' },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </FormGrid>

        {/* Excerpt */}
        <Textarea
          label="Summary Excerpt"
          required
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="A compelling 1-2 sentence overview shown in feeds, previews, and meta cards..."
          rows={2}
          error={errors.excerpt}
        />
      </FormSection>

      {/* Rich Article Content Editor */}
      <div>
        <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
          Article Body Content <span className="ml-1 text-brand-500 font-bold" aria-hidden="true">*</span>
        </label>
        <BlogEditor value={content} onChange={setContent} />
        {errors.content && <p className="text-xs text-red-600 dark:text-red-400 font-medium mt-1">{errors.content}</p>}
      </div>

      {/* Visual & Metadata */}
      <FormSection>
        <MediaImageUpload
          value={coverImage}
          onChange={setCoverImage}
          folder={MediaFolder.BLOG}
          label="Featured Article Cover Image"
          description="Upload or pick a high-resolution hero image (16:9 recommended)"
          aspectRatio="video"
        />

        <Input
          label="Tags (comma separated)"
          value={tagsString}
          onChange={(e) => setTagsString(e.target.value)}
          placeholder="Architecture, Distributed Systems, Cloud"
        />
      </FormSection>

      {/* Author info */}
      <FormGrid>
        <Input
          label="Author Name"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="e.g. Elena Rostova"
        />

        <Input
          label="Author Avatar URL"
          value={authorAvatar}
          onChange={(e) => setAuthorAvatar(e.target.value)}
          placeholder="https://cdn.veyroo.tech/avatars/..."
        />
      </FormGrid>

      {/* Publication Controls */}
      <FormSection variant="surface">
        <FormGrid>
          <Select
            label="Lifecycle Status"
            wrapperClassName={status === BlogPostStatus.SCHEDULED ? undefined : '@md:col-span-2'}
            value={status}
            onChange={(e) => setStatus(e.target.value as BlogPostStatus)}
            options={[
              { value: BlogPostStatus.DRAFT, label: 'Draft' },
              { value: BlogPostStatus.REVIEW, label: 'In Review' },
              { value: BlogPostStatus.SCHEDULED, label: 'Scheduled' },
              { value: BlogPostStatus.PUBLISHED, label: 'Published' },
              { value: BlogPostStatus.ARCHIVED, label: 'Archived' },
            ]}
          />

          {status === BlogPostStatus.SCHEDULED && (
            <Input
              label="Scheduled Date & Time"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          )}
        </FormGrid>

        <FormGrid>
          <Checkbox
            id="isFeatured"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            label="Feature on Blog Hero / Homepage"
          />
          <Checkbox
            id="allowComments"
            checked={allowComments}
            onChange={(e) => setAllowComments(e.target.checked)}
            label="Enable Public Comments"
          />
        </FormGrid>
      </FormSection>

      {/* SEO Drawer / Component */}
      <SeoMetaForm value={seo} onChange={setSeo} />

      {/* Action Buttons */}
      <FormActions>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {initialData ? 'Save Changes' : 'Create Article'}
        </Button>
      </FormActions>
    </Form>
  );
}

export default BlogPostForm;
