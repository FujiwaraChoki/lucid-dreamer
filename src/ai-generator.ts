import { generateText } from 'ai';
import { google } from '@ai-sdk/google';

export async function generateLucidDreamingStory(targetLength: number = 3000): Promise<string> {
  const prompt = `Write a captivating, immersive lucid dreaming story that's approximately ${targetLength} words long.

The story should:
- Be written in first person
- Include vivid sensory details and dream-like imagery
- Describe the experience of becoming lucid in a dream
- Include interesting dream control techniques and experiences
- Have a narrative arc with interesting developments
- Be engaging and suitable for listening to before sleep
- Include moments of wonder, exploration, and self-discovery
- Be calming yet engaging in tone

Make it feel like a real personal experience someone is sharing about their lucid dream.`;

  try {
    const result = await generateText({
      model: google('gemini-2.0-flash-thinking-exp-01-21'),
      prompt,
      maxTokens: Math.ceil(targetLength * 1.5), // Account for token-to-word ratio
    });

    return result.text;
  } catch (error) {
    throw new Error(`Failed to generate AI story: ${error}`);
  }
}
