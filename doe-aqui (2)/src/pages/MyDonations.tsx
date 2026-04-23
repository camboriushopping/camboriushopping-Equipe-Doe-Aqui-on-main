import React from "react";
import { Plus, Package, Heart, Compass, MessageCircle, Menu, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import GlobalHeader from "@/components/GlobalHeader";

export default function MyDonations() {
  const navigate = useNavigate();

  const { data: donations = [] } = useQuery({
    queryKey: ["donations"],
    queryFn: () => base44.entities.Donation.list()
  });

  // Filter donations belonging to the current user (mocked as user with specific name or email)
  const myDonations = donations; // In a real app we'd filter by user id

  return (
    <div className="min-h-screen bg-brand-beige/30 pb-24 transition-colors">
      <GlobalHeader />

      <main className="px-6 pt-10 space-y-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-serif text-brand-green transition-colors">Meus Itens</h1>
          <Button onClick={() => navigate('/nova-doacao')} size="icon" className="bg-brand-green hover:bg-emerald-900 rounded-2xl shadow-lg ring-4 ring-brand-green/5 transition-all">
            <Plus className="w-6 h-6" />
          </Button>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-serif text-brand-green leading-tight transition-colors">
            Minhas <span className="italic font-medium text-emerald-800">doações</span>
          </h1>
          <p className="text-slate-500 text-lg leading-relaxed transition-colors">
            Gerencie os itens que você compartilhou com a comunidade.
          </p>
        </div>

        <Button 
          onClick={() => navigate('/nova-doacao')}
          className="h-12 rounded-full bg-brand-green hover:bg-emerald-900 px-6 gap-2 shadow-lg shadow-brand-green/20 transition-all"
        >
          <Plus className="w-5 h-5" /> Nova doação
        </Button>

        {myDonations.length === 0 ? (
          /* Empty State Card */
          <div className="bg-white border border-dashed border-slate-200 rounded-[2.5rem] p-10 text-center space-y-6 shadow-sm transition-colors">
            <div className="w-20 h-20 bg-brand-beige rounded-full flex items-center justify-center mx-auto text-brand-green/40 transition-colors">
              <Package className="w-10 h-10" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-brand-green transition-colors">Nada por aqui ainda</h2>
              <p className="text-slate-500 transition-colors">
                Publique sua primeira doação e ajude alguém hoje.
              </p>
            </div>

            <Button 
              className="h-12 rounded-full bg-brand-green hover:bg-emerald-900 px-8 gap-2 transition-all"
              onClick={() => navigate('/nova-doacao')}
            >
              <Plus className="w-5 h-5" /> Doar um item
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {myDonations.map((item: any) => (
              <motion.div 
                key={item.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate(`/donation/${item.id}`)}
                className="flex gap-4 p-3 bg-white rounded-2xl group cursor-pointer border border-gray-100 shadow-sm text-left transition-all hover:bg-gray-50"
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 py-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-brand-green/60 transition-colors">{item.category}</span>
                    <h3 className="font-bold text-slate-900 leading-snug line-clamp-2 transition-colors">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 font-medium transition-colors">
                     <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Ativo
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 px-8 py-4 flex justify-between items-center z-50 transition-colors">
        <NavButton icon={<Compass className="w-6 h-6" />} label="Explorar" onClick={() => navigate('/')} />
        <NavButton icon={<Package className="w-6 h-6" />} label="Meus Itens" active />
        <NavButton icon={<MessageCircle className="w-6 h-6" />} label="Chats" onClick={() => navigate('/conversas')} />
      </nav>
    </div>
  );
}

function NavButton({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? "text-brand-green" : "text-gray-400 hover:text-gray-600"}`}
    >
      <div className={`p-1 rounded-xl transition-all ${active ? "bg-brand-green/10 scale-110" : ""}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-bold uppercase tracking-wider ${active ? "opacity-100" : "opacity-80"}`}>{label}</span>
    </button>
  );
}
