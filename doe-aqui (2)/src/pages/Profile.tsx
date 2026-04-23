import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeft, 
  Camera, 
  User, 
  Mail, 
  Smartphone, 
  MapPin, 
  Save, 
  X,
  MessageSquare,
  ShieldCheck,
  Trash2,
  Image as ImageIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { motion } from "motion/react";
import { auth } from "@/lib/firebase";

export default function Profile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isWhatsAppSameAsPhone, setIsWhatsAppSameAsPhone] = useState(() => {
    return localStorage.getItem("is_whatsapp_same") === "true";
  });
  const [profileImage, setProfileImage] = useState<string | null>(() => {
    const fromProfile = localStorage.getItem("user_profile_data");
    if (fromProfile) {
      const parsed = JSON.parse(fromProfile);
      if (parsed.photo) return parsed.photo;
    }
    return localStorage.getItem("user_profile_photo");
  });
  const [facadeImage, setFacadeImage] = useState<string | null>(() => {
    return localStorage.getItem("user_facade_photo");
  });
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const facadeInputRef = React.useRef<HTMLInputElement>(null);

  // Estados iniciais (carregando do localStorage se existir)
  const [formData, setFormData] = useState(() => {
    const savedData = localStorage.getItem("user_profile_data");
    if (savedData) {
      const parsed = JSON.parse(savedData);
      return {
        name: parsed.name || "Usuário",
        email: parsed.email || "",
        phone: parsed.phone || "",
        whatsapp: parsed.whatsapp || "",
        bio: parsed.bio || "Conte um pouco sobre você...",
        zipCode: parsed.zipCode || "",
        address: parsed.address || "",
        number: parsed.number || "",
        complement: parsed.complement || "",
        neighborhood: parsed.neighborhood || "",
        city: parsed.city || "",
        state: parsed.state || ""
      };
    }
    return {
      name: "Convidado",
      email: "entrar@doeaqui.com",
      phone: "",
      whatsapp: "",
      bio: "Conte um pouco sobre você...",
      zipCode: "",
      address: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: ""
    };
  });

  const handleFetchAddress = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, "");
    if (cleanCep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
        const data = await response.json();
        
        if (!data.erro) {
          setFormData(prev => ({
            ...prev,
            address: data.logradouro,
            neighborhood: data.bairro,
            city: data.localidade,
            state: data.uf
          }));
          toast.success("Endereço preenchido automaticamente!");
        }
      } catch (error) {
        console.error("Erro ao buscar CEP:", error);
      }
    }
  };

  const handlePhoneChange = (value: string) => {
    setFormData(prev => {
      const newData = { ...prev, phone: value };
      if (isWhatsAppSameAsPhone) {
        newData.whatsapp = value;
      }
      return newData;
    });
  };

  const toggleWhatsAppSame = (checked: boolean) => {
    setIsWhatsAppSameAsPhone(checked);
    if (checked) {
      setFormData(prev => ({ ...prev, whatsapp: prev.phone }));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("A imagem deve ter no máximo 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProfileImage(base64String);
        
        // Atualiza a foto no objeto de perfil completo também
        const currentData = localStorage.getItem("user_profile_data");
        if (currentData) {
          const parsed = JSON.parse(currentData);
          parsed.photo = base64String;
          localStorage.setItem("user_profile_data", JSON.stringify(parsed));
        }
        
        localStorage.setItem("user_profile_photo", base64String);
        toast.success("Foto de perfil carregada com sucesso!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFacadeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("A imagem deve ter no máximo 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFacadeImage(base64String);
        localStorage.setItem("user_facade_photo", base64String);
        toast.success("Foto da fachada carregada com sucesso!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    setLoading(true);
    
    // Salva os dados no localStorage
    localStorage.setItem("user_profile_data", JSON.stringify(formData));
    localStorage.setItem("is_whatsapp_same", isWhatsAppSameAsPhone.toString());
    
    // Dispara evento para outros componentes (como o GlobalHeader) atualizarem
    window.dispatchEvent(new Event("profile-update"));
    
    // Simula salvamento para dar feedback visual
    setTimeout(() => {
      setLoading(false);
      toast.success("Alterações salvas com sucesso!");
      navigate(-1);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-brand-beige pb-10 transition-colors">
      {/* Header Fixo */}
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4 transition-colors">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-brand-green" />
        </button>
        <h1 className="text-2xl font-serif text-brand-green">Meu Perfil</h1>
      </header>

      <div className="max-w-xl mx-auto p-6 space-y-6">
        
        {/* Foto de Perfil */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl p-8 shadow-sm flex flex-col items-center text-center space-y-6 transition-colors"
        >
          <h2 className="w-full text-left font-serif text-xl text-brand-green">Foto de Perfil</h2>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            className="hidden"
          />

          <div className="relative group">
            <div className="w-40 h-40 rounded-full border-2 border-brand-green/20 flex items-center justify-center bg-brand-beige overflow-hidden">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-serif text-brand-green/30">Perfil</span>
              )}
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-1 right-1 w-10 h-10 bg-brand-green text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white hover:scale-110 transition-transform"
            >
              <Camera className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-4 w-full">
            <Button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-12 bg-brand-green hover:bg-emerald-900 rounded-2xl gap-2 font-bold transition-all"
            >
              <Camera className="w-5 h-5" /> {profileImage ? "Alterar foto" : "Adicionar foto"}
            </Button>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
              JPEG, PNG ou WebP • Máximo 5MB
            </p>
          </div>
        </motion.section>

        {/* Foto da Fachada */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-3xl p-8 shadow-sm flex flex-col items-center text-center space-y-6 transition-colors"
        >
          <div className="w-full flex justify-between items-center">
            <div className="text-left">
              <h2 className="font-serif text-xl text-brand-green">Foto da Fachada</h2>
              <p className="text-xs text-slate-400 font-medium">Usada para facilitar a entrega no chat</p>
            </div>
            <ShieldCheck className="w-6 h-6 text-brand-green opacity-20" />
          </div>
          
          <input 
            type="file" 
            ref={facadeInputRef}
            onChange={handleFacadeUpload}
            accept="image/*"
            className="hidden"
          />

          <div 
            onClick={() => facadeInputRef.current?.click()}
            className="w-full aspect-video rounded-3xl border-2 border-dashed border-gray-100 flex flex-col items-center justify-center bg-gray-50/50 overflow-hidden cursor-pointer hover:border-brand-green/20 transition-colors group"
          >
            {facadeImage ? (
              <div className="relative w-full h-full">
                <img src={facadeImage} alt="Fachada" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-300 shadow-sm transition-transform group-hover:scale-110">
                  <ImageIcon className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-400 px-4">Clique para enviar a foto da frente da sua casa</p>
              </div>
            )}
          </div>

          {facadeImage && (
            <Button 
              variant="outline"
              onClick={() => {
                setFacadeImage(null);
                localStorage.removeItem("user_facade_photo");
                toast.success("Foto removida");
              }}
              className="h-10 rounded-xl border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600 gap-2 font-bold px-4"
            >
              <X className="w-4 h-4" /> Remover foto
            </Button>
          )}
        </motion.section>

        {/* Informações Pessoais */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl p-8 shadow-sm space-y-6 transition-colors"
        >
          <h2 className="font-serif text-xl text-brand-green">Informações Pessoais</h2>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-green ml-1">Nome completo</label>
              <Input 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Seu nome"
                className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
              />
            </div>

            <div className="space-y-2 opacity-60">
              <label className="text-sm font-bold text-brand-green ml-1">Email</label>
              <Input 
                value={formData.email}
                disabled
                className="h-12 rounded-2xl border-gray-100 bg-gray-100 cursor-not-allowed"
              />
              <p className="text-[10px] text-slate-400 font-medium px-1">Email não pode ser alterado</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-brand-green ml-1">Telefone</label>
                <Input 
                  value={formData.phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
                />
              </div>

              <div className="flex items-center px-1 py-1">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={isWhatsAppSameAsPhone}
                    onChange={(e) => toggleWhatsAppSame(e.target.checked)}
                    className="w-5 h-5 rounded-md border-gray-300 text-brand-green focus:ring-brand-green cursor-pointer transition-all"
                  />
                  <span className="text-[11px] font-bold text-slate-500 group-hover:text-brand-green transition-colors uppercase tracking-wider">Telefone é o mesmo do WhatsApp?</span>
                </label>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-brand-green ml-1">WhatsApp</label>
                <Input 
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({...formData, whatsapp: e.target.value})}
                  disabled={isWhatsAppSameAsPhone}
                  className={`h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green ${isWhatsAppSameAsPhone ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-sm font-bold text-brand-green">Bio</label>
                <span className="text-[10px] text-slate-400 font-bold uppercase">{formData.bio.length}/500 caracteres</span>
              </div>
              <Textarea 
                value={formData.bio}
                onChange={(e) => setFormData({...formData, bio: e.target.value})}
                placeholder="Conte um pouco sobre você"
                className="min-h-[120px] rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green resize-none"
              />
            </div>
          </div>
        </motion.section>

        {/* Endereço */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl p-8 shadow-sm space-y-6 transition-colors"
        >
          <h2 className="font-serif text-xl text-brand-green">Endereço</h2>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-green ml-1">CEP</label>
              <Input 
                value={formData.zipCode}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData({...formData, zipCode: val});
                  handleFetchAddress(val);
                }}
                placeholder="00000-000"
                className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                <label className="text-sm font-bold text-brand-green ml-1">Rua</label>
                <Input 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-brand-green ml-1">Número</label>
                <Input 
                  value={formData.number}
                  onChange={(e) => setFormData({...formData, number: e.target.value})}
                  className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-green ml-1">Complemento</label>
              <Input 
                value={formData.complement}
                onChange={(e) => setFormData({...formData, complement: e.target.value})}
                className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-brand-green ml-1">Bairro</label>
              <Input 
                value={formData.neighborhood}
                onChange={(e) => setFormData({...formData, neighborhood: e.target.value})}
                className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-brand-green ml-1">Cidade</label>
                <Input 
                  value={formData.city}
                  onChange={(e) => setFormData({...formData, city: e.target.value})}
                  className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-brand-green ml-1">Estado</label>
                <Input 
                  value={formData.state}
                  onChange={(e) => setFormData({...formData, state: e.target.value})}
                  className="h-12 rounded-2xl border-gray-100 bg-gray-50 focus-visible:ring-brand-green text-center"
                />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Ações */}
        <div className="flex flex-col gap-4 pt-4">
          <div className="flex gap-4">
            <Button 
              onClick={handleSave}
              disabled={loading}
              className="flex-1 h-14 bg-brand-green hover:bg-emerald-900 rounded-2xl font-bold shadow-xl shadow-brand-green/20 transition-all"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5 mr-2" /> Salvar alterações
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => navigate(-1)}
              className="flex-1 h-14 border-brand-green/20 text-brand-green rounded-2xl font-bold transition-all"
            >
              Cancelar
            </Button>
          </div>

          <div className="pt-8 border-t border-red-100 flex flex-col items-center gap-4">
             <p className="text-xs text-slate-400 font-medium text-center px-6">
                Ao excluir sua conta, todos os seus dados, doações e conversas serão apagados permanentemente.
             </p>
             <Button 
                variant="ghost" 
                onClick={async () => {
                  if (window.confirm("CUIDADO: Tem certeza que deseja excluir sua conta permanentemente? Esta ação não pode ser desfeita e todos os seus dados serão apagados.")) {
                    try {
                      const user = auth.currentUser;
                      if (user) {
                        await user.delete();
                      }
                      localStorage.clear();
                      sessionStorage.clear();
                      toast.success("Conta excluída com sucesso.");
                      window.location.href = "/";
                    } catch (error: any) {
                      console.error("Erro ao excluir conta:", error);
                      if (error.code === 'auth/requires-recent-login') {
                        toast.error("Para excluir sua conta, você precisa ter feito login recentemente. Por favor, saia e entre novamente antes de tentar excluir.");
                      } else {
                        toast.error("Erro ao excluir conta. Tente novamente mais tarde.");
                      }
                    }
                  }
                }}
                className="h-12 w-full max-w-xs border-red-50 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-2xl font-bold gap-2 transition-all"
              >
                <Trash2 className="w-4 h-4" /> Excluir minha conta
              </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
