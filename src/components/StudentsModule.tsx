import { useState } from "react";
import { dataService } from "@/services/dataService";
import { Student } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Search, Edit2, Trash2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface StudentsModuleProps {
  students: Student[];
}

export function StudentsModule({ students }: StudentsModuleProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newStudent, setNewStudent] = useState<Omit<Student, 'id'>>({
    userId: "",
    name: "",
    enrollmentId: "",
    career: "Ingeniería de Sistemas",
    semester: 1,
    email: "",
    contact: ""
  });

  const handleSave = async () => {
    if (!newStudent.name || !newStudent.enrollmentId || !newStudent.email) {
      toast.error("Por favor completa los campos obligatorios");
      return;
    }
    setIsSaving(true);
    try {
      const studentToSave = {
        ...newStudent,
        email: newStudent.email.trim().toLowerCase(),
        semester: Number(newStudent.semester) || 1,
        // Si no hay userId, usamos un placeholder o lo generamos. En un caso real, esto vendría de Firebase Auth
        userId: newStudent.userId || `temp_${Date.now()}`
      };
      await dataService.addStudent(studentToSave);
      toast.success("Estudiante registrado exitosamente");
      setIsDialogOpen(false);
      setNewStudent({
        userId: "",
        name: "",
        enrollmentId: "",
        career: "Ingeniería de Sistemas",
        semester: 1,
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
    await dataService.deleteStudent(id);
    toast.success("Estudiante eliminado");
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.enrollmentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gestión de Estudiantes</h2>
          <p className="text-muted-foreground">Administra el directorio y perfiles de estudiantes.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Nuevo Estudiante
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Registrar Nuevo Estudiante</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="enrollmentId" className="sm:text-right font-medium">Matrícula</Label>
                <Input 
                  id="enrollmentId" 
                  className="col-span-3" 
                  value={newStudent.enrollmentId}
                  onChange={(e) => setNewStudent({...newStudent, enrollmentId: e.target.value})}
                  placeholder="Ej. 2023001"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="name" className="sm:text-right font-medium">Nombre</Label>
                <Input 
                  id="name" 
                  className="col-span-3" 
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({...newStudent, name: e.target.value})}
                  placeholder="Nombre completo"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="email" className="sm:text-right font-medium">Correo</Label>
                <Input 
                  id="email" 
                  type="email"
                  className="col-span-3" 
                  value={newStudent.email}
                  onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                  placeholder="correo@ejemplo.com"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="contact" className="sm:text-right font-medium">Contacto</Label>
                <Input 
                  id="contact" 
                  className="col-span-3" 
                  value={newStudent.contact}
                  onChange={(e) => setNewStudent({...newStudent, contact: e.target.value})}
                  placeholder="Teléfono"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="semester" className="sm:text-right font-medium">Semestre</Label>
                <Select 
                  value={newStudent.semester.toString()} 
                  onValueChange={(v) => setNewStudent({...newStudent, semester: parseInt(v)})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecciona semestre" />
                  </SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4,5,6,7,8,9,10].map(s => (
                      <SelectItem key={s} value={s.toString()}>{s}° Semestre</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Estudiante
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
              placeholder="Buscar por nombre, matrícula o correo..." 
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
                <TableHead>Matrícula</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Correo</TableHead>
                <TableHead>Semestre</TableHead>
                <TableHead>Carrera</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-mono font-medium">{student.enrollmentId}</TableCell>
                  <TableCell className="font-medium">{student.name}</TableCell>
                  <TableCell className="text-muted-foreground">{student.email}</TableCell>
                  <TableCell>{student.semester}° Semestre</TableCell>
                  <TableCell className="text-muted-foreground">{student.career}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600">
                        <Edit2 size={16} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(student.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredStudents.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No se encontraron estudiantes.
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
