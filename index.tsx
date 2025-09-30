#!/usr/bin/env bun
import React from 'react';
import { render } from 'ink';
import App from './src/App.js';
import { config } from 'dotenv';

// Load environment variables
config();

// Validate required environment variables
const requiredEnvVars = [
  'REDDIT_CLIENT_ID',
  'REDDIT_CLIENT_SECRET',
  'GOOGLE_GENERATIVE_AI_API_KEY',
  'ELEVENLABS_API_KEY',
];

const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

if (missingVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingVars.forEach((varName) => console.error(`   - ${varName}`));
  console.error('\nPlease create a .env file with the required variables.');
  console.error('See .env.example for reference.');
  process.exit(1);
}

// Render the app
const { waitUntilExit } = render(<App onExit={() => process.exit(0)} />);

await waitUntilExit();