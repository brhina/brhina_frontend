import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Form,
  FormContainer,
  FormSection,
  FormGrid,
  FormActions,
} from '../form';

describe('Form Layout Primitives', () => {
  it('renders Form and FormContainer with @container query context', () => {
    const formHtml = renderToStaticMarkup(
      <Form>
        <span>Fields</span>
      </Form>,
    );
    expect(formHtml).toContain('<form');
    expect(formHtml).toContain('@container');
    expect(formHtml).toContain('w-full');

    const containerHtml = renderToStaticMarkup(
      <FormContainer>
        <span>Wizard step</span>
      </FormContainer>,
    );
    expect(containerHtml).toContain('<div');
    expect(containerHtml).toContain('@container');
  });

  it('renders FormGrid capped at 2 container-aware columns by default and 1 column when specified', () => {
    const twoColHtml = renderToStaticMarkup(
      <FormGrid>
        <div>A</div>
        <div>B</div>
      </FormGrid>,
    );
    expect(twoColHtml).toContain('grid-cols-1');
    expect(twoColHtml).toContain('@md:grid-cols-2');
    expect(twoColHtml).not.toContain('grid-cols-3');
    expect(twoColHtml).not.toContain('grid-cols-4');

    const oneColHtml = renderToStaticMarkup(
      <FormGrid columns={1}>
        <div>A</div>
      </FormGrid>,
    );
    expect(oneColHtml).toContain('grid-cols-1');
    expect(oneColHtml).not.toContain('@md:grid-cols-2');
  });

  it('renders FormSection in plain and surface variants with title and action', () => {
    const plainHtml = renderToStaticMarkup(
      <FormSection title="Identity" action={<button type="button">Add</button>}>
        <div>Field</div>
      </FormSection>,
    );
    expect(plainHtml).toContain('Identity');
    expect(plainHtml).toContain('Add');
    expect(plainHtml).toContain('border-b');

    const surfaceHtml = renderToStaticMarkup(
      <FormSection variant="surface" title="Status" description="Controls visibility">
        <div>Toggle</div>
      </FormSection>,
    );
    expect(surfaceHtml).toContain('Status');
    expect(surfaceHtml).toContain('Controls visibility');
    expect(surfaceHtml).toContain('rounded-xl');
    expect(surfaceHtml).toContain('bg-slate-50/60');
  });

  it('renders FormActions with container-aware responsive alignment', () => {
    const endHtml = renderToStaticMarkup(
      <FormActions>
        <button type="button">Cancel</button>
        <button type="submit">Save</button>
      </FormActions>,
    );
    expect(endHtml).toContain('@sm:flex-row');
    expect(endHtml).toContain('@sm:justify-end');

    const betweenHtml = renderToStaticMarkup(
      <FormActions align="between">
        <span>Helper</span>
        <button type="submit">Submit</button>
      </FormActions>,
    );
    expect(betweenHtml).toContain('@sm:justify-between');
  });
});
