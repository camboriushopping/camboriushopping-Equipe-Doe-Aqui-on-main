import React, { useState, useEffect } from "react";
import { Search, MapPin, Plus, Heart, Compass, Package, MessageCircle, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { GoogleMap, useJsApiLoader, MarkerF, InfoWindowF } from '@react-google-maps/api';
import GlobalHeader from "@/components/GlobalHeader";
import { toast } from "sonner";

// Helper para calcular distância entre dois pontos (Haversine)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Raio da Terra em km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Coordenadas padrão
const USER_PROFILE_LOCATION = { lat: -27.000, lng: -48.640 };

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

export default function Explore() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Todas");
  const [activeDistance, setActiveDistance] = useState("Todos");
  const [currentCenter, setCurrentCenter] = useState({ lat: -26.992, lng: -48.635 });
  const [currentZoom, setCurrentZoom] = useState(13);
  const [selectedDonation, setSelectedDonation] = useState<any>(null);

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: "" // Injetado se disponível
  });

  const { data: donations = [] } = useQuery({
    queryKey: ["donations"],
    queryFn: () => base44.entities.Donation.list()
  });

  // Mapeia doações calculando a distância real baseada no perfil
  const donationsWithCalculatedDistance = donations.map((item: any) => ({
    ...item,
    realDistance: calculateDistance(
      USER_PROFILE_LOCATION.lat, 
      USER_PROFILE_LOCATION.lng, 
      item.lat, 
      item.lng
    )
  }));

  const filteredDonations = donationsWithCalculatedDistance.filter((item: any) => {
    if (search && !item.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeCategory !== "Todas" && item.category !== activeCategory) return false;
    if (activeDistance !== "Todos") {
      const maxDist = parseInt(activeDistance.replace(" km", ""));
      if (item.realDistance > maxDist) return false;
    }
    return true;
  });

  const categories = ["Todas", "Roupas", "Móveis", "Eletrônicos", "Brinquedos", "Saúde"];
  const distances = ["Todos", "1 km", "5 km", "10 km", "25 km"];

  // Re-centraliza quando as doações filtradas mudam
  useEffect(() => {
    if (filteredDonations.length > 0) {
      setCurrentCenter({ lat: filteredDonations[0].lat, lng: filteredDonations[0].lng });
    }
  }, [filteredDonations.length > 0]);

  const handleMyLocation = () => {
    setCurrentCenter({ lat: USER_PROFILE_LOCATION.lat, lng: USER_PROFILE_LOCATION.lng });
    setCurrentZoom(15);
    toast.success("Mapa focado na sua localização");
  };

  return (
    <div className="min-h-screen bg-white pb-24 transition-colors">
      <GlobalHeader />

      {/* Hero Section */}
      <section className="bg-brand-beige px-6 pt-12 pb-16 relative overflow-hidden text-left transition-colors">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/60 backdrop-blur-sm rounded-full border border-brand-green/10 shadow-sm">
            <Heart className="w-3.5 h-3.5 text-brand-green fill-brand-green" />
            <span className="text-[10px] font-semibold text-brand-green uppercase tracking-wider">
              O que você não usa, pode mudar uma vida
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-serif text-brand-green leading-[1.1] tracking-tight">
            Doe o que está <span className="italic font-medium text-emerald-800">parado</span>, transforme o que está ao seu lado.
          </h1>

          <p className="text-brand-green/70 text-lg leading-relaxed max-w-md">
            Encontre doações próximas no mapa ou compartilhe itens que podem ajudar alguém hoje mesmo.
          </p>

          <div className="pt-4 space-y-4">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-green/40 group-focus-within:text-brand-green transition-colors" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar doações..." 
                className="pl-12 h-14 rounded-2xl bg-white border-0 shadow-lg shadow-brand-green/5 focus-visible:ring-2 focus-visible:ring-brand-green/20"
              />
            </div>
            
            <Button 
              onClick={() => navigate('/nova-doacao')}
              className="w-full h-14 rounded-2xl bg-brand-green hover:bg-emerald-900 text-lg gap-2 shadow-xl shadow-brand-green/20 transition-all active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" /> Doar um item
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Filters & Content */}
      <div className="px-6 -mt-6">
        <div className="bg-white rounded-3xl p-6 shadow-xl shadow-black/5 space-y-6 transition-colors">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 text-left">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    activeCategory === cat 
                      ? "bg-brand-green text-white shadow-md shadow-brand-green/20" 
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-brand-green px-1">
              <MapPin className="w-4 h-4" />
              <span className="text-sm font-semibold uppercase tracking-wider">Distância:</span>
            </div>
            <div className="flex flex-wrap gap-2 text-left">
              {distances.map((dist) => (
                <button
                  key={dist}
                  onClick={() => setActiveDistance(dist)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                    activeDistance === dist 
                      ? "bg-brand-green/5 border-brand-green text-brand-green" 
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {dist}
                </button>
              ))}
            </div>

            <div className="relative rounded-3xl overflow-hidden shadow-inner border border-gray-100 h-80 bg-gray-50 z-10">
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={mapContainerStyle}
                  center={currentCenter}
                  zoom={currentZoom}
                  options={{
                    disableDefaultUI: true,
                    zoomControl: true,
                    styles: [
                      {
                        "featureType": "poi",
                        "elementType": "labels",
                        "stylers": [{ "visibility": "off" }]
                      }
                    ]
                  }}
                >
                  {filteredDonations.map((item: any) => (
                    <MarkerF 
                      key={item.id} 
                      position={{ lat: item.lat, lng: item.lng }} 
                      onClick={() => setSelectedDonation(item)}
                    />
                  ))}

                  {selectedDonation && (
                    <InfoWindowF
                      position={{ lat: selectedDonation.lat, lng: selectedDonation.lng }}
                      onCloseClick={() => setSelectedDonation(null)}
                    >
                      <div 
                        onClick={() => navigate(`/donation/${selectedDonation.id}`)}
                        className="cursor-pointer group flex flex-col gap-2 p-1 max-w-[150px] min-w-[150px]"
                      >
                        <div className="relative w-full h-24 rounded-lg overflow-hidden border border-gray-100 shadow-sm bg-white">
                          <img 
                            src={selectedDonation.imageUrl} 
                            alt={selectedDonation.title} 
                            className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                          />
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[10px] font-bold text-brand-green uppercase tracking-tight truncate">{selectedDonation.category}</p>
                          <p className="text-xs font-bold text-slate-900 leading-tight line-clamp-1">{selectedDonation.title}</p>
                          <p className="text-[9px] text-slate-500 font-medium mt-1">Ver anúncio completo →</p>
                        </div>
                      </div>
                    </InfoWindowF>
                  )}
                </GoogleMap>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 italic">Carregando mapa...</div>
              )}

              <div className="absolute top-4 left-4 z-[10]">
                <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-full shadow-lg flex items-center gap-2 border border-white">
                  <div className="w-2 h-2 bg-brand-green rounded-full animate-pulse" />
                  <span className="text-xs font-bold text-brand-green">{filteredDonations.length} doações no mapa</span>
                </div>
              </div>
              <Button 
                onClick={handleMyLocation}
                className="absolute top-4 right-4 bg-white/95 backdrop-blur-md hover:bg-gray-50 text-brand-green rounded-full shadow-lg border border-brand-green/10 z-[10] px-4 py-2 flex items-center gap-2 h-9 transition-all active:scale-95 shadow-brand-green/5"
              >
                <Compass className="w-4 h-4" />
                <span className="text-[10px] font-extrabold uppercase tracking-widest">Minha localização</span>
              </Button>
            </div>
          </div>

          <div className="space-y-4 pt-4 text-left">
            <h2 className="text-2xl font-serif text-brand-green">Doações por perto</h2>
            {filteredDonations.length === 0 ? (
              <div className="border-2 border-dashed border-gray-100 rounded-3xl py-16 px-6 text-center space-y-4">
                <div className="w-16 h-16 bg-brand-beige rounded-2xl flex items-center justify-center mx-auto text-brand-green/30">
                  <Package className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-gray-900">Nenhuma doação encontrada</p>
                  <p className="text-sm text-gray-500">Ajuste os filtros para ver mais resultados</p>
                </div>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredDonations.map((item: any) => (
                  <motion.div 
                    key={item.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate(`/donation/${item.id}`)}
                    className="flex gap-4 p-3 bg-gray-50 rounded-2xl group cursor-pointer hover:bg-gray-100/80 transition-colors border border-transparent hover:border-gray-200 text-left"
                  >
                    <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 py-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-brand-green/60">{item.category}</span>
                        <h3 className="font-bold text-slate-900 leading-snug line-clamp-2">{item.title}</h3>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                         <MapPin className="w-3.5 h-3.5" />
                         {item.realDistance.toFixed(1)} km • {item.donor}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 px-8 py-4 flex justify-between items-center z-50">
        <NavButton icon={<Compass className="w-6 h-6" />} label="Explorar" active />
        <NavButton icon={<Package className="w-6 h-6" />} label="Itens" onClick={() => navigate('/meus-itens')} />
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
