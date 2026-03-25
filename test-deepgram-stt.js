import { createClient, LiveTranscriptionEvents } from '@deepgram/sdk';
import dotenv from 'dotenv';
dotenv.config();

async function main() {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    console.error('No DEEPGRAM_API_KEY found in .env');
    process.exit(1);
  }

  console.log('Testing Deepgram Connection...');
  const deepgram = createClient(apiKey);
  
  try {
    const connection = deepgram.listen.live({
      model: 'nova-2',
      language: 'en-US',
      encoding: 'linear16',
      sample_rate: 16000,
      channels: 1,
    });

    connection.on(LiveTranscriptionEvents.Open, () => {
      console.log('✅ Successfully connected to Deepgram live stream!');
      
      // We can safely close right away since it connected
      setTimeout(() => {
        connection.requestClose();
        console.log('Connection closed gracefully.');
        process.exit(0);
      }, 1000);
    });

    connection.on(LiveTranscriptionEvents.Error, (err) => {
      console.error('❌ Deepgram Error:', err);
      process.exit(1);
    });

    connection.on(LiveTranscriptionEvents.Close, () => {
      console.log('Deepgram connection closed.');
    });

  } catch (err) {
    console.error('❌ Failed to establish Deepgram client:', err.message);
    process.exit(1);
  }
}

main();