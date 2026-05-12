import { useState, useEffect } from "react";
import { dataService } from "@/services/dataService";
import { Subject } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Search, Edit2, Trash2, BookOpen, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SubjectsModuleProps {
  subjects: Subject[];
}

export function SubjectsModule({ subjects }: SubjectsModuleProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newSubject, setNewSubject] = useState<Omit<Subject, 'id'>>({
    code: "",
    name: "",
    credits: 3,
    semester: 1,
    career: "Ingeniería de Sistemas",
    description: ""
  });

  const handleSave = async () => {
    if (!newSubject.code || !newSubject.name) {
      toast.error("Por favor completa los campos obligatorios");
      return;
    }
    setIsSaving(true);
    try {
      const subjectToSave = {
        ...newSubject,
        credits: Number(newSubject.credits) || 0,
        semester: Number(newSubject.semester) || 1,
      };
      await dataService.addSubject(subjectToSave);
      toast.success("Asignatura creada exitosamente");
      setIsDialogOpen(false);
      setNewSubject({
        code: "",
        name: "",
        credits: 3,
        semester: 1,
        career: "Ingeniería de Sistemas",
        description: ""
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
    await dataService.deleteSubject(id);
    toast.success("Asignatura eliminada");
  };

  const filteredSubjects = subjects.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gestión de Asignaturas</h2>
          <p className="text-muted-foreground">Administra el catálogo de materias y sus créditos.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Nueva Asignatura
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Registrar Nueva Asignatura</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="code" className="sm:text-right font-medium">Código</Label>
                <Input 
                  id="code" 
                  className="col-span-3" 
                  value={newSubject.code}
                  onChange={(e) => setNewSubject({...newSubject, code: e.target.value})}
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="name" className="sm:text-right font-medium">Nombre</Label>
                <Input 
                  id="name" 
                  className="col-span-3" 
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({...newSubject, name: e.target.value})}
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="credits" className="sm:text-right font-medium">Créditos</Label>
                <Input 
                  id="credits" 
                  type="number"
                  className="col-span-3" 
                  value={newSubject.credits}
                  onChange={(e) => setNewSubject({...newSubject, credits: parseInt(e.target.value)})}
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="semester" className="sm:text-right font-medium">Semestre</Label>
                <Select 
                  value={newSubject.semester.toString()} 
                  onValueChange={(v) => setNewSubject({...newSubject, semester: parseInt(v)})}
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
                Guardar Asignatura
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
              placeholder="Buscar por nombre o código..." 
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
                <TableHead>Código</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Créditos</TableHead>
                <TableHead>Semestre</TableHead>
                <TableHead>Carrera</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubjects.map((subject) => (
                <TableRow key={subject.id}>
                  <TableCell className="font-mono font-medium">{subject.code}</TableCell>
                  <TableCell className="font-medium">{subject.name}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-100">
                      {subject.credits} Créditos
                    </Badge>
                  </TableCell>
                  <TableCell>{subject.semester}° Semestre</TableCell>
                  <TableCell className="text-muted-foreground">{subject.career}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600">
                        <Edit2 size={16} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(subject.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
