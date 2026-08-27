import React, { useState, useEffect } from 'react';
import { Box, Text, Newline, useInput } from 'ink';
import Spinner from 'ink-spinner';
import type { TTSMetadata } from './tts';

type AppState = 'menu' | 'reddit' | 'ai' | 'processing' | 'complete' | 'error';

interface AppProps {
  onExit: () => void;
}

export default function App({ onExit }: AppProps) {
  const [state, setState] = useState<AppState>('menu');
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [outputPath, setOutputPath] = useState<string>('');
  const [storyTitle, setStoryTitle] = useState<string>('');
  const [storyText, setStoryText] = useState<string>('');
  const [metadata, setMetadata] = useState<TTSMetadata | null>(null);

  useInput((input, key) => {
    if (key.escape || input === 'q') {
      onExit();
      return;
    }

    if (state === 'menu') {
      if (input === '1') {
        setState('reddit');
      } else if (input === '2') {
        setState('ai');
      }
    } else if (state === 'complete' || state === 'error') {
      if (input === 'r') {
        setState('menu');
        setStatus('');
        setError('');
        setOutputPath('');
        setStoryTitle('');
        setStoryText('');
        setMetadata(null);
      }
    }
  });

  useEffect(() => {
    if (state === 'reddit') {
      processRedditStory();
    } else if (state === 'ai') {
      processAIStory();
    }
  }, [state]);

  const processRedditStory = async () => {
    setState('processing');
    setStatus('Fetching stories from r/LucidDreaming...');

    try {
      const { fetchLucidDreamingStories } = await import('./reddit');
      const stories = await fetchLucidDreamingStories(20);

      if (stories.length === 0) {
        throw new Error('No suitable stories found');
      }

      // Pick a random story
      const story = stories[Math.floor(Math.random() * stories.length)];
      setStoryTitle(story.title);
      setStoryText(story.text);
      setStatus(`Selected: "${story.title}"`);

      await generateAudio(story.title, story.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  };

  const processAIStory = async () => {
    setState('processing');
    setStatus('Generating lucid dreaming story with AI...');

    try {
      const { generateLucidDreamingStory } = await import('./ai-generator');
      const generatedStory = await generateLucidDreamingStory(3000);

      const title = 'AI Generated Lucid Dream';
      setStoryTitle(title);
      setStoryText(generatedStory);
      setStatus('Story generated successfully');

      await generateAudio(title, generatedStory);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  };

  const generateAudio = async (title: string, text: string) => {
    try {
      setStatus('Converting to speech with ElevenLabs...');

      const { textToSpeech, moveToDownloads } = await import('./tts');
      const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
      const filename = `${title.substring(0, 50).replace(/[^a-z0-9]/gi, '_')}_${timestamp}.mp3`;
      const tempPath = `/tmp/${filename}`;

      const ttsMetadata = await textToSpeech(text, tempPath);

      setStatus('Moving to Downloads...');
      const finalPath = await moveToDownloads(tempPath, filename);

      setOutputPath(finalPath);
      setMetadata({ ...ttsMetadata, outputPath: finalPath });
      setStatus('Complete!');
      setState('complete');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  };

  if (state === 'menu') {
    return (
      <Box flexDirection="column" padding={1}>
        <Text bold color="cyan">
          🌙 Lucid Dreamer - Story Generator & Narrator
        </Text>
        <Newline />
        <Text>Select an option:</Text>
        <Newline />
        <Text>  <Text color="green">[1]</Text> Fetch story from Reddit (r/LucidDreaming)</Text>
        <Text>  <Text color="green">[2]</Text> Generate AI story with Gemini</Text>
        <Newline />
        <Text dimColor>Press ESC or Q to quit</Text>
      </Box>
    );
  }

  if (state === 'processing') {
    return (
      <Box flexDirection="column" padding={1}>
        <Text bold color="cyan">
          🌙 Lucid Dreamer
        </Text>
        <Newline />
        <Box>
          <Text color="yellow">
            <Spinner type="dots" /> {status}
          </Text>
        </Box>
        {storyTitle && (
          <>
            <Newline />
            <Text bold color="magenta">📖 {storyTitle}</Text>
            <Newline />
            <Box borderStyle="round" borderColor="gray" paddingX={1} flexDirection="column">
              <Text dimColor>
                {storyText.length > 500
                  ? storyText.substring(0, 500) + '...'
                  : storyText}
              </Text>
            </Box>
          </>
        )}
      </Box>
    );
  }

  if (state === 'complete') {
    return (
      <Box flexDirection="column" padding={1}>
        <Text bold color="cyan">
          🌙 Lucid Dreamer
        </Text>
        <Newline />
        <Text color="green">✓ {status}</Text>
        <Newline />

        {storyTitle && (
          <>
            <Text bold color="magenta">📖 Story: {storyTitle}</Text>
            <Newline />
            <Box borderStyle="round" borderColor="gray" paddingX={1} flexDirection="column">
              <Text dimColor>
                {storyText.length > 300
                  ? storyText.substring(0, 300) + '...'
                  : storyText}
              </Text>
            </Box>
            <Newline />
          </>
        )}

        {metadata && (
          <>
            <Text bold color="cyan">🎙️  Audio Details</Text>
            <Box flexDirection="column" paddingLeft={2}>
              <Text>
                <Text color="gray">Voice:</Text> <Text color="green">{metadata.voiceName}</Text>
              </Text>
              <Text>
                <Text color="gray">Model:</Text> <Text color="green">{metadata.modelId}</Text>
              </Text>
              <Text>
                <Text color="gray">File Size:</Text> <Text color="green">{(metadata.fileSize / 1024 / 1024).toFixed(2)} MB</Text>
              </Text>
              <Text>
                <Text color="gray">Generated:</Text> <Text color="green">{new Date(metadata.timestamp).toLocaleString()}</Text>
              </Text>
            </Box>
            <Newline />
          </>
        )}

        <Text>Audio file saved to:</Text>
        <Text color="blue">{outputPath}</Text>
        <Newline />
        <Text dimColor>Press R to return to menu, or Q to quit</Text>
      </Box>
    );
  }

  if (state === 'error') {
    return (
      <Box flexDirection="column" padding={1}>
        <Text bold color="cyan">
          🌙 Lucid Dreamer
        </Text>
        <Newline />
        <Text color="red">✗ Error: {error}</Text>
        <Newline />
        <Text dimColor>Press R to return to menu, or Q to quit</Text>
      </Box>
    );
  }

  return null;
}
