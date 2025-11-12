'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LogOut, User, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/80">
              <span className="text-lg font-bold text-primary-foreground">F</span>
            </div>
            <span className="text-lg font-semibold">FixItNow</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/services"
              className={cn(
                "text-sm font-medium transition-colors hover:text-primary",
                isActive('/services') ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              Explorar Servicios
            </Link>

            {user ? (
              <>
                {user.isProvider && (
                  <Link
                    href="/my-services"
                    className={cn(
                      "text-sm font-medium transition-colors hover:text-primary",
                      isActive('/my-services') ? 'text-primary' : 'text-muted-foreground'
                    )}
                  >
                    Mis Servicios
                  </Link>
                )}
                <Link
                  href="/requests"
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive('/requests') ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  Mis Solicitudes
                </Link>
                {user.isProvider && (
                  <Link
                    href="/received-requests"
                    className={cn(
                      "text-sm font-medium transition-colors hover:text-primary",
                      isActive('/received-requests') ? 'text-primary' : 'text-muted-foreground'
                    )}
                  >
                    Solicitudes Recibidas
                  </Link>
                )}
                <Link
                  href="/messages"
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive('/messages') ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  Mensajes
                </Link>
                <Link
                  href="/dashboard"
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary",
                    isActive('/dashboard') ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  Dashboard
                </Link>

                <div className="relative group">
                  <button className="flex items-center gap-2 transition-opacity hover:opacity-80">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                        {user.name?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </button>

                  <div className="absolute right-0 mt-2 w-48 bg-card border rounded-lg shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <Link href="/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted transition-colors">
                      <User className="h-4 w-4" />
                      Mi Perfil
                    </Link>
                    <button onClick={handleLogout} className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-destructive hover:bg-muted transition-colors">
                      <LogOut className="h-4 w-4" />
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/auth/login">
                  <Button variant="ghost" size="sm">Iniciar Sesión</Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm">Registrarse</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-1 border-t">
            <Link
              href="/services"
              className={cn(
                "block px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive('/services') ? 'bg-muted text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              Explorar Servicios
            </Link>
            {user ? (
              <>
                {user.isProvider && (
                  <Link
                    href="/my-services"
                    className={cn(
                      "block px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive('/my-services') ? 'bg-muted text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    Mis Servicios
                  </Link>
                )}
                <Link
                  href="/requests"
                  className={cn(
                    "block px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive('/requests') ? 'bg-muted text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  Mis Solicitudes
                </Link>
                {user.isProvider && (
                  <Link
                    href="/received-requests"
                    className={cn(
                      "block px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive('/received-requests') ? 'bg-muted text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    Solicitudes Recibidas
                  </Link>
                )}
                <Link
                  href="/messages"
                  className={cn(
                    "block px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive('/messages') ? 'bg-muted text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  Mensajes
                </Link>
                <Link
                  href="/dashboard"
                  className={cn(
                    "block px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive('/dashboard') ? 'bg-muted text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  Dashboard
                </Link>

                <div className="pt-2 mt-2 border-t">
                  <Link
                    href="/profile"
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive('/profile') ? 'bg-muted text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <User className="h-4 w-4" />
                    Mi Perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 w-full px-4 py-2 rounded-lg text-sm font-medium text-destructive hover:bg-muted transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    Cerrar Sesión
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2 pt-2">
                <Link href="/auth/login" className="block">
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    Iniciar Sesión
                  </Button>
                </Link>
                <Link href="/auth/register" className="block">
                  <Button className="w-full" size="sm">
                    Registrarse
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
