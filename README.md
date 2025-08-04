# EvoPropostas - Gerador de Propostas IFPUG

Sistema completo para geração de propostas de desenvolvimento de software com cálculo IFPUG automatizado e integração com IA.

## 🚀 Funcionalidades

- **Análise Inteligente**: Integração com IA (Qwen3 Coder) para análise automática de escopo
- **Cálculo IFPUG**: Calculadora refinada de pontos de função com fatores de ajuste
- **Validação em Tempo Real**: Sistema de validação de escopo com feedback instantâneo
- **Geração de PDF**: Propostas profissionais em PDF com layout moderno
- **Dashboard**: Interface para gerenciar todas as propostas
- **Analytics**: Sistema de métricas e analytics de uso
- **Persistência**: Suporte ao Firebase com fallback para localStorage

## 🛠️ Configuração

### 1. Configuração da API OpenRouter

A API já está configurada com o modelo **Qwen3 Coder (gratuito)** e chave de API válida.

Configuração atual:
- **Modelo**: `qwen/qwen3-coder:free`
- **API Key**: Já configurada
- **Endpoint**: `https://openrouter.ai/api/v1/chat/completions`

Para usar sua própria chave:
1. Acesse [OpenRouter](https://openrouter.ai/)
2. Crie uma conta
3. Gere uma chave de API
4. Edite `js/openrouter-api.js` e substitua a chave

### 2. Configuração do Firebase (Opcional)

Para persistência de dados na nuvem, configure o Firebase:

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Ative o Firestore Database
3. Edite o arquivo `js/firebase-config.js`:

```javascript
const firebaseConfig = {
    apiKey: "sua-api-key",
    authDomain: "seu-projeto.firebaseapp.com",
    projectId: "seu-projeto-id",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "123456789",
    appId: "seu-app-id"
};
```

**Nota**: Se não configurar o Firebase, o sistema usará localStorage automaticamente.

### 3. Executar o Projeto

```bash
# Navegue até o diretório do projeto
cd evopropostas

# Inicie um servidor local
python3 -m http.server 8000

# Ou use qualquer outro servidor local de sua preferência
```

Acesse: `http://localhost:8000`

## 📁 Estrutura do Projeto

```
evopropostas/
├── index.html              # Página principal
├── dashboard.html           # Dashboard de propostas
├── js/
│   ├── analytics.js         # Sistema de analytics
│   ├── dashboard.js         # Lógica do dashboard
│   ├── firebase-config.js   # Configuração Firebase
│   ├── ifpug-calculator.js  # Calculadora IFPUG
│   ├── openrouter-api.js    # Integração com IA
│   ├── pdf-generator.js     # Gerador de PDF
│   ├── proposal-manager.js  # Gerenciador de propostas
│   └── validation.js        # Sistema de validação
└── README.md
```

## 🎯 Como Usar

1. **Descreva o Projeto**: Insira uma descrição detalhada do escopo
2. **Validação Automática**: O sistema valida e pontua a qualidade do escopo
3. **Análise IA**: A IA analisa e estrutura o projeto automaticamente
4. **Cálculo IFPUG**: Pontos de função são calculados automaticamente
5. **Gerar PDF**: Baixe a proposta profissional em PDF
6. **Salvar Proposta**: Salve para consulta posterior no dashboard

## 🔧 Personalização

### Modificar Cálculo IFPUG

Edite `js/ifpug-calculator.js` para ajustar:
- Pontos base por complexidade
- Fatores de ajuste VAF
- Valores por hora
- Métodos de pagamento

### Customizar Template PDF

Modifique `js/pdf-generator.js` para:
- Alterar layout e cores
- Adicionar logo da empresa
- Modificar seções da proposta

### Ajustar Validação

Configure `js/validation.js` para:
- Palavras-chave obrigatórias
- Critérios de qualidade
- Sugestões de melhoria

## 📊 Analytics

O sistema coleta métricas como:
- Propostas geradas
- Downloads de PDF
- Tempo médio de geração
- Erros e performance

Dados são armazenados localmente e podem ser exportados.

## 🔒 Segurança

- Chaves de API não são expostas no frontend
- Dados sensíveis não são logados
- Validação de entrada em todas as funções
- Tratamento seguro de erros

## 🐛 Solução de Problemas

### Erro de CORS
Se encontrar erros de CORS, use um servidor local adequado (não abra o HTML diretamente).

### API OpenRouter não responde
- Verifique se a chave está correta
- Confirme se há créditos na conta
- O sistema tem fallback para dados mockados

### Firebase não conecta
- Verifique as credenciais
- O sistema funciona com localStorage como fallback

## 📝 Licença

Este projeto é de uso interno da EvoSoftwares.

## 🤝 Suporte

Para suporte técnico, entre em contato com a equipe de desenvolvimento.