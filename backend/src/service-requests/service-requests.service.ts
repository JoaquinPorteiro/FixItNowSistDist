import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestStatusDto, RequestStatus } from './dto/update-request-status.dto';

@Injectable()
export class ServiceRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(clientId: number, createRequestDto: CreateRequestDto) {
    const { serviceId, description, scheduledAt } = createRequestDto;

    // Verify service exists
    const service = await this.prisma.service.findUnique({
      where: { id: serviceId },
      select: { userId: true, isActive: true },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    if (!service.isActive) {
      throw new BadRequestException('Service is not active');
    }

    if (service.userId === clientId) {
      throw new BadRequestException('You cannot request your own service');
    }

    return this.prisma.serviceRequest.create({
      data: {
        clientId,
        providerId: service.userId,
        serviceId,
        description,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      },
      include: this.getRequestInclude(),
    });
  }

  async findAllForClient(clientId: number) {
    return this.prisma.serviceRequest.findMany({
      where: { clientId },
      include: this.getRequestInclude(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllForProvider(providerId: number) {
    return this.prisma.serviceRequest.findMany({
      where: { providerId },
      include: this.getRequestInclude(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number, userId: number) {
    const request = await this.prisma.serviceRequest.findUnique({
      where: { id },
      include: this.getRequestInclude(),
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    // Only client or provider can view the request
    if (request.clientId !== userId && request.providerId !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return request;
  }

  async updateStatus(
    id: number,
    userId: number,
    updateStatusDto: UpdateRequestStatusDto,
  ) {
    const request = await this.findOne(id, userId);
    const { status } = updateStatusDto;

    // Validate status transitions
    this.validateStatusTransition(request, status, userId);

    const updateData: any = { status };

    // Set completedAt if marking as completed
    if (status === RequestStatus.COMPLETED) {
      updateData.completedAt = new Date();
    }

    return this.prisma.serviceRequest.update({
      where: { id },
      data: updateData,
      include: this.getRequestInclude(),
    });
  }

  async cancel(id: number, userId: number) {
    const request = await this.findOne(id, userId);

    // Only client can cancel (and only if not completed)
    if (request.clientId !== userId) {
      throw new ForbiddenException('Only the client can cancel the request');
    }

    if (request.status === RequestStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed request');
    }

    return this.prisma.serviceRequest.update({
      where: { id },
      data: { status: RequestStatus.CANCELLED },
      include: this.getRequestInclude(),
    });
  }

  private validateStatusTransition(
    request: any,
    newStatus: RequestStatus,
    userId: number,
  ) {
    const { status: currentStatus, providerId, clientId } = request;

    // Provider can accept/reject pending requests
    if (newStatus === RequestStatus.ACCEPTED || newStatus === RequestStatus.REJECTED) {
      if (userId !== providerId) {
        throw new ForbiddenException('Only the provider can accept/reject requests');
      }
      if (currentStatus !== RequestStatus.PENDING) {
        throw new BadRequestException('Can only accept/reject pending requests');
      }
    }

    // Provider can mark as in progress
    if (newStatus === RequestStatus.IN_PROGRESS) {
      if (userId !== providerId) {
        throw new ForbiddenException('Only the provider can start the service');
      }
      if (currentStatus !== RequestStatus.ACCEPTED) {
        throw new BadRequestException('Can only start accepted requests');
      }
    }

    // Provider can mark as completed
    if (newStatus === RequestStatus.COMPLETED) {
      if (userId !== providerId) {
        throw new ForbiddenException('Only the provider can complete the service');
      }
      if (currentStatus !== RequestStatus.IN_PROGRESS && currentStatus !== RequestStatus.ACCEPTED) {
        throw new BadRequestException('Can only complete in-progress or accepted requests');
      }
    }
  }

  private getRequestInclude() {
    return {
      client: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
        },
      },
      provider: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
        },
      },
      service: {
        select: {
          id: true,
          title: true,
          description: true,
          pricingType: true,
          basePrice: true,
        },
      },
      review: true,
    };
  }
}
