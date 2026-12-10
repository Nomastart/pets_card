import { Module } from '@nestjs/common';
import { PetAdoptModule } from '../pet-adopt/pet-adopt.module';
import { CardDataController } from './card-data.controller';
import { CardDataService } from './card-data.service';

@Module({
  imports: [PetAdoptModule],
  controllers: [CardDataController],
  providers: [CardDataService],
  exports: [CardDataService],
})
export class CardDataModule {}
