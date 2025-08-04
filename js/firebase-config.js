// Firebase Configuration
const firebaseConfig = {
    // Substitua pelas suas credenciais do Firebase
    apiKey: "your-api-key-here",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
};

class FirebaseConfig {
    constructor() {
        this.config = firebaseConfig;
        this.db = null;
        this.initialized = false;
    }

    async init() {
        try {
            if (!this.initialized) {
                firebase.initializeApp(this.config);
                this.db = firebase.firestore();
                
                // Configuração para desenvolvimento local (opcional)
                if (window.location.hostname === 'localhost') {
                    // Comentado para evitar erro se emulator não estiver rodando
                    // this.db.useEmulator('localhost', 8080);
                }
                
                this.initialized = true;
                console.log('Firebase inicializado com sucesso');
            }
            return { success: true };
        } catch (error) {
            console.error('Erro ao inicializar Firebase:', error);
            return { success: false, error: error.message };
        }
    }

    getDb() {
        return this.db;
    }

    isInitialized() {
        return this.initialized;
    }
}

export { FirebaseConfig };