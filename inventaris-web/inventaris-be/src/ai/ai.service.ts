import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AiService {
  private ai: GoogleGenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    this.ai = new GoogleGenAI({ apiKey });
  }

  async tanyaInventaris(pertanyaan: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: `Kamu adalah asisten pintar untuk aplikasi manajemen inventaris barang. Jawab pertanyaan berikut dengan singkat, jelas, dan ramah:\n\n${pertanyaan}`,
      });

      return {
        jawaban: response.text,
      };
    } catch (error) {
      console.error('>>> ERROR GEMINI:', error);
      throw error;
    }
  }
}