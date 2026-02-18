import { z } from 'zod';

const postSchema = z.object({
  brief: z.string().min(30).max(500),
  targetAudience: z.string().optional(),
  tone: z.string().optional(),
});

describe('API Generate Route Validation', () => {
  it('should validate correctly formatted input', () => {
    const input = {
      brief: 'This is a valid brief that is over thirty characters long for testing.',
      targetAudience: 'Founders',
    };
    const result = postSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it('should fail if brief is too short', () => {
    const input = {
      brief: 'Too short',
    };
    const result = postSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it('should fail if brief is too long', () => {
    const input = {
      brief: 'a'.repeat(501),
    };
    const result = postSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});
