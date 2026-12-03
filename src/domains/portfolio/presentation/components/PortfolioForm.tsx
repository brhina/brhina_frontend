import { useState, type FormEvent } from 'react';
import type { PortfolioItemEntity, ProjectMetric } from '../../domain/entities/portfolio-item.entity';
import type { CreatePortfolioDto, UpdatePortfolioDto } from '../../infrastructure/portfolio.dto';
import { PortfolioCategory, PORTFOLIO_CATEGORY_LABELS } from '../../domain/enums/portfolio-category.enum';
import { PortfolioItemStatus, PORTFOLIO_STATUS_LABELS } from '../../domain/enums/portfolio-status.enum';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Select } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import { Trash2 } from 'lucide-react';
import { MediaImageUpload } from '@/domains/media/presentation/components/MediaImageUpload';
import { MediaPicker } from '@/domains/media/presentation/components/MediaPicker';
import { MediaFolder } from '@/domains/media/domain/enums/media-folder.enum';

export interface PortfolioFormProps {
  initialData?: PortfolioItemEntity | null;
  onSubmit: (dto: CreatePortfolioDto | UpdatePortfolioDto) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function PortfolioForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: PortfolioFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || '');
  const [client, setClient] = useState(initialData?.client || '');
  const [clientLogo, setClientLogo] = useState(initialData?.clientLogo || '');
  const [category, setCategory] = useState<PortfolioCategory>(
    (initialData?.category as PortfolioCategory) || PortfolioCategory.WEB,
  );
  const [description, setDescription] = useState(initialData?.description || '');
  const [challenge, setChallenge] = useState(initialData?.challenge || '');
  const [solution, setSolution] = useState(initialData?.solution || '');
  const [results, setResults] = useState(initialData?.results || '');
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [imagesStr, setImagesStr] = useState((initialData?.images || []).join('\n'));
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl || '');
  const [liveUrl, setLiveUrl] = useState(initialData?.liveUrl || '');
  const [githubUrl, setGithubUrl] = useState(initialData?.githubUrl || '');
  const [technologiesStr, setTechnologiesStr] = useState(
    (initialData?.technologies || []).join(', '),
  );
  const [servicesStr, setServicesStr] = useState(
    (initialData?.services || []).join(', '),
  );
  const [duration, setDuration] = useState(initialData?.duration || '');
  const [teamSize, setTeamSize] = useState<string>(
    initialData?.teamSize !== undefined ? String(initialData.teamSize) : '',
  );
  const [status, setStatus] = useState<PortfolioItemStatus>(
    (initialData?.status as PortfolioItemStatus) || PortfolioItemStatus.DRAFT,
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [isConfidential, setIsConfidential] = useState(initialData?.isConfidential || false);
  const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState(false);

  // Dynamic metrics state
  const [metrics, setMetrics] = useState<ProjectMetric[]>(
    initialData?.metrics && initialData.metrics.length > 0
      ? initialData.metrics
      : [
          { label: 'Throughput Increase', value: '350%', icon: 'zap' },
          { label: 'Latency Reduction', value: '92%', icon: 'bolt' },
        ],
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleAddMetric = () => {
    setMetrics([...metrics, { label: '', value: '', icon: 'bolt' }]);
  };

  const handleUpdateMetric = (index: number, field: keyof ProjectMetric, val: string) => {
    const updated = [...metrics];
    updated[index] = { ...updated[index], [field]: val };
    setMetrics(updated);
  };

  const handleRemoveMetric = (index: number) => {
    setMetrics(metrics.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!title.trim()) newErrors.title = 'Project title is required';
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!coverImage.trim()) newErrors.coverImage = 'Cover image URL is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload: CreatePortfolioDto = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      subtitle: subtitle.trim() || undefined,
      client: client.trim() || undefined,
      clientLogo: clientLogo.trim() || undefined,
      category,
      description: description.trim(),
      challenge: challenge.trim() || undefined,
      solution: solution.trim() || undefined,
      results: results.trim() || undefined,
      coverImage: coverImage.trim(),
      images: imagesStr
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      videoUrl: videoUrl.trim() || undefined,
      liveUrl: liveUrl.trim() || undefined,
      githubUrl: githubUrl.trim() || undefined,
      technologies: technologiesStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      services: servicesStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      duration: duration.trim() || undefined,
      teamSize: teamSize ? parseInt(teamSize, 10) : undefined,
      status,
      isFeatured,
      isConfidential,
      metrics: metrics.filter((m) => m.label.trim() && m.value.trim()),
    };

    onSubmit(payload);
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {/* Basic Info */}
      <FormSection title="Project Identity & Scope">
        <FormGrid>
          <Input
            label="Project Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Distributed Core Banking Engine"
            error={errors.title}
          />

          <Input
            label="URL Slug (Optional)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="leave blank to auto-generate"
          />
        </FormGrid>

        <FormGrid>
          <Select
            label="Category *"
            value={category}
            onChange={(e) => setCategory(e.target.value as PortfolioCategory)}
            options={Object.values(PortfolioCategory).map((cat) => ({
              value: cat,
              label: PORTFOLIO_CATEGORY_LABELS[cat],
            }))}
          />

          <Select
            label="Status *"
            value={status}
            onChange={(e) => setStatus(e.target.value as PortfolioItemStatus)}
            options={Object.values(PortfolioItemStatus).map((st) => ({
              value: st,
              label: PORTFOLIO_STATUS_LABELS[st],
            }))}
          />

          <Input
            label="Client Name"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="e.g. Apex Financial Corp"
          />

          <Input
            label="Client Logo URL"
            value={clientLogo}
            onChange={(e) => setClientLogo(e.target.value)}
            placeholder="https://.../logo.svg"
          />
        </FormGrid>

        <Input
          label="Subtitle / Tagline"
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="e.g. Real-time multi-asset wealth management dashboard"
        />

        <Textarea
          label="Executive Summary / Overview *"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="High-level engineering overview of what was built..."
          error={errors.description}
        />
      </FormSection>

      {/* Engineering Narrative (Challenge, Solution, Results) */}
      <FormSection title="Engineering Narrative">
        <Textarea
          label="The Architectural Challenge"
          rows={2}
          value={challenge}
          onChange={(e) => setChallenge(e.target.value)}
          placeholder="Existing bottlenecks, latency issues, or scale constraints..."
        />

        <Textarea
          label="The Engineering Solution"
          rows={2}
          value={solution}
          onChange={(e) => setSolution(e.target.value)}
          placeholder="Distributed architecture, consensus mechanisms, caching tiers..."
        />

        <Textarea
          label="Measurable Results"
          rows={2}
          value={results}
          onChange={(e) => setResults(e.target.value)}
          placeholder="Operational throughput gains, latency drops, cost reductions..."
        />
      </FormSection>

      {/* Dynamic Key Outcome Metrics */}
      <FormSection
        title="Key Outcome Metrics"
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddMetric}
            className="text-xs"
          >
            Add Metric
          </Button>
        }
      >
        <div className="space-y-3">
          {metrics.map((metric, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-[minmax(0,1fr)_8.5rem_8.5rem_auto] items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
            >
              <Input
                aria-label={`Metric ${idx + 1} label`}
                wrapperClassName="@sm:col-span-2 @lg:col-span-1"
                value={metric.label}
                onChange={(e) => handleUpdateMetric(idx, 'label', e.target.value)}
                placeholder="Metric Label (e.g. Throughput)"
              />
              <Input
                aria-label={`Metric ${idx + 1} value`}
                value={metric.value}
                onChange={(e) => handleUpdateMetric(idx, 'value', e.target.value)}
                placeholder="Value (e.g. 350%)"
              />
              <div className="flex items-center gap-2 @lg:contents">
                <Select
                  aria-label={`Metric ${idx + 1} icon`}
                  wrapperClassName="flex-1 @lg:w-full"
                  value={metric.icon || 'bolt'}
                  onChange={(e) => handleUpdateMetric(idx, 'icon', e.target.value)}
                  options={[
                    { value: 'bolt', label: 'Bolt / Zap' },
                    { value: 'speed', label: 'Trending' },
                    { value: 'clock', label: 'Clock' },
                    { value: 'shield', label: 'Shield' },
                    { value: 'database', label: 'Database' },
                    { value: 'cpu', label: 'CPU' },
                  ]}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveMetric(idx)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer shrink-0"
                  title="Remove Metric"
                  aria-label={`Remove metric ${idx + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </FormSection>

      {/* Tech Stack & Team Scope */}
      <FormSection title="Tech Stack & Project Parameters">
        <FormGrid>
          <Input
            label="Technologies (comma-separated)"
            value={technologiesStr}
            onChange={(e) => setTechnologiesStr(e.target.value)}
            placeholder="React, TypeScript, NestJS, Kafka, Redis"
          />

          <Input
            label="Services Provided (comma-separated)"
            value={servicesStr}
            onChange={(e) => setServicesStr(e.target.value)}
            placeholder="Cloud Architecture, Backend Engineering"
          />
        </FormGrid>

        <FormGrid>
          <Input
            label="Project Duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g. 6 months"
          />

          <Input
            label="Engineering Team Size"
            type="number"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            placeholder="e.g. 8"
          />
        </FormGrid>
      </FormSection>

      {/* Media & External Links */}
      <FormSection title="Media & External Links">
        <MediaImageUpload
          value={coverImage}
          onChange={(url) => {
            setCoverImage(url);
            if (errors.coverImage) setErrors((prev) => ({ ...prev, coverImage: '' }));
          }}
          folder={MediaFolder.PORTFOLIO}
          label="Project Showcase Cover Image *"
          description="Hero thumbnail displayed in project cards and gallery header (16:9 recommended)"
          error={errors.coverImage}
          aspectRatio="video"
        />

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="portfolio-gallery-images"
              className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Gallery Images (one URL per line)
            </label>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setIsGalleryPickerOpen(true)}
              className="text-xs text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              <span>Add from Media Library</span>
            </Button>
          </div>
          <Textarea
            id="portfolio-gallery-images"
            rows={3}
            value={imagesStr}
            onChange={(e) => setImagesStr(e.target.value)}
            placeholder="https://images.unsplash.com/photo-1...&#10;https://images.unsplash.com/photo-2..."
          />
          <MediaPicker
            isOpen={isGalleryPickerOpen}
            onClose={() => setIsGalleryPickerOpen(false)}
            onSelect={(media) => {
              if (media.url) {
                setImagesStr((prev) => (prev ? `${prev}\n${media.url}` : media.url));
              }
            }}
            defaultFolder={MediaFolder.PORTFOLIO}
            title="Select Gallery Screenshot from Media Library"
          />
        </div>

        <FormGrid>
          <Input
            label="Live Application URL"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
            placeholder="https://apexpay.io"
          />

          <Input
            label="Source Repository URL"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/..."
          />

          <Input
            label="Video Showcase URL"
            wrapperClassName="@md:col-span-2"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
          />
        </FormGrid>
      </FormSection>

      {/* Badges / Flags */}
      <FormSection variant="surface" title="Visibility & Spotlight">
        <FormGrid>
          <Checkbox
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            label="Featured in Homepage & Spotlights"
          />

          <Checkbox
            checked={isConfidential}
            onChange={(e) => setIsConfidential(e.target.checked)}
            label="Confidential Project (Redacts client identity in public views)"
          />
        </FormGrid>
      </FormSection>

      {/* Buttons */}
      <FormActions>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {initialData ? 'Update Project' : 'Create Project'}
        </Button>
      </FormActions>
    </Form>
  );
}
