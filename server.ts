/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Set up standard express parsers with large limits for base64 image uploads.
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Initialize Gemini client lazily to prevent crashing on startup when key is blank
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
      return null;
    }
    return new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // API Check Endpoint
  app.get('/api/health', (req, res) => {
    const isAiConfigured = !!getGeminiClient();
    res.json({
      status: 'ok',
      aiConfigured: isAiConfigured,
      timestamp: new Date().toISOString()
    });
  });

  // AI Endpoint to Analyze Image Material
  app.post('/api/analyze-image', async (req, res) => {
    try {
      const { base64Data, mimeType } = req.body;

      if (!base64Data || !mimeType) {
        return res.status(400).json({ error: 'Missing image payload (base64Data or mimeType).' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API is not configured. Please add your GEMINI_API_KEY in Settings > Secrets to unlock AI features!'
        });
      }

      // Convert pure base64 format (removing metadata prefix if present)
      const pureBase64 = base64Data.replace(/^data:image\/\w+;base64,/, '');

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: pureBase64,
        },
      };

      const systemPrompt = `You are a professional visual analyzer, art curator, and metadata engineer. 
Analyze the image provided and extract artistic, emotional, and practical information. 
Format your analysis strictly according to the specified JSON schema. Determine a high-fidelity title, appropriate decorative category, detailed fine-grained tags, location context, and aesthetic descriptions.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          imagePart,
          { text: 'Analyze this photo and provide your curated metadata.' }
        ],
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'A poetic, high-fidelity gallery-level title for the image.'
              },
              category: {
                type: Type.STRING,
                description: 'Best broad decorative category (choose strictly one of: "Nature", "Urban", "Architecture", "Abstract", "AI Creations").'
              },
              description: {
                type: Type.STRING,
                description: 'A deeply detailed creative and aesthetic summary describing colors, lighting, subjects, and artistic value.'
              },
              location: {
                type: Type.STRING,
                description: 'Inferred geographical location or origin type (e.g., "Paris, France" or "Unknown Studio Scene").'
              },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'A list of 4-6 highly relevant sensory tags or aesthetic moods (e.g. "Sunset", "Moody", "Symmetry").'
              },
              aiAnalysisMarkdown: {
                type: Type.STRING,
                description: 'A curated paragraph of creative feedback (with suggestions on lighting, contrast, or framing) formatted beautifully in Markdown.'
              }
            },
            required: ['title', 'category', 'description', 'location', 'tags', 'aiAnalysisMarkdown']
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('Received empty response from the Gemini model.');
      }

      // Try to parse JSON output safely
      const structuredResult = JSON.parse(responseText.trim());
      return res.json(structuredResult);

    } catch (err: any) {
      console.error('Core /api/analyze-image error:', err);
      return res.status(500).json({
        error: 'Failed to process image with AI capability.',
        details: err?.message || 'Unknown internal analysis error.'
      });
    }
  });

  // AI Endpoint for Q&A on active gallery image
  app.post('/api/ask-image', async (req, res) => {
    try {
      const { imageUrl, base64Data, question } = req.body;

      if (!question) {
        return res.status(400).json({ error: 'Missing question parameter.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'Gemini API not configured. Unlock conversation by adding your API key.'
        });
      }

      let pureBase64 = '';
      let resolvedMimeType = 'image/jpeg';

      if (base64Data) {
        // Handle user uploaded raw data
        pureBase64 = base64Data.replace(/^data:image\/\w+;base64,/, '');
        const mimeMatch = base64Data.match(/^data:(image\/\w+);base64,/);
        if (mimeMatch) {
          resolvedMimeType = mimeMatch[1];
        }
      } else if (imageUrl) {
        // Handle stock images: fetch on the server, convert to base64 to pass to Gemini
        const imgRes = await fetch(imageUrl);
        if (!imgRes.ok) {
          throw new Error(`Failed to download original image from Unsplash. Status: ${imgRes.status}`);
        }
        const arrayBuf = await imgRes.arrayBuffer();
        pureBase64 = Buffer.from(arrayBuf).toString('base64');
        const ctHeader = imgRes.headers.get('content-type');
        if (ctHeader) {
          resolvedMimeType = ctHeader;
        }
      } else {
        return res.status(400).json({ error: 'No image source provided (base64Data or imageUrl).' });
      }

      const imagePart = {
        inlineData: {
          mimeType: resolvedMimeType,
          data: pureBase64
        }
      };

      const systemPrompt = `You are a helpful companion in an art gallery. 
Answer the user's question about the image clearly, concisely, and descriptively in 2-3 sentences max. 
Focus on artistic style, colors, materials, shapes, aesthetic emotions, historical references, or technical aspects when relevant.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          imagePart,
          { text: question }
        ],
        config: {
          systemInstruction: systemPrompt
        }
      });

      const answer = response.text;
      if (!answer) {
        throw new Error('Received an empty response from image companion.');
      }

      return res.json({ answer: answer.trim() });

    } catch (err: any) {
      console.error('Core /api/ask-image error:', err);
      return res.status(500).json({
        error: 'Failed to converse about image.',
        details: err?.message || 'Unknown internal analysis error.'
      });
    }
  });

  // Hot Module Replacement (HMR) state check-up and Server-side routing
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static output files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express server successfully initialized in port ${PORT}`);
  });
}

startServer().catch((e) => {
  console.error('Fatal failure starting Express server:', e);
});
