# 🌙 Lucid Dreamer

A CLI tool that generates and narrates lucid dreaming stories from Reddit or AI, converting them to MP3 files for bedtime listening.

## Features

- 📖 Fetch real lucid dreaming stories from r/LucidDreaming
- 🤖 Generate AI-powered lucid dreaming stories using Google Gemini
- 🎙️ Convert stories to high-quality audio using ElevenLabs TTS
- ☁️ Automatically sync MP3 files to iCloud Drive
- 🎧 Long-form content perfect for sleep listening

## Setup

1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env` and fill in your API credentials:

   ```bash
   cp .env.example .env
   ```

   Required credentials:
   - **Reddit API**: Create an app at https://www.reddit.com/prefs/apps
   - **Google Gemini API**: Get key at https://aistudio.google.com/apikey
   - **ElevenLabs API**: Sign up at https://elevenlabs.io

3. **Set iCloud path (optional):**

   Default: `~/Library/Mobile Documents/com~apple~CloudDocs/LucidDreaming`

   Customize in `.env` if needed.

## Usage

Run the CLI:

```bash
bun start
```

Or use the dev watcher:

```bash
bun run dev
```

### Options

Once launched, choose:
- **[1]** Fetch a story from Reddit's r/LucidDreaming
- **[2]** Generate an AI story with Gemini

The tool will:
1. Fetch/generate the story
2. Convert it to speech using ElevenLabs
3. Save the MP3 to your iCloud Drive
4. Display the file path

### Controls

- **1/2**: Select option
- **R**: Return to menu
- **Q/ESC**: Quit

## File Structure

```
lucid-dreamer/
├── index.ts              # Entry point
├── src/
│   ├── App.tsx           # Ink UI component
│   ├── reddit.ts         # Reddit API integration
│   ├── ai-generator.ts   # AI story generation
│   └── tts.ts            # ElevenLabs TTS & iCloud sync
├── .env.example          # Environment variables template
└── package.json
```

## API Information

### Reddit API
- Uses Snoowrap for Reddit API access
- Fetches top posts from r/LucidDreaming
- Filters for substantial text content (>500 chars)

### Google Gemini
- Model: `gemini-2.0-flash-exp`
- Generates ~3000 word stories
- Optimized for immersive, first-person narratives

### ElevenLabs
- Default voice: George (calm, narrative)
- Model: `eleven_multilingual_v2`
- Outputs MP3 format

## License

MIT
