'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, MessageCircle, CheckCircle2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { fadeInUp, staggerContainer, staggerItem } from '@/lib/animations';

export default function Home() {
  return (
    <div className="bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-background py-20 md:py-32">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="container mx-auto px-4"
        >
          <div className="max-w-4xl mx-auto text-center">
            <motion.div variants={staggerItem} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
              <Sparkles className="h-4 w-4" />
              <span>Conecta con profesionales de confianza</span>
            </motion.div>

            <motion.h1 variants={staggerItem} className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              Encontrá el servicio perfecto en minutos
            </motion.h1>

            <motion.p variants={staggerItem} className="text-lg md:text-xl mb-10 text-muted-foreground max-w-2xl mx-auto">
              Conectamos clientes con profesionales calificados. Rápido, seguro y confiable.
            </motion.p>

            <motion.div variants={staggerItem} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/services" className="w-full sm:w-auto">
                <Button size="lg" className="w-full">
                  Explorar Servicios
                </Button>
              </Link>
              <Link href="/auth/register" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full">
                  Ofrecer Servicios
                </Button>
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        </div>
      </section>

      {/* Features */}
      <section className="py-20 md:py-32">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="container mx-auto px-4"
        >
          <motion.div variants={staggerItem} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Cómo funciona</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Tres pasos simples para conectarte con el profesional que necesitás
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            <motion.div variants={staggerItem} className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Search className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Buscá</h3>
              <p className="text-muted-foreground leading-relaxed">
                Explorá servicios por categoría, ubicación y calificaciones
              </p>
            </motion.div>

            <motion.div variants={staggerItem} className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <MessageCircle className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Conectá</h3>
              <p className="text-muted-foreground leading-relaxed">
                Chateá con proveedores y solicitá el servicio que necesitás
              </p>
            </motion.div>

            <motion.div variants={staggerItem} className="text-center group">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Completá</h3>
              <p className="text-muted-foreground leading-relaxed">
                Recibí el servicio y dejá tu reseña para ayudar a otros
              </p>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 bg-muted/50">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="container mx-auto px-4"
        >
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              ¿Ofrecés servicios profesionales?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Uníte a nuestra plataforma y empezá a recibir solicitudes de clientes hoy mismo
            </p>
            <Link href="/auth/register">
              <Button size="lg" className="gap-2">
                Comenzar ahora
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
