import { WebSocket } from 'ws';

const ws = new WebSocket('ws://localhost:3001/transcribe');

ws.on('open', () => {
  console.log('Connected to server');
  // Send a dummy audio chunk (header if needed, but the server expects raw pcm)
  const dummyChunk = Buffer.alloc(4096);
  ws.send(dummyChunk);
});

ws.on('message', (data) => {
  const msg = JSON.parse(data.toString());
  console.log('Received message:', msg);
  if (msg.type === 'error') {
    console.error('Transcription error:', msg.message);
    process.exit(1);
  }
});

ws.on('error', (err) => {
  console.error('WS error:', err.message);
});

setTimeout(() => {
  console.log('Timed out waiting for response');
  process.exit(0);
}, 5000);
