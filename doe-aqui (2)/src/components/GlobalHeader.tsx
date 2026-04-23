import React, { useState } from "react";
import { Bell, Heart, User, ChevronDown, LogOut, Settings, Trash2, Crown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { auth } from "@/lib/firebase";

export default function GlobalHeader() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(() => {
    const saved = localStorage.getItem("unread_notifications_count");
    return saved !== null ? parseInt(saved, 10) : 0;
  });

  const [userData, setUserData] = useState(() => {
    const saved = localStorage.getItem("user_profile_data");
    const defaultData = { name: "Convidado", email: "entrar@doeaqui.com", photo: "" };
    if (!saved) return defaultData;
    try {
      return { ...defaultData, ...JSON.parse(saved) };
    } catch {
      return defaultData;
    }
  });

  // Escuta mudanças para atualizar e sincronizar em tempo real
  React.useEffect(() => {
    const handleRefresh = () => {
      // 1. Dados do Perfil
      const profileSaved = localStorage.getItem("user_profile_data");
      if (profileSaved) {
        try {
          setUserData(JSON.parse(profileSaved));
        } catch (e) {
          console.error("Erro ao atualizar dados do perfil", e);
        }
      }
      
      // 2. Contador de Notificações
      const unread = localStorage.getItem("unread_notifications_count");
      if (unread !== null) {
        setUnreadCount(parseInt(unread, 10));
      }
    };

    window.addEventListener('storage', handleRefresh);
    window.addEventListener('profile-update', handleRefresh);
    window.addEventListener('theme-change', handleRefresh); // Adicionado para boa prática
    
    return () => {
      window.removeEventListener('storage', handleRefresh);
      window.removeEventListener('profile-update', handleRefresh);
      window.removeEventListener('theme-change', handleRefresh);
    };
  }, []);

  const userInitial = userData.name.charAt(0).toUpperCase();

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white sticky top-0 z-50 transition-colors">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
        <div className="w-10 h-10 bg-brand-green rounded-xl flex items-center justify-center text-white shadow-sm ring-2 ring-brand-green/5">
          <Heart className="w-6 h-6 fill-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-brand-green">Doe Aqui</span>
      </div>

      <div className="flex items-center gap-4">
        {/* Notificações */}
        <button 
          onClick={() => navigate('/notificacoes')}
          className="relative p-2 text-slate-400 hover:text-brand-green transition-colors group"
        >
          <Bell className="w-6 h-6 group-hover:scale-110 transition-transform" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Menu de Perfil */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 pl-2 border-l border-gray-100 focus:outline-none group cursor-pointer">
              <div className="w-10 h-10 bg-brand-green rounded-full flex items-center justify-center text-white font-bold text-lg shadow-md group-hover:scale-105 transition-transform overflow-hidden">
                {userData.photo ? (
                  <img referrerPolicy="no-referrer" src={userData.photo} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  userInitial
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-brand-green transition-colors" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 rounded-3xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-none bg-white mt-4 z-[100]">
            <DropdownMenuLabel className="px-3 py-5">
              <div className="flex flex-col gap-0.5">
                <span className="text-base font-bold text-brand-green">{userData.name}</span>
                <span className="text-xs font-medium text-slate-500">{userData.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gray-100 mx-2" />
            <div className="p-1">
              <DropdownMenuItem 
                onClick={() => navigate('/perfil')}
                className="px-3 py-4 rounded-2xl cursor-pointer hover:bg-brand-beige text-emerald-900 focus:text-brand-green focus:bg-brand-beige gap-4 group transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-brand-beige flex items-center justify-center text-brand-green group-hover:bg-brand-green group-hover:text-white transition-colors">
                  <User className="w-5 h-5" />
                </div>
                <span className="font-bold text-sm">Meu Perfil</span>
              </DropdownMenuItem>
              
              <DropdownMenuItem 
                onClick={() => navigate('/configuracoes')}
                className="px-3 py-4 rounded-2xl cursor-pointer hover:bg-brand-beige text-emerald-900 focus:text-brand-green focus:bg-brand-beige gap-4 group transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-brand-beige flex items-center justify-center text-brand-green group-hover:bg-brand-green group-hover:text-white transition-colors">
                  <Settings className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-sm">Configurações</span>
                  <span className="text-[10px] text-slate-400 font-medium tracking-tight">Privacidade e notificações</span>
                </div>
              </DropdownMenuItem>

              {userData.email === "camboriushopping@gmail.com" && (
                <DropdownMenuItem 
                  onClick={() => navigate('/painel-dono')}
                  className="px-3 py-4 rounded-2xl cursor-pointer bg-brand-beige/30 hover:bg-brand-green hover:text-white text-brand-green focus:text-white focus:bg-brand-green gap-4 group transition-all border border-brand-green/10"
                >
                  <div className="w-8 h-8 rounded-xl bg-brand-green text-white flex items-center justify-center group-hover:bg-white group-hover:text-brand-green transition-colors shadow-sm">
                    <Crown className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-sm">Painel do Dono</span>
                </DropdownMenuItem>
              )}
            </div>
            <DropdownMenuSeparator className="bg-gray-100 mx-2" />
            <div className="p-1">
              <DropdownMenuItem 
                onClick={() => {
                  localStorage.clear();
                  sessionStorage.clear();
                  window.location.href = "/";
                }}
                className="px-3 py-4 rounded-2xl cursor-pointer hover:bg-red-50 text-red-600 focus:text-red-700 focus:bg-red-50 gap-4 group transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-red-500 group-hover:bg-red-500 group-hover:text-white transition-colors">
                  <LogOut className="w-5 h-5" />
                </div>
                <span className="font-bold text-sm">Sair da conta</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
