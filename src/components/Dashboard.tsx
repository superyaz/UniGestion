import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, GraduationCap, TrendingUp, Award, FileText } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Subject, Student, Professor, Grade, User } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const data = [
  { name: 'Sem 1', aprobados: 400, reprobados: 24 },
  { name: 'Sem 2', aprobados: 300, reprobados: 13 },
  { name: 'Sem 3', aprobados: 200, reprobados: 98 },
  { name: 'Sem 4', aprobados: 278, reprobados: 39 },
  { name: 'Sem 5', aprobados: 189, reprobados: 48 },
];

interface DashboardProps {
  subjects: Subject[];
  students?: Student[];
  professors?: Professor[];
  grades?: Grade[];
  userProfile?: User | null;
}

export function Dashboard({ subjects, students = [], professors = [], grades = [], userProfile }: DashboardProps) {
  if (userProfile?.role === 'student') {
    // Find the student record matching the current user's email robustly
    const currentStudent = students.find(s => 
      s.email.trim().toLowerCase() === userProfile.email.trim().toLowerCase() ||
      s.userId === userProfile.uid
    );
    
    if (!currentStudent) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <div className="bg-slate-100 p-6 rounded-full mb-4">
            <span className="text-4xl">🔍</span>
          </div>
          <h2 className="text-xl font-semibold">Perfil no encontrado</h2>
          <p className="text-muted-foreground">No se encontró un registro de estudiante asociado a tu correo electrónico.</p>
        </div>
      );
    }

    // Get grades for this student
    const studentGrades = grades.filter(g => g.studentId === currentStudent.id);
    
    // Calculate overall average
    const overallAverage = studentGrades.length > 0 
      ? studentGrades.reduce((acc, curr) => acc + curr.average, 0) / studentGrades.length 
      : 0;

    // Get active subjects (subjects they have grades for in the latest semester, or just all subjects they have grades for)
    const activeSubjectsCount = new Set(studentGrades.map(g => g.subjectId)).size;

    const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || "Desconocida";

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-xl">
                <BookOpen className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Materias Cursadas</p>
                <h3 className="text-2xl font-bold">{activeSubjectsCount}</h3>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="bg-orange-100 p-3 rounded-xl">
                <Award className="text-orange-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Promedio General</p>
                <h3 className="text-2xl font-bold">{overallAverage.toFixed(2)}</h3>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <FileText size={20} className="text-blue-600" />
              Mis Calificaciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Asignatura</TableHead>
                  <TableHead>Periodo</TableHead>
                  <TableHead className="text-center">Corte 1</TableHead>
                  <TableHead className="text-center">Corte 2</TableHead>
                  <TableHead className="text-center">Final</TableHead>
                  <TableHead className="text-center">Definitiva</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentGrades.map((grade) => (
                  <TableRow key={grade.id}>
                    <TableCell className="font-medium">{getSubjectName(grade.subjectId)}</TableCell>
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
                  </TableRow>
                ))}
                {studentGrades.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No tienes calificaciones registradas.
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

  // Admin / Professor View
  const stats = [
    { title: "Total Estudiantes", value: students.length.toString(), icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Asignaturas Activas", value: subjects.length.toString(), icon: BookOpen, color: "text-green-600", bg: "bg-green-100" },
    { title: "Profesores", value: professors.length.toString(), icon: GraduationCap, color: "text-purple-600", bg: "bg-purple-100" },
  ];

  if (userProfile?.role === 'professor') {
    stats.push({ title: "Promedio General", value: "4.2", icon: TrendingUp, color: "text-orange-600", bg: "bg-orange-100" });
  }

  return (
    <div className="space-y-6">
      <div className={`grid grid-cols-1 md:grid-cols-2 ${stats.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-4`}>
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`${stat.bg} p-3 rounded-xl`}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">{stat.title}</p>
                <h3 className="text-2xl font-bold">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Rendimiento Académico por Semestre</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="aprobados" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reprobados" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Tendencia de Matriculación</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="aprobados" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
