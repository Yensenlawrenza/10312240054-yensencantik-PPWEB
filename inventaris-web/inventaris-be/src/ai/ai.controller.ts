import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chat(@Body('pertanyaan') pertanyaan: string) {
    return this.aiService.tanyaInventaris(pertanyaan);
  }
}