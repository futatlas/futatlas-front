import { cn } from './cn';

describe('cn', () => {
  it('merges conditional class names and resolves Tailwind utility conflicts', () => {
    const isActive = true;
    const isDisabled = false;

    expect(cn('px-2 py-1 text-sm', isActive && 'px-4', isDisabled && 'opacity-50')).toBe(
      'py-1 text-sm px-4',
    );
  });
});
