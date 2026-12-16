import { Controller, Get, Param, Query } from '@nestjs/common';
import { ListExpeditionsDto } from './expeditions.dto.js';
import { ExpeditionsService } from './expeditions.service.js';

@Controller('expeditions')
export class ExpeditionsController {
  constructor(private readonly expeditions: ExpeditionsService) {}

  @Get()
  list(@Query() query: ListExpeditionsDto) {
    return this.expeditions.list(query);
  }

  @Get('destinations')
  destinations() {
    return this.expeditions.destinations();
  }

  @Get(':slug')
  find(@Param('slug') slug: string) {
    return this.expeditions.findBySlug(slug);
  }
}
