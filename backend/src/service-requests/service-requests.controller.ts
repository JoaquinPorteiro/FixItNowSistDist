import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { ServiceRequestsService } from './service-requests.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestStatusDto } from './dto/update-request-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('service-requests')
@UseGuards(JwtAuthGuard)
export class ServiceRequestsController {
  constructor(private readonly serviceRequestsService: ServiceRequestsService) {}

  @Post()
  create(@Request() req, @Body() createRequestDto: CreateRequestDto) {
    return this.serviceRequestsService.create(req.user.id, createRequestDto);
  }

  @Get('my-requests')
  findMyRequests(@Request() req) {
    return this.serviceRequestsService.findAllForClient(req.user.id);
  }

  @Get('received-requests')
  findReceivedRequests(@Request() req) {
    return this.serviceRequestsService.findAllForProvider(req.user.id);
  }

  @Get(':id')
  findOne(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.serviceRequestsService.findOne(id, req.user.id);
  }

  @Patch(':id/status')
  updateStatus(
    @Request() req,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateStatusDto: UpdateRequestStatusDto,
  ) {
    return this.serviceRequestsService.updateStatus(id, req.user.id, updateStatusDto);
  }

  @Patch(':id/cancel')
  cancel(@Request() req, @Param('id', ParseIntPipe) id: number) {
    return this.serviceRequestsService.cancel(id, req.user.id);
  }
}
