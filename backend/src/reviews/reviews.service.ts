import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, createReviewDto: CreateReviewDto) {
    const { serviceRequestId, rating, comment } = createReviewDto;

    // Get the service request
    const request = await this.prisma.serviceRequest.findUnique({
      where: { id: serviceRequestId },
      include: {
        service: true,
        review: true,
      },
    });

    if (!request) {
      throw new NotFoundException('Service request not found');
    }

    // Only client can review
    if (request.clientId !== userId) {
      throw new ForbiddenException('Only the client can review this service');
    }

    // Request must be completed
    if (request.status !== 'COMPLETED') {
      throw new BadRequestException('Can only review completed services');
    }

    // Check if already reviewed
    if (request.review) {
      throw new BadRequestException('This service has already been reviewed');
    }

    // Create review
    return this.prisma.review.create({
      data: {
        rating,
        comment,
        serviceRequestId,
        reviewerId: userId,
        reviewedUserId: request.providerId,
        serviceId: request.serviceId,
      },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        service: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  async findAllForService(serviceId: number) {
    return this.prisma.review.findMany({
      where: { serviceId },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAllForUser(userId: number) {
    const reviews = await this.prisma.review.findMany({
      where: { reviewedUserId: userId },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        service: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : null;

    return {
      reviews,
      avgRating,
      totalReviews: reviews.length,
    };
  }

  async findOne(id: number) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        reviewedUser: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
        service: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async remove(id: number, userId: number) {
    const review = await this.findOne(id);

    // Only reviewer can delete their own review
    if (review.reviewerId !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    return this.prisma.review.delete({
      where: { id },
    });
  }
}
