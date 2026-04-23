import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Send, Loader2, MapPin, Phone, MessageCircle, CheckCircle, Share2, Smartphone, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Chat() {
  const { interestId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: user } = useQuery({ queryKey: ["me"], queryFn: () => base44.auth.me() });

  const { data: interest } = useQuery({
    queryKey: ["interest", interestId],
    queryFn: async () => {
      const list = await base44.entities.Interest.filter({ id: interestId! });
      return list[0];
    },
    enabled: !!interestId,
  });

  const { data: messages = [], isLoading: loadingMsgs } = useQuery({
    queryKey: ["messages", interestId],
    queryFn: async () => {
      const list = await base44.entities.Message.filter({ interest_id: interestId });
      return list.sort((a: any, b: any) => (a.created_date || '').localeCompare(b.created_date || ''));
    },
    enabled: !!interestId,
    refetchInterval: 5000,
  });

  const isDonor = user?.email === interest?.donor_email;

  // Atualiza interesse (aceitar/recusar/compartilhar contato)
  const updateInterest = useMutation({
    mutationFn: (data: any) => base44.entities.Interest.update(interestId!, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["interest", interestId] }),
  });

  const sendMessage = useMutation({
    mutationFn: (msgText: string) =>
      base44.entities.Message.create({
        interest_id: interestId,
        sender_email: user?.email,
        sender_name: user?.full_name || user?.email,
        text: msgText,
      }),
    onMutate: async (msgText) => {
      await queryClient.cancelQueries({ queryKey: ["messages", interestId] });
      const previous = queryClient.getQueryData(["messages", interestId]);
      const optimistic = {
        id: `optimistic-${Date.now()}`,
        interest_id: interestId,
        sender_email: user?.email,
        sender_name: user?.full_name || user?.email,
        text: msgText,
        created_date: new Date().toISOString(),
        _optimistic: true,
      };
      queryClient.setQueryData(["messages", interestId], (old: any = []) => [...old, optimistic]);
      return { previous };
    },
    onError: (_err, _vars, context: any) => {
      queryClient.setQueryData(["messages", interestId], context.previous);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", interestId] });
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    sendMessage.mutate(trimmed);
  };

  const handleShareContact = async () => {
    await updateInterest.mutateAsync({ contact_shared: true });
    await base44.entities.Message.create({
      interest_id: interestId,
      sender_email: user?.email,
      sender_name: user?.full_name || user?.email,
      text: `📍 *Contato compartilhado pelo doador*`,
    });
    queryClient.invalidateQueries({ queryKey: ["messages", interestId] });
    toast.success("Contato compartilhado!");
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) { toast.error("Geolocalização não disponível"); return; }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      await base44.entities.Message.create({
        interest_id: interestId,
        sender_email: user?.email,
        sender_name: user?.full_name || user?.email,
        text: `__LOCATION__:${latitude},${longitude}`,
      });
      queryClient.invalidateQueries({ queryKey: ["messages", interestId] });
    }, () => toast.error("Não foi possível obter sua localização"));
  };

  if (!interest) return (
    <div className="flex items-center justify-center py-32" id="loading-spinner">
      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
    </div>
  );

  const donationLink = `/doacao/${interest.donation_id}`;

  return (
    <div className="max-w-2xl mx-auto px-0 md:px-5 flex flex-col" style={{ height: "100vh" }} id="chat-container">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground">Doação</p>
          <h2
            className="font-semibold text-sm truncate cursor-pointer hover:text-primary"
            onClick={() => navigate(donationLink)}
          >
            {interest.donation_title}
          </h2>
        </div>
        <div className="text-xs text-muted-foreground">
          {isDonor ? interest.requester_name : interest.donor_name}
        </div>
      </div>

      {/* Barra de ação do doador */}
      {isDonor && interest.status === "pendente" && (
        <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <p className="text-sm text-amber-800 flex-1">
            <strong>{interest.requester_name}</strong> tem interesse na sua doação. O que deseja fazer?
          </p>
          <div className="flex gap-2 flex-shrink-0">
            <Button
              size="sm"
              variant="outline"
              className="rounded-full text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => updateInterest.mutate({ status: "recusado" })}
            >
              Recusar
            </Button>
            <Button
              size="sm"
              className="rounded-full gap-1.5"
              onClick={() => updateInterest.mutate({ status: "aceito" })}
            >
              <CheckCircle className="w-3.5 h-3.5" /> Aceitar
            </Button>
          </div>
        </div>
      )}

      {/* Barra de compartilhar contato (doador, após aceitar) */}
      {isDonor && interest.status === "aceito" && !interest.contact_shared && (
        <div className="px-4 py-3 bg-green-50 border-b border-green-200 flex flex-col sm:flex-row items-start sm:items-center gap-2">
          <p className="text-sm text-green-800 flex-1">
            Deseja compartilhar seu endereço e telefone com {interest.requester_name}?
          </p>
          <Button
            size="sm"
            className="rounded-full gap-1.5 bg-green-600 hover:bg-green-700 flex-shrink-0"
            onClick={handleShareContact}
          >
            <Share2 className="w-3.5 h-3.5" /> Compartilhar contato
          </Button>
        </div>
      )}

      {/* Contato compartilhado (visível para quem pediu) */}
      {!isDonor && interest.contact_shared && (
        <ContactCard interest={interest} />
      )}

      {/* Mensagens */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {loadingMsgs ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12 text-sm text-muted-foreground">
            <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-30" />
            Inicie a conversa!
          </div>
        ) : (
          messages.map((msg: any) => {
            const isMe = msg.sender_email === user?.email;
            const isSystemContact = msg.text?.startsWith("📍 *Contato");
            const isLocation = msg.text?.startsWith("__LOCATION__:");

            if (isSystemContact) {
              return (
                <div key={msg.id} className="text-center">
                  <span className="text-xs bg-secondary px-3 py-1 rounded-full text-muted-foreground">
                    📍 Contato compartilhado pelo doador
                  </span>
                </div>
              );
            }

            if (isLocation) {
              const coords = msg.text.replace("__LOCATION__:", "");
              const [lat, lng] = coords.split(",");
              const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
              return (
                <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block w-[220px] rounded-2xl overflow-hidden border shadow-sm ${isMe ? "rounded-br-sm" : "rounded-bl-sm"}`}
                  >
                    <div className="relative w-full h-[120px] bg-muted overflow-hidden pointer-events-none">
                      <iframe
                        title="map"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${parseFloat(lng)-0.005},${parseFloat(lat)-0.005},${parseFloat(lng)+0.005},${parseFloat(lat)+0.005}&layer=mapnik&marker=${lat},${lng}`}
                        className="absolute inset-0 w-full h-full border-0 scale-[1.0]"
                        loading="lazy"
                      />
                    </div>
                    <div className={`flex items-center gap-2 px-3 py-2 text-xs font-medium ${isMe ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      Localização — toque para abrir
                    </div>
                  </a>
                </div>
              );
            }

            return (
              <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    isMe
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-secondary text-foreground rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input de mensagem */}
      {interest.status === "recusado" ? (
        <div className="px-4 py-3 border-t border-border text-center text-sm text-muted-foreground bg-card">
          Esta conversa foi encerrada.
        </div>
      ) : interest.status === "pendente" && !isDonor ? (
        <div className="px-4 py-3 border-t border-border text-center text-sm text-amber-700 bg-amber-50">
          Aguardando o doador aceitar seu interesse para iniciar o chat.
        </div>
      ) : (
        <form onSubmit={handleSend} className="flex gap-2 px-3 py-3 border-t border-border bg-card">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="rounded-full w-10 h-10 flex-shrink-0 text-muted-foreground hover:text-primary"
            onClick={handleShareLocation}
            title="Compartilhar localização"
          >
            <Navigation className="w-4 h-4" />
          </Button>
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Digite uma mensagem..."
            className="flex-1 rounded-full"
            autoComplete="off"
          />
          <Button type="submit" size="icon" className="rounded-full w-10 h-10 flex-shrink-0" disabled={!text.trim() || sendMessage.isPending}>
            {sendMessage.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      )}
    </div>
  );
}

function ContactCard({ interest }: { interest: any }) {
  const { data: donorUsers = [] } = useQuery({
    queryKey: ["donor-profile", interest.donor_email],
    queryFn: () => base44.entities.User.filter({ email: interest.donor_email }),
    enabled: !!interest.donor_email,
  });
  const donor = donorUsers[0];
  const address = [donor?.address_street, donor?.address_neighborhood, donor?.address_city, donor?.address_state]
    .filter(Boolean).join(", ");
  const phone = donor?.phone;
  const facadeImages = donor?.facade_images || [];

  return (
    <div className="mx-4 my-3 p-4 rounded-xl bg-green-50 border border-green-200 space-y-3" id="contact-card">
      <p className="text-xs font-semibold text-green-700 uppercase tracking-wider">Contato compartilhado pelo doador</p>
      <p className="text-sm font-medium">{interest.donor_name}</p>
      {phone && (
        <div className="flex items-center gap-2 text-sm">
          <Phone className="w-4 h-4 text-green-600" />
          <a href={`tel:${phone}`} className="hover:underline">{phone}</a>
          <a
            href={`https://wa.me/55${phone.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 text-green-700 font-medium hover:underline flex items-center gap-1"
          >
            <Smartphone className="w-3.5 h-3.5" /> WhatsApp
          </a>
        </div>
      )}
      {address && (
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
          <span>{address}</span>
        </div>
      )}
      {facadeImages.length > 0 && (
        <div>
          <p className="text-xs text-green-700 mb-1.5 font-medium">Fachada da casa:</p>
          <div className="flex gap-2 overflow-x-auto">
            {facadeImages.map((img: string, i: number) => (
              <img key={i} src={img} alt="Fachada" className="h-24 w-24 object-cover rounded-lg flex-shrink-0 border border-green-200" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
