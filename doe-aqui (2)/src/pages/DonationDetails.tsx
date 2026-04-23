import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { 
  ArrowLeft, 
  MapPin, 
  MessageCircle, 
  Smartphone, 
  Info, 
  Home, 
  Share2, 
  Heart,
  Car,
  User,
  ShieldCheck,
  ShieldAlert,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { toast } from "sonner";
import WhatsAppVerifyDialog from "@/components/WhatsAppVerifyDialog";

export default function DonationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isVerifyOpen, setIsVerifyOpen] = React.useState(false);
  const [pendingAction, setPendingAction] = React.useState<(() => void) | null>(null);

  const { data: donation, isLoading } = useQuery({
    queryKey: ["donation", id],
    queryFn: async () => {
      const all = await base44.entities.Donation.list();
      return all.find((d: any) => d.id === id);
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-beige transition-colors">
        <div className="w-8 h-8 border-4 border-brand-green border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-beige p-6 text-center transition-colors">
        <Info className="w-16 h-16 text-brand-green/20 mb-4" />
        <h2 className="text-2xl font-serif text-brand-green mb-2">Ops! Anúncio não encontrado</h2>
        <Button onClick={() => navigate("/")} variant="outline" className="rounded-full mt-4">
          Voltar para Explorar
        </Button>
      </div>
    );
  }

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: `Doação: ${donation.title}`,
        text: `Olha essa doação que encontrei no Doe Aqui: ${donation.title}`,
        url: url,
      }).catch(() => {
        navigator.clipboard.writeText(url).then(() => {
          toast.success("Link copiado para a área de transferência!");
        });
      });
    } else {
      navigator.clipboard.writeText(url).then(() => {
        toast.success("Link copiado para a área de transferência!");
      });
    }
  };

  const handleReport = () => {
    if (window.confirm("Deseja denunciar esta doação por conteúdo impróprio ou fraude? O administrador será notificado.")) {
      toast.success("Denúncia enviada com sucesso. Obrigado por ajudar a manter nossa comunidade segura!");
      // Em um cenário real, enviaríamos uma notificação para o admin
    }
  };

  const handleAction = (action: () => void) => {
    const isVerified = localStorage.getItem("user_whatsapp_verified") === "true";
    if (!isVerified) {
      setPendingAction(() => action);
      setIsVerifyOpen(true);
      return;
    }
    action();
  };

  return (
    <div className="min-h-screen bg-white pb-32 transition-colors">
      {/* Scrollable Content */}
      <div className="max-w-xl mx-auto">
        
        {/* Large Image Header */}
        <div className="relative h-[45vh] w-full bg-slate-100 overflow-hidden transition-colors">
          <img 
            src={donation.imageUrl} 
            alt={donation.title} 
            className="w-full h-full object-cover"
          />
          
          <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-10">
            <button 
              onClick={() => navigate(-1)} 
              className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-brand-green shadow-lg ring-1 ring-black/5"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex gap-2">
              <button 
                onClick={handleReport}
                title="Denunciar doação"
                className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-red-500 shadow-lg ring-1 ring-black/5 hover:bg-red-50 transition-colors"
              >
                <ShieldAlert className="w-5 h-5" />
              </button>
              <button 
                onClick={handleShare}
                className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-brand-green shadow-lg ring-1 ring-black/5"
              >
                <Share2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-6 left-6 px-4 py-2 bg-brand-green text-white rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-xl">
            <ShieldCheck className="w-4 h-4" /> {donation.category} • {donation.condition}
          </div>
        </div>

        {/* Info Content */}
        <div className="px-6 -mt-6 relative z-20">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-black/5 border border-gray-100 space-y-8 transition-colors">
            
            {/* Title & Stats */}
            <div className="space-y-4">
              <h1 className="text-3xl font-serif text-brand-green leading-tight transition-colors">{donation.title}</h1>
              <div className="flex items-center gap-4 py-4 border-y border-gray-50 transition-colors">
                <div className="flex-1 flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-beige rounded-full flex items-center justify-center text-brand-green">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Aproximadamente</p>
                    <p className="text-sm font-bold text-brand-green">{donation.distance} km de você</p>
                  </div>
                </div>
                <div className="flex-1 flex items-center gap-3">
                  <div className="w-10 h-10 bg-brand-beige rounded-full flex items-center justify-center text-brand-green">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Publicado em</p>
                    <p className="text-sm font-bold text-brand-green">Ontem</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <section className="space-y-4">
              <h2 className="text-xl font-serif text-brand-green transition-colors">Descrição</h2>
              <p className="text-slate-600 leading-relaxed transition-colors">
                {donation.description}
              </p>
            </section>

            {/* Location Details */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-serif text-brand-green transition-colors">Local de retirada</h2>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full transition-colors">
                  <Car className="w-3.5 h-3.5" /> Ver no Google Maps
                </div>
              </div>
              <div className="p-4 bg-slate-50 rounded-3xl border border-gray-100 flex gap-4 items-start transition-colors">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 text-brand-green shadow-sm ring-1 ring-black/5 transition-colors">
                  <Home className="w-6 h-6" />
                </div>
                <div>
                  <p className="font-bold text-brand-green">{donation.address}, {donation.addressNumber}</p>
                  <p className="text-sm text-slate-500">{donation.neighborhood}, {donation.city} - {donation.state}</p>
                  <p className="text-xs text-slate-400 mt-1 uppercase tracking-tight">CEP: {donation.zipCode}</p>
                </div>
              </div>

              {/* Facade Photo logic */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Fachada do local</p>
                {donation.facadeDisplay === 'public' ? (
                  <div className="relative aspect-video rounded-3xl overflow-hidden shadow-inner group">
                    <img src={donation.facadeImageUrl} className="w-full h-full object-cover grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700" alt="Fachada" />
                    <div className="absolute inset-0 bg-black/5" />
                  </div>
                ) : (
                  <div className="p-6 bg-brand-beige rounded-3xl border border-brand-green/10 flex flex-col items-center text-center space-y-3 transition-colors">
                    <ShieldCheck className="w-8 h-8 text-brand-green" />
                    <div>
                      <p className="font-bold text-brand-green">Foto privada</p>
                      <p className="text-xs text-brand-green/60">Este doador escolheu liberar a foto da fachada apenas após o seu primeiro contato.</p>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Donor Info */}
            <section className="space-y-4 pt-4 border-t border-gray-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-brand-green rounded-3xl flex items-center justify-center text-white text-2xl font-serif shadow-xl shadow-brand-green/20 transition-all">
                  {donation.donor.charAt(0)}
                </div>
                <div>
                  <h3 className="text-2xl font-serif text-brand-green transition-colors">{donation.donor}</h3>
                  <div className="flex items-center gap-2 text-xs text-brand-green/60 font-medium transition-colors">
                    <User className="w-3.5 h-3.5" /> Ver perfil do doador
                  </div>
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>

      {/* Floating Call to Action */}
      <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white/80 to-transparent pointer-events-none z-50 transition-colors">
        <div className="max-w-xl mx-auto flex gap-4 pointer-events-auto">
          <Button 
            variant="outline" 
            className="flex-1 h-16 rounded-[2rem] border-brand-green/20 text-brand-green font-bold bg-white/90 backdrop-blur shadow-2xl transition-all active:scale-[0.98]"
            onClick={() => handleAction(() => window.open(`https://wa.me/${donation.whatsapp.replace(/\D/g, "")}`, "_blank"))}
          >
            <Smartphone className="w-5 h-5 mr-2" /> WhatsApp
          </Button>
          <Button 
            className="flex-[1.5] h-16 rounded-[2rem] bg-brand-green hover:bg-emerald-900 text-white font-bold shadow-2xl shadow-brand-green/30 transition-all active:scale-[0.98]"
            onClick={() => handleAction(() => {
              toast.success("Doador notificado!");
              // Em um app real, aqui criaríamos a conversa no DB
              navigate(`/chat/${id}`);
            })}
          >
            <MessageCircle className="w-5 h-5 mr-2" /> Tenho interesse
          </Button>
        </div>
      </div>

      <WhatsAppVerifyDialog 
        isOpen={isVerifyOpen} 
        onClose={() => setIsVerifyOpen(false)} 
        onVerified={() => {
          if (pendingAction) pendingAction();
          setPendingAction(null);
        }} 
      />
    </div>
  );
}
