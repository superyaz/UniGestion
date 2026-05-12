import { useState } from "react";
import { dataService } from "@/services/dataService";
import { Grade, Student, Subject } from "@/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Search, Edit2, Trash2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface CalificationModuleProps {
  grades: Grade[];
  students: Student[];
  subjects: Subject[];
}

export function CalificationModule({ grades, students, subjects }: CalificationModuleProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newGrade, setNewGrade] = useState<Omit<Grade, 'id' | 'average' | 'status'>>({
    studentId: "",
    subjectId: "",
    partial1: 0,
    partial2: 0,
    final: 0,
    semester: "2023-1"
  });

  const handleSave = async () => {
    if (!newGrade.studentId || !newGrade.subjectId) {
      toast.error("Por favor selecciona un estudiante y una asignatura");
      return;
    }
    setIsSaving(true);
    try {
      const p1 = Number(newGrade.partial1) || 0;
      const p2 = Number(newGrade.partial2) || 0;
      const f = Number(newGrade.final) || 0;
      const average = Number(((p1 + p2 + f) / 3).toFixed(2));
      const status = average >= 3.0 ? 'approved' : 'failed';

      const gradeToSave = {
        ...newGrade,
        partial1: p1,
        partial2: p2,
        final: f,
        average,
        status: status as 'approved' | 'failed'
      };
      
      await dataService.saveGrade(gradeToSave);
      toast.success("Calificación registrada exitosamente");
      setIsDialogOpen(false);
      setNewGrade({
        studentId: "",
        subjectId: "",
        partial1: 0,
        partial2: 0,
        final: 0,
        semester: "2023-1"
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
    await dataService.deleteGrade(id);
    toast.success("Calificación eliminada");
  };

  const getStudentName = (id: string) => students.find(s => s.id === id)?.name || "Desconocido";
  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || "Desconocida";

  const uniqueSemesters = Array.from(new Set(grades.map(g => g.semester))).sort((a, b) => b.localeCompare(a));

  const filteredGrades = grades.filter(g => {
    const studentName = getStudentName(g.studentId).toLowerCase();
    const subjectName = getSubjectName(g.subjectId).toLowerCase();
    const term = searchTerm.toLowerCase();
    const matchesSearch = studentName.includes(term) || subjectName.includes(term);
    const matchesSemester = semesterFilter === "all" || g.semester === semesterFilter;
    return matchesSearch && matchesSemester;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Gestión de Calificaciones</h2>
          <p className="text-muted-foreground">Administra las notas parciales y finales de los estudiantes.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" /> Registrar Calificación
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Registrar Nueva Calificación</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="student" className="sm:text-right font-medium">Estudiante</Label>
                <Select 
                  value={newGrade.studentId} 
                  onValueChange={(v) => setNewGrade({...newGrade, studentId: v})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecciona estudiante" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name} ({s.enrollmentId})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="subject" className="sm:text-right font-medium">Asignatura</Label>
                <Select 
                  value={newGrade.subjectId} 
                  onValueChange={(v) => setNewGrade({...newGrade, subjectId: v})}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Selecciona asignatura" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name} ({s.code})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="semester" className="sm:text-right font-medium">Periodo</Label>
                <Input 
                  id="semester" 
                  className="col-span-3" 
                  value={newGrade.semester}
                  onChange={(e) => setNewGrade({...newGrade, semester: e.target.value})}
                  placeholder="Ej. 2023-1"
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="partial1" className="sm:text-right font-medium">Corte 1 (30%)</Label>
                <Input 
                  id="partial1" 
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  className="col-span-3" 
                  value={Number.isNaN(newGrade.partial1) ? "" : newGrade.partial1}
                  onChange={(e) => setNewGrade({...newGrade, partial1: parseFloat(e.target.value)})}
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="partial2" className="sm:text-right font-medium">Corte 2 (30%)</Label>
                <Input 
                  id="partial2" 
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  className="col-span-3" 
                  value={Number.isNaN(newGrade.partial2) ? "" : newGrade.partial2}
                  onChange={(e) => setNewGrade({...newGrade, partial2: parseFloat(e.target.value)})}
                />
              </div>
              <div className="flex flex-col sm:grid sm:grid-cols-4 sm:items-center gap-2 sm:gap-4">
                <Label htmlFor="final" className="sm:text-right font-medium">Final (40%)</Label>
                <Input 
                  id="final" 
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  className="col-span-3" 
                  value={Number.isNaN(newGrade.final) ? "" : newGrade.final}
                  onChange={(e) => setNewGrade({...newGrade, final: parseFloat(e.target.value)})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Guardar Calificación
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-none shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input 
                placeholder="Buscar por estudiante o asignatura..." 
                className="pl-10 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-[200px]">
              <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filtrar por periodo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los periodos</SelectItem>
                  {uniqueSemesters.map(sem => (
                    <SelectItem key={sem} value={sem}>{sem}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Estudiante</TableHead>
                <TableHead>Asignatura</TableHead>
                <TableHead>Periodo</TableHead>
                <TableHead className="text-center">Corte 1</TableHead>
                <TableHead className="text-center">Corte 2</TableHead>
                <TableHead className="text-center">Final</TableHead>
                <TableHead className="text-center">Definitiva</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGrades.map((grade) => (
                <TableRow key={grade.id}>
                  <TableCell className="font-medium">{getStudentName(grade.studentId)}</TableCell>
                  <TableCell className="text-muted-foreground">{getSubjectName(grade.subjectId)}</TableCell>
                  <TableCell>{grade.semester}</TableCell>
                  <TableCell className="text-center font-mono">{grade.partial1.toFixed(1)}</TableCell>
                  <TableCell className="text-center font-mono">{grade.partial2.toFixed(1)}</TableCell>
                  <TableCell className="text-center font-mono">{grade.final.toFixed(1)}</TableCell>
                  <TableCell className="text-center font-mono font-bold">{grade.average.toFixed(1)}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={grade.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}>
                      {grade.status === 'approved' ? 'Aprobado' : 'Reprobado'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600">
                        <Edit2 size={16} />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(grade.id)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredGrades.length === 0 && (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    No se encontraron calificaciones.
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
