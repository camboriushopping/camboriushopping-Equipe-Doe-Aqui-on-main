// Simulação do cliente base44 com persistência no LocalStorage
const getStorageData = (key: string, defaultValue: any) => {
  const saved = localStorage.getItem(`base44_${key}`);
  return saved ? JSON.parse(saved) : defaultValue;
};

const saveStorageData = (key: string, data: any) => {
  localStorage.setItem(`base44_${key}`, JSON.stringify(data));
};

// Dados Iniciais
const INITIAL_DONATIONS = [
  {
    id: "don-1",
    title: "Cadeira de Rodas - Semi Nova",
    category: "Saúde",
    condition: "Usado",
    description: "Cadeira em ótimo estado, pneus revisados e estofado limpo. Ideal para quem precisa de mobilidade temporária ou permanente. Possui apoio para os pés removível.",
    distance: 1.2,
    lat: -26.992,
    lng: -48.635,
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800",
    donor: "Doador Solidário",
    address: "Rua 1500, 120",
    neighborhood: "Centro",
    city: "Balneário Camboriú",
    state: "SC",
    zipCode: "88330-000",
    phone: "(47) 99123-4455",
    whatsapp: "(47) 99123-4455",
    facadeDisplay: "public",
    facadeImageUrl: "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?q=80&w=400"
  },
  {
    id: "don-2",
    title: "Mesa de Escritório Branca",
    category: "Móveis",
    condition: "Usado",
    description: "Mesa de MDF branco, medindo 120x60cm. Pequenas marcas de uso no tampo, mas estruturalmente perfeita. Excelente para home office.",
    distance: 0.5,
    lat: -26.996,
    lng: -48.632,
    imageUrl: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?q=80&w=800",
    donor: "Maria Silva",
    address: "Avenida Brasil, 2100",
    neighborhood: "Centro",
    city: "Balneário Camboriú",
    state: "SC",
    zipCode: "88330-001",
    phone: "(47) 98877-6655",
    whatsapp: "(47) 98877-6655",
    facadeDisplay: "private",
    facadeImageUrl: "https://images.unsplash.com/photo-1513584684374-8bdb74838a0f?q=80&w=400"
  }
];

const INITIAL_USERS = [
  { id: "u-1", name: "Ana Paula", email: "ana.paula@email.com", status: "Ativo", photo: "https://i.pravatar.cc/150?u=u1", address: "Centro, Balneário Camboriú", phone: "47999887766", joinedAt: "2024-03-15" },
  { id: "u-2", name: "Ricardo Santos", email: "rick.santos@email.com", status: "Ativo", photo: "https://i.pravatar.cc/150?u=u2", address: "Vila Real, BC", phone: "47988776655", joinedAt: "2024-04-01" },
  { id: "u-3", name: "Carla Braga", email: "carla.b@email.com", status: "Pendente", photo: "https://i.pravatar.cc/150?u=u3", address: "Paiol, Itajaí", phone: "47977665544", joinedAt: "2024-04-10" }
];

const INITIAL_INTERESTS = [
  { id: "int-1", donation_id: "don-1", requester_name: "Ana Paula", status: "aceito", date: "2024-04-20" },
  { id: "int-2", donation_id: "don-2", requester_name: "Ricardo Santos", status: "pendente", date: "2024-04-21" }
];

const INITIAL_LOGS = [
  { id: "log-1", admin: "camboriushopping@gmail.com", action: "Inicialização", target: "Sistema", timestamp: "2024-04-21T10:00:00Z" }
];

