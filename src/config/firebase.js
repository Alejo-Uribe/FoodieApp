import { initializeApp, getApps } from '@react-native-firebase/app';
import firestore from '@react-native-firebase/firestore';

const firebaseConfig = {
  apiKey: 'TU_API_KEY',
  authDomain: 'TU_AUTH_DOMAIN',
  projectId: 'TU_PROJECT_ID',
  storageBucket: 'TU_STORAGE_BUCKET',
  messagingSenderId: 'TU_MESSAGING_SENDER_ID',
  appId: 'TU_APP_ID',
  // ERROR SOLUCIONADO: Agrega esta línea
  databaseURL: `https://${'TU_PROJECT_ID'}.firebaseio.com`,
};

// ERROR SOLUCIONADO: Inicializar la app si no hay una activa
if (getApps().length === 0) {
  initializeApp(firebaseConfig);
}

// Ahora sí podemos exportar firestore
export const db = firestore();
export default firebaseConfig;