import { useState, type FormEvent } from 'react';
import type { ServiceEntity } from '../../domain/entities/service.entity';
import type { CreateServiceDto, UpdateServiceDto } from '../../infrastructure/services.dto';
import { servicesMapper } from '../../infrastructure/services.mapper';
import { ServiceCategory } from '../../domain/enums/service-category.enum';
import { PricingModel } from '../../domain/enums/pricing-model.enum';
import { ServiceItemStatus } from '../../domain/enums/service-status.enum';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Select } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import { MediaImageUpload } from '@/domains/media/presentation/components/MediaImageUpload';
import { MediaFolder } from '@/domains/media/domain/enums/media-folder.enum';

export interface ServiceFormProps {
  initialData?: ServiceEntity | null;
  onSubmit: (dto: CreateServiceDto | UpdateServiceDto) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ServiceForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: ServiceFormProps) {
  // Background refreshes must not move the baseline of an open editor.
  const [original] = useState(initialData);
  const [name, setName] = useState(initialData?.name || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [tagline, setTagline] = useState(initialData?.tagline || '');
  const [category, setCategory] = useState<ServiceCategory>(
    (initialData?.category as ServiceCategory) || ServiceCategory.CUSTOM_SOFTWARE,
  );
  const [shortDescription, setShortDescription] = useState(
    initialData?.shortDescription || '',
  );
  const [description, setDescription] = useState(initialData?.description || '');
  const [featuresStr, setFeaturesStr] = useState(
    (initialData?.features || []).join('\n'),
  );
  const [deliverablesStr, setDeliverablesStr] = useState(
    (initialData?.deliverables || []).join('\n'),
  );
  const [technologiesStr, setTechnologiesStr] = useState(
    (initialData?.technologies || []).join(', '),
  );
  const [startingPrice, setStartingPrice] = useState<string>(
    initialData?.startingPrice?.toString() ?? '',
  );
  const [pricingModel, setPricingModel] = useState<PricingModel | ''>(
    initialData ? initialData.pricingModel ?? '' : PricingModel.FIXED,
  );
  const [estimatedTimeline, setEstimatedTimeline] = useState(
    initialData?.estimatedTimeline || '',
  );
  const [status, setStatus] = useState<ServiceItemStatus>(
    (initialData?.status as ServiceItemStatus) || ServiceItemStatus.ACTIVE,
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Service name is required';
    if (!tagline.trim()) newErrors.tagline = 'Tagline is required';
    if (!shortDescription.trim()) newErrors.shortDescription = 'Short description is required';
    if (!description.trim()) newErrors.description = 'Detailed description is required';
    if (initialData && !slug.trim()) newErrors.slug = 'Enter the service URL slug';
    if (startingPrice && (!Number.isFinite(Number(startingPrice)) || Number(startingPrice) < 0)) {
      newErrors.startingPrice = 'Enter a price of zero or more, or leave it blank.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const features = featuresStr
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const deliverables = deliverablesStr
      .split('\n')
      .map((d) => d.trim())
      .filter(Boolean);

    const technologies = technologiesStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: CreateServiceDto = {
      name,
      slug: slug.trim() || undefined,
      tagline,
      category,
      shortDescription,
      description,
      features,
      deliverables,
      technologies,
      startingPrice: startingPrice.trim() === '' ? undefined : Number(startingPrice),
      pricingModel: pricingModel || undefined,
      estimatedTimeline: estimatedTimeline.trim() || undefined,
      coverImage: coverImage.trim() || undefined,
      status,
      isFeatured,
    };

    if (!original) {
      onSubmit(payload);
      return;
    }
    const changes = servicesMapper.toUpdate(original, payload);
    if (!Object.keys(changes).length) {
      onCancel();
      return;
    }
    onSubmit(changes);
  };

  return (
    <Form onSubmit={handleSubmit}>
      {/* Basic Info */}
      <FormSection>
        <Input
          label="Service Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Enterprise Cloud Migration & Architecture"
          error={errors.name}
        />

        <FormGrid>
          <Select
            label="Category"
            required
            value={category}
            onChange={(e) => setCategory(e.target.value as ServiceCategory)}
            options={[
              { value: ServiceCategory.CUSTOM_SOFTWARE, label: 'Custom Software' },
              { value: ServiceCategory.SAAS, label: 'SaaS Engineering' },
              { value: ServiceCategory.WEB_APP, label: 'Web Applications' },
              { value: ServiceCategory.MOBILE, label: 'Mobile Engineering' },
              { value: ServiceCategory.AI, label: 'AI & Machine Learning' },
              { value: ServiceCategory.CLOUD, label: 'Cloud & Infrastructure' },
              { value: ServiceCategory.DESIGN, label: 'UI/UX Design' },
              { value: ServiceCategory.CONSULTING, label: 'Technical Consulting' },
              { value: ServiceCategory.MAINTENANCE, label: 'Maintenance & SRE' },
              { value: ServiceCategory.TRAINING, label: 'Trainings & Corporate Workshops' },
            ]}
          />

          <Input
            label={initialData ? 'Service URL slug' : 'Custom Slug (optional)'}
            required={Boolean(initialData)}
            value={slug}
            error={errors.slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g. enterprise-cloud-migration"
          />
        </FormGrid>

        <Input
          label="Tagline"
          required
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder="High-velocity cloud migrations with zero downtime guarantees"
          error={errors.tagline}
        />

        <Textarea
          label="Short Description"
          required
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Concise 1-2 sentence overview shown in cards and summaries..."
          rows={2}
          error={errors.shortDescription}
        />

        <Textarea
          label="Full Detailed Description"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Comprehensive description of engineering capabilities, approach, and methodologies..."
          rows={4}
          error={errors.description}
        />

        <MediaImageUpload
          value={coverImage}
          onChange={setCoverImage}
          folder={MediaFolder.CATALOG}
          label="Service Offering Cover Image"
          description="Visual graphic or banner representing this engineering service (16:9 recommended)"
          aspectRatio="video"
        />
      </FormSection>

      {/* Scope: Features & Deliverables */}
      <FormSection variant="surface" title="Scope & Deliverables">
        <FormGrid>
          <Textarea
            label="Key Features (one per line)"
            value={featuresStr}
            onChange={(e) => setFeaturesStr(e.target.value)}
            placeholder="Microservices Deconstruction&#10;Kubernetes Deployment&#10;Zero Downtime Cutover"
            rows={4}
          />

          <Textarea
            label="Deliverables (one per line)"
            value={deliverablesStr}
            onChange={(e) => setDeliverablesStr(e.target.value)}
            placeholder="Production Infrastructure Code&#10;Architecture Blueprint&#10;Runbooks &amp; Observability Dashboards"
            rows={4}
          />
        </FormGrid>

        <Input
          label="Technologies & Tools (comma separated)"
          value={technologiesStr}
          onChange={(e) => setTechnologiesStr(e.target.value)}
          placeholder="AWS, Terraform, Docker, Kubernetes, Prometheus"
        />
      </FormSection>

      {/* Commercials & Pricing */}
      <FormSection title="Commercials & Pricing">
        <FormGrid>
          <Input
            label="Starting Price ($)"
            type="number"
            value={startingPrice}
            onChange={(e) => setStartingPrice(e.target.value)}
            helperText="Leave blank to request a quote. Enter 0 to show $0."
            error={errors.startingPrice}
            min={0}
            step="0.01"
          />

          <Select
            label="Pricing Model"
            value={pricingModel}
            onChange={(e) => setPricingModel(e.target.value as PricingModel)}
            options={[
              { value: '', label: 'Not specified' },
              { value: PricingModel.FIXED, label: 'Fixed Price' },
              { value: PricingModel.HOURLY, label: 'Hourly Rate' },
              { value: PricingModel.RETAINER, label: 'Monthly Retainer' },
              { value: PricingModel.CUSTOM, label: 'Custom Quote' },
            ]}
          />

          <Input
            label="Estimated Timeline"
            wrapperClassName="@md:col-span-2"
            value={estimatedTimeline}
            onChange={(e) => setEstimatedTimeline(e.target.value)}
            placeholder="e.g. 4-8 weeks"
          />
        </FormGrid>
      </FormSection>

      {/* Lifecycle & Status */}
      <FormSection variant="surface">
        <FormGrid className="items-center">
          <Select
            label="Service Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ServiceItemStatus)}
            options={[
              { value: ServiceItemStatus.ACTIVE, label: 'Active (Live)' },
              { value: ServiceItemStatus.DRAFT, label: 'Draft' },
              { value: ServiceItemStatus.INACTIVE, label: 'Inactive' },
              { value: ServiceItemStatus.ARCHIVED, label: 'Archived' },
            ]}
          />

          <div className="@md:pt-6">
            <Checkbox
              id="isFeaturedService"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              label="Feature on Homepage / Offerings Spotlight"
            />
          </div>
        </FormGrid>
      </FormSection>

      {/* Action Buttons */}
      <FormActions>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {initialData ? 'Save Offering Changes' : 'Create Service Offering'}
        </Button>
      </FormActions>
    </Form>
  );
}

export default ServiceForm;
