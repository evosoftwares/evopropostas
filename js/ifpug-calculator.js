// IFPUG Calculator - Metodologia Internacional de Pontos de Função
class IFPUGCalculator {
    constructor() {
        // Pontos base por complexidade segundo IFPUG
        this.COMPLEXITY_POINTS = {
            low: { ali: 7, aie: 5, ee: 3, se: 4, ce: 3 },
            medium: { ali: 10, aie: 7, ee: 4, se: 5, ce: 4 },
            high: { ali: 15, aie: 10, ee: 6, se: 7, ce: 6 }
        };

        // Fatores de ajuste VAF (Value Adjustment Factor)
        this.VAF_FACTORS = {
            dataComm: 3,           // Comunicação de dados
            distributedData: 2,    // Processamento distribuído
            performance: 3,        // Performance
            heavilyUsed: 3,        // Configuração altamente utilizada
            transactionRate: 3,    // Taxa de transação
            onlineDataEntry: 4,    // Entrada de dados online
            endUserEfficiency: 4,  // Eficiência do usuário final
            onlineUpdate: 3,       // Atualização online
            complexProcessing: 3,  // Processamento complexo
            reusability: 3,        // Reusabilidade
            installationEase: 2,   // Facilidade de instalação
            operationalEase: 3,    // Facilidade operacional
            multipleSites: 2,      // Múltiplos locais
            changeability: 3       // Facilidade de mudança
        };
    }

