import * as React from "react";
import { AlertCircle, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = "Ha ocurrido un error inesperado en la aplicación.";
      let isFirestoreError = false;

      try {
        if (this.state.error?.message) {
          const parsed = JSON.parse(this.state.error.message);
          if (parsed.error && parsed.operationType) {
            errorMessage = `Error de base de datos: ${parsed.error}`;
            isFirestoreError = true;
          }
        }
      } catch (e) {
        // Not a JSON error
      }

      return (
        <div className="h-screen w-full flex items-center justify-center bg-slate-50 p-4">
          <Card className="w-full max-w-lg border-none shadow-xl">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto bg-red-100 w-16 h-16 rounded-full flex items-center justify-center text-red-600">
                <AlertCircle size={32} />
              </div>
              <div className="space-y-2">
                <CardTitle className="text-2xl font-bold tracking-tight text-red-600">
                  ¡Vaya! Algo salió mal
                </CardTitle>
                <CardDescription className="text-slate-600">
                  {errorMessage}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isFirestoreError && (
                <div className="bg-slate-100 p-4 rounded-lg text-xs font-mono text-slate-700 overflow-auto max-h-40">
                  {this.state.error?.message}
                </div>
              )}
              <Button 
                onClick={() => window.location.reload()} 
                className="w-full flex items-center justify-center gap-2"
              >
                <RefreshCcw size={18} />
                Recargar Aplicación
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
