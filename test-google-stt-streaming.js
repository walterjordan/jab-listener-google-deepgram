import { WebSocket } from 'ws';
import { createReadStream } from 'fs';
import { once } from 'events';

// Path to your 16kHz, 16-bit PCM, mono WAV file
const AUDIO_FILE_PATH = './test_audio.wav'; // IMPORTANT: Place your WAV file here

const ws = new WebSocket('ws://localhost:3001/transcribe');

ws.on('open', async () => {
  console.log('Connected to server. Starting audio stream...');

  try {
    const audioStream = createReadStream(AUDIO_FILE_PATH);
    // Skip WAV header (first 44 bytes for standard WAV files)
    // For raw PCM, you might not need to skip if your client already sends raw.
    // However, for testing with a WAV file, skipping is essential.
    const headerBuffer = audioStream.read(44); // Read 44 bytes for typical WAV header

    audioStream.on('data', (chunk) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(chunk);
      }
    });

    audioStream.on('end', () => {
      console.log('Finished sending audio file. Waiting for final transcript...');
      setTimeout(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "stop" }));
        }
        setTimeout(() => ws.close(), 1000);
      }, 5000);
    });

    audioStream.on('error', (err) => {
      console.error('Error reading audio file:', err);
      ws.close();
    });

  } catch (err) {
    console.error('File streaming setup error:', err);
    ws.close();
  }
});

ws.on('message', (data) => {
  const msg = JSON.parse(data.toString());
  console.log('Received message:', msg);
  if (msg.type === 'final') {
    console.log('FINAL TRANSCRIPT:', msg.transcript);
  }
  if (msg.type === 'error') {
    console.error('Transcription error:', msg.message);
    // process.exit(1); // Don't exit immediately on error, let the stream close
  }
});

ws.on('close', () => {
  console.log('Connection closed.');
  process.exit(0);
});

ws.on('error', (err) => {
  console.error('WebSocket error:', err.message);
  process.exit(1);
});

// Timeout if nothing happens
setTimeout(() => {
  console.log('Timeout: No response or connection for 30 seconds.');
  if (ws.readyState === WebSocket.OPEN) ws.close();
  process.exit(1);
}, 30000); // 30 seconds timeout