    calculateDetailedIFPUG(analysisData) {
        console.log('🧮 Iniciando cálculo IFPUG com dados reais:', analysisData);
        
        const { roles, flows, entities, integrations, complexity } = analysisData;
        
        const ifpugData = {
            ali: { 
                name: "Arquivos Lógicos Internos",
                description: "Dados mantidos pela aplicação",
                items: [],
                totalPoints: 0
            },
            aie: {
                name: "Arquivos de Interface Externa", 
                description: "Dados referenciados de sistemas externos",
                items: [],
                totalPoints: 0
            },
            ee: {
                name: "Entradas Externas",
                description: "Funcionalidades que alteram dados",
                items: [],
                totalPoints: 0
            },
            se: {
                name: "Saídas Externas",
                description: "Relatórios e processamentos com saída",
                items: [],
                totalPoints: 0
            },
            ce: {
                name: "Consultas Externas",
                description: "Telas de consulta sem alteração",
                items: [],
                totalPoints: 0
            }
        };
        
        // ALI - Baseado nas entidades de dados (se existirem) ou criar baseado nos roles
        if (entities && entities.length > 0) {
            console.log('📊 Processando entities existentes:', entities);
            entities.forEach(entity => {
                const entityComplexity = entity.complexity || 'medium';
                const points = this.COMPLEXITY_POINTS[entityComplexity].ali;
                ifpugData.ali.items.push({
                    name: entity.name,
                    complexity: entityComplexity,
                    points: points,
                    description: `${entity.attributes || 5} atributos, ${entity.relationships || 2} relacionamentos`
                });
                ifpugData.ali.totalPoints += points;
            });
        } else if (roles && roles.length > 0) {
            console.log('🎭 Criando entities baseado nos roles:', roles);
            // Criar entidades baseadas nos roles
            roles.forEach(role => {
                const points = this.COMPLEXITY_POINTS['medium'].ali;
                ifpugData.ali.items.push({
                    name: `Entidade ${role.title}`,
                    complexity: 'medium',
                    points: points,
                    description: `Dados relacionados ao perfil ${role.title}`
                });
                ifpugData.ali.totalPoints += points;
            });
            
            // Adicionar entidades básicas do sistema
            const basicEntities = [
                { name: 'Sistema', complexity: 'medium' },
                { name: 'Configuração', complexity: 'low' }
            ];
            
            basicEntities.forEach(entity => {
                const points = this.COMPLEXITY_POINTS[entity.complexity].ali;
                ifpugData.ali.items.push({
                    name: entity.name,
                    complexity: entity.complexity,
                    points: points,
                    description: 'Entidade básica do sistema'
                });
                ifpugData.ali.totalPoints += points;
            });
        }
        
        // AIE - Baseado nas integrações externas (se existirem) ou criar padrão
        if (integrations && integrations.length > 0) {
            console.log('🔗 Processando integrations existentes:', integrations);
            integrations.forEach(integration => {
                const integrationComplexity = integration.complexity || 'medium';
                const points = this.COMPLEXITY_POINTS[integrationComplexity].aie;
                ifpugData.aie.items.push({
                    name: integration.name,
                    complexity: integrationComplexity,
                    points: points,
                    description: `Integração ${integration.type || 'externa'} com ${integration.provider || 'sistema externo'}`
                });
                ifpugData.aie.totalPoints += points;
            });
        } else {
            console.log('🔗 Criando integrações padrão');
            // Criar integrações básicas padrão
            const basicIntegrations = [
                { name: 'Sistema de Autenticação', complexity: 'medium' },
                { name: 'Base de Dados', complexity: 'low' }
            ];
            
            basicIntegrations.forEach(integration => {
                const points = this.COMPLEXITY_POINTS[integration.complexity].aie;
                ifpugData.aie.items.push({
                    name: integration.name,
                    complexity: integration.complexity,
                    points: points,
                    description: 'Integração básica do sistema'
                });
                ifpugData.aie.totalPoints += points;
            });
        }
        
        // EE, SE, CE - Baseado nos fluxos e ações
        if (flows && flows.length > 0) {
            console.log('🔄 Processando flows:', flows);
            flows.forEach(flow => {
                console.log(`📋 Processando flow: ${flow.title}`);
                
                if (flow.steps && Array.isArray(flow.steps)) {
                    flow.steps.forEach((step, index) => {
                        // Determinar ação - pode ser string ou objeto
                        let action, stepComplexity, screen;
                        
                        if (typeof step === 'string') {
                            action = step;
                            stepComplexity = 'medium';
                            screen = `tela_${index + 1}`;
                        } else if (typeof step === 'object') {
                            action = step.action || step.description || step.name || `Ação ${index + 1}`;
                            stepComplexity = step.complexity || 'medium';
                            screen = step.screen || `tela_${index + 1}`;
                        } else {
                            console.warn('⚠️ Step inválido:', step);
                            return;
                        }
                        
                        console.log(`🎯 Processando ação: "${action}" (${stepComplexity})`);
                        
                        const functionType = this.determineFunctionType(action);
                        const points = this.COMPLEXITY_POINTS[stepComplexity][functionType];
                        
                        ifpugData[functionType].items.push({
                            name: `${flow.title} - ${action}`,
                            complexity: stepComplexity,
                            points: points,
                            description: `Tela: ${screen}`
                        });
                        ifpugData[functionType].totalPoints += points;
                        
                        console.log(`✅ ${functionType.toUpperCase()}: +${points} pontos`);
                    });
                } else {
                    console.warn('⚠️ Flow sem steps válidos:', flow);
                }
            });
        } else {
            console.warn('⚠️ Nenhum flow encontrado');
        }

        // Adicionar funções básicas do sistema
        this.addBasicSystemFunctions(ifpugData, complexity || 'medium');
        
        // Calcular totais
        let unadjustedFP = 0;
        for (let key in ifpugData) {
            unadjustedFP += ifpugData[key].totalPoints;
        }
        
        console.log('📊 Pontos calculados:', {
            ali: ifpugData.ali.totalPoints,
            aie: ifpugData.aie.totalPoints,
            ee: ifpugData.ee.totalPoints,
            se: ifpugData.se.totalPoints,
            ce: ifpugData.ce.totalPoints,
            total: unadjustedFP
        });
        
        // Calcular VAF baseado na complexidade
        const vaf = this.calculateVAF(complexity || 'medium', analysisData);
        const adjustedFP = Math.round(unadjustedFP * vaf);
        
        console.log('✅ Cálculo IFPUG concluído:', {
            unadjustedFP,
            vaf,
            adjustedFP
        });
        
        return {
            functions: ifpugData,
            calculation: {
                unadjustedFP: unadjustedFP,
                vaf: {
                    value: vaf,
                    factors: this.VAF_FACTORS,
                    totalInfluence: this.calculateTotalInfluence(complexity || 'medium')
                },
                adjustedFP: adjustedFP
            }
        };
    }

