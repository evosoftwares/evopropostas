// Validation System - Sistema de Validações
class ValidationSystem {
    constructor() {
        this.minScopeLength = 100;
        this.maxScopeLength = 2000;
        this.requiredKeywords = ['sistema', 'usuário', 'funcionalidade', 'dados'];
        this.suggestedKeywords = ['admin', 'cliente', 'relatório', 'cadastro', 'login'];
    }

    validateProjectScope(scope) {
        const validation = {
            isValid: true,
            errors: [],
            warnings: [],
            suggestions: [],
            score: 0
        };

        // Validação de comprimento
        if (!scope || scope.trim().length === 0) {
            validation.errors.push('O escopo do projeto é obrigatório');
            validation.isValid = false;
            return validation;
        }

        const trimmedScope = scope.trim();
        
        if (trimmedScope.length < this.minScopeLength) {
            validation.errors.push(`O escopo deve ter pelo menos ${this.minScopeLength} caracteres. Atual: ${trimmedScope.length}`);
            validation.isValid = false;
        }

        if (trimmedScope.length > this.maxScopeLength) {
            validation.warnings.push(`O escopo é muito longo (${trimmedScope.length} caracteres). Considere ser mais conciso.`);
        }

        // Validação de conteúdo
        const scopeLower = trimmedScope.toLowerCase();
        
        // Verificar palavras-chave obrigatórias
        const missingKeywords = this.requiredKeywords.filter(keyword => 
            !scopeLower.includes(keyword)
        );

        if (missingKeywords.length > 0) {
            validation.warnings.push(`Considere incluir informações sobre: ${missingKeywords.join(', ')}`);
        }

        // Verificar palavras-chave sugeridas
        const foundSuggestedKeywords = this.suggestedKeywords.filter(keyword => 
            scopeLower.includes(keyword)
        );

        // Calcular score de qualidade
        validation.score = this.calculateQualityScore(trimmedScope, foundSuggestedKeywords);

        // Gerar sugestões baseadas no score
        if (validation.score < 60) {
            validation.suggestions.push('Tente ser mais específico sobre os tipos de usuários do sistema');
            validation.suggestions.push('Descreva as principais funcionalidades que o sistema deve ter');
            validation.suggestions.push('Mencione se há integrações com sistemas externos');
        }

        if (validation.score < 40) {
            validation.warnings.push('O escopo parece muito vago. Adicione mais detalhes para uma análise precisa.');
        }

        // Verificações específicas
        this.checkSpecificPatterns(scopeLower, validation);

        return validation;
    }

    calculateQualityScore(scope, foundKeywords) {
        let score = 0;
        
        // Pontos por comprimento adequado
        if (scope.length >= this.minScopeLength && scope.length <= 500) {
            score += 20;
        } else if (scope.length > 500) {
            score += 15;
        }

        // Pontos por palavras-chave encontradas
        score += foundKeywords.length * 10;

        // Pontos por estrutura
        const sentences = scope.split(/[.!?]+/).filter(s => s.trim().length > 0);
        if (sentences.length >= 3) score += 15;
        if (sentences.length >= 5) score += 10;

        // Pontos por especificidade
        if (scope.includes('deve') || scope.includes('precisa') || scope.includes('tem que')) {
            score += 10;
        }

        // Pontos por menção de tecnologias
        const techKeywords = ['web', 'mobile', 'api', 'banco', 'dados', 'integração'];
        const foundTech = techKeywords.filter(tech => scope.toLowerCase().includes(tech));
        score += foundTech.length * 5;

        return Math.min(score, 100);
    }

    checkSpecificPatterns(scopeLower, validation) {
        // Verificar se menciona tipos de usuário
        const userTypes = ['admin', 'cliente', 'usuário', 'operador', 'gestor'];
        const hasUserTypes = userTypes.some(type => scopeLower.includes(type));
        
        if (!hasUserTypes) {
            validation.suggestions.push('Especifique os tipos de usuários que utilizarão o sistema');
        }

        // Verificar se menciona ações/verbos
        const actionVerbs = ['cadastrar', 'consultar', 'alterar', 'excluir', 'gerar', 'enviar'];
        const hasActions = actionVerbs.some(verb => scopeLower.includes(verb));
        
        if (!hasActions) {
            validation.suggestions.push('Descreva as principais ações que os usuários poderão realizar');
        }

        // Verificar se é muito genérico
        const genericPhrases = ['sistema simples', 'básico', 'padrão', 'normal'];
        const isGeneric = genericPhrases.some(phrase => scopeLower.includes(phrase));
        
        if (isGeneric) {
            validation.warnings.push('Evite termos genéricos. Seja mais específico sobre os requisitos');
        }

        // Verificar se menciona dados/entidades
        const dataKeywords = ['produto', 'cliente', 'pedido', 'usuário', 'categoria', 'relatório'];
        const hasDataMention = dataKeywords.some(keyword => scopeLower.includes(keyword));
        
        if (!hasDataMention) {
            validation.suggestions.push('Mencione os principais tipos de dados que o sistema gerenciará');
        }
    }

