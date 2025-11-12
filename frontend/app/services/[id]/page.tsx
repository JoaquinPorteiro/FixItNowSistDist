'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  MapPin, Clock, DollarSign, Star, MessageCircle,
  Calendar, Shield, ChevronLeft, ChevronRight,
  Send
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Rating } from '@/components/ui/Rating';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/EmptyState';
import { fadeInUp, staggerContainer, staggerItem } from '@/lib/animations';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ServiceDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const serviceId = parseInt(resolvedParams.id);
  const router = useRouter();
  const { user } = useAuth();

  const [service, setService] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [requestData, setRequestData] = useState({
    description: '',
    scheduledAt: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchServiceDetails();
  }, [serviceId]);

  const fetchServiceDetails = async () => {
    try {
      setLoading(true);
      const [serviceData, reviewsData] = await Promise.all([
        apiClient.services.getById(serviceId),
        apiClient.reviews.getServiceReviews(serviceId)
      ]);
      setService(serviceData);
      setReviews(reviewsData || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo cargar el servicio",
        variant: "destructive"
      });
      router.push('/services');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestService = async () => {
    if (!user) {
      toast({
        title: "Inicia sesión",
        description: "Debes iniciar sesión para solicitar un servicio",
        variant: "destructive"
      });
      router.push('/auth/login');
      return;
    }

    if (!requestData.description.trim()) {
      toast({
        title: "Descripción requerida",
        description: "Por favor describe tu necesidad",
        variant: "destructive"
      });
      return;
    }

    try {
      setSubmitting(true);
      await apiClient.serviceRequests.create({
        serviceId,
        description: requestData.description,
        scheduledAt: requestData.scheduledAt || undefined
      });

      toast({
        title: "¡Solicitud enviada!",
        description: "El proveedor recibirá tu solicitud pronto",
        variant: "default"
      });

      setRequestModalOpen(false);
      setRequestData({ description: '', scheduledAt: '' });

      // Redirect to requests page
      router.push('/requests');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo enviar la solicitud",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const nextImage = () => {
    if (service?.images) {
      setCurrentImageIndex((prev) =>
        prev === service.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (service?.images) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? service.images.length - 1 : prev - 1
      );
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-96 w-full mb-8" />
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="container mx-auto px-4 py-16">
        <EmptyState
          title="Servicio no encontrado"
          description="El servicio que buscas no existe o fue eliminado"
          action={{
            label: "Ver todos los servicios",
            onClick: () => router.push('/services')
          }}
        />
      </div>
    );
  }

  const mainImage = service.images?.[currentImageIndex]?.url ||
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&q=80';
  const isOwner = user?.id === service.userId;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-background"
    >
      {/* Image Gallery */}
      <motion.div variants={staggerItem} className="relative h-96 bg-muted">
        <img
          src={mainImage}
          alt={service.title}
          className="w-full h-full object-cover"
        />

        {/* Image Navigation */}
        {service.images && service.images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm rounded-full p-2 hover:bg-background transition-colors"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-background/80 backdrop-blur-sm rounded-full p-2 hover:bg-background transition-colors"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Image Indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {service.images.map((_: any, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setCurrentImageIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentImageIndex
                      ? 'w-8 bg-primary'
                      : 'w-2 bg-background/50'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </motion.div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <motion.div variants={staggerItem} className="md:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {service.tags?.map((tagObj: any) => (
                  <Badge key={tagObj.tag.id} variant="secondary">
                    {tagObj.tag.name}
                  </Badge>
                ))}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-4">{service.title}</h1>

              {/* Rating & Location */}
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                {service.avgRating > 0 && (
                  <div className="flex items-center gap-2">
                    <Rating value={service.avgRating} readonly size="sm" showValue={false} />
                    <span className="font-medium">{service.avgRating.toFixed(1)}</span>
                    <span className="text-sm">
                      ({service.totalReviews} {service.totalReviews === 1 ? 'reseña' : 'reseñas'})
                    </span>
                  </div>
                )}
                {service.areas?.[0] && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    <span>{service.areas[0].city}, {service.areas[0].state}</span>
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h2 className="text-xl font-semibold mb-3">Descripción</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {service.description}
              </p>
            </div>

            {/* Service Details */}
            <div>
              <h2 className="text-xl font-semibold mb-3">Detalles del servicio</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                  <DollarSign className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h3 className="font-medium mb-1">Precio</h3>
                    <p className="text-muted-foreground">
                      {service.pricingType === 'QUOTE'
                        ? 'A cotizar'
                        : `${formatPrice(service.basePrice)} ${
                            service.pricingType === 'HOURLY' ? 'por hora' : ''
                          }`
                      }
                    </p>
                  </div>
                </div>

                {service.availability && service.availability.length > 0 && (
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                    <Clock className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-medium mb-1">Disponibilidad</h3>
                      <p className="text-sm text-muted-foreground">
                        {service.availability.length} {service.availability.length === 1 ? 'día' : 'días'} disponibles
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Coverage Areas */}
            {service.areas && service.areas.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-3">Zonas de cobertura</h2>
                <div className="flex flex-wrap gap-2">
                  {service.areas.map((area: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span className="text-sm">{area.city}, {area.state}</span>
                      {area.radiusKm && (
                        <Badge variant="secondary" size="sm">{area.radiusKm}km</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Reviews */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Reseñas</h2>
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="p-4 rounded-lg border bg-card">
                      <div className="flex items-start gap-3 mb-2">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={review.reviewer?.avatar} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {review.reviewer?.name?.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium">{review.reviewer?.name}</span>
                            <span className="text-sm text-muted-foreground">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          <Rating value={review.rating} readonly size="sm" showValue={false} />
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-muted-foreground ml-13">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  No hay reseñas todavía
                </p>
              )}
            </div>
          </motion.div>

          {/* Sidebar */}
          <motion.div variants={staggerItem} className="space-y-6">
            {/* Provider Card */}
            <div className="p-6 rounded-lg border bg-card sticky top-4">
              <h3 className="font-semibold mb-4">Proveedor</h3>
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={service.user?.avatar} />
                  <AvatarFallback className="bg-primary/10 text-primary text-lg">
                    {service.user?.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{service.user?.name}</p>
                  {service.user?.email && (
                    <p className="text-sm text-muted-foreground">{service.user.email}</p>
                  )}
                </div>
              </div>

              {service.user?.bio && (
                <p className="text-sm text-muted-foreground mb-4">
                  {service.user.bio}
                </p>
              )}

              <Separator className="my-4" />

              {/* CTA Buttons */}
              {!isOwner ? (
                <div className="space-y-2">
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() => setRequestModalOpen(true)}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Solicitar servicio
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => router.push(`/messages?userId=${service.userId}`)}
                  >
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Enviar mensaje
                  </Button>
                </div>
              ) : (
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => router.push(`/my-services/${service.id}/edit`)}
                >
                  Editar servicio
                </Button>
              )}
            </div>

            {/* Trust Badge */}
            <div className="p-4 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-5 w-5 text-primary" />
                <span>Pago seguro y protegido</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Request Service Modal */}
      <Dialog open={requestModalOpen} onOpenChange={setRequestModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Solicitar "{service.title}"</DialogTitle>
            <DialogDescription>
              Describe tu necesidad y el proveedor te contactará pronto
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="description">Descripción de tu necesidad *</Label>
              <Textarea
                id="description"
                rows={4}
                placeholder="Describe en detalle qué necesitas..."
                value={requestData.description}
                onChange={(e) => setRequestData({ ...requestData, description: e.target.value })}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="scheduledAt">Fecha preferida (opcional)</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                value={requestData.scheduledAt}
                onChange={(e) => setRequestData({ ...requestData, scheduledAt: e.target.value })}
                className="mt-1.5"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRequestModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleRequestService} loading={submitting}>
              Enviar solicitud
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