    determineFunctionType(action) {
        const actionLower = action.toLowerCase();
        
        // Consultas Externas (CE) - visualização sem alteração
        if (actionLower.includes('visualizar') || 
            actionLower.includes('listar') ||
            actionLower.includes('consultar') ||
            actionLower.includes('buscar') ||
            actionLower.includes('navegar')) {
            return 'ce';
        }
        
        // Saídas Externas (SE) - relatórios e processamentos
        if (actionLower.includes('relatório') ||
            actionLower.includes('exportar') ||
            actionLower.includes('gerar') ||
            actionLower.includes('imprimir') ||
            actionLower.includes('enviar email') ||
            actionLower.includes('notificar')) {
            return 'se';
        }
        
        // Entradas Externas (EE) - alteração de dados (padrão)
        return 'ee';
    }

    addBasicSystemFunctions(ifpugData, complexity) {
        // Funções básicas que todo sistema possui
        const basicFunctions = [
            { type: 'ee', name: 'Login/Autenticação', complexity: 'low' },
            { type: 'ee', name: 'Logout', complexity: 'low' },
            { type: 'ee', name: 'Recuperar Senha', complexity: 'medium' },
            { type: 'ce', name: 'Dashboard Principal', complexity: 'medium' },
            { type: 'se', name: 'Log de Auditoria', complexity: 'low' }
        ];

        basicFunctions.forEach(func => {
            const points = this.COMPLEXITY_POINTS[func.complexity][func.type];
            ifpugData[func.type].items.push({
                name: func.name,
                complexity: func.complexity,
                points: points,
                description: 'Função básica do sistema'
            });
            ifpugData[func.type].totalPoints += points;
        });
    }

    calculateVAF(complexity, analysisData) {
        console.log('🔧 Calculando VAF com:', { complexity, analysisData });
        
        // Ajustar fatores baseado na complexidade e características
        let adjustedFactors = { ...this.VAF_FACTORS };
        
        // Ajustes baseados na complexidade
        if (complexity === 'high') {
            adjustedFactors.performance = 4;
            adjustedFactors.complexProcessing = 4;
            adjustedFactors.onlineDataEntry = 5;
        } else if (complexity === 'low') {
            adjustedFactors.performance = 2;
            adjustedFactors.complexProcessing = 2;
            adjustedFactors.heavilyUsed = 2;
        }

        // Ajustes baseados nas integrações (verificar se existem)
        const integrations = analysisData?.integrations || [];
        if (integrations.length > 2) {
            adjustedFactors.dataComm = 4;
            adjustedFactors.distributedData = 3;
        } else if (integrations.length > 0) {
            adjustedFactors.dataComm = 3;
        }
        
        // Ajustes baseados nos roles (múltiplos usuários)
        const roles = analysisData?.roles || [];
        if (roles.length > 3) {
            adjustedFactors.heavilyUsed = 4;
            adjustedFactors.onlineDataEntry = 4;
        } else if (roles.length > 1) {
            adjustedFactors.heavilyUsed = 3;
        }
        
        // Ajustes baseados nos flows (complexidade funcional)
        const flows = analysisData?.flows || [];
        if (flows.length > 5) {
            adjustedFactors.complexProcessing = 4;
            adjustedFactors.onlineUpdate = 4;
        } else if (flows.length > 2) {
            adjustedFactors.complexProcessing = 3;
        }

        // Calcular total de influência
        const totalInfluence = Object.values(adjustedFactors).reduce((sum, val) => sum + val, 0);
        
        console.log('📊 VAF calculado:', {
            adjustedFactors,
            totalInfluence,
            vaf: (totalInfluence * 0.01) + 0.65
        });
        
        // VAF = (TDI * 0.01) + 0.65, onde TDI é Total Degree of Influence
        return (totalInfluence * 0.01) + 0.65;
    }

