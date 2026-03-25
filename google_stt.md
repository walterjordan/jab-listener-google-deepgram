# Google Cloud Speech-to-Text (STT) Integration Guide

This document outlines the steps taken and the configuration required to successfully integrate Google Cloud Speech-to-Text as the active transcription provider in DevListen.

## 1. Project Configuration (`.env`)

To activate Google Cloud STT, your `.env` file must be configured as follows:

```env
# Set the active provider to google
TRANSCRIPTION_PROVIDER=google

# Your Google Cloud Project ID
GOOGLE_PROJECT_ID=your-project-id-here

# Path to your dedicated Service Account JSON key
GOOGLE_APPLICATION_CREDENTIALS=./google-key.json
```

**Crucial Note on Environment Variables:**
During testing, we discovered that if `TRANSCRIPTION_PROVIDER` is set as a persistent environment variable in your shell (e.g., in your PowerShell profile), it will override the `.env` file. Ensure that your terminal environment does not have conflicting variables set.

## 2. Authentication Strategy

Initially, relying on user-level `gcloud` Application Default Credentials (`gcloud auth application-default login`) resulted in an `invalid_grant (invalid_rapt)` error. This happens when the user token expires or requires re-authorization.

**The robust, recommended solution is to use a dedicated Service Account:**

### Steps to Replicate the Service Account Setup:

If you ever need to set this up from scratch or in a new environment, follow these steps using the `gcloud` CLI:

1.  **Create a Service Account:**
    ```bash
    gcloud iam service-accounts create stt-devlisten --display-name="Speech-to-Text for DevListen"
    ```

2.  **Grant the Speech-to-Text Client Role:**
    ```bash
    gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
      --member="serviceAccount:stt-devlisten@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
      --role="roles/speech.client"
    ```

3.  **Generate and Download the JSON Key:**
    ```bash
    gcloud iam service-accounts keys create google-key.json \
      --iam-account=stt-devlisten@YOUR_PROJECT_ID.iam.gserviceaccount.com
    ```
    *Ensure this `google-key.json` file is placed in the root of your project and referenced in your `.env`.*

## 3. Implementation Details (`transcription-provider.js`)

The `createGoogleConnection` function handles the connection.
*   **Dependency:** It relies on `@google-cloud/speech` (installed via `npm install`).
*   **Initialization:** It uses `GOOGLE_PROJECT_ID` (from `.env`) and automatically picks up `GOOGLE_APPLICATION_CREDENTIALS` to authenticate the `SpeechClient`.
*   **Streaming Config:** It expects raw PCM audio from the client:
    *   `encoding: 'LINEAR16'`
    *   `sampleRateHertz: 16000`
    *   `languageCode: 'en-US'`
*   **Data Handling:** Incoming WebSocket binary messages are piped directly to `recognizeStream.write()`. Transcription results (interim and final) are formatted and sent back to the client WebSocket.

## 4. Testing

A standalone test script (`test-google-stt-streaming.js`) was created to verify the connection. It streams a local `test_audio.wav` file (must be 16kHz, 16-bit PCM, mono) to the server's WebSocket endpoint.

**To run the test:**
1.  Ensure the server is running (`npm start`).
2.  Execute: `node test-google-stt-streaming.js`
3.  You should see `interim` and `final` transcripts logged to the console.

## 5. Security Warning

**Never commit `google-key.json` to version control.**
Ensure your `.gitignore` includes `*.json` (specifically excluding configuration files like `package.json` if you use a blanket rule) or explicitly ignores `google-key.json` to prevent accidentally leaking your Google Cloud credentials.
