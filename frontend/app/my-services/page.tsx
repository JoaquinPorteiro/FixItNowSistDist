'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, Power, PowerOff } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/EmptyState';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { staggerContainer, staggerItem, fadeInUp } from '@/lib/animations';
import { formatPrice } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function MyServicesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/auth/login');
      return;
    }

    if (!user.isProvider) {
      toast({
        title: "Acceso denegado",
        description: "Debes ser proveedor para acceder a esta página",
        variant: "destructive"
      });
      router.push('/dashboard');
      return;
    }

    fetchMyServices();
  }, [user]);

  const fetchMyServices = async () => {
    try {
      setLoading(true);
      const data = await apiClient.services.getMyServices();
      setServices(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudieron cargar los servicios",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (serviceId: number, currentStatus: boolean) => {
    try {
      await apiClient.services.update(serviceId, { isActive: !currentStatus });

      setServices(services.map(s =>
        s.id === serviceId ? { ...s, isActive: !currentStatus } : s
      ));

      toast({
        title: currentStatus ? "Servicio desactivado" : "Servicio activado",
        description: currentStatus
          ? "El servicio ya no aparecerá en búsquedas"
          : "El servicio ahora es visible para clientes"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el servicio",
        variant: "destructive"
      });
    }
  };

  const confirmDelete = (serviceId: number) => {
    setServiceToDelete(serviceId);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!serviceToDelete) return;

    try {
      setDeleting(true);
      await apiClient.services.delete(serviceToDelete);

      setServices(services.filter(s => s.id !== serviceToDelete));

      toast({
        title: "Servicio eliminado",
        description: "El servicio ha sido eliminado correctamente"
      });

      setDeleteModalOpen(false);
      setServiceToDelete(null);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar el servicio",
        variant: "destructive"
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-80" />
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
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div variants={staggerItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Mis Servicios</h1>
            <p className="text-muted-foreground">
              Gestiona tus servicios publicados
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => router.push('/my-services/new')}
            className="w-full sm:w-auto"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Servicio
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div variants={staggerItem} className="grid sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardBody>
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{services.length}</p>
                <p className="text-sm text-muted-foreground mt-1">Total de servicios</p>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="text-center">
                <p className="text-3xl font-bold text-success">
                  {services.filter(s => s.isActive).length}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Activos</p>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <div className="text-center">
                <p className="text-3xl font-bold text-muted-foreground">
                  {services.filter(s => !s.isActive).length}
                </p>
                <p className="text-sm text-muted-foreground mt-1">Inactivos</p>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Services Grid */}
        {services.length === 0 ? (
          <motion.div variants={fadeInUp}>
            <EmptyState
              icon={Plus}
              title="No tienes servicios todavía"
              description="Crea tu primer servicio y comienza a recibir solicitudes de clientes"
              action={{
                label: "Crear mi primer servicio",
                onClick: () => router.push('/my-services/new')
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            variants={staggerContainer}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {services.map((service) => (
              <motion.div key={service.id} variants={staggerItem}>
                <Card className="h-full flex flex-col">
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden rounded-t-lg bg-muted">
                    <img
                      src={service.images?.[0]?.url || 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&q=80'}
                      alt={service.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge
                        variant={service.isActive ? "default" : "secondary"}
                        className={service.isActive ? "bg-success text-white" : ""}
                      >
                        {service.isActive ? "Activo" : "Inactivo"}
                      </Badge>
                    </div>
                  </div>

                  {/* Content */}
                  <CardBody className="flex-1 flex flex-col">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-1">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                      {service.description}
                    </p>

                    {/* Tags */}
                    {service.tags && service.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {service.tags.slice(0, 3).map((tagObj: any) => (
                          <Badge key={tagObj.tag.id} variant="secondary" size="sm">
                            {tagObj.tag.name}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {/* Price */}
                    <div className="mb-4">
                      {service.pricingType === 'QUOTE' ? (
                        <span className="text-lg font-semibold">A cotizar</span>
                      ) : (
                        <span className="text-lg font-semibold">
                          {formatPrice(service.basePrice)}
                          {service.pricingType === 'HOURLY' && (
                            <span className="text-sm font-normal text-muted-foreground ml-1">
                              /hora
                            </span>
                          )}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-2 mt-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/services/${service.id}`)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Ver
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/my-services/${service.id}/edit`)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(service.id, service.isActive)}
                      >
                        {service.isActive ? (
                          <>
                            <PowerOff className="h-4 w-4 mr-1" />
                            Desactivar
                          </>
                        ) : (
                          <>
                            <Power className="h-4 w-4 mr-1" />
                            Activar
                          </>
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => confirmDelete(service.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Eliminar
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar servicio?</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. El servicio será eliminado permanentemente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteModalOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
