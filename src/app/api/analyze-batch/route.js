import { NextResponse } from 'next/server';
import { analyzeAudio } from '@/lib/gemini';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const phoneNumber = formData.get('phoneNumber');
    const files = formData.getAll('audios');

    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: 'No audio files provided' },
        { status: 400 }
      );
    }

    console.log(`Received ${files.length} files from ${phoneNumber}`);
    const results = [];

    for (const file of files) {
      console.log(`Analyzing file: ${file.name}...`);
      
      try {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        const analysisResult = await analyzeAudio(buffer, file.type);
        
        results.push({
          fileName: file.name,
          ...analysisResult
        });
      } catch (analysisError) {
        console.error(`Failed to analyze ${file.name}:`, analysisError);
        results.push({
          fileName: file.name,
          error: analysisError.message || 'Failed to analyze this audio file.'
        });
      }
    }

    console.log('Batch analysis complete.');
    return NextResponse.json({
      success: true,
      results
    });

  } catch (error) {
    console.error('❌ Batch analysis failed:', error);
    return NextResponse.json(
      { error: 'Analysis failed', detail: error.message },
      { status: 500 }
    );
  }
}

export const bodyParser = false;