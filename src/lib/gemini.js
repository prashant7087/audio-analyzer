import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function analyzeAudio(audioBuffer, mimeType) {
  // Get the base MIME type (e.g., "audio/ogg" from "audio/ogg; codecs=opus")
  const baseMimeType = mimeType.split(';')[0].toLowerCase().trim();

  const validMimeTypes = [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/ogg',
    'application/ogg', // Allow 'application/ogg' from the client
    'audio/flac',
    'audio/amr',
    'audio/aiff',
    'audio/aac',
    'audio/webm'
  ];

  // 1. VALIDATE THE FILE
  if (!validMimeTypes.includes(baseMimeType)) {
    throw new Error(`Unsupported audio mime type: ${mimeType}`);
  }

  // 2. DEFINE AND CORRECT THE MIME TYPE FOR THE API
  // This is the missing part in your file
  let apiMimeType = baseMimeType;
  if (apiMimeType === 'application/ogg') {
    apiMimeType = 'audio/ogg'; // Force it to 'audio/ogg' for Gemini
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const instructionText = `
You are a sales-pitch evaluator. You will be given an audio file of a sales pitch.
Your task:
1. First, transcribe the entire audio file.
2. Evaluate the pitch from the transcript and audio against this scorecard and mark true/false for each:
   • All Day Protection
   • Origin & Credibility
   • Day & Night Use
   • Inside Protection
   • Outside Protection
   • Night Driving Benefit
3. Calculate the Final Score (e.g., "4/6").
4. Provide concise Feedback based on the audio:
   - Delivery & Pace (Clarity of speech, rate of speech, use of pauses, filler words like 'uh', 'um')
   - Content & Focus (Benefit Highlighting, Clarity of message, persuasive language)
   - Tone & Confidence (Vocal tone, confidence level, enthusiasm)

Respond ONLY with valid JSON (no markdown, no extra text):
{
  "scorecard": {
    "All Day Protection": true/false,
    "Origin & Credibility": true/false,
    "Day & Night Use": true/false,
    "Inside Protection": true/false,
    "Outside Protection": true/false,
    "Night Driving Benefit": true/false
  },
  "finalScore": "x/6",
  "feedback": {
    "Delivery & Pace": ["point1", "point2"],
    "Content & Focus": ["point1", "point2"],
    "Tone & Confidence": ["point1", "point2"]
  },
  "transcript": "The complete transcript of the audio goes here."
}
`;

  console.log("Preparing audio for analysis...");
  console.log(`Audio size: ${audioBuffer.length} bytes`);
  console.log(`Original MIME type: ${mimeType}`);
  console.log(`Sending to API as MIME type: ${apiMimeType}`); // Log corrected type

  const audioPart = {
    inlineData: {
      data: audioBuffer.toString("base64"),
      mimeType: apiMimeType, // 3. USE THE CORRECTED VARIABLE
    },
  };

  try {
    console.log("Sending audio to Gemini API...");
    const result = await model.generateContent([instructionText, audioPart]);
    const response = await result.response;
    const rawJsonText = response.text();

    console.log("--- RAW AI RESPONSE ---");
    console.log(rawJsonText);
    console.log("-----------------------");

    let cleanedText = rawJsonText.trim();
    if (cleanedText.startsWith("```json")) {
      cleanedText = cleanedText.replace(/^```json\s*/i, "").replace(/\s*```$/, "");
    }
    const startIndex = cleanedText.indexOf('{');
    const endIndex = cleanedText.lastIndexOf('}');
    if (startIndex === -1 || endIndex === -1) {
      throw new Error("No valid JSON object found in AI response");
    }
    const jsonString = cleanedText.substring(startIndex, endIndex + 1);
    const parsed = JSON.parse(jsonString);
    
    console.log("✅ Successfully parsed AI response from audio");
    return parsed;

  } catch (e) {
    console.error("❌ Error during audio analysis:", e);
    
    if (e.message && e.message.includes("API key")) {
      return {
        error: "Invalid API key. Please check your GEMINI_API_KEY in .env file.",
        details: e.message
      };
    }
    
    return {
      error: "Failed to analyze audio or parse response.",
      details: e.message,
      rawResponse: e.response || "No response available"
    };
  }
}