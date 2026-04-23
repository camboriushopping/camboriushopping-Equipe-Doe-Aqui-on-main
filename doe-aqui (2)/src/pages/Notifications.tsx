import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Bell, MessageCircle, Heart, Star, Trash2, Check, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Notification {
  id: string;
  type: 'interest' | 'message' | 'donation_success' | 'system';
  title: string;
  description: string;
  time: string;
  read: boolean;
  color: string;
}

const getNotificationIcon = (type: Notification['type']) => {
  switch (type) {
    case 'interest': return Heart;
    case 'message': return MessageCircle;
    case 'donation_success': return Star;
    case 'system': return Check;
    default: return Bell;
  }
};

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = React.useState<Notification[]>(() => {
    try {
      const saved = localStorage.getItem("app_notifications");
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Error parsing notifications", e);
    }
    
    return [];
  });

  // Limpa notificações fake conhecidas (IDs '1', '2', etc. se existirem) e sincroniza
  React.useEffect(() => {
    const filtered = notifications.filter(n => !['1', '2', '3'].includes(n.id));
    if (filtered.length !== notifications.length) {
      setNotifications(filtered);
      return; // Exit early to avoid redundant storage writes this turn
    }
    localStorage.setItem("app_notifications", JSON.stringify(notifications));
    const unreadCount = notifications.filter(n => !n.read).length;
    localStorage.setItem("unread_notifications_count", unreadCount.toString());
    window.dispatchEvent(new Event('storage'));
  }, [notifications]);

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success("Todas as notificações marcadas como lidas");
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...notifById(prev, id), read: true } : n));
  };

  const notifById = (list: Notification[], id: string) => {
    return list.find(n => n.id === id) || list[0];
  };

  const toggleRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20 transition-colors">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-6 sticky top-0 z-50 shadow-sm transition-colors">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)} 
              className="p-2 -ml-2 hover:bg-gray-100 rounded-full text-brand-green transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold text-brand-green tracking-tight font-serif">Notificações</h1>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={markAllAsRead}
            className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-brand-green hover:bg-brand-beige rounded-xl px-3 transition-colors"
          >
            Ler todas
          </Button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 md:p-6 space-y-4">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-center space-y-4">
            <div className="w-20 h-20 bg-brand-beige rounded-[2rem] flex items-center justify-center text-brand-green/30 transition-colors">
              <Bell className="w-10 h-10" />
            </div>
            <div>
              <p className="font-bold text-brand-green text-lg transition-colors">Tudo limpo por aqui!</p>
              <p className="text-sm text-slate-400 transition-colors">Você não tem novas notificações no momento.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            <AnimatePresence mode="popLayout">
              {notifications.map((notif, index) => (
                <motion.div
                  key={notif.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => markAsRead(notif.id)}
                  className={`relative group bg-white border border-gray-100 rounded-3xl p-4 flex gap-4 transition-all hover:shadow-xl hover:shadow-brand-green/5 cursor-pointer ${!notif.read ? 'ring-2 ring-brand-green/5 bg-brand-beige/10' : ''}`}
                >
                  {/* Status Indicator */}
                  {!notif.read && (
                    <div className="absolute top-4 right-4 w-2 h-2 bg-brand-green rounded-full shadow-lg shadow-brand-green/40" />
                  )}

                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center ${notif.color} transition-transform group-hover:scale-110 shadow-sm`}>
                    {React.createElement(getNotificationIcon(notif.type), { className: "w-6 h-6" })}
                  </div>

                  {/* Content */}
                  <div className="flex-1 space-y-1 pr-6">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-bold text-sm ${!notif.read ? 'text-brand-green' : 'text-slate-600'}`}>
                        {notif.title}
                      </h3>
                    </div>
                    <p className="text-[13px] text-slate-500 leading-snug line-clamp-2">
                      {notif.description}
                    </p>
                    <div className="flex items-center gap-1.5 pt-1">
                      <Clock className="w-3 h-3 text-slate-300" />
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter">
                        {notif.time}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(notif.id);
                      }}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
