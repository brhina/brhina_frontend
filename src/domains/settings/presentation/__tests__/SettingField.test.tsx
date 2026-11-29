import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { SettingField } from '../components/SettingField';
import { SettingType, SettingGroupEnum } from '../../domain/enums/setting.enums';
import type { SettingEntity } from '../../domain/entities/setting.entity';

describe('SettingField', () => {
  const baseSetting: SettingEntity = {
    id: 's-1',
    key: 'company.name',
    value: 'Veyroo Tech',
    type: SettingType.STRING,
    group: SettingGroupEnum.COMPANY,
    label: 'Company Name',
    description: 'Official corporate legal name',
    isPublic: true,
  };

  it('renders string setting field correctly', () => {
    const html = renderToStaticMarkup(
      <SettingField
        setting={baseSetting}
        value="Veyroo Tech"
        onChange={vi.fn()}
      />,
    );

    expect(html).toContain('Company Name');
    expect(html).toContain('company.name');
    expect(html).toContain('string');
    expect(html).toContain('Public API');
    expect(html).toContain('Veyroo Tech');
  });

  it('renders boolean setting field with toggle label', () => {
    const boolSetting: SettingEntity = {
      id: 's-2',
      key: 'system.maintenanceMode',
      value: false,
      type: SettingType.BOOLEAN,
      group: SettingGroupEnum.SYSTEM,
      label: 'Maintenance Mode',
      isPublic: false,
    };

    const html = renderToStaticMarkup(
      <SettingField
        setting={boolSetting}
        value={false}
        onChange={vi.fn()}
      />,
    );

    expect(html).toContain('Maintenance Mode');
    expect(html).toContain('Protected');
    expect(html).toContain('boolean');
    expect(html).toContain('Status: Inactive / Disabled');
  });

  it('renders secret setting field with reveal and copy buttons', () => {
    const secretSetting: SettingEntity = {
      id: 's-3',
      key: 'mail.smtpPassword',
      value: 'secret123',
      type: SettingType.SECRET,
      group: SettingGroupEnum.EMAIL,
      label: 'SMTP Password',
      isPublic: false,
    };

    const html = renderToStaticMarkup(
      <SettingField
        setting={secretSetting}
        value="secret123"
        onChange={vi.fn()}
      />,
    );

    expect(html).toContain('SMTP Password');
    expect(html).toContain('secret');
    expect(html).toContain('Reveal');
    expect(html).toContain('Copy');
  });

  it('renders modified indicator when value differs from original', () => {
    const html = renderToStaticMarkup(
      <SettingField
        setting={baseSetting}
        value="Veyroo Digital Ltd"
        onChange={vi.fn()}
      />,
    );

    expect(html).toContain('Modified');
  });

  it('hides delete action on core seeded settings while allowing it on custom keys', () => {
    const coreHtml = renderToStaticMarkup(
      <SettingField
        setting={baseSetting}
        value="Veyroo Tech"
        defaultValue="Veyroo Tech"
        onChange={vi.fn()}
        onDelete={vi.fn()}
        canDelete
      />,
    );
    expect(coreHtml).not.toContain('>Delete<');

    const customSetting: SettingEntity = {
      ...baseSetting,
      id: 's-custom',
      key: 'custom.featureBanner',
      label: 'Custom Feature Banner',
    };
    const customHtml = renderToStaticMarkup(
      <SettingField
        setting={customSetting}
        value="Enabled"
        onChange={vi.fn()}
        onDelete={vi.fn()}
        canDelete
      />,
    );
    expect(customHtml).toContain('Delete');
  });

  it('renders structured card inputs without internal icon or step keys for page list settings', () => {
    const processSetting: SettingEntity = {
      id: 's-process',
      key: 'company.process_steps',
      value: [
        {
          step: '01',
          title: 'Architectural Discovery',
          description: 'Audit domain constraints and latency requirements.',
          icon: 'Search',
        },
      ],
      type: SettingType.JSON,
      group: SettingGroupEnum.PAGES,
      label: 'Delivery Process Steps',
      isPublic: true,
    };

    const html = renderToStaticMarkup(
      <SettingField
        setting={processSetting}
        value={processSetting.value}
        onChange={vi.fn()}
      />,
    );

    expect(html).toContain('Stage Title');
    expect(html).toContain('Stage Summary');
    expect(html).toContain('Architectural Discovery');
    expect(html).not.toContain('Prettify JSON');
    expect(html).not.toContain('Search');
  });
});
