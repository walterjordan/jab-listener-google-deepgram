import { SpeechClient } from '@google-cloud/speech';
import 'dotenv/config';

async function testAuth() {
  console.log('Checking Google Cloud STT Authentication...');
  console.log('Project ID:', process.env.GOOGLE_PROJECT_ID);
  
  try {
    const client = new SpeechClient({
      projectId: process.env.GOOGLE_PROJECT_ID
    });
    
    // Attempt a simple call to list something or just check auth
    // Note: v2 doesn't have a simple "list" that doesn't require a location, 
    // but initializing the client is a good first step.
    console.log('Successfully initialized SpeechClient.');
    
    // Try to get a recognizer (this will definitely check auth/permissions)
    // We'll just try to list recognizers in 'global'
    const parent = `projects/${process.env.GOOGLE_PROJECT_ID}/locations/global`;
    console.log(`Checking permissions for: ${parent}`);
    
    // Just a basic attempt to see if we get an Auth error
    await client.listRecognizers({ parent });
    console.log('Authentication and permissions check: SUCCESS');
  } catch (err) {
    console.error('Google Cloud STT Auth/Permission Error:');
    console.error(err.message);
    if (err.message.includes('Could not load the default credentials')) {
      console.log('\nHINT: You might need to run: gcloud auth application-default login');
    }
  }
}

testAuth();
