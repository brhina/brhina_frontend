import { useState, type FormEvent } from 'react';
import type { CaseStudyEntity, CaseStudyMetric } from '../../domain/entities/case-study.entity';
import type { CreateCaseStudyDto, UpdateCaseStudyDto } from '../../infrastructure/case-studies.dto';
import { CaseStudyStatus, CASE_STUDY_STATUS_LABELS } from '../../domain/enums/case-study-status.enum';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { Select } from '@/shared/ui/select';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import { Trash2 } from 'lucide-react';
import { MediaImageUpload } from '@/domains/media/presentation/components/MediaImageUpload';
import { DocumentUpload } from '@/shared/ui/upload';
import { MediaFolder } from '@/domains/media/domain/enums/media-folder.enum';
import { mediaApi } from '@/domains/media/infrastructure/media.api';

export interface CaseStudyFormProps {
  initialData?: CaseStudyEntity | null;
  onSubmit: (dto: CreateCaseStudyDto | UpdateCaseStudyDto) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CaseStudyForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: CaseStudyFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [client, setClient] = useState(initialData?.client || '');
  const [clientIndustry, setClientIndustry] = useState(initialData?.clientIndustry || '');
  const [clientSize, setClientSize] = useState(initialData?.clientSize || '');
  const [summary, setSummary] = useState(initialData?.summary || '');
  const [challenge, setChallenge] = useState(initialData?.challenge || '');
  const [approach, setApproach] = useState(initialData?.approach || '');
  const [solution, setSolution] = useState(initialData?.solution || '');
  const [results, setResults] = useState(initialData?.results || '');
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [imagesStr, setImagesStr] = useState((initialData?.images || []).join('\n'));
  const [videoUrl, setVideoUrl] = useState(initialData?.videoUrl || '');
  const [technologiesStr, setTechnologiesStr] = useState(
    (initialData?.technologies || []).join(', '),
  );
  const [servicesUsedStr, setServicesUsedStr] = useState(
    (initialData?.servicesUsed || []).join(', '),
  );
  const [duration, setDuration] = useState(initialData?.duration || '');
  const [teamSize, setTeamSize] = useState<string>(
    initialData?.teamSize !== undefined ? String(initialData.teamSize) : '',
  );
  const [downloadable, setDownloadable] = useState(initialData?.downloadable || false);
  const [pdfUrl, setPdfUrl] = useState(initialData?.pdfUrl || '');
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured || false);
  const [status, setStatus] = useState<CaseStudyStatus>(
    (initialData?.status as CaseStudyStatus) || CaseStudyStatus.DRAFT,
  );

  // Dynamic metrics state
  const [metrics, setMetrics] = useState<CaseStudyMetric[]>(
    initialData?.metrics && initialData.metrics.length > 0
      ? initialData.metrics
      : [
          { label: 'Throughput', value: '12,000 TPS', description: 'Peak transaction volume' },
          { label: 'Latency', value: '< 40ms', description: 'p99 ledger settlement' },
        ],
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleAddMetric = () => {
    setMetrics([...metrics, { label: '', value: '', description: '' }]);
  };

  const handleUpdateMetric = (index: number, field: keyof CaseStudyMetric, val: string) => {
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

    if (!title.trim()) newErrors.title = 'Title is required';
    if (!client.trim()) newErrors.client = 'Client name is required';
    if (!clientIndustry.trim()) newErrors.clientIndustry = 'Client industry is required';
    if (!summary.trim()) newErrors.summary = 'Summary is required';
    if (!challenge.trim()) newErrors.challenge = 'Challenge description is required';
    if (!approach.trim()) newErrors.approach = 'Approach description is required';
    if (!solution.trim()) newErrors.solution = 'Solution description is required';
    if (!results.trim()) newErrors.results = 'Results description is required';
    if (!coverImage.trim()) newErrors.coverImage = 'Cover image URL is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload: CreateCaseStudyDto = {
      title: title.trim(),
      slug: slug.trim() || undefined,
      client: client.trim(),
      clientIndustry: clientIndustry.trim(),
      clientSize: clientSize.trim() || undefined,
      summary: summary.trim(),
      challenge: challenge.trim(),
      approach: approach.trim(),
      solution: solution.trim(),
      results: results.trim(),
      coverImage: coverImage.trim(),
      images: imagesStr
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      videoUrl: videoUrl.trim() || undefined,
      technologies: technologiesStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      servicesUsed: servicesUsedStr
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      duration: duration.trim() || undefined,
      teamSize: teamSize ? parseInt(teamSize, 10) : undefined,
      downloadable,
      pdfUrl: pdfUrl.trim() || undefined,
      isFeatured,
      status,
      metrics: metrics.filter((m) => m.label.trim() && m.value.trim()),
    };

    onSubmit(payload);
  };

  return (
    <Form onSubmit={handleSubmit} noValidate>
      {/* Client & Scope */}
      <FormSection title="Enterprise Client & Scope">
        <FormGrid>
          <Input
            label="Case Study Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Instant-Settlement Banking Engine Transformation"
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
          <Input
            label="Client Name *"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="e.g. PaySwift Financial"
            error={errors.client}
          />

          <Input
            label="Client Industry *"
            value={clientIndustry}
            onChange={(e) => setClientIndustry(e.target.value)}
            placeholder="e.g. FinTech, Healthcare, Logistics"
            error={errors.clientIndustry}
          />

          <Input
            label="Client Scale / Size"
            wrapperClassName="@md:col-span-2"
            value={clientSize}
            onChange={(e) => setClientSize(e.target.value)}
            placeholder="e.g. Series B (180 employees)"
          />
        </FormGrid>

        <Textarea
          label="Executive Summary *"
          rows={3}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="High-level narrative of the client engagement and architectural victory..."
          error={errors.summary}
        />
      </FormSection>

      {/* Engineering Deep-Dive Narrative */}
      <FormSection title="Technical Narrative">
        <Textarea
          label="The Bottleneck & Challenge *"
          rows={3}
          value={challenge}
          onChange={(e) => setChallenge(e.target.value)}
          placeholder="Explain the technical constraints, legacy architecture, or failure modes..."
          error={errors.challenge}
        />

        <Textarea
          label="Strategic Approach & Methodology *"
          rows={2}
          value={approach}
          onChange={(e) => setApproach(e.target.value)}
          placeholder="How we structured sprints, automated integration testing, and migrated live data..."
          error={errors.approach}
        />

        <Textarea
          label="The Architectural Solution *"
          rows={3}
          value={solution}
          onChange={(e) => setSolution(e.target.value)}
          placeholder="Detailed distributed design, data pipelines, caching layers, and microservices..."
          error={errors.solution}
        />

        <Textarea
          label="Verified Outcomes & Results *"
          rows={3}
          value={results}
          onChange={(e) => setResults(e.target.value)}
          placeholder="Quantified business results, latency drops, throughput leaps..."
          error={errors.results}
        />
      </FormSection>

      {/* Dynamic Measurable Metrics */}
      <FormSection
        title="Outcome Metrics & Proof Points"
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
          {metrics.map((m, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 @sm:grid-cols-2 @lg:grid-cols-[9.5rem_8rem_minmax(0,1fr)_auto] items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800"
            >
              <Input
                aria-label={`Metric ${idx + 1} label`}
                value={m.label}
                onChange={(e) => handleUpdateMetric(idx, 'label', e.target.value)}
                placeholder="Metric (e.g. Latency)"
              />
              <Input
                aria-label={`Metric ${idx + 1} value`}
                value={m.value}
                onChange={(e) => handleUpdateMetric(idx, 'value', e.target.value)}
                placeholder="Value (e.g. < 40ms)"
              />
              <div className="flex items-center gap-2 @sm:col-span-2 @lg:col-span-1 @lg:contents">
                <Input
                  aria-label={`Metric ${idx + 1} description`}
                  wrapperClassName="flex-1"
                  value={m.description || ''}
                  onChange={(e) => handleUpdateMetric(idx, 'description', e.target.value)}
                  placeholder="Short context (e.g. p99 settlement)"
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

      {/* Stack & Project Parameters */}
      <FormSection title="Technologies & Deliverable Parameters">
        <FormGrid>
          <Input
            label="Technologies (comma-separated)"
            value={technologiesStr}
            onChange={(e) => setTechnologiesStr(e.target.value)}
            placeholder="Go, TypeScript, PostgreSQL, Redis, Docker"
          />

          <Input
            label="Services Used (comma-separated)"
            value={servicesUsedStr}
            onChange={(e) => setServicesUsedStr(e.target.value)}
            placeholder="Custom Software, Cloud Architecture, AI"
          />

          <Input
            label="Duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g. 8 months"
          />

          <Input
            label="Team Size"
            type="number"
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            placeholder="e.g. 6"
          />
        </FormGrid>
      </FormSection>

      {/* Media & Whitepaper PDF */}
      <FormSection title="Media & Whitepaper PDF">
        <MediaImageUpload
          value={coverImage}
          onChange={(url) => {
            setCoverImage(url);
            if (errors.coverImage) setErrors((prev) => ({ ...prev, coverImage: '' }));
          }}
          folder={MediaFolder.PORTFOLIO}
          label="Case Study Cover Image *"
          description="Hero imagery showcased on case study lists and header banner (16:9 recommended)"
          error={errors.coverImage}
          aspectRatio="video"
        />

        <DocumentUpload
          value={pdfUrl}
          onChange={(url) => setPdfUrl(url)}
          uploadFn={async (file) => {
            const res = await mediaApi.upload(file, {
              folder: MediaFolder.GENERAL,
              alt: `Case Study Whitepaper - ${file.name}`,
            });
            return { url: res.url, filename: res.filename, size: res.size };
          }}
          label="Downloadable Whitepaper PDF"
          description="Attach an in-depth whitepaper or report PDF for readers to download"
        />

        <Input
          label="Video Walkthrough URL"
          value={videoUrl}
          onChange={(e) => setVideoUrl(e.target.value)}
          placeholder="https://youtube.com/watch?v=..."
        />

        <Textarea
          label="Supporting Architecture Diagrams / Images (one per line)"
          rows={2}
          value={imagesStr}
          onChange={(e) => setImagesStr(e.target.value)}
          placeholder="https://images.veyroo.tech/diagram1.png&#10;https://images.veyroo.tech/diagram2.png"
        />
      </FormSection>

      {/* Publication & Distribution */}
      <FormSection variant="surface" title="Publication & Distribution">
        <Select
          label="Status *"
          value={status}
          onChange={(e) => setStatus(e.target.value as CaseStudyStatus)}
          options={Object.values(CaseStudyStatus).map((st) => ({
            value: st,
            label: CASE_STUDY_STATUS_LABELS[st],
          }))}
        />

        <FormGrid>
          <Checkbox
            checked={downloadable}
            onChange={(e) => setDownloadable(e.target.checked)}
            label="Enable Whitepaper PDF Download"
          />

          <Checkbox
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            label="Featured Spotlight on Homepage & Case Studies Feed"
          />
        </FormGrid>
      </FormSection>

      {/* Buttons */}
      <FormActions>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={isLoading}>
          {initialData ? 'Update Case Study' : 'Create Case Study'}
        </Button>
      </FormActions>
    </Form>
  );
}
