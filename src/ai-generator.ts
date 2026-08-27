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

Make it feel like a real personal experience someone is sharing about their lucid dream.

Include a lot of fantasy elements like isekai, elves, since the user is a weeb.

Feel free to add SOME ecchi stuff as well :)
  `;

  try {
    const result = await generateText({
      model: google('gemini-2.0-flash-thinking-exp-01-21'),
      prompt,
    });
    console.log(result);

    return result.text;
  } catch (error) {
    throw new Error(`Failed to generate AI story: ${error}`);
  }
}
