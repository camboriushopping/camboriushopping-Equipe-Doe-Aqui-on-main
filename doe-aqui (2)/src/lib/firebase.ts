import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, FacebookAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Inicializa o Auth e exporta os provedores
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Força o Google a mostrar o seletor de contas sempre que o login é solicitado
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const facebookProvider = new FacebookAuthProvider();

// Inicializa o Firestore usando o ID específico do projeto gerado
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export default app;
