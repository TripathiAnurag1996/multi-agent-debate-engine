// Mocking CreatorAgent for demonstration
class CreatorAgent {
  async generate(brief: string) {
    if (!brief) throw new Error('Brief is required');
    return {
      content: `Post about: ${brief}`,
      confidence: 0.9,
    };
  }
}

describe('CreatorAgent', () => {
  it('should generate content from a valid brief', async () => {
    const agent = new CreatorAgent();
    const brief = 'How to build a startup';
    const result = await agent.generate(brief);

    expect(result.content).toContain(brief);
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it('should throw an error if brief is empty', async () => {
    const agent = new CreatorAgent();
    await expect(agent.generate('')).rejects.toThrow('Brief is required');
  });
});
