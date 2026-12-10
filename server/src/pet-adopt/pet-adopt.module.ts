import { Module } from '@nestjs/common';
import { PetAdoptController } from './pet-adopt.controller';
import { PetAdoptRepository } from './pet-adopt.repository';
import { PetAdoptService } from './pet-adopt.service';

@Module({
  controllers: [PetAdoptController],
  providers: [PetAdoptRepository, PetAdoptService],
  exports: [PetAdoptService],
})
export class PetAdoptModule {}
