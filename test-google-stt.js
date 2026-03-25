import { SpeechClient } from '@google-cloud/speech';
import dotenv from 'dotenv';
dotenv.config();

async function main() {
  const clientOptions = {};
  if (process.env.GOOGLE_PROJECT_ID) {
    clientOptions.projectId = process.env.GOOGLE_PROJECT_ID;
  }
  
  console.log('Testing Google STT with project:', clientOptions.projectId);
  console.log('Using credentials from:', process.env.GOOGLE_APPLICATION_CREDENTIALS || 'ADC');

  try {
    const client = new SpeechClient(clientOptions);
    const projectId = await client.getProjectId();
    console.log('Successfully connected! Project ID:', projectId);
  } catch (err) {
    console.error('Connection failed:', err.message);
  }
}

main();
