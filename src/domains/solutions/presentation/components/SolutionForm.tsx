import { useState, type FormEvent } from 'react';
import type { SolutionEntity } from '../../domain/entities/solution.entity';
import type { CreateSolutionDto, UpdateSolutionDto } from '../../infrastructure/solutions.dto';
import { SolutionStatus } from '../../domain/enums/solution-status.enum';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Select } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import { MediaImageUpload } from '@/domains/media/presentation/components/MediaImageUpload';
import { MediaFolder } from '@/domains/media/domain/enums/media-folder.enum';

export interface SolutionFormProps {
  initialData?: SolutionEntity | null;
  onSubmit: (dto: CreateSolutionDto | UpdateSolutionDto) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function SolutionForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: SolutionFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [tagline, setTagline] = useState(initialData?.tagline || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [industriesStr, setIndustriesStr] = useState(
    (initialData?.industries || []).join(', '),
  );
  const [featuresStr, setFeaturesStr] = useState(
    (initialData?.features || []).join('\n'),
  );
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [status, setStatus] = useState<SolutionStatus>(
    (initialData?.status as SolutionStatus) || SolutionStatus.ACTIVE,
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'Solution name is required';
    if (!tagline.trim()) newErrors.tagline = 'Tagline is required';
    if (!description.trim()) newErrors.description = 'Description is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const industries = industriesStr
      .split(',')
      .map((i) => i.trim())
      .filter(Boolean);

    const features = featuresStr
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const payload: CreateSolutionDto = {
      name,
      slug: slug.trim() || undefined,
      tagline,
      description,
      industries,
      features,
      coverImage: coverImage.trim() || undefined,
      status,
      isFeatured,
    };

    onSubmit(payload);
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {/* Basic info */}
      <FormSection>
        <Input
          label="Solution Blueprint Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Distributed Real-Time Financial Ledger"
          error={errors.name}
        />

        <FormGrid>
          <Input
            label="Custom Slug (optional)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g. financial-ledger-solution"
          />

          <Input
            label="Target Industries (comma separated)"
            value={industriesStr}
            onChange={(e) => setIndustriesStr(e.target.value)}
            placeholder="Fintech, Banking, Enterprise"
          />
        </FormGrid>

        <Input
          label="Tagline"
          required
          value={tagline}
          onChange={(e) => setTagline(e.target.value)}
          placeholder="Ultra-low latency, double-entry immutable transaction system"
          error={errors.tagline}
        />

        <Textarea
          label="Solution Overview & Architecture Description"
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detailed architectural breakdown, business challenges solved, and technical specifications..."
          rows={4}
          error={errors.description}
        />
      </FormSection>

      {/* Features & Architecture Elements */}
      <FormSection variant="surface">
        <Textarea
          label="Architectural Features & Components (one per line)"
          value={featuresStr}
          onChange={(e) => setFeaturesStr(e.target.value)}
          placeholder="Zero Data Loss Raft Consensus&#10;Sub-millisecond Transaction Ingestion&#10;Automated Regulatory Audit Trail"
          rows={4}
        />
      </FormSection>

      {/* Visual & Status */}
      <FormSection>
        <MediaImageUpload
          value={coverImage}
          onChange={setCoverImage}
          folder={MediaFolder.PORTFOLIO}
          label="Architectural Blueprint / Diagram"
          description="System architecture blueprint or topology diagram displayed in solution overview"
          aspectRatio="video"
        />

        <FormSection variant="surface">
          <FormGrid className="items-center">
            <Select
              label="Lifecycle Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as SolutionStatus)}
              options={[
                { value: SolutionStatus.ACTIVE, label: 'Active (Showcased)' },
                { value: SolutionStatus.DRAFT, label: 'Draft' },
                { value: SolutionStatus.INACTIVE, label: 'Inactive' },
                { value: SolutionStatus.ARCHIVED, label: 'Archived' },
              ]}
            />

            <div className="@md:pt-6">
              <Checkbox
                id="isFeaturedSolution"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                label="Feature in Solutions Spotlight"
              />
            </div>
          </FormGrid>
        </FormSection>
      </FormSection>

      {/* Action Buttons */}
      <FormActions>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {initialData ? 'Save Solution Changes' : 'Create Solution Blueprint'}
        </Button>
      </FormActions>
    </Form>
  );
}

export default SolutionForm;
