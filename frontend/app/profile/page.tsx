'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { User, Mail, Phone, Edit2, Save, X, Briefcase, MessageCircle, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/label';
import { Card, CardBody } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/Badge';
import { staggerContainer, staggerItem, fadeInUp } from '@/lib/animations';
import { toast } from '@/hooks/use-toast';

const profileSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  phone: z.string().optional(),
  bio: z.string().max(500, 'La biografía no puede exceder 500 caracteres').optional(),
  avatar: z.string().url('Debe ser una URL válida').optional().or(z.literal('')),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({
    services: 0,
    requests: 0,
    avgRating: 0,
    totalReviews: 0,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      avatar: user?.avatar || '',
    },
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    } else if (user) {
      reset({
        name: user.name || '',
        phone: user.phone || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
      });
      loadStats();
    }
  }, [user, authLoading]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const [services, requests, reviews] = await Promise.all([
        user?.isProvider ? apiClient.services.getMyServices().catch(() => []) : Promise.resolve([]),
        apiClient.serviceRequests.getMyRequests().catch(() => []),
        apiClient.reviews.getUserReviews(user!.id).catch(() => ({ reviews: [], avgRating: 0, totalReviews: 0 })),
      ]);

      setStats({
        services: services.length,
        requests: requests.length,
        avgRating: reviews.avgRating || 0,
        totalReviews: reviews.totalReviews || 0,
      });
    } catch (error: any) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setSaving(true);
      await apiClient.auth.updateProfile(data);
      await refreshUser();
      toast({
        title: 'Perfil actualizado',
        description: 'Tu información se ha guardado correctamente',
      });
      setIsEditing(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'No se pudo actualizar el perfil',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    reset({
      name: user?.name || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      avatar: user?.avatar || '',
    });
    setIsEditing(false);
  };

  if (authLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Skeleton className="h-48 w-full mb-8" />
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-background py-8"
    >
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Profile Header */}
        <motion.div variants={staggerItem}>
          <Card className="mb-8">
            <CardBody>
              <div className="flex flex-col md:flex-row gap-6">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <Avatar className="h-32 w-32">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className="text-3xl bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Info */}
                <div className="flex-1">
                  {!isEditing ? (
                    <>
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h1 className="text-3xl font-bold mb-2">{user.name || 'Usuario'}</h1>
                          <div className="flex flex-wrap gap-2 mb-3">
                            {user.isProvider && (
                              <Badge variant="default" className="bg-primary">
                                Proveedor
                              </Badge>
                            )}
                            {user.isClient && <Badge variant="secondary">Cliente</Badge>}
                          </div>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                          <Edit2 className="h-4 w-4 mr-2" />
                          Editar
                        </Button>
                      </div>

                      <div className="space-y-2 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          <span className="text-sm">{user.email}</span>
                        </div>
                        {user.phone && (
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            <span className="text-sm">{user.phone}</span>
                          </div>
                        )}
                      </div>

                      {user.bio && (
                        <>
                          <Separator className="my-4" />
                          <p className="text-sm text-muted-foreground leading-relaxed">{user.bio}</p>
                        </>
                      )}
                    </>
                  ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                      <div>
                        <Label htmlFor="name">Nombre *</Label>
                        <Input id="name" {...register('name')} error={errors.name?.message} />
                      </div>

                      <div>
                        <Label htmlFor="phone">Teléfono</Label>
                        <Input id="phone" {...register('phone')} error={errors.phone?.message} />
                      </div>

                      <div>
                        <Label htmlFor="bio">Biografía</Label>
                        <textarea
                          id="bio"
                          {...register('bio')}
                          className="w-full min-h-[100px] px-3 py-2 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="Cuéntanos sobre ti..."
                        />
                        {errors.bio && <p className="text-sm text-destructive mt-1">{errors.bio.message}</p>}
                      </div>

                      <div>
                        <Label htmlFor="avatar">URL de Avatar</Label>
                        <Input
                          id="avatar"
                          {...register('avatar')}
                          placeholder="https://ejemplo.com/avatar.jpg"
                          error={errors.avatar?.message}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit" loading={saving} disabled={saving}>
                          <Save className="h-4 w-4 mr-2" />
                          Guardar
                        </Button>
                        <Button type="button" variant="outline" onClick={handleCancel} disabled={saving}>
                          <X className="h-4 w-4 mr-2" />
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Stats */}
        <motion.div variants={staggerItem} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {user.isProvider && (
            <Card>
              <CardBody>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Mis Servicios</p>
                    <p className="text-3xl font-bold">{stats.services}</p>
                  </div>
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Briefcase className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardBody>
            </Card>
          )}

          <Card>
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Solicitudes</p>
                  <p className="text-3xl font-bold">{stats.requests}</p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <MessageCircle className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Calificación</p>
                  <p className="text-3xl font-bold">{stats.avgRating.toFixed(1)}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-muted-foreground">de {stats.totalReviews} reseñas</span>
                  </div>
                </div>
                <div className="h-12 w-12 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Star className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Miembro desde</p>
                  <p className="text-xl font-bold">
                    {new Date(user.id * 1000000).toLocaleDateString('es-AR', { month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <User className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardBody>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={staggerItem}>
          <Card>
            <CardBody>
              <h2 className="text-xl font-semibold mb-4">Acciones Rápidas</h2>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => router.push('/dashboard')}>
                  <Briefcase className="h-4 w-4" />
                  Ver Dashboard
                </Button>
                {user.isProvider && (
                  <Button variant="outline" className="w-full justify-start gap-2" onClick={() => router.push('/my-services')}>
                    <Briefcase className="h-4 w-4" />
                    Mis Servicios
                  </Button>
                )}
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => router.push('/requests')}>
                  <MessageCircle className="h-4 w-4" />
                  Mis Solicitudes
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2" onClick={() => router.push('/messages')}>
                  <MessageCircle className="h-4 w-4" />
                  Mensajes
                </Button>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
