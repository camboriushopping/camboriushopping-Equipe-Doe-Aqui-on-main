import React, { useState, useRef } from "react";
import { Inbox, Compass, Package, MessageCircle, Heart, Menu, Trash2, Ban, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import GlobalHeader from "@/components/GlobalHeader";
import { toast } from "sonner";

export default function Conversations() {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [conversations, setConversations] = useState([
    {
      id: '123',
      name: 'Marcos Silva',
      time: '14:20',
      lastMessage: 'Olá! Tenho muito interesse na sua doação...',
      tag: 'Novo Pedido',
      item: 'Cadeira de Rodas'
    }
  ]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handleTouchStart = (id: string) => {
    longPressTimer.current = setTimeout(() => {
      setActiveChatId(id);
      setShowMenu(true);
      if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50);
      }
    }, 500);
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

  const handleDeleteConversation = () => {
    if (activeChatId) {
      setConversations(prev => prev.filter(chat => chat.id !== activeChatId));
      toast.success("Conversa excluída com sucesso");
      setShowMenu(false);
      setActiveChatId(null);
    }
  };

  const handleBlockUser = () => {
    toast.success("Usuário bloqueado");
    setShowMenu(false);
  };

  return (
    <div className="min-h-screen bg-brand-beige/30 pb-24 transition-colors">
      <GlobalHeader />

      <main className="px-6 pt-10 space-y-10">
        <div className="space-y-2">
          <h1 className="text-4xl font-serif text-brand-green leading-tight transition-colors">
            Minhas <span className="italic font-medium text-emerald-800">conversas</span>
          </h1>
        </div>

        {/* Pedidos Recebidos */}
        <section className="space-y-4">
          <h2 className="text-2xl font-serif text-brand-green transition-colors">Pedidos recebidos</h2>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {conversations.length > 0 ? (
                conversations.map((chat) => (
                  <div key={chat.id} className="relative">
                    <motion.div 
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, x: -20 }}
                      onClick={() => !showMenu && navigate(`/chat/${chat.id}`)}
                      onTouchStart={() => handleTouchStart(chat.id)}
                      onTouchEnd={handleTouchEnd}
                      onMouseDown={() => handleTouchStart(chat.id)}
                      onMouseUp={handleTouchEnd}
                      onMouseLeave={handleTouchEnd}
                      className="bg-white rounded-[2rem] p-5 shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer hover:border-brand-green/30 transition-all group active:scale-[0.98]"
                    >
                      <div className="w-16 h-16 bg-brand-green rounded-2xl flex items-center justify-center text-white text-2xl font-serif shadow-lg shadow-brand-green/20 group-hover:scale-105 transition-transform">
                        {chat.name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-brand-green transition-colors">{chat.name}</h3>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{chat.time}</span>
                        </div>
                        <p className="text-sm text-slate-500 line-clamp-1 transition-colors">{chat.lastMessage}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[9px] font-bold rounded-full uppercase tracking-tighter transition-colors">{chat.tag}</span>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[9px] font-bold rounded-full uppercase tracking-tighter transition-colors">{chat.item}</span>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                ))
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white/50 border border-dashed border-slate-200 rounded-[2.5rem] p-10 text-center space-y-4 shadow-sm transition-colors"
                >
                  <div className="w-16 h-16 bg-brand-beige rounded-2xl flex items-center justify-center mx-auto text-brand-green/30 transition-colors">
                    <Inbox className="w-8 h-8" />
                  </div>
                  <p className="text-slate-500 max-w-[200px] mx-auto text-sm transition-colors">
                    Nenhuma conversa por aqui.
                  </p>
                </motion.div> 
              )}
            </AnimatePresence>

            {/* Menu de Long Press (Movido para fora do map para ser único) */}
            <AnimatePresence>
              {showMenu && (
                <>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowMenu(false)}
                    className="fixed inset-0 bg-brand-green/20 backdrop-blur-sm z-[60] transition-colors"
                  />
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] max-w-sm bg-white rounded-[2.5rem] p-6 shadow-2xl z-[70] border border-gray-100 transition-colors"
                  >
                    <div className="flex flex-col items-center text-center space-y-6">
                      <div className="w-14 h-14 bg-brand-beige rounded-2xl flex items-center justify-center text-brand-green transition-colors">
                        <MessageCircle className="w-7 h-7" />
                      </div>
                      
                      <div>
                        <h3 className="text-xl font-serif text-brand-green transition-colors">Gerenciar conversa</h3>
                        <p className="text-sm text-slate-500 mt-1 transition-colors">
                          O que você deseja fazer com esta conversa?
                        </p>
                      </div>

                      <div className="w-full space-y-3 pt-2">
                        <Button 
                          variant="outline"
                          onClick={handleDeleteConversation}
                          className="w-full h-14 rounded-2xl border-red-100 hover:bg-red-50 text-red-600 font-bold gap-3 transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                          <span>Excluir conversa</span>
                        </Button>
                        
                        <Button 
                          variant="outline"
                          onClick={handleBlockUser}
                          className="w-full h-14 rounded-2xl border-slate-100 hover:bg-slate-50 text-slate-600 font-bold gap-3 transition-all"
                        >
                          <Ban className="w-5 h-5" />
                          <span>Bloquear usuário</span>
                        </Button>

                        <Button 
                          variant="ghost"
                          onClick={() => setShowMenu(false)}
                          className="w-full h-12 rounded-2xl text-slate-400 font-bold uppercase tracking-widest text-[10px] hover:bg-transparent"
                        >
                          Cancelar
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Interesses Enviados */}
        <section className="space-y-4">
          <h2 className="text-2xl font-serif text-brand-green transition-colors">Interesses enviados</h2>
          <div className="bg-white/50 border border-dashed border-slate-200 rounded-[2.5rem] p-10 text-center space-y-6 shadow-sm transition-colors">
            <div className="w-16 h-16 bg-brand-beige rounded-2xl flex items-center justify-center mx-auto text-brand-green/30 transition-colors">
              <Inbox className="w-8 h-8" />
            </div>
            <div className="space-y-4">
              <p className="text-slate-500 max-w-[240px] mx-auto text-sm transition-colors">
                Você ainda não manifestou interesse em nenhuma doação.
              </p>
              <Button 
                variant="outline" 
                className="h-11 rounded-full border-gray-200 px-6 font-medium text-slate-700 transition-colors"
                onClick={() => navigate('/')}
              >
                Ver doações
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 px-8 py-4 flex justify-between items-center z-50 transition-colors">
        <NavButton icon={<Compass className="w-6 h-6" />} label="Explorar" onClick={() => navigate('/')} />
        <NavButton icon={<Package className="w-6 h-6" />} label="Meus Itens" onClick={() => navigate('/meus-itens')} />
        <NavButton icon={<MessageCircle className="w-6 h-6" />} label="Chats" active />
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
