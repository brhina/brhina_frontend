import { describe, expect, it } from 'vitest';
import {
  readList,
  readString,
  selectCompany,
  selectContact,
  selectLegal,
  selectProofPoints,
} from './settings.selectors';

describe('public settings after an edit', () => {
  it('respects intentionally cleared strings and lists, including stored JSON', () => {
    expect(selectCompany({ 'company.phone': '' }).phone).toBe('');
    expect(selectContact({ 'contact.headquarters': '' }).headquarters).toBe('');
    expect(selectLegal({ 'legal.entityName': '' }).entityName).toBe('');
    expect(selectProofPoints({ 'company.proof_points': [] })).toEqual([]);
    expect(readList({ 'company.values': '[]' }, 'company.values')).toEqual([]);
    expect(readString({ title: '' }, 'title', 'old title')).toBe('');
  });
});
