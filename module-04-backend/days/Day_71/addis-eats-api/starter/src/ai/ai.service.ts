import {
  Injectable,
  ServiceUnavailableException,
  BadGatewayException,
} from '@nestjs/common';

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message?: string };
};

@Injectable()
export class AiService {
  async chat(message: string): Promise<{ text: string; model: string }> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'Gemini AI is not configured on this server.',
      );
    }

    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent` +
      `?key=${encodeURIComponent(apiKey)}`;

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  'You are the Addis Eats assistant. Help users with Ethiopian food, restaurant choices, dish recommendations, order support, and delivery information. Be concise and accurate.',
              },
            ],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: message }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800,
          },
        }),
      });
    } catch {
      throw new BadGatewayException('Gemini AI could not be reached.');
    }

    let payload: GeminiResponse;
    try {
      payload = (await response.json()) as GeminiResponse;
    } catch {
      throw new BadGatewayException('Gemini AI returned an invalid response.');
    }

    if (!response.ok) {
      throw new BadGatewayException('Gemini AI request failed.');
    }

    const text =
      payload.candidates?.[0]?.content?.parts
        ?.map((part) => part.text?.trim())
        .filter((part): part is string => Boolean(part))
        .join('\n') ?? '';

    if (!text) {
      throw new BadGatewayException('Gemini AI returned no answer.');
    }

    return { text, model };
  }
}
