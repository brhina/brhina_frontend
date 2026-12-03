import { useState, type FormEvent } from 'react';
import type { TestimonialEntity } from '../../domain/entities/testimonial.entity';
import type { CreateTestimonialDto, UpdateTestimonialDto } from '../../infrastructure/testimonials.dto';
import { TestimonialStatus, TESTIMONIAL_STATUS_LABELS } from '../../domain/enums/testimonial-status.enum';
import { StarRating } from './StarRating';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Select } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import { MediaImageUpload } from '@/domains/media/presentation/components/MediaImageUpload';
import { MediaFolder } from '@/domains/media/domain/enums/media-folder.enum';

export interface TestimonialFormProps {
  initialData?: TestimonialEntity | null;
  onSubmit: (dto: CreateTestimonialDto | UpdateTestimonialDto) => void;
  onCancel: () => void;
  isLoading?: boolean;
  isAdminMode?: boolean;
}

export function TestimonialForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  isAdminMode = false,
}: TestimonialFormProps) {
  const [author, setAuthor] = useState(initialData?.author || '');
  const [role, setRole] = useState(initialData?.role || '');
  const [company, setCompany] = useState(initialData?.company || '');
  const [companyLogo, setCompanyLogo] = useState(initialData?.companyLogo || '');
  const [avatar, setAvatar] = useState(initialData?.avatar || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [rating, setRating] = useState<number>(initialData?.rating || 5);
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl || '');

  // Admin-only fields
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [isVerified, setIsVerified] = useState(initialData?.isVerified ?? true);
  const [status, setStatus] = useState<TestimonialStatus>(
    (initialData?.status as TestimonialStatus) || TestimonialStatus.PENDING,
  );
  const [order, setOrder] = useState<string>(
    initialData?.order !== undefined ? String(initialData.order) : '0',
  );
  const [source, setSource] = useState(initialData?.source || 'direct');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!author.trim()) newErrors.author = 'Author name is required';
    if (!content.trim()) newErrors.content = 'Review content is required';
    if (rating < 1 || rating > 5) newErrors.rating = 'Please provide a rating between 1 and 5';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (isAdminMode) {
      const payload: UpdateTestimonialDto = {
        author: author.trim(),
        role: role.trim() || undefined,
        company: company.trim() || undefined,
        companyLogo: companyLogo.trim() || undefined,
        avatar: avatar.trim() || undefined,
        content: content.trim(),
        rating,
        videoUrl: videoUrl.trim() || undefined,
        isFeatured,
        isVerified,
        status,
        order: parseInt(order, 10) || 0,
        source: source.trim() || undefined,
      };
      onSubmit(payload);
    } else {
      const payload: CreateTestimonialDto = {
        author: author.trim(),
        role: role.trim() || undefined,
        company: company.trim() || undefined,
        companyLogo: companyLogo.trim() || undefined,
        avatar: avatar.trim() || undefined,
        content: content.trim(),
        rating,
        videoUrl: videoUrl.trim() || undefined,
        source: 'direct',
      };
      onSubmit(payload);
    }
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {/* Interactive Rating */}
      <div className="space-y-1.5">
        <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
          Your Rating *
        </label>
        <div className="flex items-center gap-3">
          <StarRating
            rating={rating}
            interactive
            size="lg"
            onChange={(r) => setRating(r)}
          />
          <span className="text-sm font-bold text-brand-600 dark:text-brand-400">
            {rating} of 5 Stars
          </span>
        </div>
        {errors.rating && <p className="text-xs text-red-500 dark:text-red-400 mt-1">{errors.rating}</p>}
      </div>

      {/* Review Content */}
      <Textarea
        label="Review / Endorsement *"
        rows={4}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share your experience working with Veyroo Tech's engineering teams..."
        error={errors.content}
      />

      {/* Author & Professional Info */}
      <FormSection title="Author & Organization">
        <FormGrid>
          <Input
            label="Your Full Name *"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="e.g. David Sterling"
            error={errors.author}
          />

          <Input
            label="Job Title / Role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Chief Technology Officer"
          />

          <Input
            label="Company / Organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. PaySwift Financial"
          />

          <Input
            label="Video Review Link (Optional)"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
          />
        </FormGrid>

        <div className="grid grid-cols-1 @lg:grid-cols-2 gap-4">
          <MediaImageUpload
            value={companyLogo}
            onChange={setCompanyLogo}
            folder={MediaFolder.CLIENTS}
            label="Client Company Logo"
            description="Brand mark or SVG/PNG vector icon"
            aspectRatio="auto"
          />

          <MediaImageUpload
            value={avatar}
            onChange={setAvatar}
            folder={MediaFolder.CLIENTS}
            label="Client Author Avatar"
            description="Client portrait photo (square aspect recommended)"
            aspectRatio="square"
          />
        </div>
      </FormSection>

      {/* Admin specific controls */}
      {isAdminMode && (
        <FormSection variant="surface" title="Moderation & Placement Settings">
          <FormGrid>
            <Select
              label="Moderation Status"
              wrapperClassName="@md:col-span-2"
              value={status}
              onChange={(e) => setStatus(e.target.value as TestimonialStatus)}
              options={Object.values(TestimonialStatus).map((st) => ({
                value: st,
                label: TESTIMONIAL_STATUS_LABELS[st],
              }))}
            />

            <Input
              label="Display Order"
              type="number"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              placeholder="0"
            />

            <Input
              label="Review Source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="direct, clutch, linkedin"
            />
          </FormGrid>

          <FormGrid>
            <Checkbox
              checked={isVerified}
              onChange={(e) => setIsVerified(e.target.checked)}
              label="Mark as Verified Client"
            />

            <Checkbox
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              label="Feature in Top Carousel"
            />
          </FormGrid>
        </FormSection>
      )}

      {/* Feedback notice for public mode */}
      {!isAdminMode && (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 p-4 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          Your review will be verified by our engineering leadership before appearing publicly on the Wall of Love. Thank you for your partnership!
        </div>
      )}

      {/* Form Buttons */}
      <FormActions>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {isAdminMode
            ? initialData
              ? 'Update Testimonial'
              : 'Save Testimonial'
            : 'Submit Review'}
        </Button>
      </FormActions>
    </Form>
  );
}
