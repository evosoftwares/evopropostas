// OpenRouter API Integration
class OpenRouterAPI {
    constructor() {
        this.apiKey = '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';
        this.baseUrl = 'https://openrouter.ai/api/v1/chat/completions';
        this.model = 'qwen/qwen3-coder:free';
    }

    async generateProjectAnalysis(projectScope) {
        console.log('🚀 Iniciando análise do projeto com IA...');
        console.log('📝 Escopo recebido:', projectScope);
        console.log('🔑 API Key configurada:', this.apiKey ? 'SIM' : 'NÃO');
        console.log('🌐 URL da API:', this.baseUrl);
        console.log('🤖 Modelo:', this.model);

        const systemPrompt = `You are a software analysis expert. Analyze project requirements and generate structured information for software development proposals.

Please provide your analysis in the following text format:

PROJECT_TITLE: [Name of the project]
CATEGORY: [Type of project - web, mobile, desktop, etc.]
COMPLEXITY: [low, medium, or high]

ROLES:
- [Role Name]: [Description of the role and responsibilities]
- [Role Name]: [Description of the role and responsibilities]

FLOWS:
- [Flow Name]: [Step 1] -> [Step 2] -> [Step 3] -> [Step 4]
- [Flow Name]: [Step 1] -> [Step 2] -> [Step 3]

Guidelines:
- Identify 2-4 main user roles with clear descriptions
- Create 2-5 primary system flows with 3-6 steps each
- Use clear, professional language
- Focus on the most important user interactions`;

        const userPrompt = `Analyze this software project scope and provide structured analysis:

        "${projectScope}"

        Please follow the exact text format specified above.`;

        try {
            console.log('📡 Fazendo chamada para OpenRouter API...');
            
            const requestBody = {
                model: this.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.7,
                max_tokens: 4000
            };
            
            console.log('📦 Corpo da requisição:', requestBody);

            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'Gerador de Propostas'
                },
                body: JSON.stringify(requestBody)
            });

            console.log('📊 Status da resposta:', response.status);
            console.log('📋 Headers da resposta:', Object.fromEntries(response.headers.entries()));

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Erro na resposta da API:', errorText);
                throw new Error(`OpenRouter API error: ${response.status} - ${response.statusText} - ${errorText}`);
            }

            const data = await response.json();
            console.log('📥 Resposta completa da API:', data);
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                console.error('❌ Estrutura de resposta inválida:', data);
                throw new Error('Estrutura de resposta inválida da API');
            }
            
            const content = data.choices[0].message.content;
            console.log('📝 Resposta da IA:', content);

            // Processar resposta em texto estruturado
            const structuredData = this.parseTextResponse(content);
            
            if (!structuredData) {
                throw new Error('Não foi possível processar a resposta da IA');
            }

            console.log('📊 Dados estruturados:', structuredData);

            return structuredData;
        } catch (error) {
            console.error('❌ ERRO COMPLETO ao chamar OpenRouter:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            
            // Fallback para dados mock em caso de erro
            console.warn('⚠️ Usando dados mock devido ao erro na API');
            
            // Dados de exemplo baseados no escopo
            const mockData = {
                projectTitle: `Dados Mockados - ${projectScope.substring(0, 30)}...`,
                category: 'web',
                complexity: 'medium',
                estimatedDuration: 45,
                suggestedTech: ['React', 'Node.js', 'PostgreSQL'],
                roles: [
                    {
                        id: 'role_1',
                        title: 'Administrador',
                        description: 'Usuário com acesso total ao sistema para gerenciar configurações e usuários',
                        permissions: ['read', 'write'],
                        complexity: 'medium'
                    },
                    {
                        id: 'role_2',
                        title: 'Usuário Final',
                        description: 'Usuário padrão que utiliza as funcionalidades principais do sistema',
                        permissions: ['read', 'write'],
                        complexity: 'medium'
                    }
                ],
                flows: [
                    {
                        id: 'flow_1',
                        title: 'Fluxo de Autenticação',
                        actor: 'role_1',
                        type: 'primary',
                        steps: [
                            { order: 1, action: 'Acessar sistema', screen: 'screen_1', complexity: 'medium' },
                            { order: 2, action: 'Inserir credenciais', screen: 'screen_2', complexity: 'medium' },
                            { order: 3, action: 'Validar acesso', screen: 'screen_3', complexity: 'medium' },
                            { order: 4, action: 'Acessar dashboard', screen: 'screen_4', complexity: 'medium' }
                        ]
                    },
                    {
                        id: 'flow_2',
                        title: 'Fluxo Principal',
                        actor: 'role_2',
                        type: 'secondary',
                        steps: [
                            { order: 1, action: 'Navegar no sistema', screen: 'screen_1', complexity: 'medium' },
                            { order: 2, action: 'Executar operação', screen: 'screen_2', complexity: 'medium' },
                            { order: 3, action: 'Confirmar resultado', screen: 'screen_3', complexity: 'medium' }
                        ]
                    }
                ],
                entities: [
                    { name: 'User', attributes: 5, relationships: 2, complexity: 'medium' },
                    { name: 'Project', attributes: 8, relationships: 3, complexity: 'high' }
                ],
                integrations: [
                    { name: 'Authentication', type: 'api', complexity: 'medium', provider: 'OAuth' }
                ]
            };
            
            return mockData;
        }
    }

    // Função para processar resposta em texto estruturado
    parseTextResponse(text) {
        try {
            console.log('🔍 Processando resposta em texto:', text);

            // Extrair título do projeto
            const titleMatch = text.match(/PROJECT_TITLE:\s*(.+)/i);
            const projectTitle = titleMatch ? titleMatch[1].trim() : 'Projeto Analisado';

            // Extrair categoria
            const categoryMatch = text.match(/CATEGORY:\s*(.+)/i);
            const category = categoryMatch ? categoryMatch[1].trim() : 'web';

            // Extrair complexidade
            const complexityMatch = text.match(/COMPLEXITY:\s*(low|medium|high)/i);
            const complexity = complexityMatch ? complexityMatch[1].toLowerCase() : 'medium';

            // Extrair roles
            const rolesSection = text.match(/ROLES:\s*([\s\S]*?)(?=FLOWS:|$)/i);
            const roles = [];
            if (rolesSection) {
                const roleLines = rolesSection[1].match(/- (.+?):\s*(.+)/g);
                if (roleLines) {
                    roleLines.forEach((line, index) => {
                        const roleMatch = line.match(/- (.+?):\s*(.+)/);
                        if (roleMatch) {
                            roles.push({
                                id: `role_${index + 1}`,
                                title: roleMatch[1].trim(),
                                description: roleMatch[2].trim(),
                                permissions: ['read', 'write'],
                                complexity: 'medium'
                            });
                        }
                    });
                }
            }

            // Extrair flows
            const flowsSection = text.match(/FLOWS:\s*([\s\S]*?)$/i);
            const flows = [];
            if (flowsSection) {
                const flowLines = flowsSection[1].match(/- (.+?):\s*(.+)/g);
                if (flowLines) {
                    flowLines.forEach((line, index) => {
                        const flowMatch = line.match(/- (.+?):\s*(.+)/);
                        if (flowMatch) {
                            const flowTitle = flowMatch[1].trim();
                            const stepsText = flowMatch[2].trim();
                            const stepsList = stepsText.split('->').map(step => step.trim());
                            
                            const steps = stepsList.map((step, stepIndex) => ({
                                order: stepIndex + 1,
                                action: step,
                                screen: `screen_${stepIndex + 1}`,
                                complexity: 'medium'
                            }));

                            flows.push({
                                id: `flow_${index + 1}`,
                                title: flowTitle,
                                actor: roles.length > 0 ? roles[0].id : 'user',
                                type: index === 0 ? 'primary' : 'secondary',
                                steps: steps
                            });
                        }
                    });
                }
            }

            // Gerar entidades básicas baseadas nos flows
            const entities = [
                {
                    name: 'User',
                    attributes: 5,
                    relationships: 2,
                    complexity: 'medium'
                },
                {
                    name: 'Project',
                    attributes: 8,
                    relationships: 3,
                    complexity: 'high'
                }
            ];

            // Gerar integrações básicas
            const integrations = [
                {
                    name: 'Authentication',
                    type: 'api',
                    complexity: 'medium',
                    provider: 'OAuth'
                }
            ];

            const result = {
                projectTitle,
                category,
                complexity,
                estimatedDuration: complexity === 'low' ? 30 : complexity === 'medium' ? 60 : 90,
                suggestedTech: ['React', 'Node.js', 'PostgreSQL'],
                roles,
                flows,
                entities,
                integrations
            };

            console.log('✅ Texto processado com sucesso:', result);
            return result;

        } catch (error) {
            console.error('❌ Erro ao processar texto:', error);
            return null;
        }
    }

    /**
     * Transforma dados complexos da API para formato simples esperado pela UI
     */
    transformDataForUI(complexData) {
        console.log('🔄 Transformando dados da API para UI:', complexData);
        
        // Verificar estrutura dos dados recebidos
        console.log('📊 Estrutura dos dados:', {
            hasRoles: !!complexData.roles,
            hasFlows: !!complexData.flows,
            rolesCount: complexData.roles?.length || 0,
            flowsCount: complexData.flows?.length || 0
        });
        
        const transformedData = {
            // Manter dados originais para cálculos IFPUG
            originalData: complexData,
            
            // Transformar roles para formato simples
            roles: complexData.roles?.map(role => {
                console.log('🎭 Processando role:', role);
                return {
                    title: role.title,
                    description: role.description
                };
            }) || [],
            
            // Transformar flows para formato simples
            flows: complexData.flows?.map(flow => {
                console.log('🔄 Processando flow:', flow);
                return {
                    title: flow.title,
                    steps: flow.steps?.map(step => 
                        typeof step === 'string' ? step : step.action || step.description || `Passo ${step.order}`
                    ) || []
                };
            }) || [],
            
            // Manter outros dados para uso posterior
            entities: complexData.entities || [],
            integrations: complexData.integrations || [],
            projectTitle: complexData.projectTitle || 'Projeto Analisado',
            category: complexData.category || 'sistema',
            complexity: complexData.complexity || 'medium'
        };
        
        console.log('✅ Dados transformados para UI:', transformedData);
        return transformedData;
    }

    /**
     * Dados mock simples para fallback
     */
    getSimpleMockData() {
        return {
            "roles": [
                { 
                    "title": "Administrador", 
                    "description": "Gerencia todo o sistema, cadastra novos produtos e visualiza relatórios de vendas." 
                }, 
                { 
                    "title": "Cliente", 
                    "description": "Navega pelo e-commerce, realiza compras e acompanha o status de seus pedidos." 
                }
            ],
            "flows": [
                { 
                    "title": "Fluxo de Compra (Happy Path)", 
                    "steps": [
                        "Cliente acessa o site e faz login.", 
                        "Adiciona um produto ao carrinho.", 
                        "Procede para o checkout e finaliza o pagamento.", 
                        "Recebe a confirmação do pedido."
                    ] 
                }, 
                { 
                    "title": "Fluxo de Cadastro de Produto (Admin)", 
                    "steps": [
                        "Administrador acessa o painel.", 
                        "Navega para a seção de produtos e clica em 'Adicionar Novo'.", 
                        "Preenche os detalhes do produto (nome, preço, imagem).", 
                        "Salva o produto, que se torna visível na loja."
                    ] 
                }
            ]
        };
    }

    /**
     * Gera cálculo IFPUG usando IA baseado nos papéis e fluxos
     */
    async generateIFPUGCalculation(rolesAndFlows) {
        console.log('🧮 Iniciando cálculo IFPUG com IA...');
        console.log('📊 Dados de entrada:', rolesAndFlows);

        const systemPrompt = `You are an IFPUG (International Function Point Users Group) expert. Based on user roles and system flows, calculate detailed function points following IFPUG methodology.

Please provide your analysis in the following text format:

ALI_FUNCTIONS:
- [Entity Name]: [Complexity: low/medium/high] - [Description]
- [Entity Name]: [Complexity: low/medium/high] - [Description]

AIE_FUNCTIONS:
- [Integration Name]: [Complexity: low/medium/high] - [Description]
- [Integration Name]: [Complexity: low/medium/high] - [Description]

EE_FUNCTIONS:
- [Input Function]: [Complexity: low/medium/high] - [Description]
- [Input Function]: [Complexity: low/medium/high] - [Description]

SE_FUNCTIONS:
- [Output Function]: [Complexity: low/medium/high] - [Description]
- [Output Function]: [Complexity: low/medium/high] - [Description]

CE_FUNCTIONS:
- [Query Function]: [Complexity: low/medium/high] - [Description]
- [Query Function]: [Complexity: low/medium/high] - [Description]

COMPLEXITY_ASSESSMENT: [low/medium/high]
VAF_FACTORS: [List key factors that influence complexity]

Guidelines:
- ALI: Internal data entities maintained by the application
- AIE: External data referenced from other systems
- EE: Input functions that modify data (create, update, delete)
- SE: Output functions with calculations or reports
- CE: Query functions that retrieve data without modification
- Consider system complexity, integrations, and user interactions
- Provide realistic complexity assessments based on the flows`;

        const userPrompt = `Based on these user roles and system flows, calculate IFPUG function points:

ROLES:
${rolesAndFlows.roles?.map(role => `- ${role.title}: ${role.description}`).join('\n') || 'No roles provided'}

FLOWS:
${rolesAndFlows.flows?.map(flow => `- ${flow.title}: ${flow.steps?.join(' -> ') || 'No steps'}`).join('\n') || 'No flows provided'}

PROJECT CONTEXT:
- Title: ${rolesAndFlows.projectTitle || 'Software Project'}
- Category: ${rolesAndFlows.category || 'web application'}
- Estimated Complexity: ${rolesAndFlows.complexity || 'medium'}

Please analyze these requirements and provide detailed IFPUG function point calculation following the exact text format specified above.`;

        try {
            console.log('📡 Fazendo chamada para OpenRouter API para cálculo IFPUG...');
            
            const requestBody = {
                model: this.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.3, // Menor temperatura para cálculos mais precisos
                max_tokens: 4000
            };
            
            console.log('📦 Corpo da requisição IFPUG:', requestBody);

            const response = await fetch(this.baseUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'Gerador de Propostas - IFPUG'
                },
                body: JSON.stringify(requestBody)
            });

            console.log('📊 Status da resposta IFPUG:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Erro na resposta da API IFPUG:', errorText);
                throw new Error(`OpenRouter API error: ${response.status} - ${response.statusText}`);
            }

            const data = await response.json();
            console.log('📥 Resposta completa da API IFPUG:', data);
            
            if (!data.choices || !data.choices[0] || !data.choices[0].message) {
                console.error('❌ Estrutura de resposta inválida:', data);
                throw new Error('Estrutura de resposta inválida da API');
            }
            
            const content = data.choices[0].message.content;
            console.log('📝 Resposta da IA para IFPUG:', content);

            // Processar resposta em texto estruturado
            const ifpugData = this.parseIFPUGResponse(content);
            
            if (!ifpugData) {
                throw new Error('Não foi possível processar a resposta IFPUG da IA');
            }

            console.log('📊 Dados IFPUG estruturados:', ifpugData);
            return ifpugData;

        } catch (error) {
            console.error('❌ ERRO ao calcular IFPUG com IA:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            
            // Fallback para cálculo mock em caso de erro
            console.warn('⚠️ Usando cálculo IFPUG mock devido ao erro na API');
            throw error; // Re-throw para que o caller possa usar fallback
        }
    }

    /**
     * Processa resposta IFPUG em texto estruturado
     */
    parseIFPUGResponse(text) {
        try {
            console.log('🔍 Processando resposta IFPUG:', text);

            const functionPoints = {
                ali: { name: "Arquivos Lógicos Internos (ALI)", points: 0 },
                aie: { name: "Arquivos de Interface Externa (AIE)", points: 0 },
                ee: { name: "Entradas Externas (EE)", points: 0 },
                se: { name: "Saídas Externas (SE)", points: 0 },
                ce: { name: "Consultas Externas (CE)", points: 0 }
            };

            // Pontos por complexidade segundo IFPUG
            const complexityPoints = {
                low: { ali: 7, aie: 5, ee: 3, se: 4, ce: 3 },
                medium: { ali: 10, aie: 7, ee: 4, se: 5, ce: 4 },
                high: { ali: 15, aie: 10, ee: 6, se: 7, ce: 6 }
            };

            // Processar cada seção
            const sections = ['ALI_FUNCTIONS', 'AIE_FUNCTIONS', 'EE_FUNCTIONS', 'SE_FUNCTIONS', 'CE_FUNCTIONS'];
            const sectionMap = {
                'ALI_FUNCTIONS': 'ali',
                'AIE_FUNCTIONS': 'aie', 
                'EE_FUNCTIONS': 'ee',
                'SE_FUNCTIONS': 'se',
                'CE_FUNCTIONS': 'ce'
            };

            sections.forEach(section => {
                const regex = new RegExp(`${section}:\\s*([\\s\\S]*?)(?=${sections.join('|')}|COMPLEXITY_ASSESSMENT|VAF_FACTORS|$)`, 'i');
                const match = text.match(regex);
                
                if (match) {
                    const sectionContent = match[1];
                    const functionLines = sectionContent.match(/- (.+?):\s*\[Complexity:\s*(low|medium|high)\]/gi);
                    
                    if (functionLines) {
                        functionLines.forEach(line => {
                            const functionMatch = line.match(/- (.+?):\s*\[Complexity:\s*(low|medium|high)\]/i);
                            if (functionMatch) {
                                const complexity = functionMatch[2].toLowerCase();
                                const fpType = sectionMap[section];
                                const points = complexityPoints[complexity][fpType];
                                functionPoints[fpType].points += points;
                            }
                        });
                    }
                }
            });

            // Extrair complexidade geral
            const complexityMatch = text.match(/COMPLEXITY_ASSESSMENT:\s*(low|medium|high)/i);
            const overallComplexity = complexityMatch ? complexityMatch[1].toLowerCase() : 'medium';

            // Calcular totais
            const unadjustedFP = Object.values(functionPoints).reduce((sum, fp) => sum + fp.points, 0);
            
            // Calcular VAF baseado na complexidade
            const vafValue = this.calculateVAFFromComplexity(overallComplexity);
            const adjustedFP = Math.round(unadjustedFP * vafValue);

            // Calcular estimativa de custo
            const valuePerFP = 150.00;
            const totalValue = adjustedFP * valuePerFP;

            const result = {
                functionPoints,
                summary: {
                    unadjustedFP,
                    vaf: vafValue,
                    adjustedFP
                },
                cost: {
                    valuePerFP,
                    totalValue
                },
                aiGenerated: true,
                complexity: overallComplexity
            };

            console.log('✅ Resposta IFPUG processada com sucesso:', result);
            return result;

        } catch (error) {
            console.error('❌ Erro ao processar resposta IFPUG:', error);
            return null;
        }
    }

    /**
     * Calcula VAF baseado na complexidade
     */
    calculateVAFFromComplexity(complexity) {
        const vafMap = {
            low: 1.05,
            medium: 1.075,
            high: 1.10
        };
        return vafMap[complexity] || 1.075;
    }

    getMockData() {
        return {
            "projectTitle": "Sistema E-commerce Artesanal",
            "category": "e-commerce",
            "complexity": "medium",
            "estimatedScreens": 12,
            "suggestedTech": ["React", "Node.js", "PostgreSQL", "Stripe"],
            "roles": [
                {
                    "id": "admin",
                    "title": "Administrador",
                    "description": "Gerencia todo o sistema, cadastra produtos e visualiza relatórios de vendas",
                    "permissions": ["manage_products", "view_reports", "manage_users"],
                    "complexity": "high"
                },
                {
                    "id": "customer",
                    "title": "Cliente",
                    "description": "Navega pelo e-commerce, realiza compras e acompanha pedidos",
                    "permissions": ["view_products", "add_to_cart", "checkout"],
                    "complexity": "medium"
                }
            ],
            "flows": [
                {
                    "id": "purchase_flow",
                    "title": "Fluxo de Compra",
                    "actor": "customer",
                    "type": "primary",
                    "steps": [
                        {
                            "order": 1,
                            "action": "Acessar o site e fazer login",
                            "screen": "login_page",
                            "complexity": "low"
                        },
                        {
                            "order": 2,
                            "action": "Navegar e buscar produtos",
                            "screen": "product_listing",
                            "complexity": "medium"
                        },
                        {
                            "order": 3,
                            "action": "Adicionar produtos ao carrinho",
                            "screen": "product_detail",
                            "complexity": "medium"
                        },
                        {
                            "order": 4,
                            "action": "Finalizar compra e pagamento",
                            "screen": "checkout",
                            "complexity": "high"
                        }
                    ],
                    "alternativeFlows": ["Pagamento recusado", "Produto fora de estoque"]
                },
                {
                    "id": "product_management",
                    "title": "Gerenciamento de Produtos",
                    "actor": "admin",
                    "type": "primary",
                    "steps": [
                        {
                            "order": 1,
                            "action": "Acessar painel administrativo",
                            "screen": "admin_dashboard",
                            "complexity": "low"
                        },
                        {
                            "order": 2,
                            "action": "Criar/Editar produto",
                            "screen": "product_form",
                            "complexity": "high"
                        },
                        {
                            "order": 3,
                            "action": "Publicar produto",
                            "screen": "product_management",
                            "complexity": "medium"
                        }
                    ],
                    "alternativeFlows": ["Validação de dados", "Upload de imagens"]
                }
            ],
            "entities": [
                {
                    "name": "User",
                    "attributes": 8,
                    "relationships": 3,
                    "complexity": "medium"
                },
                {
                    "name": "Product",
                    "attributes": 12,
                    "relationships": 4,
                    "complexity": "high"
                },
                {
                    "name": "Order",
                    "attributes": 10,
                    "relationships": 5,
                    "complexity": "high"
                },
                {
                    "name": "Category",
                    "attributes": 4,
                    "relationships": 1,
                    "complexity": "low"
                }
            ],
            "integrations": [
                {
                    "name": "Gateway de Pagamento",
                    "type": "payment",
                    "complexity": "high",
                    "provider": "Stripe"
                },
                {
                    "name": "Serviço de Email",
                    "type": "notification",
                    "complexity": "medium",
                    "provider": "SendGrid"
                }
            ]
        };
    }
}

export { OpenRouterAPI };