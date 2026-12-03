import React, { useState } from 'react';
import { useCreateJobPosting } from '../../application/use-cases/useCreateJobPosting';
import { useUpdateJobPosting } from '../../application/use-cases/useUpdateJobPosting';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Form, FormSection, FormGrid, FormActions } from '@/shared/ui/form';
import { Input } from '@/shared/ui/input';
import { Select } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import { slugify } from '@/shared/utils/string';
import { X } from 'lucide-react';
import type { JobPostingEntity } from '../../domain/entities/job-posting.entity';
import type {
  ExperienceLevel,
  JobPostingStatus,
  JobType,
  WorkMode,
} from '../../domain/enums/job-posting.enums';
import type { CreateJobPostingDto } from '../../infrastructure/careers.dto';

interface JobPostingFormProps {
  initialData?: JobPostingEntity | null;
  onSuccess?: () => void;
  onCancel?: () => void;
  className?: string;
}

interface BulletListInputProps {
  label: string;
  inputValue: string;
  onInputChange: (val: string) => void;
  onAdd: () => void;
  items: string[];
  onRemove: (idx: number) => void;
  placeholder: string;
}

function BulletListInput({
  label,
  inputValue,
  onInputChange,
  onAdd,
  items,
  onRemove,
  placeholder,
}: BulletListInputProps) {
  return (
    <div className="space-y-2">
      <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>
      <div className="flex items-start gap-2">
        <Input
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              onAdd();
            }
          }}
          placeholder={placeholder}
        />
        <Button
          type="button"
          variant="outline"
          size="md"
          onClick={onAdd}
          className="shrink-0 h-[42px]"
        >
          Add
        </Button>
      </div>
      {items.length > 0 && (
        <ul className="space-y-1.5 pt-1">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => onRemove(idx)}
                className="text-slate-400 hover:text-red-500 shrink-0 cursor-pointer"
                aria-label={`Remove item ${idx + 1}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export const JobPostingForm: React.FC<JobPostingFormProps> = ({
  initialData,
  onSuccess,
  onCancel,
  className = '',
}) => {
  const isEditing = Boolean(initialData && initialData.id);
  const createMutation = useCreateJobPosting();
  const updateMutation = useUpdateJobPosting();

  // Controlled Form State
  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || '');
  const [department, setDepartment] = useState(
    initialData?.department || 'Engineering',
  );
  const [type, setType] = useState<JobType>(
    initialData?.type || 'full-time',
  );
  const [mode, setMode] = useState<WorkMode>(
    initialData?.mode || 'remote',
  );
  const [location, setLocation] = useState(initialData?.location || '');
  const [description, setDescription] = useState(
    initialData?.description || '',
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    initialData?.experienceLevel || 'senior',
  );
  const [salaryMin, setSalaryMin] = useState<string>(
    initialData?.salaryMin ? String(initialData.salaryMin) : '',
  );
  const [salaryMax, setSalaryMax] = useState<string>(
    initialData?.salaryMax ? String(initialData.salaryMax) : '',
  );
  const [salaryCurrency, setSalaryCurrency] = useState(
    initialData?.salaryCurrency || 'USD',
  );
  const [isUrgent, setIsUrgent] = useState(initialData?.isUrgent || false);
  const [status, setStatus] = useState<JobPostingStatus>(
    initialData?.status || 'open',
  );
  const [closingDate, setClosingDate] = useState(
    initialData?.closingDate
      ? new Date(initialData.closingDate).toISOString().split('T')[0]
      : '',
  );

  // Arrays
  const [requirements, setRequirements] = useState<string[]>(
    initialData?.requirements || [],
  );
  const [reqInput, setReqInput] = useState('');

  const [niceToHave, setNiceToHave] = useState<string[]>(
    initialData?.niceToHave || [],
  );
  const [niceInput, setNiceInput] = useState('');

  const [benefits, setBenefits] = useState<string[]>(
    initialData?.benefits || [
      'Competitive compensation & equity options',
      'Flexible remote work & tech equipment stipend',
      'Comprehensive health coverage',
      'Continuous learning budget',
    ],
  );
  const [benefitInput, setBenefitInput] = useState('');

  const [technologies, setTechnologies] = useState<string[]>(
    initialData?.technologies || [],
  );
  const [techInput, setTechInput] = useState('');

  // Auto-generate slug from title
  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing || !slug) {
      setSlug(slugify(val));
    }
  };

  // Add items
  const addRequirement = () => {
    const trimmed = reqInput.trim();
    if (trimmed && !requirements.includes(trimmed)) {
      setRequirements([...requirements, trimmed]);
      setReqInput('');
    }
  };

  const removeRequirement = (idx: number) => {
    setRequirements(requirements.filter((_, i) => i !== idx));
  };

  const addNiceToHave = () => {
    const trimmed = niceInput.trim();
    if (trimmed && !niceToHave.includes(trimmed)) {
      setNiceToHave([...niceToHave, trimmed]);
      setNiceInput('');
    }
  };

  const removeNiceToHave = (idx: number) => {
    setNiceToHave(niceToHave.filter((_, i) => i !== idx));
  };

  const addBenefit = () => {
    const trimmed = benefitInput.trim();
    if (trimmed && !benefits.includes(trimmed)) {
      setBenefits([...benefits, trimmed]);
      setBenefitInput('');
    }
  };

  const removeBenefit = (idx: number) => {
    setBenefits(benefits.filter((_, i) => i !== idx));
  };

  const addTech = () => {
    const trimmed = techInput.trim();
    if (trimmed && !technologies.includes(trimmed)) {
      setTechnologies([...technologies, trimmed]);
      setTechInput('');
    }
  };

  const removeTech = (item: string) => {
    setTechnologies(technologies.filter((t) => t !== item));
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Role title is required.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Role description is required.');
      return;
    }

    const payload: CreateJobPostingDto = {
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      department,
      type,
      mode,
      location: location.trim() || undefined,
      description: description.trim(),
      requirements,
      niceToHave,
      benefits,
      technologies,
      experienceLevel,
      salaryMin: salaryMin ? Number(salaryMin) : undefined,
      salaryMax: salaryMax ? Number(salaryMax) : undefined,
      salaryCurrency,
      isUrgent,
      closingDate: closingDate ? new Date(closingDate).toISOString() : null,
      status,
    };

    try {
      if (isEditing && initialData?.id) {
        await updateMutation.mutateAsync({
          id: initialData.id,
          data: payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onSuccess?.();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Failed to save job posting';
      setErrorMsg(msg);
    }
  };

  return (
    <Form onSubmit={handleSubmit} noValidate className={className}>
      {errorMsg && (
        <div className="p-3 text-xs rounded-lg bg-red-50 border border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {/* Row 1: Title & Slug */}
      <FormGrid>
        <Input
          label="Role Title *"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="e.g. Senior Distributed Systems Engineer"
          required
        />
        <Input
          label="URL Slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="senior-distributed-systems-engineer"
        />
      </FormGrid>

      {/* Role Classification & Logistics */}
      <FormGrid>
        <Select
          label="Department *"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          options={[
            { value: 'Engineering', label: 'Engineering' },
            { value: 'Design', label: 'Design & UX' },
            { value: 'DevOps', label: 'DevOps & Cloud' },
            { value: 'Product', label: 'Product Management' },
            { value: 'Operations', label: 'Operations' },
            { value: 'Security', label: 'Cybersecurity' },
          ]}
        />

        <Select
          label="Experience Level *"
          value={experienceLevel}
          onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
          options={[
            { value: 'junior', label: 'Junior (1-3 yrs)' },
            { value: 'mid', label: 'Mid-Level (3-5 yrs)' },
            { value: 'senior', label: 'Senior (5-8 yrs)' },
            { value: 'lead', label: 'Lead / Principal (8+ yrs)' },
          ]}
        />

        <Select
          label="Work Mode *"
          value={mode}
          onChange={(e) => setMode(e.target.value as WorkMode)}
          options={[
            { value: 'remote', label: 'Remote' },
            { value: 'hybrid', label: 'Hybrid' },
            { value: 'on-site', label: 'On-Site' },
          ]}
        />

        <Select
          label="Job Type *"
          value={type}
          onChange={(e) => setType(e.target.value as JobType)}
          options={[
            { value: 'full-time', label: 'Full-Time' },
            { value: 'part-time', label: 'Part-Time' },
            { value: 'contract', label: 'Contract' },
            { value: 'internship', label: 'Internship' },
          ]}
        />

        <Input
          label="Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. Addis Ababa / Mekelle, Ethiopia or Worldwide"
        />

        <Select
          label="Publication Status *"
          value={status}
          onChange={(e) => setStatus(e.target.value as JobPostingStatus)}
          options={[
            { value: 'open', label: 'Open (Active)' },
            { value: 'draft', label: 'Draft' },
            { value: 'paused', label: 'Paused' },
            { value: 'closed', label: 'Closed' },
          ]}
        />
      </FormGrid>

      {/* Compensation & Timeline */}
      <FormSection variant="surface" title="Compensation & Timeline">
        <FormGrid>
          <Input
            label="Minimum Salary"
            type="number"
            value={salaryMin}
            onChange={(e) => setSalaryMin(e.target.value)}
            placeholder="4500"
          />
          <Input
            label="Maximum Salary"
            type="number"
            value={salaryMax}
            onChange={(e) => setSalaryMax(e.target.value)}
            placeholder="7500"
          />
          <Input
            label="Currency"
            value={salaryCurrency}
            onChange={(e) => setSalaryCurrency(e.target.value)}
            placeholder="USD"
          />
          <Input
            label="Closing Date (Optional)"
            type="date"
            value={closingDate}
            onChange={(e) => setClosingDate(e.target.value)}
          />
        </FormGrid>

        <Checkbox
          id="isUrgent"
          checked={isUrgent}
          onChange={(e) => setIsUrgent(e.target.checked)}
          label="Flag as Urgent Hiring Priority 🔥"
        />
      </FormSection>

      {/* Description */}
      <Textarea
        label="Role Overview & Mission *"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Detailed description of the role, challenges, impact, and day-to-day responsibilities..."
        rows={5}
        required
      />

      {/* Technologies Tag Adder */}
      <div className="space-y-2">
        <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
          Required Tech Stack & Tools
        </label>
        <div className="flex items-start gap-2">
          <Input
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTech();
              }
            }}
            placeholder="Type technology (e.g. NestJS, Docker, Go) and press Add"
          />
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={addTech}
            className="shrink-0 h-[42px]"
          >
            Add
          </Button>
        </div>
        {technologies.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {technologies.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-brand-500/10 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400 border border-brand-500/20 dark:border-brand-800"
              >
                <span>{tech}</span>
                <button
                  type="button"
                  onClick={() => removeTech(tech)}
                  className="hover:text-red-500 ml-0.5 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <BulletListInput
        label="Requirements & Qualifications"
        inputValue={reqInput}
        onInputChange={setReqInput}
        onAdd={addRequirement}
        items={requirements}
        onRemove={removeRequirement}
        placeholder="Add key qualification bullet point..."
      />

      <BulletListInput
        label="Nice-to-Have Skills"
        inputValue={niceInput}
        onInputChange={setNiceInput}
        onAdd={addNiceToHave}
        items={niceToHave}
        onRemove={removeNiceToHave}
        placeholder="Add bonus / nice-to-have skill..."
      />

      <BulletListInput
        label="Perks & Benefits"
        inputValue={benefitInput}
        onInputChange={setBenefitInput}
        onAdd={addBenefit}
        items={benefits}
        onRemove={removeBenefit}
        placeholder="Add perk / benefit bullet point..."
      />

      {/* Form Submission Buttons */}
      <FormActions>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          disabled={isPending}
          className="min-w-32"
        >
          {isPending
            ? 'Saving...'
            : isEditing
              ? 'Update Role'
              : 'Publish Role'}
        </Button>
      </FormActions>
    </Form>
  );
};
