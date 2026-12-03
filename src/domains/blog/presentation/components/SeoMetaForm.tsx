import type { SeoMeta } from '../../domain/value-objects/seo-meta.vo';
import { Input } from '@/shared/ui/input';
import { Textarea } from '@/shared/ui/textarea';
import { FormSection, FormGrid } from '@/shared/ui/form';

export interface SeoMetaFormProps {
  value?: SeoMeta;
  onChange: (seo: SeoMeta) => void;
}

export function SeoMetaForm({ value = {}, onChange }: SeoMetaFormProps) {
  const handleChange = (field: keyof SeoMeta, val: unknown) => {
    onChange({
      ...value,
      [field]: val,
    });
  };

  return (
    <FormSection
      variant="surface"
      title="Search Engine Optimization (SEO)"
      className="@container"
    >
      <div className="space-y-4">
        <Input
          label="Meta Title"
          value={value.metaTitle || ''}
          onChange={(e) => handleChange('metaTitle', e.target.value)}
          placeholder="Custom title tag for search engines..."
        />

        <Textarea
          label="Meta Description"
          value={value.metaDescription || ''}
          onChange={(e) => handleChange('metaDescription', e.target.value)}
          placeholder="Brief summary shown in Google search results (150-160 chars recommended)..."
          rows={2}
        />

        <Input
          label="Keywords (comma separated)"
          value={(value.keywords || []).join(', ')}
          onChange={(e) =>
            handleChange(
              'keywords',
              e.target.value
                .split(',')
                .map((k) => k.trim())
                .filter(Boolean),
            )
          }
          placeholder="microservices, architecture, scaling"
        />

        <FormGrid>
          <Input
            label="Canonical URL"
            value={value.canonicalUrl || ''}
            onChange={(e) => handleChange('canonicalUrl', e.target.value)}
            placeholder="https://veyroo.tech/blog/..."
          />

          <Input
            label="Open Graph Image URL"
            value={value.ogImage || ''}
            onChange={(e) => handleChange('ogImage', e.target.value)}
            placeholder="https://cdn.veyroo.tech/og/..."
          />
        </FormGrid>
      </div>
    </FormSection>
  );
}

export default SeoMetaForm;
