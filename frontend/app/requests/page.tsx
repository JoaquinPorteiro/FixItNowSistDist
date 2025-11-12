'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Calendar, Clock, MessageCircle, XCircle, Star } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/EmptyState';
import { staggerContainer, staggerItem } from '@/lib/animations';
import { formatDate, formatPrice } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const statusConfig: Record<string, { label: string; variant: any; color: string }> = {
  PENDING: { label: 'Pendiente', variant: 'default', color: 'text-yellow-600' },
  ACCEPTED: { label: 'Aceptada', variant: 'default', color: 'text-blue-600' },
  REJECTED: { label: 'Rechazada', variant: 'destructive', color: 'text-red-600' },
  IN_PROGRESS: { label: 'En progreso', variant: 'default', color: 'text-purple-600' },
  COMPLETED: { label: 'Completada', variant: 'success', color: 'text-green-600' },
  CANCELLED: { label: 'Cancelada', variant: 'secondary', color: 'text-gray-600' },
};

export default function MyRequestsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    fetchRequests();
  }, [user]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const data = await apiClient.serviceRequests.getMyRequests();
      setRequests(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudieron cargar las solicitudes",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (requestId: number) => {
    try {
      await apiClient.serviceRequests.cancel(requestId);

      setRequests(requests.map(r =>
        r.id === requestId ? { ...r, status: 'CANCELLED' } : r
      ));

      toast({
        title: "Solicitud cancelada",
        description: "La solicitud ha sido cancelada"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo cancelar la solicitud",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-background py-8"
    >
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <motion.div variants={staggerItem} className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Mis Solicitudes</h1>
          <p className="text-muted-foreground">
            Servicios que solicitaste
          </p>
        </motion.div>

        {/* Requests List */}
        {requests.length === 0 ? (
          <motion.div variants={staggerItem}>
            <EmptyState
              icon={Calendar}
              title="No tienes solicitudes todavía"
              description="Explora servicios y solicita el que necesites"
              action={{
                label: "Explorar servicios",
                onClick: () => router.push('/services')
              }}
            />
          </motion.div>
        ) : (
          <motion.div variants={staggerContainer} className="space-y-4">
            {requests.map((request) => (
              <motion.div key={request.id} variants={staggerItem}>
                <Card>
                  <CardBody>
                    <div className="flex flex-col md:flex-row md:items-start gap-4">
                      {/* Service Image */}
                      {request.service?.images?.[0] && (
                        <div className="w-full md:w-32 h-32 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                          <img
                            src={request.service.images[0].url}
                            alt={request.service.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <h3 className="font-semibold text-lg mb-1">
                              {request.service?.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Proveedor: {request.provider?.name}
                            </p>
                          </div>
                          <Badge
                            variant={statusConfig[request.status]?.variant || 'default'}
                            className={statusConfig[request.status]?.color}
                          >
                            {statusConfig[request.status]?.label || request.status}
                          </Badge>
                        </div>

                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {request.description}
                        </p>

                        {/* Meta Info */}
                        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-4">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>Solicitado: {formatDate(request.createdAt)}</span>
                          </div>
                          {request.scheduledAt && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>Programado: {formatDate(request.scheduledAt)}</span>
                            </div>
                          )}
                          {request.completedAt && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>Completado: {formatDate(request.completedAt)}</span>
                            </div>
                          )}
                        </div>

                        {/* Price */}
                        {request.service?.basePrice && request.service.pricingType !== 'QUOTE' && (
                          <p className="text-sm font-medium mb-4">
                            Precio: {formatPrice(request.service.basePrice)}
                            {request.service.pricingType === 'HOURLY' && '/hora'}
                          </p>
                        )}

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push(`/messages?userId=${request.providerId}`)}
                          >
                            <MessageCircle className="h-4 w-4 mr-1" />
                            Contactar
                          </Button>

                          {request.status === 'COMPLETED' && !request.review && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => router.push(`/requests/${request.id}/review`)}
                            >
                              <Star className="h-4 w-4 mr-1" />
                              Dejar reseña
                            </Button>
                          )}

                          {['PENDING', 'ACCEPTED'].includes(request.status) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancel(request.id)}
                              className="text-destructive"
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Cancelar
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
