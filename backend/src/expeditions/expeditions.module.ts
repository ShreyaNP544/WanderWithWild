import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Expedition, ExpeditionSchema } from './expedition.schema.js';
import { ExpeditionsController } from './expeditions.controller.js';
import { ExpeditionsService } from './expeditions.service.js';

@Module({
  imports: [MongooseModule.forFeature([{ name: Expedition.name, schema: ExpeditionSchema }])],
  controllers: [ExpeditionsController],
  providers: [ExpeditionsService],
  exports: [ExpeditionsService, MongooseModule],
})
export class ExpeditionsModule {}
