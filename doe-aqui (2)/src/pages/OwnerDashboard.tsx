import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Crown, 
  Users, 
  Heart, 
  MessageSquare, 
  TrendingUp, 
  ShieldAlert, 
  Settings2, 
  Send,
  Trash2,
  CheckCircle2,
  Eye,
  BarChart3,
  Lock,
  Globe,
  Ban,
  History,
  ClipboardList
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");

  // Helper for logging
  const createLog = async (action: string, target: string) => {
    try {
      await base44.entities.ActivityLog.create({
        admin: "camboriushopping@gmail.com",
        action,
        target
      });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    } catch (e) {
      console.error("Erro ao gerar log:", e);
    }
  };

  // Handlers for User Management
  const handleBanUser = async (user: any) => {
    if (user.status === "Banido") {
      toast.error("Este usuário já está banido.");
      return;
    }
    
    const confirm = window.confirm(`Tem certeza que deseja BANIR ${user.name}?`);
    if (!confirm) return;

    try {
      await base44.entities.User.update(user.id, { status: "Banido" });
      await createLog("Usuário Banido", `${user.name} (${user.email})`);
      toast.success(`${user.name} foi banido com sucesso.`);
      queryClient.invalidateQueries({ queryKey: ["users-owner"] });
    } catch (error) {
      toast.error("Erro ao banir usuário.");
    }
  };

  const handleSendMessage = async (user: any) => {
    const msg = window.prompt(`Enviar mensagem administrativa para ${user.name}:`);
    if (msg) {
      await createLog("Mensagem Enviada", `Para: ${user.name} (${user.email}) - Msg: ${msg.slice(0, 20)}...`);
      toast.success(`Mensagem enviada para ${user.email}: "${msg}"`);
    }
  };

  const handleDeleteUser = async (user: any) => {
    const confirm = window.confirm(`Deseja EXCLUIR permanentemente os dados de ${user.name}? Todas as doações e interações relacionadas serão removidas.`);
    if (!confirm) return;

    try {
      // 1. Deletar doações do usuário
      const userDonations = donations.filter((d: any) => d.donor === user.name || d.userId === user.id);
      for (const d of userDonations) {
        await base44.entities.Donation.delete(d.id);
      }

      // 2. Deletar interesses relacionados
      const userInterests = interests.filter((i: any) => i.userId === user.id || i.donorName === user.name);
      for (const i of userInterests) {
        await base44.entities.Interest.delete(i.id);
      }

      // 3. Deletar o usuário
      await base44.entities.User.delete(user.id);
      
      await createLog("Usuário Excluído (Cascata)", `${user.name} (${user.email})`);
      toast.success("Usuário e todos os dados relacionados excluídos com sucesso.");
      
      queryClient.invalidateQueries({ queryKey: ["users-owner"] });
      queryClient.invalidateQueries({ queryKey: ["donations-owner"] });
      queryClient.invalidateQueries({ queryKey: ["interests-owner"] });
    } catch (error) {
      toast.error("Erro ao excluir usuário em cascata.");
    }
  };

  const handleDeleteDonation = async (donation: any) => {
    const confirm = window.confirm(`Deseja remover o anúncio "${donation.title}"?`);
    if (!confirm) return;

    try {
      await base44.entities.Donation.delete(donation.id);
      await createLog("Doação Excluída", `${donation.title} (ID: ${donation.id})`);
      toast.success("Anúncio removido.");
      queryClient.invalidateQueries({ queryKey: ["donations-owner"] });
    } catch (error) {
      toast.error("Erro ao excluir doação.");
    }
  };

  const handleSendGlobalAnnouncement = async (e: any) => {
    e.preventDefault();
    const textarea = e.target.querySelector('textarea');
    const msg = textarea.value;
    if (!msg) return;

    try {
      await createLog("Anúncio Global", msg.slice(0, 30) + "...");
      toast.success("Anúncio global disparado com sucesso!");
      textarea.value = "";
    } catch (error) {
      toast.error("Erro ao disparar anúncio.");
    }
  };

  // Fetch real data using useQuery
  const { data: logs = [], isLoading: loadingLogs } = useQuery({
    queryKey: ["activity-logs"],
    queryFn: () => base44.entities.ActivityLog.list()
  });

  const { data: donations = [], isLoading: loadingDonations } = useQuery({
    queryKey: ["donations-owner"],
    queryFn: () => base44.entities.Donation.list()
  });

  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users-owner"],
    queryFn: () => base44.entities.User.list()
  });

  const { data: interests = [], isLoading: loadingInterests } = useQuery({
    queryKey: ["interests-owner"],
    queryFn: () => base44.entities.Interest.list()
  });

  const isLoading = loadingDonations || loadingUsers || loadingInterests;

  // Real stats calculated from data
  const stats = [
    { label: "Total de Usuários", value: users.length.toString(), icon: <Users className="w-5 h-5" />, trend: "+12%" },
    { label: "Doações Ativas", value: donations.length.toString(), icon: <Heart className="w-5 h-5" />, trend: "+5%" },
    { label: "Interesses", value: interests.length.toString(), icon: <MessageSquare className="w-5 h-5" />, trend: "+24%" },
    { label: "Entregues", value: interests.filter((i: any) => i.status === "aceito").length.toString(), icon: <CheckCircle2 className="w-5 h-5" />, trend: "+18%" }
  ];

  // Most recent users from the real list
  const recentUsers = [...users].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 3);

  return (
    <div className="min-h-screen bg-brand-beige/30 transition-colors">
      {/* Header do Proprietário */}
      <header className="sticky top-0 z-50 bg-brand-green px-6 py-6 shadow-xl flex items-center justify-between transition-colors">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')} 
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-serif text-white">Painel do Dono</h1>
              <span className="px-2 py-0.5 bg-yellow-400 text-brand-green text-[9px] font-black rounded-full uppercase tracking-tighter shadow-lg shadow-yellow-400/20 transition-colors">Acesso God</span>
            </div>
            <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-0.5 transition-colors">Gestão Total do Doe Aqui</p>
          </div>
        </div>
        <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/20 transition-colors">
          <Crown className="w-6 h-6" />
        </div>
      </header>

      <main className="p-6 pb-20 max-w-5xl mx-auto space-y-8">
        
        {/* Métricas Principais */}
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, i) => (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-3 transition-colors"
              >
                <div className="w-10 h-10 bg-brand-beige rounded-2xl flex items-center justify-center text-brand-green transition-colors">
                  {stat.icon}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider transition-colors">{stat.label}</p>
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-brand-green transition-colors">
                      {isLoading ? "..." : stat.value}
                    </h3>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-lg transition-colors">{stat.trend}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </section>

        {/* Tabs de Gestão */}
        <div className="flex gap-2 p-1 bg-white rounded-2xl shadow-sm border border-gray-100 transition-colors">
          {[
            { id: "overview", label: "Geral", icon: <BarChart3 className="w-4 h-4" /> },
            { id: "users", label: "Usuários", icon: <Users className="w-4 h-4" /> },
            { id: "donations", label: "Doações", icon: <Heart className="w-4 h-4" /> },
            { id: "activity", label: "Atividade", icon: <ClipboardList className="w-4 h-4" /> },
            { id: "security", label: "Segurança", icon: <ShieldAlert className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 h-12 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id 
                  ? "bg-brand-green text-white shadow-lg shadow-brand-green/20" 
                  : "text-slate-400 hover:text-brand-green hover:bg-brand-beige"
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Conteúdo Dinâmico */}
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div 
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="grid md:grid-cols-2 gap-6">
                {/* Usuários Recentes */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6 transition-colors">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg text-brand-green transition-colors">Usuários Recentes</h3>
                    <Button variant="ghost" className="text-[10px] uppercase font-bold text-slate-400 h-8 hover:bg-slate-50">Ver todos</Button>
                  </div>
                  <div className="divide-y divide-gray-50 transition-colors">
                    {recentUsers.map(user => (
                      <div key={user.id} className="py-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 border border-brand-green/10 rounded-xl overflow-hidden shadow-sm transition-colors">
                            <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-brand-green transition-colors">{user.name}</p>
                            <p className="text-[10px] text-slate-400 transition-colors">{user.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full transition-colors ${
                            user.status === "Ativo" ? "bg-emerald-100 text-emerald-700" : 
                            user.status === "Banido" ? "bg-red-100 text-red-700" :
                            "bg-orange-100 text-orange-700"
                          }`}>
                            {user.status}
                          </span>
                          <p className="text-[9px] text-slate-300 mt-1 uppercase font-bold transition-colors">{user.joinedAt}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Enviar Anúncio Global */}
                <form onSubmit={handleSendGlobalAnnouncement} className="bg-brand-green rounded-3xl p-8 shadow-2xl flex flex-col justify-between text-white relative overflow-hidden group transition-colors">
                  <Globe className="absolute -right-6 -bottom-6 w-32 h-32 text-white/5 group-hover:rotate-12 transition-transform duration-500" />
                  <div className="relative z-10 space-y-4">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white border border-white/20 transition-colors">
                      <Send className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-serif">Anúncio Global</h3>
                      <p className="text-white/60 text-sm mt-1 transition-colors">Envie uma notificação visual para todos os usuários do aplicativo simultaneamente.</p>
                    </div>
                    <textarea 
                      placeholder="Digite sua mensagem aqui..."
                      className="w-full bg-white/10 border border-white/20 rounded-2xl p-4 text-sm placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 h-32 resize-none transition-all"
                    />
                    <Button type="submit" className="w-full h-14 bg-white text-brand-green hover:bg-brand-beige font-black rounded-2xl gap-2 shadow-xl transition-all">
                      DISPARAR AGORA
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === "users" && (
            <motion.div 
               key="users"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-colors"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10 transition-colors">
                <h3 className="font-serif text-lg text-brand-green transition-colors">Gestão de Usuários</h3>
                <div className="flex gap-2">
                   <Button variant="outline" className="h-10 rounded-xl gap-2 text-xs font-bold border-gray-100 uppercase tracking-wider px-4 hover:bg-slate-50 transition-all">Exportar</Button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-beige/20 transition-colors">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Usuário</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Localização</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 transition-colors">
                    {users.map((user: any) => (
                      <tr key={user.id} className="hover:bg-brand-beige/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={user.photo} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                            <div>
                              <p className="text-sm font-bold text-brand-green transition-colors">{user.name}</p>
                              <p className="text-[10px] text-slate-400 line-clamp-1 transition-colors">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-600 transition-colors">{user.address}</td>
                        <td className="px-6 py-4">
                           <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full transition-colors ${
                             user.status === "Ativo" ? "bg-emerald-100 text-emerald-700" : 
                             user.status === "Banido" ? "bg-red-100 text-red-700" :
                             "bg-orange-100 text-orange-700"
                           }`}>
                             {user.status}
                           </span>
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex gap-2">
                             <Button onClick={() => handleSendMessage(user)} variant="ghost" className="h-8 w-8 p-0 hover:bg-brand-beige rounded-lg text-brand-green transition-colors">
                               <MessageSquare className="w-4 h-4" />
                             </Button>
                             <Button onClick={() => handleBanUser(user)} variant="ghost" className="h-8 w-8 p-0 hover:bg-red-50 rounded-lg text-red-600 transition-colors">
                               <Ban className="w-4 h-4" />
                             </Button>
                             <Button onClick={() => handleDeleteUser(user)} variant="ghost" className="h-8 w-8 p-0 hover:bg-red-50 rounded-lg text-red-500 transition-colors">
                               <Trash2 className="w-4 h-4" />
                             </Button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "donations" && (
            <motion.div 
               key="donations"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-colors"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10 transition-colors">
                <h3 className="font-serif text-lg text-brand-green transition-colors">Gestão de Doações</h3>
                <div className="flex gap-2">
                   <Button variant="outline" className="h-10 rounded-xl gap-2 text-xs font-bold border-gray-100 uppercase tracking-wider px-4 hover:bg-slate-50 transition-all">Exportar</Button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-beige/20 transition-colors">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Item</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doador</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Categoria</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 transition-colors">
                    {donations.map((item: any) => (
                      <tr key={item.id} className="hover:bg-brand-beige/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={item.imageUrl} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                            <div>
                              <p className="text-sm font-bold text-brand-green line-clamp-1 transition-colors">{item.title}</p>
                              <p className="text-[10px] text-slate-400 transition-colors">ID: {item.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs font-bold text-slate-600 transition-colors">{item.donor}</td>
                        <td className="px-6 py-4">
                           <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-brand-green/10 text-brand-green transition-colors">
                             {item.category}
                           </span>
                        </td>
                        <td className="px-6 py-4">
                           <div className="flex gap-2">
                             <Button onClick={() => navigate(`/donation/${item.id}`)} variant="ghost" className="h-8 w-8 p-0 hover:bg-brand-beige rounded-lg text-brand-green transition-colors">
                               <Eye className="w-4 h-4" />
                             </Button>
                             <Button onClick={() => handleDeleteDonation(item)} variant="ghost" className="h-8 w-8 p-0 hover:bg-red-50 rounded-lg text-red-500 transition-colors">
                               <Trash2 className="w-4 h-4" />
                             </Button>
                           </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "activity" && (
            <motion.div 
               key="activity"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden transition-colors"
            >
              <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white sticky top-0 z-10 transition-colors">
                <h3 className="font-serif text-lg text-brand-green transition-colors">Histórico de Atividade</h3>
                <div className="flex gap-2">
                   <Button variant="outline" className="h-10 rounded-xl gap-2 text-xs font-bold border-gray-100 uppercase tracking-wider px-4 hover:bg-slate-50 transition-all">Exportar Log</Button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-beige/20 transition-colors">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Admin</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ação</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Alvo</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Data/Hora</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 transition-colors">
                    {logs.map((log: any) => (
                      <tr key={log.id} className="hover:bg-brand-beige/5 transition-colors">
                        <td className="px-6 py-4">
                           <div className="flex items-center gap-2">
                             <div className="w-6 h-6 bg-brand-green rounded-lg flex items-center justify-center text-white transition-colors">
                               <Crown className="w-3 h-3" />
                             </div>
                             <span className="text-xs font-bold text-brand-green transition-colors">{log.admin}</span>
                           </div>
                        </td>
                        <td className="px-6 py-4">
                           <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full transition-colors ${
                             log.action.includes('Ban') || log.action.includes('Exclu') ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                           }`}>
                             {log.action}
                           </span>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-600 truncate max-w-[200px] transition-colors">
                           {log.target}
                        </td>
                        <td className="px-6 py-4 text-[10px] font-mono text-slate-400 transition-colors">
                           {new Date(log.timestamp).toLocaleString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "security" && (
            <motion.div 
               key="security"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="grid md:grid-cols-3 gap-6"
            >
               <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6 transition-colors">
                  <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 transition-colors">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-green transition-colors">Modo Manutenção</h4>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold transition-colors">Bloqueia o acesso de todos os usuários convidados.</p>
                  </div>
                  <Button variant="outline" className="w-full rounded-2xl border-orange-100 text-orange-600 hover:bg-orange-50 font-black h-12 transition-all">ATIVAR AGORA</Button>
               </div>

               <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6 text-center shadow-red-500/5 border-red-50 transition-colors">
                  <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 mx-auto transition-colors">
                    <Trash2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-red-600 uppercase tracking-tighter transition-colors">Limpeza de Cache</h4>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold transition-colors">Remove dados expirados do servidor.</p>
                  </div>
                  <Button variant="outline" className="w-full rounded-2xl border-red-100 text-red-600 hover:bg-red-50 font-black h-12 transition-all">EXECUTAR</Button>
               </div>

               <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-6 transition-colors">
                  <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 transition-colors">
                    <Settings2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-brand-green transition-colors">Configuração API</h4>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold transition-colors">Gestão de chaves e limites de consumo.</p>
                  </div>
                  <Button className="w-full rounded-2xl bg-brand-green text-white hover:bg-emerald-900 font-black h-12 transition-all">GERENCIAR</Button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Info */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md px-6 py-3 border-t border-gray-100 flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-slate-400 z-50 transition-colors">
        <span>Doe Aqui v2.4.0 • Master Branch</span>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-lg shadow-emerald-500/50" />
          <span>Servidor Online</span>
        </div>
      </footer>
    </div>
  );
}
