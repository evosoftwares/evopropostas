# README.txt

```
================================================================================
                        GERADOR DE PROPOSTA AUTOMÁTICA
================================================================================

## DESCRIÇÃO

Sistema web que transforma descrições de projetos em propostas comerciais 
profissionais usando Inteligência Artificial. O sistema analisa o escopo 
fornecido, gera estrutura de papéis e fluxos, calcula pontos de função (IFPUG) 
e estima valores automaticamente.

## FUNCIONALIDADES PRINCIPAIS

- Análise automática de escopo usando IA (OpenRouter/Claude)
- Geração de papéis de usuário e fluxos de sistema
- Cálculo automático de pontos de função (metodologia IFPUG)
- Estimativa de prazo e valor do projeto
- Múltiplas opções de pagamento
- Salvamento no Firebase Firestore
- Redirecionamento para página de apresentação profissional

## TECNOLOGIAS UTILIZADAS

- Frontend: HTML5, Tailwind CSS, JavaScript (Vanilla)
- Backend: Firebase Firestore
- IA: OpenRouter API (Claude 3 Sonnet / GPT-4)
- Hospedagem: Firebase Hosting
- Metodologia: IFPUG (International Function Point Users Group)

## ESTRUTURA DO PROJETO

```
project/
├── index.html              # Página principal do gerador
├── js/
│   ├── main.js            # Lógica principal e navegação
│   ├── firebase-config.js  # Configuração do Firebase
│   ├── openrouter-api.js   # Integração com IA
│   ├── ifpug-calculator.js # Cálculo de pontos de função
│   └── data-manager.js     # Gerenciamento de dados
├── css/
│   └── custom.css         # Estilos customizados (se necessário)
├── firebase.json          # Configuração do Firebase Hosting
├── firestore.rules        # Regras de segurança do Firestore
└── .env.example           # Exemplo de variáveis de ambiente
```

## CONFIGURAÇÃO E INSTALAÇÃO

### 1. Pré-requisitos
- Node.js instalado (para Firebase CLI)
- Conta no Firebase
- Conta no OpenRouter (https://openrouter.ai)
- Editor de código

### 2. Configuração do Firebase
```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login no Firebase
firebase login

# Inicializar projeto
firebase init
# Selecione: Firestore, Hosting
```

### 3. Configuração das Variáveis
Crie um arquivo `firebase-config.js`:
```javascript
const firebaseConfig = {
    apiKey: "sua-api-key",
    authDomain: "seu-projeto.firebaseapp.com",
    projectId: "seu-projeto",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "123456789",
    appId: "seu-app-id"
};

const OPENROUTER_API_KEY = 'sk-or-...'; // Sua chave OpenRouter
```

### 4. Instalação Local
```bash
# Clonar o repositório
git clone [url-do-repositorio]

# Entrar na pasta
cd gerador-proposta

# Servir localmente
firebase serve
```

## COMO USAR

### Para Usuários:
1. Acesse a página do gerador
2. Descreva o projeto detalhadamente (mínimo 50 caracteres)
3. Clique em "Gerar Estrutura" e aguarde a análise da IA
4. Revise os papéis e fluxos gerados
5. Clique em "Calcular Estimativa" para ver os pontos de função
6. Escolha a forma de pagamento
7. Clique em "Finalizar" para salvar e visualizar a proposta

### Para Desenvolvedores:
1. Configure as credenciais do Firebase e OpenRouter
2. Ajuste os prompts de IA em `openrouter-api.js`
3. Modifique os cálculos IFPUG em `ifpug-calculator.js`
4. Personalize o layout em `index.html`

## INTEGRAÇÃO COM APIs

### OpenRouter API
Endpoint: https://openrouter.ai/api/v1/chat/completions

Headers necessários:
```javascript
{
    'Authorization': 'Bearer sk-or-...',
    'HTTP-Referer': 'https://evopropostas.web.app',
    'X-Title': 'Gerador de Propostas',
    'Content-Type': 'application/json'
}
```

### Modelos Disponíveis:
- anthropic/claude-3-sonnet (recomendado)
- anthropic/claude-3-opus
- openai/gpt-4
- openai/gpt-3.5-turbo

## ESTRUTURA DO FIREBASE

### Coleção: proposals
```json
{
  "proposalId": "string",
  "metadata": {...},
  "project": {...},
  "analysis": {...},
  "ifpug": {...},
  "estimation": {...},
  "pricing": {...}
}
```

### Regras de Segurança:
```
match /proposals/{proposalId} {
  allow read: if true;
  allow create: if true;
  allow update, delete: if false;
}
```

## DEPLOY

### Deploy para Produção:
```bash
# Build (se necessário)
# npm run build

# Deploy para Firebase Hosting
firebase deploy --only hosting

# Deploy Firestore Rules
firebase deploy --only firestore:rules
```

### URLs de Produção:
- Gerador: https://[seu-projeto].web.app/generator
- Visualização: https://evopropostas.web.app/[proposal-id]

## FLUXO DE DADOS

1. Usuário insere escopo do projeto
2. Sistema envia para OpenRouter API
3. IA retorna análise estruturada (JSON)
4. Sistema calcula pontos de função IFPUG
5. Sistema calcula estimativas e valores
6. Dados são salvos no Firestore
7. Usuário é redirecionado para página de apresentação

## TROUBLESHOOTING

### Erro: "Failed to fetch"
- Verifique a API key do OpenRouter
- Confirme se tem créditos na conta
- Verifique CORS no console

### Erro: "Permission denied" 
- Verifique as regras do Firestore
- Confirme configuração do Firebase

### IA retorna resposta vazia
- Aumente o max_tokens
- Verifique o prompt
- Tente outro modelo

## MANUTENÇÃO

### Logs e Monitoramento:
- Firebase Console > Firestore para ver propostas
- Firebase Console > Usage para monitorar custos
- OpenRouter Dashboard para uso de API

### Backup:
```bash
# Exportar dados do Firestore
firebase firestore:export gs://[bucket-name]/backups/[date]
```

## CUSTOS ESTIMADOS

- Firebase Firestore: ~$0.02/1000 leituras
- Firebase Hosting: Grátis até 10GB/mês
- OpenRouter API: ~$0.01-0.03 por proposta (varia por modelo)
- Total mensal estimado: $20-50 (100-200 propostas/mês)

## PRÓXIMAS FEATURES

- [ ] Sistema de login/autenticação
- [ ] Dashboard com histórico de propostas  
- [ ] Exportação para PDF
- [ ] Templates personalizáveis
- [ ] API REST para integrações
- [ ] Múltiplos idiomas

## CONTRIBUINDO

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Add nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request



## LICENÇA

Este projeto está sob licença MIT. Veja o arquivo LICENSE para detalhes.


================================================================================
                              Versão 1.0.0 - 2025
================================================================================
```