    validateStep2Data(analysisData) {
        const validation = {
            isValid: true,
            errors: [],
            warnings: []
        };

        // Validar roles
        if (!analysisData.roles || analysisData.roles.length === 0) {
            validation.errors.push('Nenhum papel de usuário foi identificado');
            validation.isValid = false;
        } else if (analysisData.roles.length < 2) {
            validation.warnings.push('Apenas um papel de usuário identificado. Considere revisar o escopo.');
        }

        // Validar flows
        if (!analysisData.flows || analysisData.flows.length === 0) {
            validation.errors.push('Nenhum fluxo de usuário foi identificado');
            validation.isValid = false;
        }

        // Validar entities
        if (!analysisData.entities || analysisData.entities.length === 0) {
            validation.warnings.push('Nenhuma entidade de dados identificada. Isso pode afetar a precisão da estimativa.');
        }

        return validation;
    }

    generateScopeImprovementSuggestions(scope) {
        const suggestions = [];
        const scopeLower = scope.toLowerCase();

        // Sugestões baseadas no tipo de projeto detectado
        if (scopeLower.includes('e-commerce') || scopeLower.includes('loja')) {
            suggestions.push('Considere mencionar: catálogo de produtos, carrinho de compras, pagamento, gestão de estoque');
        }

        if (scopeLower.includes('crm') || scopeLower.includes('cliente')) {
            suggestions.push('Considere mencionar: cadastro de clientes, histórico de interações, pipeline de vendas, relatórios');
        }

        if (scopeLower.includes('erp') || scopeLower.includes('gestão')) {
            suggestions.push('Considere mencionar: módulos específicos, integrações, relatórios gerenciais, controle de acesso');
        }

        if (scopeLower.includes('mobile') || scopeLower.includes('app')) {
            suggestions.push('Considere mencionar: plataformas (iOS/Android), funcionalidades offline, notificações push');
        }

        // Sugestões gerais se não há sugestões específicas
        if (suggestions.length === 0) {
            suggestions.push('Detalhe os principais módulos ou seções do sistema');
            suggestions.push('Especifique os tipos de relatórios necessários');
            suggestions.push('Mencione integrações com sistemas externos, se houver');
        }

        return suggestions;
    }

    showValidationFeedback(validation, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';

        // Mostrar score se disponível
        if (validation.score !== undefined) {
            const scoreEl = document.createElement('div');
            scoreEl.className = `text-sm font-medium mb-2 ${
                validation.score >= 70 ? 'text-green-600' : 
                validation.score >= 40 ? 'text-yellow-600' : 'text-red-600'
            }`;
            scoreEl.textContent = `Qualidade do escopo: ${validation.score}/100`;
            container.appendChild(scoreEl);
        }

        // Mostrar erros
        validation.errors.forEach(error => {
            const errorEl = document.createElement('div');
            errorEl.className = 'text-red-600 text-sm mb-1 flex items-center';
            errorEl.innerHTML = `<svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>${error}`;
            container.appendChild(errorEl);
        });

        // Mostrar avisos
        validation.warnings.forEach(warning => {
            const warningEl = document.createElement('div');
            warningEl.className = 'text-yellow-600 text-sm mb-1 flex items-center';
            warningEl.innerHTML = `<svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>${warning}`;
            container.appendChild(warningEl);
        });

        // Mostrar sugestões
        validation.suggestions.forEach(suggestion => {
            const suggestionEl = document.createElement('div');
            suggestionEl.className = 'text-blue-600 text-sm mb-1 flex items-center';
            suggestionEl.innerHTML = `<svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg>${suggestion}`;
            container.appendChild(suggestionEl);
        });
    }
}

export { ValidationSystem };