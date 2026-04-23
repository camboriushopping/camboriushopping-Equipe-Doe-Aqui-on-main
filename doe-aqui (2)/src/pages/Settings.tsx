import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Settings as SettingsIcon, 
  Bell, 
  Lock, 
  Eye, 
  Globe, 
  Smartphone, 
  ShieldCheck,
  ChevronRight,
  Database,
  UserCheck,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
  const navigate = useNavigate();

  // Estados de Configuração
  const [config, setConfig] = useState(() => {
    const saved = localStorage.getItem("app_settings");
    if (saved) return JSON.parse(saved);
    return {
      pushNotifications: true,
      emailNotifications: false,
      whatsappContact: true,
      hiddenProfile: false,
      showFacade: true,
      autoRead: true
    };
  });

  const handleToggle = (key: keyof typeof config) => {
    const newConfig = { ...config, [key]: !config[key] };
    setConfig(newConfig);
    localStorage.setItem("app_settings", JSON.stringify(newConfig));
    toast.success("Configuração atualizada");
  };

  const SettingRow = ({ icon: Icon, label, description, id, checked, onToggle }: any) => (
    <div className="flex items-center justify-between py-4 group transition-colors">
      <div className="flex gap-4 items-center">
        <div className="w-10 h-10 rounded-xl bg-brand-beige flex items-center justify-center text-brand-green group-hover:bg-brand-green group-hover:text-white transition-all">
          <Icon className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-slate-900">{label}</p>
          {description && <p className="text-[11px] text-slate-400 font-medium">{description}</p>}
        </div>
      </div>
      <Switch 
        checked={checked} 
        onCheckedChange={() => onToggle(id)}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-beige/30 pb-20 transition-colors">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-6 sticky top-0 z-50 shadow-sm transition-colors">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 -ml-2 hover:bg-gray-100 rounded-full text-brand-green transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold text-brand-green tracking-tight font-serif">Configurações</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-8">
        
        {/* Notificações */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Bell className="w-4 h-4 text-brand-green" />
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Notificações</h2>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 divide-y divide-gray-50 transition-colors">
            <SettingRow 
              id="pushNotifications"
              icon={Bell}
              label="Notificações Push"
              description="Alertas em tempo real no seu dispositivo"
              checked={config.pushNotifications}
              onToggle={handleToggle}
            />
            <SettingRow 
              id="emailNotifications"
              icon={Globe}
              label="Notificações por E-mail"
              description="Resumo de atividades na sua caixa de entrada"
              checked={config.emailNotifications}
              onToggle={handleToggle}
            />
          </div>
        </section>

        {/* Privacidade */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <ShieldCheck className="w-4 h-4 text-brand-green" />
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Privacidade</h2>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 divide-y divide-gray-50 transition-colors">
            <SettingRow 
              id="showFacade"
              icon={Eye}
              label="Exibir fachada no chat"
              description="Mostra a foto da sua casa para quem vai retirar"
              checked={config.showFacade}
              onToggle={handleToggle}
            />
            <SettingRow 
              id="hiddenProfile"
              icon={Lock}
              label="Perfil Oculto"
              description="Apenas usuários que você interagir verão seu perfil"
              checked={config.hiddenProfile}
              onToggle={handleToggle}
            />
            <SettingRow 
              id="whatsappContact"
              icon={Smartphone}
              label="Contato via WhatsApp"
              description="Permite que interessados vejam seu número"
              checked={config.whatsappContact}
              onToggle={handleToggle}
            />
          </div>
        </section>

        {/* Aplicativo */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <SettingsIcon className="w-4 h-4 text-brand-green" />
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Preferências</h2>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 divide-y divide-gray-50 transition-colors">
            <SettingRow 
              id="autoRead"
              icon={UserCheck}
              label="Leitura Automática"
              description="Marcar mensagens como lidas ao abrir o chat"
              checked={config.autoRead}
              onToggle={handleToggle}
            />
          </div>
        </section>

        {/* Avançado / Sistema */}
        <section className="space-y-4">
           <div className="flex items-center gap-2 px-1 text-slate-400">
            <Database className="w-4 h-4" />
            <h2 className="text-[10px] font-black uppercase tracking-widest">Sistema</h2>
          </div>
          <div className="bg-white overflow-hidden shadow-sm border border-gray-100 transition-colors rounded-3xl">
             <button 
                onClick={() => {
                  if(window.confirm("Isso apagará o cache de imagens e dados locais. Deseja continuar?")) {
                    localStorage.removeItem("app_notifications");
                    localStorage.removeItem("unread_notifications_count");
                    toast.success("Cache limpo com sucesso");
                  }
                }}
                className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
             >
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-900">Limpar Cache Local</p>
                    <p className="text-[11px] text-slate-400 font-medium">Libera espaço eliminando dados temporários</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300" />
             </button>
          </div>
        </section>

        <div className="text-center space-y-1 py-10">
          <p className="text-[10px] font-black text-brand-green uppercase tracking-widest opacity-40">DOE AQUI • VERSÃO 2.4.0</p>
          <p className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">Desenvolvido com carinho em Balneário Camboriú</p>
        </div>
      </main>
    </div>
  );
}