export const base44 = {
  auth: {
    me: async () => ({
      email: "camboriushopping@gmail.com",
      full_name: "Administrador",
      address_street: "Rua do Shopping",
      address_neighborhood: "Centro",
      address_city: "BC",
      address_state: "SC",
      phone: "47988888888"
    }),
  },
  entities: {
    ActivityLog: {
      list: async () => getStorageData("activity_logs", INITIAL_LOGS),
      create: async (data: any) => {
        const current = getStorageData("activity_logs", INITIAL_LOGS);
        const newItem = { id: Math.random().toString(36).substr(2, 9), timestamp: new Date().toISOString(), ...data };
        saveStorageData("activity_logs", [newItem, ...current]);
        return newItem;
      },
      filter: async (criteria: any) => {
        const list = getStorageData("activity_logs", INITIAL_LOGS);
        return list.filter((item: any) => Object.keys(criteria).every(key => item[key] === criteria[key]));
      }
    },
    Interest: {
      list: async () => getStorageData("interests", INITIAL_INTERESTS),
      create: async (data: any) => {
        const current = getStorageData("interests", INITIAL_INTERESTS);
        const newItem = { id: Math.random().toString(36).substr(2, 9), ...data, date: new Date().toISOString().split('T')[0] };
        saveStorageData("interests", [...current, newItem]);
        return newItem;
      },
      update: async (id: string, data: any) => {
        const current = getStorageData("interests", INITIAL_INTERESTS);
        const index = current.findIndex((u: any) => u.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...data };
          saveStorageData("interests", current);
          return current[index];
        }
        return null;
      },
      delete: async (id: string) => {
        const current = getStorageData("interests", INITIAL_INTERESTS);
        const filtered = current.filter((u: any) => u.id !== id);
        saveStorageData("interests", filtered);
        return { success: true };
      },
      filter: async (criteria: any) => {
        const list = getStorageData("interests", INITIAL_INTERESTS);
        return list.filter((item: any) => Object.keys(criteria).every(key => item[key] === criteria[key]));
      }
    },
    Message: {
      list: async () => getStorageData("messages", []),
      create: async (data: any) => {
        const current = getStorageData("messages", []);
        const newItem = { id: Math.random().toString(36).substr(2, 9), created_date: new Date().toISOString(), ...data };
        saveStorageData("messages", [...current, newItem]);
        return newItem;
      },
      filter: async (criteria: any) => {
        const list = getStorageData("messages", []);
        return list.filter((item: any) => Object.keys(criteria).every(key => item[key] === criteria[key]));
      }
    },
    Donation: {
      list: async () => getStorageData("donations", INITIAL_DONATIONS),
      create: async (data: any) => {
        const current = getStorageData("donations", INITIAL_DONATIONS);
        const newItem = { id: Math.random().toString(36).substr(2, 9), ...data };
        saveStorageData("donations", [...current, newItem]);
        return newItem;
      },
      delete: async (id: string) => {
        const current = getStorageData("donations", INITIAL_DONATIONS);
        const filtered = current.filter((d: any) => d.id !== id);
        saveStorageData("donations", filtered);
        return { success: true };
      },
      filter: async (criteria: any) => {
        const list = getStorageData("donations", INITIAL_DONATIONS);
        return list.filter((item: any) => Object.keys(criteria).every(key => item[key] === criteria[key]));
      },
      update: async (id: string, data: any) => {
        const current = getStorageData("donations", INITIAL_DONATIONS);
        const index = current.findIndex((u: any) => u.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...data };
          saveStorageData("donations", current);
          return current[index];
        }
        return null;
      }
    },
    User: {
      list: async () => getStorageData("users", INITIAL_USERS),
      create: async (data: any) => {
        const current = getStorageData("users", INITIAL_USERS);
        const newItem = { id: Math.random().toString(36).substr(2, 9), status: "Ativo", joinedAt: new Date().toISOString().split('T')[0], ...data };
        saveStorageData("users", [...current, newItem]);
        return newItem;
      },
      delete: async (id: string) => {
        const current = getStorageData("users", INITIAL_USERS);
        const filtered = current.filter((u: any) => u.id !== id);
        saveStorageData("users", filtered);
        return { success: true };
      },
      update: async (id: string, data: any) => {
        const current = getStorageData("users", INITIAL_USERS);
        const index = current.findIndex((u: any) => u.id === id);
        if (index !== -1) {
          current[index] = { ...current[index], ...data };
          saveStorageData("users", current);
        }
        return current[index];
      },
      filter: async (criteria: any) => {
        const list = getStorageData("users", INITIAL_USERS);
        return list.filter((item: any) => Object.keys(criteria).every(key => item[key] === criteria[key]));
      }
    }
  }
};
