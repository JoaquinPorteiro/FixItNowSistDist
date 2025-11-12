'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Briefcase, MessageCircle, Clock, TrendingUp, Plus, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { EmptyState } from '@/components/EmptyState';
import { staggerContainer, staggerItem, fadeInUp } from '@/lib/animations';
import { formatDate, formatPrice } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

const statusConfig: Record<string, { label: string; variant: any; color: string }> = {
  PENDING: { label: 'Pendiente', variant: 'default', color: 'bg-yellow-500' },
  ACCEPTED: { label: 'Aceptada', variant: 'default', color: 'bg-blue-500' },
  REJECTED: { label: 'Rechazada', variant: 'destructive', color: 'bg-red-500' },
  IN_PROGRESS: { label: 'En progreso', variant: 'default', color: 'bg-purple-500' },
  COMPLETED: { label: 'Completada', variant: 'success', color: 'bg-green-500' },
  CANCELLED: { label: 'Cancelada', variant: 'secondary', color: 'bg-gray-500' },
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [myServices, setMyServices] = useState<any[]>([]);
  const [myRequests, setMyRequests] = useState<any[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    } else if (user) {
      loadData();
    }
  }, [user, authLoading]);

  const loadData = async () => {
    try {
      setLoading(true);
      const promises = [
        user?.isProvider ? apiClient.services.getMyServices().catch(() => []) : Promise.resolve([]),
        apiClient.serviceRequests.getMyRequests().catch(() => []),
        user?.isProvider ? apiClient.serviceRequests.getReceivedRequests().catch(() => []) : Promise.resolve([]),
      ];

      const [services, requests, received] = await Promise.all(promises);
      setMyServices(services);
      setMyRequests(requests);
      setReceivedRequests(received);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "No se pudo cargar el dashboard",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!user) return null;

  const activeServices = myServices.filter(s => s.isActive).length;
  const pendingRequests = [...myRequests, ...receivedRequests].filter(r => r.status === 'PENDING').length;
  const completedRequests = [...myRequests, ...receivedRequests].filter(r => r.status === 'COMPLETED').length;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-background py-8"
    >
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <motion.div variants={staggerItem} className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Hola, {user.name || 'Usuario'} 👋
          </h1>
          <p className="text-muted-foreground">
            Aquí está el resumen de tu actividad
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div variants={staggerItem} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
          <Card className="relative overflow-hidden">
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Servicios Activos</p>
                  <p className="text-3xl font-bold">{activeServices}</p>
                  <p className="text-xs text-muted-foreground mt-1">de {myServices.length} total</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Briefcase className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="relative overflow-hidden">
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Solicitudes Pendientes</p>
                  <p className="text-3xl font-bold">{pendingRequests}</p>
                  <p className="text-xs text-muted-foreground mt-1">requieren atención</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="relative overflow-hidden">
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Completadas</p>
                  <p className="text-3xl font-bold">{completedRequests}</p>
                  <p className="text-xs text-muted-foreground mt-1">trabajos finalizados</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card className="relative overflow-hidden">
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Mensajes</p>
                  <p className="text-3xl font-bold">-</p>
                  <p className="text-xs text-muted-foreground mt-1">conversaciones</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <MessageCircle className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* My Services */}
          {user.isProvider && (
            <motion.div variants={staggerItem}>
              <Card>
                <CardBody>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Mis Servicios</h2>
                    <Link href="/my-services">
                      <Button variant="ghost" size="sm" className="gap-1">
                        Ver todos
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>

                  {myServices.length === 0 ? (
                    <div className="text-center py-8">
                      <EmptyState
                        icon={Briefcase}
                        title="No tienes servicios"
                        description="Crea tu primer servicio para empezar"
                        action={{
                          label: "Crear servicio",
                          onClick: () => router.push('/my-services/new')
                        }}
                      />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {myServices.slice(0, 3).map((service) => (
                        <Link key={service.id} href={`/services/${service.id}`}>
                          <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                            {service.images?.[0] && (
                              <img
                                src={service.images[0].url}
                                alt={service.title}
                                className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                              />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-medium line-clamp-1 group-hover:text-primary transition-colors">
                                  {service.title}
                                </h3>
                                <Badge
                                  variant={service.isActive ? 'default' : 'secondary'}
                                  className={service.isActive ? 'bg-success' : ''}
                                >
                                  {service.isActive ? 'Activo' : 'Inactivo'}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {service.description}
                              </p>
                              {service.basePrice && (
                                <p className="text-sm font-medium mt-1">
                                  {formatPrice(service.basePrice)}
                                  {service.pricingType === 'HOURLY' && '/hora'}
                                </p>
                              )}
                            </div>
                          </div>
                        </Link>
                      ))}

                      {myServices.length > 3 && (
                        <>
                          <Separator />
                          <Link href="/my-services">
                            <Button variant="ghost" className="w-full">
                              Ver los {myServices.length - 3} servicios restantes
                            </Button>
                          </Link>
                        </>
                      )}
                    </div>
                  )}
                </CardBody>
              </Card>
            </motion.div>
          )}

          {/* Recent Requests */}
          <motion.div variants={staggerItem}>
            <Card>
              <CardBody>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Actividad Reciente</h2>
                  <Link href={user.isProvider ? "/received-requests" : "/requests"}>
                    <Button variant="ghost" size="sm" className="gap-1">
                      Ver todas
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>

                {myRequests.length === 0 && receivedRequests.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground text-sm">
                      No hay actividad reciente
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {[...myRequests, ...receivedRequests]
                      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .slice(0, 5)
                      .map((request) => (
                        <div key={request.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                          <div className={`h-2 w-2 rounded-full mt-2 ${statusConfig[request.status]?.color}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h3 className="font-medium line-clamp-1">
                                {request.service?.title}
                              </h3>
                              <Badge variant={statusConfig[request.status]?.variant}>
                                {statusConfig[request.status]?.label}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {request.description}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDate(request.createdAt)}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardBody>
            </Card>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div variants={staggerItem} className="mt-8">
          <Card>
            <CardBody>
              <h2 className="text-xl font-semibold mb-4">Acciones Rápidas</h2>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                <Link href="/services" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Briefcase className="h-4 w-4" />
                    Explorar Servicios
                  </Button>
                </Link>
                {user.isProvider && (
                  <Link href="/my-services/new" className="block">
                    <Button variant="outline" className="w-full justify-start gap-2">
                      <Plus className="h-4 w-4" />
                      Crear Servicio
                    </Button>
                  </Link>
                )}
                <Link href="/messages" className="block">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <MessageCircle className="h-4 w-4" />
                    Mis Mensajes
                  </Button>
                </Link>
                <Link href={user.isProvider ? "/received-requests" : "/requests"} className="block">
                  <Button variant="outline" className="w-full justify-start gap-2">
                    <Clock className="h-4 w-4" />
                    Solicitudes
                  </Button>
                </Link>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
