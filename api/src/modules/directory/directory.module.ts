import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { Establishment } from './entities/establishment.entity';
import { DirectoryController } from './directory.controller';
import { DirectoryService } from './directory.service';

@Module({
  imports: [TypeOrmModule.forFeature([Establishment, Category])],
  controllers: [DirectoryController],
  providers: [DirectoryService],
})
export class DirectoryModule {}
