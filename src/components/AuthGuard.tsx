import { useState, useEffect, ReactNode } from 'react';
import { auth, loginWithGoogle } from '../lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { GraduationCap, LogIn, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      await loginWithGoogle();
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request' || error.code === 'auth/popup-closed-by-user') {
        console.log("El usuario cerró la ventana de inicio de sesión.");
      } else {
        toast.error("Error al iniciar sesión: " + error.message);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md border-none shadow-xl">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <GraduationCap size={32} />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-2xl font-bold tracking-tight">UniGestión</CardTitle>
              <CardDescription>
                Sistema de Gestión Académica Universitaria.
                Inicia sesión para continuar.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleLogin} 
              disabled={isLoggingIn}
              className="w-full bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 h-12 text-lg font-medium shadow-sm transition-all flex items-center justify-center gap-3"
            >
              {isLoggingIn ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
              )}
              {isLoggingIn ? "Iniciando sesión..." : "Continuar con Google"}
            </Button>
            <p className="text-center text-xs text-slate-400 mt-6">
              Al continuar, aceptas los términos y condiciones del sistema académico.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
