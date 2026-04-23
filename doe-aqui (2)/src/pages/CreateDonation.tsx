import React, { useState, useEffect } from "react";
import { Camera, MapPin, Navigation, Heart, ArrowLeft, Check, Smartphone, Info, Home, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import WhatsAppVerifyDialog from "@/components/WhatsAppVerifyDialog";
import { auth } from "@/lib/firebase";

import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';

const containerStyle = {
  width: '100%',
  height: '100%'
};

export default function CreateDonation() {
  const navigate = useNavigate();
  const [isSameAsWhatsapp, setIsSameAsWhatsapp] = useState(false);
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [itemImages, setItemImages] = useState<string[]>([]);
  const [facadeImages, setFacadeImages] = useState<string[]>([]);
  
  const [coords, setCoords] = useState({ lat: -26.992, lng: -48.635 });
  
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "" // O sistema injeta as chaves se necessário ou usa o padrão
  });

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    customCategory: "",
    condition: "Usado",
    description: "",
    zipCode: "",
    address: "",
    addressNumber: "",
    neighborhood: "",
    city: "",
    state: "",
    facadeDisplay: "public", // public | private
    name: "",
    phone: "",
    whatsapp: "",
  });

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const facadeInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'item' | 'facade') => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newImages = Array.from(files).map((file: File) => URL.createObjectURL(file));
      if (type === 'item') {
        setItemImages(prev => [...prev, ...newImages].slice(0, 4));
      } else {
        setFacadeImages(prev => [...prev, ...newImages].slice(0, 3));
      }
      // Reset input value to allow uploading the same file again if needed
      e.target.value = "";
    }
  };

  // Sincroniza whatsapp com telefone se o checkbox estiver ativo
  useEffect(() => {
    if (isSameAsWhatsapp) {
      setFormData(prev => ({ ...prev, whatsapp: prev.phone }));
    }
  }, [isSameAsWhatsapp, formData.phone]);

  const handleFetchAddress = async () => {
    const cep = formData.zipCode.replace(/\D/g, "");
    if (cep.length !== 8) {
      toast.error("CEP inválido");
      return;
    }

    setIsLoadingCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();

      if (data && !data.erro) {
        setFormData(prev => ({
          ...prev,
          address: data.logradouro || prev.address,
          neighborhood: data.bairro || prev.neighborhood,
          city: data.localidade || prev.city,
          state: data.uf || prev.state
        }));

        // Buscar coordenadas para centralizar o mapa
        const addressStr = `${data.logradouro}, ${data.bairro}, ${data.localidade}, ${data.uf}, Brasil`;
        try {
          const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(addressStr)}`);
          const geoData = await geoRes.json();
          if (geoData && geoData[0]) {
            setCoords({ lat: parseFloat(geoData[0].lat), lng: parseFloat(geoData[0].lon) });
          }
        } catch (e) {
          console.warn("Geocoding failed", e);
        }

        toast.success("Endereço preenchido!");
      } else {
        toast.error("CEP não encontrado");
      }
    } catch (error) {
      console.error("Fetch address error:", error);
      toast.error("Erro ao buscar CEP. Verifique sua conexão.");
    } finally {
      setIsLoadingCep(false);
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocalização não suportada");
      return;
    }

    toast.info("Obtendo sua localização...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        toast.success("Localização atualizada!");
      },
      () => {
        toast.error("Não foi possível obter sua localização");
      }
    );
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.title || !formData.category || !formData.name) {
      toast.error("Por favor, preencha os campos obrigatórios (*)");
      return;
    }

    // Check WhatsApp Verification
    const isVerified = localStorage.getItem("user_whatsapp_verified") === "true";
    if (!isVerified) {
      setIsVerifyOpen(true);
      return;
    }

    try {
      await base44.entities.Donation.create({
        ...formData,
        donor: formData.name,
        imageUrl: itemImages[0] || "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800",
        secondaryImages: itemImages.slice(1),
        facadeImages: facadeImages,
        lat: coords.lat || -26.992,
        lng: coords.lng || -48.635,
        donor_email: auth.currentUser?.email || "anon@user.com",
        phone: formData.phone,
        whatsapp: isSameAsWhatsapp ? formData.phone : formData.whatsapp,
        status: 'Ativo'
      });
      toast.success("Doação publicada com sucesso!");
      setTimeout(() => {
        navigate('/meus-itens');
      }, 500);
    } catch (error) {
      console.error("Erro ao publicar:", error);
      toast.error("Erro ao publicar doação. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen bg-white pb-32 transition-colors">
      {/* Header */}
      <header className="flex items-center gap-4 px-6 py-4 border-b border-gray-100 bg-white sticky top-0 z-20 transition-colors">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-brand-green transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center text-white">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-brand-green transition-colors">Doe Aqui</span>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="px-6 py-8 space-y-12 max-w-xl mx-auto">
        
        {/* 1. Fotos do item */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-2 transition-colors">
            <div className="w-8 h-8 rounded-full bg-brand-green text-white flex items-center justify-center font-bold text-sm">1</div>
            <h2 className="text-2xl font-serif text-brand-green transition-colors">Fotos do item</h2>
          </div>
          <p className="text-sm text-slate-500">Adicione até 4 fotos. A primeira será a capa.</p>
          
          <input 
            type="file" 
            id="item-photo-upload"
            ref={fileInputRef}
            className="hidden" 
            multiple 
            accept="image/*"
            onChange={(e) => handleImageUpload(e, 'item')}
          />

          <div className="flex flex-wrap gap-4">
            {itemImages.map((img, i) => (
              <div key={i} className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-brand-green shadow-lg">
                <img src={img} className="w-full h-full object-cover" alt="Item" />
                <button 
                  type="button"
                  onClick={() => setItemImages(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 z-10"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            {itemImages.length < 4 && (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-brand-green hover:text-brand-green cursor-pointer transition-all bg-slate-50/50"
              >
                <Camera className="w-6 h-6" />
                <span className="text-[10px] font-bold uppercase">Foto</span>
              </div>
            )}
          </div>
        </section>

        {/* 2. Sobre o item */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-2 transition-colors">
            <div className="w-8 h-8 rounded-full bg-brand-green text-white flex items-center justify-center font-bold text-sm">2</div>
            <h2 className="text-2xl font-serif text-brand-green transition-colors">Sobre o item</h2>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 transition-colors">Título *</label>
            <Input 
              placeholder="Ex: Sofá 3 lugares em bom estado" 
              className="h-14 rounded-2xl bg-slate-50 border-gray-200 transition-all shadow-inner"
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 transition-colors">Categoria *</label>
              <select 
                className="w-full h-14 rounded-2xl bg-slate-50 border border-gray-200 px-4 text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-all"
                value={isCustomCategory ? "OUTRA" : formData.category}
                onChange={e => {
                  const val = e.target.value;
                  if (val === "OUTRA") {
                    setIsCustomCategory(true);
                    setFormData({...formData, category: ""});
                  } else {
                    setIsCustomCategory(false);
                    setFormData({...formData, category: val});
                  }
                }}
              >
                <option value="">Escolha</option>
                <option value="Roupas">Roupas</option>
                <option value="Móveis">Móveis</option>
                <option value="Eletrônicos">Eletrônicos</option>
                <option value="Brinquedos">Brinquedos</option>
                <option value="Saúde">Saúde</option>
                <option value="OUTRA">Outra...</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 transition-colors">Estado</label>
              <select 
                className="w-full h-14 rounded-2xl bg-slate-50 border border-gray-200 px-4 text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-all"
                value={formData.condition}
                onChange={e => setFormData({...formData, condition: e.target.value})}
              >
                <option value="Novo">Novo</option>
                <option value="Usado">Usado</option>
                <option value="Para reparo">Para reparo</option>
              </select>
            </div>
          </div>

          {isCustomCategory && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <label className="text-sm font-semibold text-slate-700 transition-colors">Qual categoria? *</label>
              <Input 
                placeholder="Digite a nova categoria" 
                className="h-14 rounded-2xl bg-white border-brand-green/30 transition-all"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              />
            </motion.div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 transition-colors">Descrição</label>
            <textarea 
              rows={4}
              placeholder="Conte sobre o item..." 
              className="w-full rounded-2xl bg-slate-50 border border-gray-200 px-4 py-3 text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-green/20 transition-all shadow-inner"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>
        </section>

        {/* 3. Endereço */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-2 transition-colors">
            <div className="w-8 h-8 rounded-full bg-brand-green text-white flex items-center justify-center font-bold text-sm">3</div>
            <h2 className="text-2xl font-serif text-brand-green transition-colors">Local de retirada</h2>
          </div>

          <div className="flex gap-2">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-semibold text-slate-700 transition-colors">CEP</label>
              <Input 
                placeholder="00000-000" 
                className="h-12 rounded-2xl bg-slate-50 border-gray-200 transition-all shadow-inner"
                value={formData.zipCode}
                onChange={e => setFormData({...formData, zipCode: e.target.value})}
              />
            </div>
            <Button 
              type="button" 
              variant="outline" 
              className="mt-7 h-12 rounded-2xl gap-2 transition-all"
              onClick={handleFetchAddress}
              disabled={isLoadingCep}
            >
              Buscar CEP
            </Button>
          </div>

          <div className="grid grid-cols-[1fr_100px] gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 transition-colors">Endereço *</label>
              <Input 
                placeholder="Ex: Rua das Flores" 
                className="h-12 rounded-2xl bg-slate-50 border-gray-200 transition-all shadow-inner"
                value={formData.address}
                onChange={e => setFormData({...formData, address: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 transition-colors">Nº</label>
              <Input 
                placeholder="123" 
                className="h-12 rounded-2xl bg-slate-50 border-gray-200 transition-all shadow-inner"
                value={formData.addressNumber}
                onChange={e => setFormData({...formData, addressNumber: e.target.value})}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input 
              placeholder="Bairro" 
              className="h-12 rounded-2xl bg-slate-50 border-gray-200 transition-all shadow-inner"
              value={formData.neighborhood}
              onChange={e => setFormData({...formData, neighborhood: e.target.value})}
            />
            <Input 
              placeholder="Cidade" 
              className="h-12 rounded-2xl bg-slate-50 border-gray-200 transition-all shadow-inner"
              value={formData.city}
              onChange={e => setFormData({...formData, city: e.target.value})}
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <label className="text-sm font-semibold text-slate-700 transition-colors">Marque no mapa *</label>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="text-brand-green text-xs gap-1.5 rounded-full hover:bg-brand-green/5 transition-all"
                onClick={handleGetCurrentLocation}
              >
                <Navigation className="w-3.5 h-3.5" /> Usar minha localização
              </Button>
            </div>
            
            <div className="relative h-60 rounded-3xl overflow-hidden border border-gray-100 bg-slate-100 transition-colors">
               {isLoaded ? (
                 <GoogleMap
                   mapContainerStyle={containerStyle}
                   center={coords}
                   zoom={15}
                   onClick={(e) => {
                     if (e.latLng) {
                       setCoords({ lat: e.latLng.lat(), lng: e.latLng.lng() });
                     }
                   }}
                 >
                   <MarkerF position={coords} draggable />
                 </GoogleMap>
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-slate-400 italic">Carregando mapa...</div>
               )}
            </div>
          </div>
        </section>

        {/* 4. Fotos da fachada */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-2 transition-colors">
            <div className="w-8 h-8 rounded-full bg-brand-green text-white flex items-center justify-center font-bold text-sm">4</div>
            <h2 className="text-2xl font-serif text-brand-green transition-colors">Fachada do local</h2>
          </div>
          
          <input 
            type="file" 
            id="facade-photo-upload"
            ref={facadeInputRef}
            className="hidden" 
            multiple 
            accept="image/*"
            onChange={(e) => handleImageUpload(e, 'facade')}
          />

          <div className="flex flex-wrap gap-4">
            {facadeImages.map((img, i) => (
              <div key={i} className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-brand-green shadow-lg">
                <img src={img} className="w-full h-full object-cover" alt="Fachada" />
                <button 
                  type="button"
                  onClick={() => setFacadeImages(prev => prev.filter((_, idx) => idx !== i))}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 z-10"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            {facadeImages.length < 3 && (
              <div 
                onClick={() => facadeInputRef.current?.click()}
                className="w-24 h-24 border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-brand-green hover:text-brand-green cursor-pointer transition-all bg-slate-50/50"
              >
                <Camera className="w-6 h-6" />
                <span className="text-[10px] font-bold uppercase">Fachada</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
             <button 
              type="button"
              onClick={() => setFormData({...formData, facadeDisplay: 'public'})}
              className={`w-full p-4 rounded-3xl border text-left flex items-start gap-4 transition-all ${formData.facadeDisplay === 'public' ? 'border-brand-green bg-brand-green/5' : 'border-gray-100 bg-white'}`}
             >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors ${formData.facadeDisplay === 'public' ? 'border-brand-green bg-brand-green' : 'border-gray-300'}`}>
                   {formData.facadeDisplay === 'public' && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <div>
                   <p className="font-bold text-brand-green">Exibir no anúncio</p>
                   <p className="text-xs text-brand-green/60 uppercase tracking-tight font-medium">A foto aparece para todos</p>
                </div>
             </button>

             <button 
              type="button"
              onClick={() => setFormData({...formData, facadeDisplay: 'private'})}
              className={`w-full p-4 rounded-3xl border text-left flex items-start gap-4 transition-all ${formData.facadeDisplay === 'private' ? 'border-brand-green bg-brand-green/5' : 'border-gray-100 bg-white'}`}
             >
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 transition-colors ${formData.facadeDisplay === 'private' ? 'border-brand-green bg-brand-green' : 'border-gray-300'}`}>
                   {formData.facadeDisplay === 'private' && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
                <div>
                   <p className="font-bold text-slate-700">Enviar só após o contato</p>
                   <p className="text-xs text-slate-400 uppercase tracking-tight font-medium">Privacidade para maior segurança</p>
                </div>
             </button>
          </div>
        </section>

        {/* 5. Contato */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-2 transition-colors">
            <div className="w-8 h-8 rounded-full bg-brand-green text-white flex items-center justify-center font-bold text-sm">5</div>
            <h2 className="text-2xl font-serif text-brand-green transition-colors">Contato</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 transition-colors">Seu nome *</label>
              <Input 
                placeholder="Como te chamamos" 
                className="h-14 rounded-2xl bg-slate-50 border-gray-200 transition-all shadow-inner"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <label className="text-sm font-semibold text-slate-700 transition-colors">Telefone</label>
                <button 
                  type="button" 
                  onClick={() => setIsSameAsWhatsapp(!isSameAsWhatsapp)}
                  className="flex items-center gap-2 group"
                >
                   <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isSameAsWhatsapp ? 'bg-brand-green border-brand-green' : 'border-gray-300'}`}>
                      {isSameAsWhatsapp && <Check className="w-3 h-3 text-white" />}
                   </div>
                   <span className="text-[10px] font-bold uppercase text-slate-500 group-hover:text-brand-green transition-colors">Mesmo do WhatsApp?</span>
                </button>
              </div>
              <Input 
                placeholder="(11) 99999-9999" 
                className="h-14 rounded-2xl bg-slate-50 border-gray-200 font-mono transition-all shadow-inner"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>

            {!isSameAsWhatsapp && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 transition-colors">WhatsApp</label>
                <Input 
                  placeholder="(11) 99999-9999" 
                  className="h-14 rounded-2xl bg-slate-50 border-gray-200 font-mono transition-all shadow-inner"
                  value={formData.whatsapp}
                  onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                />
              </div>
            )}
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
           <Button 
            type="button"
            variant="outline" 
            className="flex-1 h-16 rounded-3xl border-gray-200 text-slate-600 font-bold hover:bg-slate-100 transition-all"
            onClick={() => navigate(-1)}
          >
            Cancelar
          </Button>
          <Button 
            type="submit"
            className="flex-[2] h-16 rounded-3xl bg-brand-green hover:bg-emerald-900 gap-3 text-lg font-bold shadow-xl shadow-brand-green/20 transition-all"
          >
            Publicar doação
          </Button>
        </div>
      </form>

      <WhatsAppVerifyDialog 
        isOpen={isVerifyOpen} 
        onClose={() => setIsVerifyOpen(false)} 
        onVerified={() => handleSubmit()} 
      />
    </div>
  );
}
