import { ElevenLabsClient } from 'elevenlabs';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Official ElevenLabs premade voice IDs
const PREMADE_VOICES = [
  'JBFqnCBsd6RMkjVDRZzb', // George - calm, narrative
  'N2lVS1w4EtoT3dr4eOWO', // Callum - intense, narrative
  'TX3LPaxmHKxFdv7VOQHJ', // Charlotte - expressive, conversational
  'pNInz6obpgDQGcFmaJgB', // Adam - deep, authoritative
  'EXAVITQu4vr4xnSDxMaL', // Sarah - soft, conversational
  'CwhRBWXzGAHq8TQ4Fs17', // River - confident, narrative
  'IKne3meq5aSn9XLyUdCD', // Freya - young, expressive
  'XB0fDUnXU5powFXDhCwa', // Chris - casual, conversational
  'iP95p4xoKVk53GoZ742B', // Clyde - warm, narrative
  'cjVigY5qzO86Huf0OWal', // Eric - friendly, conversational
];

function getRandomVoice(): string {
  return PREMADE_VOICES[Math.floor(Math.random() * PREMADE_VOICES.length)];
}

export interface TTSMetadata {
  voiceId: string;
  voiceName: string;
  modelId: string;
  outputPath: string;
  fileSize: number;
  duration?: number;
  timestamp: string;
}

const VOICE_NAMES: Record<string, string> = {
  'JBFqnCBsd6RMkjVDRZzb': 'George',
  'N2lVS1w4EtoT3dr4eOWO': 'Callum',
  'TX3LPaxmHKxFdv7VOQHJ': 'Charlotte',
  'pNInz6obpgDQGcFmaJgB': 'Adam',
  'EXAVITQu4vr4xnSDxMaL': 'Sarah',
  'CwhRBWXzGAHq8TQ4Fs17': 'River',
  'IKne3meq5aSn9XLyUdCD': 'Freya',
  'XB0fDUnXU5powFXDhCwa': 'Chris',
  'iP95p4xoKVk53GoZ742B': 'Clyde',
  'cjVigY5qzO86Huf0OWal': 'Eric',
};

export async function textToSpeech(
  text: string,
  outputPath: string,
  voiceId?: string
): Promise<TTSMetadata> {
  // Use random voice if not specified
  const selectedVoice = voiceId || getRandomVoice();
  const modelId = 'eleven_multilingual_v2';
  const timestamp = new Date().toISOString();

  const client = new ElevenLabsClient({
    apiKey: process.env.ELEVENLABS_API_KEY!,
  });

  try {
    const audio = await client.textToSpeech.convert(selectedVoice, {
      text,
      model_id: modelId,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.0,
        use_speaker_boost: true,
      },
    });

    // Ensure output directory exists
    const dir = path.dirname(outputPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Stream audio to file
    const writeStream = fs.createWriteStream(outputPath);

    for await (const chunk of audio) {
      writeStream.write(chunk);
    }

    writeStream.end();

    // Wait for write to complete
    await new Promise((resolve, reject) => {
      writeStream.on('finish', resolve);
      writeStream.on('error', reject);
    });

    // Get file size
    const stats = fs.statSync(outputPath);

    return {
      voiceId: selectedVoice,
      voiceName: VOICE_NAMES[selectedVoice] || 'Unknown',
      modelId,
      outputPath,
      fileSize: stats.size,
      timestamp,
    };
  } catch (error) {
    throw new Error(`Failed to generate TTS: ${error}`);
  }
}

export function getDownloadsPath(filename: string): string {
  const downloadsBase = path.join(os.homedir(), 'Downloads/LucidDreaming');
  return path.join(downloadsBase, filename);
}

export async function moveToDownloads(sourcePath: string, filename: string): Promise<string> {
  const downloadsPath = getDownloadsPath(filename);
  const downloadsDir = path.dirname(downloadsPath);

  // Ensure Downloads directory exists
  if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir, { recursive: true });
  }

  // Copy file to Downloads
  fs.copyFileSync(sourcePath, downloadsPath);

  return downloadsPath;
}
