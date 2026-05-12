import { LayoutDashboard, BookOpen, Users, GraduationCap, FileText, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { UserRole } from '@/types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  userRole?: UserRole;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'professor', 'student'] },
  { id: 'subjects', label: 'Asignaturas', icon: BookOpen, roles: ['admin', 'professor'] },
  { id: 'students', label: 'Estudiantes', icon: Users, roles: ['admin', 'professor'] },
  { id: 'professors', label: 'Profesores', icon: GraduationCap, roles: ['admin'] },
  { id: 'grades', label: 'Calificaciones', icon: FileText, roles: ['admin', 'professor'] },
];

export function Sidebar({ activeTab, setActiveTab, onLogout, userRole = 'admin' }: SidebarProps) {
  const filteredMenuItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col border-r border-slate-800">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <GraduationCap className="text-blue-400" />
          UniGestión
        </h1>
        <p className="text-xs text-slate-400 mt-1">Sistema Académico</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {filteredMenuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
              activeTab === item.id 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label === 'Dashboard' && userRole === 'student' ? 'Mi Resumen' : item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
          <Settings size={20} />
          <span className="font-medium">Configuración</span>
        </button>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
}
