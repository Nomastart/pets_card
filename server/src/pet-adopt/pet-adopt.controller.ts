import { Body, Controller, Get, Headers, HttpCode, Post } from '@nestjs/common';
import type { IncomingHeaders } from '../lib/cloud-db';
import { PetAdoptService, type LandingPayload } from './pet-adopt.service';

interface AdoptRequestBody {
  answers?: Record<string, string>;
}

@Controller('api')
export class PetAdoptController {
  constructor(private readonly petAdoptService: PetAdoptService) {}

  @Post('pet/adopt')
  @HttpCode(200)
  async adopt(
    @Body() body: AdoptRequestBody,
    @Headers() headers: IncomingHeaders,
    @Headers('x-tt-openid') openId?: string,
    @Headers('x-tt-anonymous-openid') anonymousOpenId?: string,
  ): Promise<{ success: boolean }> {
    const visitorKey = this.petAdoptService.resolveVisitorKey(openId, anonymousOpenId);
    return this.petAdoptService.adoptPet(visitorKey, body?.answers, headers);
  }

  @Get('pet/landing')
  @HttpCode(200)
  async getLanding(
    @Headers() headers: IncomingHeaders,
    @Headers('x-tt-openid') openId?: string,
    @Headers('x-tt-anonymous-openid') anonymousOpenId?: string,
  ): Promise<LandingPayload> {
    const visitorKey = this.petAdoptService.resolveVisitorKey(openId, anonymousOpenId);
    return this.petAdoptService.getLandingPayload(visitorKey, headers);
  }
}
