import { describe, expect, it } from 'vitest';
import { validateResourceListing } from './resourceValidation';

const validListing = {
  title: 'Clean cardboard',
  category: 'Paper' as const,
  description: 'Dry, flattened boxes.',
  quantity: 25,
  unit: 'kg',
  condition: 'good' as const,
  availableFrom: '2026-08-23T10:00',
  availableUntil: '2026-08-24T10:00',
  pickupAddress: '1 Green Street',
  city: 'Vellore',
};

describe('Module 2 resource validation', () => {
  it('accepts a complete listing', () => {
    expect(validateResourceListing(validListing)).toEqual({});
  });

  it('requires useful quantity and pickup details', () => {
    const errors = validateResourceListing({ ...validListing, quantity: 0, pickupAddress: '' });
    expect(errors.quantity).toBeTruthy();
    expect(errors.pickupAddress).toBeTruthy();
  });

  it('rejects an end time before the start time', () => {
    const errors = validateResourceListing({ ...validListing, availableUntil: '2026-08-22T10:00' });
    expect(errors.availableUntil).toBeTruthy();
  });
});