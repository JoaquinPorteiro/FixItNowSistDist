'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Filter } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Service } from '@/types';
import { ServiceCard } from '@/components/ServiceCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useDebounce } from '@/hooks/useDebounce';
import { staggerContainer, staggerItem, fadeInUp } from '@/lib/animations';
import { toast } from '@/hooks/use-toast';

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');

  const debouncedSearch = useDebounce(search, 500);
  const debouncedCity = useDebounce(city, 500);

  useEffect(() => {
    loadServices();
  }, [debouncedSearch, debouncedCity]);

  const loadServices = async () => {
    try {
      setLoading(true);
      const response = await apiClient.services.search({
        search: debouncedSearch,
        city: debouncedCity,
        limit: 20
      });
      setServices(response.data || []);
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-8">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Explorar Servicios</h1>
            <p className="text-muted-foreground">
              Encontrá el profesional perfecto para tu necesidad
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search Bar */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="mb-8"
        >
          <div className="bg-card border rounded-lg p-6 shadow-sm">
            <div className="grid md:grid-cols-[1fr,1fr,auto] gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar servicios..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Ciudad..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                <span className="hidden sm:inline">Filtros</span>
              </Button>
            </div>

            {(search || city) && (
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <span>Buscando{search && `: "${search}"`}{city && ` en ${city}`}</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Results */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <motion.div variants={fadeInUp} initial="hidden" animate="visible">
            <EmptyState
              icon={Search}
              title="No se encontraron servicios"
              description={
                search || city
                  ? "Intentá modificar los filtros de búsqueda"
                  : "No hay servicios publicados todavía"
              }
              action={
                (search || city)
                  ? {
                      label: "Limpiar búsqueda",
                      onClick: () => {
                        setSearch('');
                        setCity('');
                      }
                    }
                  : undefined
              }
            />
          </motion.div>
        ) : (
          <>
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
              className="mb-6 flex items-center justify-between"
            >
              <p className="text-sm text-muted-foreground">
                {services.length} {services.length === 1 ? 'servicio encontrado' : 'servicios encontrados'}
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {services.map((service) => (
                <ServiceCard key={service.id} service={service} />
              ))}
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
