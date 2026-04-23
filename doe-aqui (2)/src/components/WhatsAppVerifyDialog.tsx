import React, { useState, useEffect } from "react";
import { 
  Smartphone, 
  CheckCircle2, 
  MessageCircle, 
  ArrowRight, 
  X,
  ShieldCheck,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

interface WhatsAppVerifyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
}

export default function WhatsAppVerifyDialog({ isOpen, onClose, onVerified }: WhatsAppVerifyDialogProps) {
  const [step, setStep] = useState(1); // 1: Info/Send Msg, 2: Enter Code
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  // O número para o qual enviar a mensagem
  const targetNumber = "5547984725274";
  const message = "Oii, quero verificar o meu número, me mande o código para eu por no aplicativo.";
  
  // O código é o dia do mês atual
  const today = new Date();
  const correctCode = today.getDate().toString();

  const handleOpenWhatsApp = () => {
    const url = `https://wa.me/${targetNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    setStep(2);
  };

  const handleVerify = () => {
    setLoading(true);
    
    // Simula uma pequena demora para feedback
    setTimeout(() => {
      if (code === correctCode) {
        localStorage.setItem("user_whatsapp_verified", "true");
        toast.success("Número verificado com sucesso!");
        onVerified();
        onClose();
      } else {
        toast.error("Código incorreto. Tente novamente.");
        setLoading(false);
      }
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="w-12 h-12 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green">
              <Smartphone className="w-6 h-6" />
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-serif text-brand-green">Verifique seu WhatsApp</h2>
            <p className="text-sm text-slate-500">
              Para maior segurança da nossa comunidade, solicitamos que verifique seu número antes de prosseguir.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <div className="bg-brand-beige/50 p-6 rounded-3xl border border-brand-green/10 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-6 h-6 rounded-full bg-brand-green text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                    <p className="text-xs text-brand-green font-medium leading-relaxed">
                      Envie uma mensagem para o suporte clicando no botão abaixo solicitando seu código de acesso.
                    </p>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-6 h-6 rounded-full bg-brand-green text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                    <p className="text-xs text-brand-green font-medium leading-relaxed">
                      Nós enviaremos o código para você colocar aqui no aplicativo.
                    </p>
                  </div>
                </div>

                <Button 
                  onClick={handleOpenWhatsApp}
                  className="w-full h-14 bg-brand-green hover:bg-emerald-900 text-white rounded-2xl font-bold shadow-xl shadow-brand-green/20 flex items-center justify-center gap-3 transition-all"
                >
                  <MessageCircle className="w-5 h-5 fill-white" /> Enviar Mensagem no WhatsApp
                </Button>
              </motion.div>
            ) : (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Código de Segurança</label>
                  <Input 
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/gs, ""))}
                    placeholder="00"
                    type="text"
                    maxLength={2}
                    className="h-16 text-center text-3xl font-mono tracking-[1rem] rounded-2xl bg-slate-50 border-gray-100 focus:ring-brand-green"
                  />
                  <p className="text-[10px] text-center text-slate-400 font-medium">
                    Digite o código de 2 dígitos que você recebeu no WhatsApp.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button 
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1 h-14 rounded-2xl border-gray-100 text-slate-500 font-bold"
                  >
                    Voltar
                  </Button>
                  <Button 
                    onClick={handleVerify}
                    disabled={loading || code.length < 2}
                    className="flex-[2] h-14 bg-brand-green hover:bg-emerald-900 text-white rounded-2xl font-bold shadow-xl shadow-brand-green/20 transition-all"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Verificar Código <ArrowRight className="w-4 h-4 ml-2" /></>}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="bg-slate-50 p-6 flex items-center gap-3 transition-colors border-t border-gray-50">
          <ShieldCheck className="w-5 h-5 text-brand-green shrink-0" />
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
            Sua privacidade é nossa prioridade. Usamos este processo apenas para garantir que as doações cheguem a pessoas reais.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
