// Configuração do Firebase do painel.
// Estes valores NÃO são segredos: o Firebase foi feito para que fiquem no navegador.
// Quem protege os dados são as regras do banco (arquivo firestore.rules na raiz do repositório).
//
// Enquanto apiKey estiver vazio, o painel abre em MODO DEMONSTRAÇÃO, com dados fictícios
// guardados só no navegador de quem está testando.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "softtech-site.firebaseapp.com",
  projectId: "softtech-site",
  storageBucket: "softtech-site.firebasestorage.app",
  messagingSenderId: "",
  appId: ""
};

export const FIREBASE_SDK = "https://www.gstatic.com/firebasejs/13.5.0";

export const DEMO = !firebaseConfig.apiKey;
