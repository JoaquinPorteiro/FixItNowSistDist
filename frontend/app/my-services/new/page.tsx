'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/Badge';
import { Card, CardBody } from '@/components/ui/Card';
import { fadeInUp } from '@/lib/animations';
import { toast } from '@/hooks/use-toast';

const serviceSchema = z.object({
  title: z.string().min(5, 'El título debe tener al menos 5 caracteres').max(100),
  description: z.string().min(20, 'La descripción debe tener al menos 20 caracteres'),
  pricingType: z.enum(['FIXED', 'HOURLY', 'QUOTE']),
  basePrice: z.number().min(0).optional(),
  tags: z.array(z.string()).min(1, 'Agrega al menos un tag'),
  city: z.string().min(1, 'La ciudad es requerida'),
  state: z.string().min(1, 'La provincia es requerida'),
  radiusKm: z.number().min(1).max(200).optional(),
  images: z.array(z.string().url('URL inválida')).min(1, 'Agrega al menos una imagen'),
});

type ServiceFormData = z.infer<typeof serviceSchema>;

export default function NewServicePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [currentTag, setCurrentTag] = useState('');
  const [currentImage, setCurrentImage] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm<ServiceFormData>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      pricingType: 'FIXED',
      tags: [],
      images: [],
      radiusKm: 10
    }
  });

  const pricingType = watch('pricingType');

  const addTag = () => {
    if (currentTag.trim() && !tags.includes(currentTag.trim().toLowerCase())) {
      const newTags = [...tags, currentTag.trim().toLowerCase()];
      setTags(newTags);
      setValue('tags', newTags);
      setCurrentTag('');
    }
  };

  const removeTag = (tag: string) => {
    const newTags = tags.filter(t => t !== tag);
    setTags(newTags);
    setValue('tags', newTags);
  };

  const addImage = () => {
    if (currentImage.trim()) {
      try {
        new URL(currentImage.trim());
        const newImages = [...images, currentImage.trim()];
        setImages(newImages);
        setValue('images', newImages);
        setCurrentImage('');
      } catch {
        toast({
          title: "URL inválida",
          description: "La URL de la imagen no es válida",
          variant: "destructive"
        });
      }
    }
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    setValue('images', newImages);
  };

  const onSubmit = async (data: ServiceFormData) => {
    try {
      setSubmitting(true);

      const serviceData = {
        title: data.title,
        description: data.description,
        pricingType: data.pricingType,
        basePrice: data.pricingType === 'QUOTE' ? undefined : data.basePrice,
        tags: data.tags,
        areas: [
          {
            city: data.city,
            state: data.state,
            radiusKm: data.radiusKm || 10
          }
        ],
        images: data.images,
        // For simplicity, not adding availability for now
        availability: []
      };

      await apiClient.services.create(serviceData);

      toast({
        title: "¡Servicio creado!",
        description: "Tu servicio ha sido publicado exitosamente"
      });

      router.push('/my-services');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el servicio",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="min-h-screen bg-background py-8"
    >
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/my-services')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold mb-2">Crear Nuevo Servicio</h1>
          <p className="text-muted-foreground">
            Completa la información de tu servicio
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardBody>
              <h2 className="text-xl font-semibold mb-4">Información Básica</h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Título del servicio *</Label>
                  <Input
                    id="title"
                    {...register('title')}
                    placeholder="Ej: Plomería a domicilio"
                    className="mt-1.5"
                  />
                  {errors.title && (
                    <p className="text-sm text-destructive mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="description">Descripción *</Label>
                  <Textarea
                    id="description"
                    rows={5}
                    {...register('description')}
                    placeholder="Describe tu servicio en detalle..."
                    className="mt-1.5"
                    error={errors.description?.message}
                  />
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Pricing */}
          <Card>
            <CardBody>
              <h2 className="text-xl font-semibold mb-4">Precios</h2>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="pricingType">Tipo de precio *</Label>
                  <select
                    id="pricingType"
                    {...register('pricingType')}
                    className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="FIXED">Precio fijo</option>
                    <option value="HOURLY">Por hora</option>
                    <option value="QUOTE">A cotizar</option>
                  </select>
                </div>

                {pricingType !== 'QUOTE' && (
                  <div>
                    <Label htmlFor="basePrice">
                      Precio {pricingType === 'HOURLY' ? 'por hora' : ''} *
                    </Label>
                    <Input
                      id="basePrice"
                      type="number"
                      {...register('basePrice', { valueAsNumber: true })}
                      placeholder="0"
                      className="mt-1.5"
                    />
                    {errors.basePrice && (
                      <p className="text-sm text-destructive mt-1">{errors.basePrice.message}</p>
                    )}
                  </div>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Tags */}
          <Card>
            <CardBody>
              <h2 className="text-xl font-semibold mb-4">Categorías / Tags</h2>

              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    placeholder="Ej: plomería, emergencias, certificado..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  />
                  <Button type="button" onClick={addTag} variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="pr-1">
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                {errors.tags && (
                  <p className="text-sm text-destructive">{errors.tags.message}</p>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Location */}
          <Card>
            <CardBody>
              <h2 className="text-xl font-semibold mb-4">Zona de cobertura</h2>

              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="city">Ciudad *</Label>
                    <Input
                      id="city"
                      {...register('city')}
                      placeholder="Buenos Aires"
                      className="mt-1.5"
                    />
                    {errors.city && (
                      <p className="text-sm text-destructive mt-1">{errors.city.message}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="state">Provincia *</Label>
                    <Input
                      id="state"
                      {...register('state')}
                      placeholder="CABA"
                      className="mt-1.5"
                    />
                    {errors.state && (
                      <p className="text-sm text-destructive mt-1">{errors.state.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="radiusKm">Radio de cobertura (km)</Label>
                  <Input
                    id="radiusKm"
                    type="number"
                    {...register('radiusKm', { valueAsNumber: true })}
                    placeholder="10"
                    className="mt-1.5"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Distancia máxima desde tu ubicación
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Images */}
          <Card>
            <CardBody>
              <h2 className="text-xl font-semibold mb-4">Imágenes</h2>

              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    value={currentImage}
                    onChange={(e) => setCurrentImage(e.target.value)}
                    placeholder="https://ejemplo.com/imagen.jpg"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addImage())}
                  />
                  <Button type="button" onClick={addImage} variant="outline">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                {images.length > 0 && (
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {images.map((url, idx) => (
                      <div key={idx} className="relative group aspect-video rounded-lg overflow-hidden bg-muted">
                        <img
                          src={url}
                          alt={`Imagen ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-2 right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-4 w-4" />
                        </button>
                        {idx === 0 && (
                          <div className="absolute bottom-2 left-2">
                            <Badge variant="default">Principal</Badge>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {errors.images && (
                  <p className="text-sm text-destructive">{errors.images.message}</p>
                )}

                <p className="text-xs text-muted-foreground">
                  Puedes usar imágenes de servicios como Unsplash, Pexels, etc.
                </p>
              </div>
            </CardBody>
          </Card>

          {/* Submit */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/my-services')}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button type="submit" loading={submitting} className="flex-1">
              Crear Servicio
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