    calculateTotalInfluence(complexity) {
        const baseInfluence = Object.values(this.VAF_FACTORS).reduce((sum, val) => sum + val, 0);
        
        // Ajustar baseado na complexidade
        const adjustments = {
            low: -3,
            medium: 0,
            high: +5
        };
        
        return baseInfluence + (adjustments[complexity] || 0);
    }

    calculateEstimation(adjustedFP) {
        // Estimativas baseadas em pontos de função
        const hoursPerFP = 8; // Média da indústria
        const totalHours = adjustedFP * hoursPerFP;
        const teamSize = 2; // Equipe padrão
        const dailyHours = 8;
        const workingDays = Math.ceil(totalHours / (teamSize * dailyHours));
        const calendarDays = Math.ceil(workingDays * 1.4); // Considerando fins de semana
        
        return {
            functionPoints: adjustedFP,
            hoursPerFP: hoursPerFP,
            totalHours: totalHours,
            teamSize: teamSize,
            dailyHours: dailyHours,
            workingDays: workingDays,
            calendarDays: calendarDays,
            weeksEstimate: Math.ceil(workingDays / 5),
            
            effort: {
                development: {
                    percentage: 0.65,
                    hours: Math.round(totalHours * 0.65)
                },
                testing: {
                    percentage: 0.20,
                    hours: Math.round(totalHours * 0.20)
                },
                projectManagement: {
                    percentage: 0.15,
                    hours: Math.round(totalHours * 0.15)
                }
            }
        };
    }

    calculatePricing(adjustedFP, paymentMethod = '50-50') {
        const valuePerFP = 150.00; // Valor base por ponto de função
        const baseValue = adjustedFP * valuePerFP;
        
        // Aplicar desconto baseado na forma de pagamento
        let discount = 0;
        if (paymentMethod === '100-10off') {
            discount = 0.10;
        }
        
        const totalValue = baseValue * (1 - discount);
        
        return {
            currency: 'BRL',
            valuePerFP: valuePerFP,
            baseValue: baseValue,
            discount: {
                type: paymentMethod === '100-10off' ? 'payment_upfront' : 'none',
                percentage: discount,
                value: baseValue * discount
            },
            totalValue: totalValue,
            paymentMethod: paymentMethod,
            paymentDetails: this.generatePaymentDetails(totalValue, paymentMethod)
        };
    }

    generatePaymentDetails(totalValue, paymentMethod) {
        switch (paymentMethod) {
            case '50-50':
                return [
                    {
                        number: 1,
                        description: '50% na aprovação da proposta',
                        value: totalValue / 2,
                        dueDate: 'upon_approval'
                    },
                    {
                        number: 2,
                        description: '50% na entrega do projeto',
                        value: totalValue / 2,
                        dueDate: 'upon_delivery'
                    }
                ];
            
            case '3x':
                const installmentValue = totalValue / 3;
                return [
                    {
                        number: 1,
                        description: '1ª parcela - Início do projeto',
                        value: installmentValue,
                        dueDate: 'project_start'
                    },
                    {
                        number: 2,
                        description: '2ª parcela - 30 dias',
                        value: installmentValue,
                        dueDate: '30_days'
                    },
                    {
                        number: 3,
                        description: '3ª parcela - Entrega',
                        value: installmentValue,
                        dueDate: 'upon_delivery'
                    }
                ];
            
            case '100-10off':
                return [
                    {
                        number: 1,
                        description: '100% à vista (10% desconto)',
                        value: totalValue,
                        dueDate: 'upon_approval'
                    }
                ];
            
            default:
                return [];
        }
    }
}

export { IFPUGCalculator };