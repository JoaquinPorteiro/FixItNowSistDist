import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { SearchServiceDto } from './dto/search-service.dto';

@Injectable()
export class ServicesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, createServiceDto: CreateServiceDto) {
    const { tags, areas, availability, images, ...serviceData } = createServiceDto;

    // Create service with relations
    const service = await this.prisma.service.create({
      data: {
        ...serviceData,
        userId,
        tags: tags?.length ? {
          create: await Promise.all(
            tags.map(async (tagName) => {
              const slug = this.createSlug(tagName);
              // Find or create tag
              const tag = await this.prisma.tag.upsert({
                where: { slug },
                update: {},
                create: { name: tagName, slug },
              });
              return { tagId: tag.id };
            }),
          ),
        } : undefined,
        areas: areas?.length ? {
          create: areas.map(area => ({
            city: area.city,
            state: area.state,
            country: area.country || 'Argentina',
            radius: area.radius,
          })),
        } : undefined,
        availability: availability?.length ? {
          create: availability.map(avail => ({
            dayOfWeek: avail.dayOfWeek,
            startTime: avail.startTime,
            endTime: avail.endTime,
          })),
        } : undefined,
        images: images?.length ? {
          create: images.map((url, index) => ({
            url,
            order: index,
          })),
        } : undefined,
      },
      include: this.getServiceInclude(),
    });

    return service;
  }

  async findAll(searchDto: SearchServiceDto) {
    const { search, city, tags, pricingType, page = 1, limit = 10 } = searchDto;
    const skip = (page - 1) * limit;

    const where: any = {
      isActive: true,
    };

    // Text search
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Filter by city
    if (city) {
      where.areas = {
        some: {
          city: { contains: city, mode: 'insensitive' },
        },
      };
    }

    // Filter by tags
    if (tags) {
      const tagArray = tags.split(',').map(t => t.trim());
      where.tags = {
        some: {
          tag: {
            slug: { in: tagArray.map(t => this.createSlug(t)) },
          },
        },
      };
    }

    // Filter by pricing type
    if (pricingType) {
      where.pricingType = pricingType;
    }

    const [services, total] = await Promise.all([
      this.prisma.service.findMany({
        where,
        include: this.getServiceInclude(),
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.service.count({ where }),
    ]);

    return {
      data: services,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: {
        ...this.getServiceInclude(),
        reviews: {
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
          take: 10,
        },
      },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    // Calculate average rating
    const avgRating = service.reviews.length > 0
      ? service.reviews.reduce((sum, review) => sum + review.rating, 0) / service.reviews.length
      : null;

    return {
      ...service,
      avgRating,
      reviewCount: service.reviews.length,
    };
  }

  async findByUser(userId: number) {
    return this.prisma.service.findMany({
      where: { userId },
      include: this.getServiceInclude(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: number, userId: number, updateServiceDto: UpdateServiceDto) {
    const service = await this.findOne(id);

    if (service.userId !== userId) {
      throw new ForbiddenException('You can only update your own services');
    }

    const { tags, areas, availability, images, ...serviceData } = updateServiceDto;

    // Update service
    const updated = await this.prisma.service.update({
      where: { id },
      data: {
        ...serviceData,
        // Update tags if provided
        ...(tags !== undefined && {
          tags: {
            deleteMany: {},
            create: await Promise.all(
              tags.map(async (tagName) => {
                const slug = this.createSlug(tagName);
                const tag = await this.prisma.tag.upsert({
                  where: { slug },
                  update: {},
                  create: { name: tagName, slug },
                });
                return { tagId: tag.id };
              }),
            ),
          },
        }),
        // Update areas if provided
        ...(areas !== undefined && {
          areas: {
            deleteMany: {},
            create: areas.map(area => ({
              city: area.city,
              state: area.state,
              country: area.country || 'Argentina',
              radius: area.radius,
            })),
          },
        }),
        // Update availability if provided
        ...(availability !== undefined && {
          availability: {
            deleteMany: {},
            create: availability.map(avail => ({
              dayOfWeek: avail.dayOfWeek,
              startTime: avail.startTime,
              endTime: avail.endTime,
            })),
          },
        }),
        // Update images if provided
        ...(images !== undefined && {
          images: {
            deleteMany: {},
            create: images.map((url, index) => ({
              url,
              order: index,
            })),
          },
        }),
      },
      include: this.getServiceInclude(),
    });

    return updated;
  }

  async remove(id: number, userId: number) {
    const service = await this.findOne(id);

    if (service.userId !== userId) {
      throw new ForbiddenException('You can only delete your own services');
    }

    return this.prisma.service.delete({
      where: { id },
    });
  }

  private getServiceInclude() {
    return {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          bio: true,
        },
      },
      tags: {
        include: {
          tag: true,
        },
      },
      images: {
        orderBy: { order: 'asc' as const },
      },
      areas: true,
      availability: {
        orderBy: { dayOfWeek: 'asc' as const },
      },
    };
  }

  private createSlug(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
