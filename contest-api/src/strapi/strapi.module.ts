import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { StrapiService } from './strapi.service';

@Module({
  imports: [HttpModule],
  providers: [StrapiService],
  exports: [StrapiService],
})
export class StrapiModule {}
