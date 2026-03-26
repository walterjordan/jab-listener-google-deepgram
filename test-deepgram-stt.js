import 'dotenv/config';
import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';

const apiKey = process.env.DEEPGRAM_API_KEY;
console.log('Testing Deepgram with API Key:', apiKey);

const dg = createClient(apiKey);
const dgConn = dg.listen.live({
  model: 'nova-2',
  language: 'en-US',
  smart_format: true,
  diarize: true,
  punctuate: true,
  interim_results: true,
  encoding: 'linear16',
  sample_rate: 16000,
  channels: 1,
});

dgConn.on(LiveTranscriptionEvents.Open, () => {
  console.log('Deepgram STT connection OPEN');
  dgConn.requestClose();
});

dgConn.on(LiveTranscriptionEvents.Error, (err) => {
  console.error('Deepgram STT Error:');
  console.error(err);
});

dgConn.on(LiveTranscriptionEvents.Close, () => {
  console.log('Deepgram STT connection CLOSED');
  process.exit(0);
});
