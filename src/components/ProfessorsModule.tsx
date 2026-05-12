import { useState } from "react";
import { dataService } from "@/services/dataService";
import { Professor } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Search, Edit2, Trash2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface ProfessorsModuleProps {
  professors: Professor[];
}

export function ProfessorsModule({ professors }: ProfessorsModuleProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newProfessor, setNewProfessor] = useState<Omit<Professor, 'id'>>({
    userId: "",
    name: "",
    documentId: "",
    career: "Ingeniería de Sistemas",
    email: "",
    contact: ""
  });

  const handleSave = async () => {
    if (!newProfessor.name || !newProfessor.documentId || !newProfessor.email) {
      toast.error("Por favor completa los campos obligatorios");
      return;
    }
    setIsSaving(true);
    try {
      const professorToSave = {
        ...newProfessor,
        // Si no hay userId, usamos un placeholder o lo generamos. En un caso real, esto vendría de Firebase Auth
        userId: newProfessor.userId || `temp_${Date.now()}`
      };
      await dataService.addProfessor(professorToSave);
      toast.success("Profesor registrado exitosamente");
      setIsDialogOpen(false);
      setNewProfessor({
        userId: "",
        name: "",
        documentId: "",
        career: "Ingeniería de Sistemas",
        email: "",
        contact: ""
      });
    } catch (error: any) {
      console.error("Save error:", error);
      try {
        const parsed = JSON.parse(error.message);
        toast.error(`Error: ${parsed.error}`);
      } catch {
        toast.error(error.message || "Error al guardar");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await dataService.deleteProfessor(id);
    toast.success("Profesor eliminado");
  };

  const filteredProfessors = professors.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.documentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gestión de Profesores</h2>
          <p className="text-muted-foreground">Administra el directorio y perfiles de profesores.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Nuevo Profesor
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Profesor</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="documentId" className="sm:text-right font-medium">Documento</Label>
                <Input 
                  id="documentId" 
                  className="col-span-3" 
                  value={newProfessor.documentId}
                  onChange={(e) => setNewProfessor({...newProfessor, documentId: e.target.value})}
                  placeholder="Ej. 123456789"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="name" className="sm:text-right font-medium">Nombre</Label>
                <Input 
                  id="name" 
                  className="col-span-3" 
                  value={newProfessor.name}
                  onChange={(e) => setNewProfessor({...newProfessor, name: e.target.value})}
                  placeholder="Nombre completo"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="email" className="sm:text-right font-medium">Correo</Label>
                <Input 
                  id="email" 
                  type="email"
                  className="col-span-3" 
                  value={newProfessor.email}
                  onChange={(e) => setNewProfessor({...newProfessor, email: e.target.value})}
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="contact" className="sm:text-right font-medium">Contacto</Label>
                <Input 
                  id="contact" 
                  className="col-span-3" 
                  value={newProfessor.contact}
                  onChange={(e) => setNewProfessor({...newProfessor, contact: e.target.value})}
                  placeholder="Teléfono"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="career" className="sm:text-right font-medium">Carrera</Label>
                <Input 
                  id="career" 
                  className="col-span-3" 
                  value={newProfessor.career}
                  onChange={(e) => setNewProfessor({...newProfessor, career: e.target.value})}
                  placeholder="Ej. Ingeniería de Sistemas"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Profesor
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input 
              placeholder="Buscar por nombre, documento o correo..." 
              className="pl-10 max-w-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Documento</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Correo</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Carrera</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProfessors.map((professor) => (
                <TableRow key={professor.id}>
                  <TableCell className="font-mono font-medium">{professor.documentId}</TableCell>
                  <TableCell className="font-medium">{professor.name}</TableCell>
                  <TableCell className="text-muted-foreground">{professor.email}</TableCell>
                  <TableCell className="text-muted-foreground">{professor.contact}</TableCell>
                  <TableCell className="text-muted-foreground">{professor.career}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600">
                        <Edit2 size={16} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(professor.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredProfessors.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No se encontraron profesores.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
