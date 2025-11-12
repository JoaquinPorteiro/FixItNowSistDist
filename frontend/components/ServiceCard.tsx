'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MapPin } from 'lucide-react';
import { Service } from '@/types';
import { fadeInUp } from '@/lib/animations';
import { formatPrice, cn } from '@/lib/utils';

interface ServiceCardProps {
  service: Service;
  className?: string;
}

export function ServiceCard({ service, className }: ServiceCardProps) {
  const mainImage = service.images?.[0]?.url || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80';
  const tags = service.tags?.slice(0, 3) || [];
  const providerName = service.user?.name || 'Proveedor';
  const city = service.areas?.[0]?.city || '';

  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className={cn("h-full", className)}
    >
      <Link href={`/services/${service.id}`} className="block h-full">
        <Card hover className="h-full flex flex-col">
          <div className="aspect-video w-full overflow-hidden bg-muted relative group">
            <img
              src={mainImage}
              alt={service.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {service.pricingType === 'QUOTE' && (
              <div className="absolute top-3 right-3">
                <Badge variant="default" className="bg-background/90 backdrop-blur-sm">
                  Cotizar
                </Badge>
              </div>
            )}
          </div>
          <CardBody className="flex-1 flex flex-col">
            <h3 className="text-lg font-semibold mb-2 line-clamp-1 group-hover:text-primary transition-colors">
              {service.title}
            </h3>
            <p className="text-muted-foreground text-sm mb-3 line-clamp-2 flex-1">
              {service.description}
            </p>

            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                {tags.map((st) => (
                  <Badge key={st.tag.id} variant="secondary" size="sm">
                    {st.tag.name}
                  </Badge>
                ))}
                {service.tags && service.tags.length > 3 && (
                  <Badge variant="secondary" size="sm">
                    +{service.tags.length - 3}
                  </Badge>
                )}
              </div>
            )}

            {city && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                <MapPin className="h-3 w-3" />
                <span>{city}</span>
              </div>
            )}

            <div className="flex items-center gap-2 mb-3 pb-3 border-t pt-3">
              <Avatar className="h-7 w-7">
                <AvatarImage src={service.user?.avatar} />
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {providerName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground line-clamp-1">{providerName}</span>
            </div>

            <div className="flex items-center justify-between mt-auto">
              {service.avgRating !== undefined && service.avgRating > 0 ? (
                <div className="flex items-center gap-1">
                  <Rating value={service.avgRating} size="sm" readonly showValue={false} />
                  <span className="text-sm font-medium">{service.avgRating.toFixed(1)}</span>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">Sin reseñas</span>
              )}

              {service.basePrice && service.pricingType !== 'QUOTE' ? (
                <div className="text-right">
                  <span className="text-lg font-bold text-foreground">
                    {formatPrice(service.basePrice)}
                  </span>
                  {service.pricingType === 'HOURLY' && (
                    <span className="text-xs text-muted-foreground ml-1">/hora</span>
                  )}
                </div>
              ) : service.pricingType === 'QUOTE' ? (
                <span className="text-sm font-medium text-muted-foreground">A cotizar</span>
              ) : null}
            </div>
          </CardBody>
        </Card>
      </Link>
    </motion.div>
  );
}
