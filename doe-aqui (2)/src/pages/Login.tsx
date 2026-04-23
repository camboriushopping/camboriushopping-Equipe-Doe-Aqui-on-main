import React from "react";
import { motion } from "motion/react";
import { Heart, Mail, Facebook, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { auth, googleProvider, facebookProvider } from "@/lib/firebase";
import { signInWithPopup } from "firebase/auth";

export default function Login() {
  const [keepConnected, setKeepConnected] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState<string | null>(null);

  const handleSocialLogin = async (providerName: 'Google' | 'Facebook') => {
    setIsLoading(providerName);
    
    const provider = {
      Google: googleProvider,
      Facebook: facebookProvider
    }[providerName];

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Dados do perfil real vindo do Firebase
      const profileData = {
        name: user.displayName || "Usuário",
        email: user.email || "",
        photo: user.photoURL || ""
      };

      saveSession(profileData);
    } catch (error: any) {
      console.error("Erro no login:", error);
      
      let message = "Ocorreu um erro ao tentar entrar.";
      
      if (error.code === 'auth/popup-closed-by-user') {
        message = "Login cancelado.";
      } else if (error.code === 'auth/popup-blocked') {
        message = "O popup de login foi bloqueado.";
      } else if (error.code === 'auth/operation-not-allowed' || error.code === 'auth/configuration-not-found') {
        message = `O login com ${providerName} precisa ser ativado no seu Console do Firebase.`;
      }
      
      toast.error(message);
    } finally {
      setIsLoading(null);
    }
  };

  const saveSession = (profileData: any) => {
    localStorage.setItem("user_profile_data", JSON.stringify(profileData));
    
    if (keepConnected) {
      localStorage.setItem("user_logged_in", "true");
    } else {
      sessionStorage.setItem("user_logged_in", "true");
    }
    
    toast.success(`Bem-vindo, ${profileData.name}!`);
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-brand-beige flex flex-col items-center justify-center p-6 relative overflow-hidden transition-colors">

      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-brand-green/5 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-brand-green/10 rounded-full blur-3xl" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-12 relative z-10"
      >
        {/* Logo Section */}
        <div className="flex flex-col items-center text-center space-y-4">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 12, delay: 0.2 }}
            className="w-20 h-20 bg-brand-green rounded-[2rem] flex items-center justify-center text-white shadow-2xl shadow-brand-green/20"
          >
            <Heart className="w-10 h-10 fill-white" />
          </motion.div>
          <div className="space-y-2">
            <h1 className="text-4xl font-serif text-brand-green font-bold transition-colors">Doe Aqui</h1>
            <p className="text-slate-500 font-medium tracking-tight transition-colors">Onde a generosidade encontra um destino.</p>
          </div>
        </div>

        {/* Login Options */}
        <div className="space-y-4">
          <h2 className="text-center text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-8 transition-colors">Escolha como entrar</h2>
          
          <div className="flex items-center justify-center gap-3 mb-8">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input 
                type="checkbox" 
                checked={keepConnected}
                onChange={(e) => setKeepConnected(e.target.checked)}
                className="w-5 h-5 rounded-lg border-brand-green/20 text-brand-green focus:ring-brand-green cursor-pointer transition-all bg-white"
              />
              <span className="text-xs font-bold text-slate-500 group-hover:text-brand-green transition-colors uppercase tracking-widest">Manter conectado?</span>
            </label>
          </div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button 
              onClick={() => handleSocialLogin("Google")}
              disabled={isLoading !== null}
              variant="outline"
              className="w-full h-16 rounded-3xl bg-white border-gray-100 hover:bg-slate-50 hover:border-brand-green/20 text-slate-700 font-bold gap-4 transition-all group shadow-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                {isLoading === "Google" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mail className="w-5 h-5" />}
              </div>
              <span className="flex-1 text-left">Continuar com Google</span>
              <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button 
              onClick={() => handleSocialLogin("Facebook")}
              disabled={isLoading !== null}
              variant="outline"
              className="w-full h-16 rounded-3xl bg-white border-gray-100 hover:bg-slate-50 hover:border-brand-green/20 text-slate-700 font-bold gap-4 transition-all group shadow-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                {isLoading === "Facebook" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Facebook className="w-5 h-5" />}
              </div>
              <span className="flex-1 text-left">Continuar com Facebook</span>
              <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </Button>
          </motion.div>
        </div>

        {/* Footer info */}
        <p className="text-center text-[10px] text-slate-400 max-w-[280px] mx-auto leading-relaxed transition-colors">
          Ao continuar, você concorda com nossos <span className="text-brand-green font-bold">Termos de Serviço</span> e <span className="text-brand-green font-bold">Política de Privacidade</span>.
        </p>
      </motion.div>
    </div>
  );
}
