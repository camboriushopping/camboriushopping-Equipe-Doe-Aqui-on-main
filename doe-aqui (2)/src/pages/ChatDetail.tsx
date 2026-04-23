import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Send, 
  Image as ImageIcon, 
  MapPin, 
  Smartphone, 
  Home, 
  CheckCheck,
  MoreVertical,
  ShieldCheck,
  User,
  Trash2,
  Ban
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

interface Message {
  id: string;
  sender: 'me' | 'other';
  text: string;
  type: 'text' | 'facade' | 'address' | 'location' | 'whatsapp';
  timestamp: string;
  data?: any;
}

export default function ChatDetail() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [showMenu, setShowMenu] = useState(false);

  // Carrega dados do perfil logado
  const userProfile = useMemo(() => {
    const data = localStorage.getItem("user_profile_data");
    return data ? JSON.parse(data) : {
      name: "Robson Etur",
      phone: "(11) 99999-9999",
      address: "Rua/Avenida",
      number: "123",
      city: "São Paulo",
      state: "SP",
      zipCode: "12345-678",
      whatsapp: "(11) 99999-9999"
    };
  }, []);

  const facadePhoto = localStorage.getItem("user_facade_photo");

  useEffect(() => {
    // Mock de mensagens iniciais baseadas no chat
    const initialMessages: Message[] = [
      {
        id: '1',
        sender: 'other',
        text: 'Olá! Tenho muito interesse na sua doação. Como podemos combinar a retirada?',
        type: 'text',
        timestamp: '14:20'
      }
    ];
    setMessages(initialMessages);
  }, [chatId]);

  const handleSendMessage = (text: string, type: Message['type'] = 'text', data?: any) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: 'me',
      text,
      type,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      data
    };
    setMessages(prev => [...prev, newMessage]);
    setInputText("");
    
    // Feedback visual
    if (type !== 'text') {
      toast.success("Informação compartilhada!");
    }
  };

  const handleDeleteConversation = () => {
    toast.success("Conversa excluída com sucesso");
    navigate('/chats');
  };

  const handleBlockUser = () => {
    toast.success("Usuário bloqueado");
    setShowMenu(false);
  };

  const shareActions = [
    { 
      id: 'facade', 
      label: 'Fachada', 
      icon: ImageIcon, 
      action: () => handleSendMessage("Aqui está a foto da fachada para facilitar a identificação do local.", "facade", { imageUrl: facadePhoto }) 
    },
    { 
      id: 'address', 
      label: 'Meu Endereço', 
      icon: Home, 
      action: () => handleSendMessage(`${userProfile.address}, ${userProfile.number} - ${userProfile.city}/${userProfile.state}`, "address", { zipCode: userProfile.zipCode }) 
    },
    { 
      id: 'location', 
      label: 'Localização', 
      icon: MapPin, 
      action: () => {
        const query = encodeURIComponent(`${userProfile.address}, ${userProfile.number}, ${userProfile.city}, ${userProfile.state}`);
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${query}`;
        handleSendMessage("Minha localização exata para a retirada no Google Maps.", "location", { mapUrl });
      }
    },
    { 
      id: 'whatsapp', 
      label: 'Meu WhatsApp', 
      icon: Smartphone, 
      action: () => handleSendMessage(`Podemos combinar melhor por aqui: ${userProfile.whatsapp}`, "whatsapp", { phone: userProfile.whatsapp }) 
    }
  ];

  return (
    <div className="flex flex-col h-screen bg-slate-50 transition-colors">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm transition-colors">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 hover:bg-gray-100 rounded-full text-brand-green transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-green rounded-2xl flex items-center justify-center text-white font-serif text-lg transition-transform">
              M
            </div>
            <div>
              <h2 className="font-bold text-brand-green leading-none transition-colors">Marcos Silva</h2>
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest transition-colors">Tem interesse na sua doação</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 relative">
           <span className="text-[9px] font-bold bg-brand-beige text-brand-green px-2 py-1 rounded-full uppercase tracking-tighter border border-brand-green/10 transition-colors">Modo Doador</span>
           <button 
             onClick={() => setShowMenu(!showMenu)}
             className="p-2 hover:bg-gray-100 rounded-full text-slate-400 transition-colors"
           >
             <MoreVertical className="w-5 h-5" />
           </button>

           <AnimatePresence>
             {showMenu && (
               <>
                 <div 
                   className="fixed inset-0 z-40" 
                   onClick={() => setShowMenu(false)} 
                 />
                 <motion.div
                   initial={{ opacity: 0, y: 10, scale: 0.95 }}
                   animate={{ opacity: 1, y: 0, scale: 1 }}
                   exit={{ opacity: 0, y: 10, scale: 0.95 }}
                   className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 py-2 transition-colors"
                 >
                   <button 
                     onClick={handleDeleteConversation}
                     className="w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-red-50 text-red-600 transition-colors"
                   >
                     <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center">
                       <Trash2 className="w-4 h-4" />
                     </div>
                     <span className="text-xs font-bold tracking-wider">Excluir conversa</span>
                   </button>
                   
                   <button 
                     onClick={handleBlockUser}
                     className="w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-slate-50 text-slate-600 transition-colors"
                   >
                     <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center">
                       <Ban className="w-4 h-4" />
                     </div>
                     <span className="text-xs font-bold tracking-wider">Bloquear usuário</span>
                   </button>
                 </motion.div>
               </>
             )}
           </AnimatePresence>
        </div>
      </header>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`max-w-[85%] flex flex-col ${msg.sender === 'me' ? 'self-end items-end' : 'self-start items-start'}`}
          >
            <div className={`
              px-4 py-3 rounded-[1.5rem] text-sm shadow-sm transition-all
              ${msg.sender === 'me' 
                ? 'bg-brand-green text-white rounded-tr-none' 
                : 'bg-white text-slate-700 border border-gray-100 rounded-tl-none'}
            `}>
              {msg.type === 'text' && <p>{msg.text}</p>}
              
              {msg.type === 'facade' && (
                <div className="space-y-2 py-1 min-w-[200px]">
                  <p className="font-bold flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Foto da Fachada</p>
                  <div className="rounded-xl overflow-hidden bg-black/5 aspect-video border border-white/20 transition-colors">
                    {msg.data?.imageUrl ? (
                      <img src={msg.data.imageUrl} className="w-full h-full object-cover" alt="Fachada" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/50 text-[10px] bg-slate-800 transition-colors">Foto não configurada no perfil</div>
                    )}
                  </div>
                  <p className="text-[11px] opacity-80">{msg.text}</p>
                </div>
              )}

              {msg.type === 'address' && (
                <div className="space-y-2 py-1 min-w-[200px]">
                  <p className="font-bold flex items-center gap-2 uppercase tracking-tighter text-[11px]"><Home className="w-4 h-4" /> Endereço de Retirada</p>
                  <div className={`p-3 rounded-xl border transition-colors ${msg.sender === 'me' ? 'bg-white/10 border-white/20' : 'bg-slate-50 border-gray-100'}`}>
                    <p className="font-bold">{msg.text}</p>
                    <p className="text-[10px] mt-1 opacity-70">CEP: {msg.data?.zipCode}</p>
                  </div>
                </div>
              )}

              {msg.type === 'location' && (
                <div className="space-y-3 py-1 min-w-[200px]">
                  <p className="font-bold flex items-center gap-2"><MapPin className="w-4 h-4" /> Localização Exata</p>
                  <div className={`p-3 rounded-xl border text-center transition-colors ${msg.sender === 'me' ? 'bg-white/10 border-white/20' : 'bg-slate-50 border-gray-100'}`}>
                    <p className="text-[11px] italic mb-3">{msg.text}</p>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className={`w-full rounded-xl font-bold text-[11px] h-9 transition-all ${msg.sender === 'me' ? 'bg-white text-brand-green' : 'bg-brand-green text-white'}`}
                      onClick={() => window.open(msg.data?.mapUrl, "_blank")}
                    >
                      Abrir no Google Maps
                    </Button>
                  </div>
                </div>
              )}

              {msg.type === 'whatsapp' && (
                <div className="space-y-3 py-1 min-w-[200px]">
                  <p className="font-bold flex items-center gap-2"><Smartphone className="w-4 h-4" /> Contato WhatsApp</p>
                  <div className={`p-3 rounded-xl border transition-colors ${msg.sender === 'me' ? 'bg-emerald-800/20 border-white/20' : 'bg-emerald-50 border-emerald-100'}`}>
                    <p className="font-bold mb-3">{msg.text}</p>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="w-full rounded-xl bg-white text-emerald-800 font-bold text-[11px] h-9 transition-colors"
                      onClick={() => window.open(`https://wa.me/${msg.data?.phone.replace(/\D/g, '')}`, "_blank")}
                    >
                      Conversar no WhatsApp
                    </Button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 mt-1 px-1">
              <span className="text-[10px] text-slate-400 font-bold">{msg.timestamp}</span>
              {msg.sender === 'me' && <CheckCheck className="w-3 h-3 text-emerald-500" />}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons (The donor tools requested) */}
      <div className="bg-white border-t border-gray-100 p-4 space-y-4 shadow-[0_-10px_30px_rgba(0,0,0,0.03)] transition-colors">
        {/* Donor Tools Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest transition-colors">Ferramentas do Doador</span>
            <span className="text-[9px] text-emerald-500 font-bold bg-emerald-50 px-2 py-0.5 rounded-full transition-colors">Atalhos rápidos</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none -mx-4 px-4">
            <AnimatePresence>
              {shareActions.map((action) => (
                <motion.button
                  key={action.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={action.action}
                  className="flex-shrink-0 flex items-center gap-2 bg-slate-50 hover:bg-brand-green/5 border border-slate-200 hover:border-brand-green/20 px-4 py-2.5 rounded-2xl transition-all shadow-sm"
                >
                  <div className="w-8 h-8 bg-brand-beige rounded-xl flex items-center justify-center text-brand-green shadow-sm transition-colors">
                    <action.icon className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 tracking-tight uppercase whitespace-nowrap transition-colors">{action.label}</span>
                </motion.button>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Input Bar */}
        <div className="flex items-center gap-3">
          <Input 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && inputText && handleSendMessage(inputText)}
            placeholder="Escreva uma mensagem..."
            className="flex-1 h-14 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green pl-6 shadow-inner transition-all"
          />
          <button 
            onClick={() => inputText && handleSendMessage(inputText)}
            disabled={!inputText}
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${inputText ? 'bg-brand-green text-white shadow-xl shadow-brand-green/20 scale-105' : 'bg-gray-100 text-gray-400'}`}
          >
            <Send className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
