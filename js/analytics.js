/**
 * Sistema de Analytics para o Gerador de Proposta Automática
 * Coleta métricas de uso, performance e conversão
 */

class Analytics {
    constructor(proposalManager) {
        this.proposalManager = proposalManager;
        this.sessionId = this.generateSessionId();
        this.startTime = Date.now();
        this.events = [];
        this.metrics = {
            pageViews: 0,
            proposalsGenerated: 0,
            proposalsSaved: 0,
            pdfDownloads: 0,
            averageGenerationTime: 0,
            conversionRate: 0
        };
    }

    /**
     * Gera um ID único para a sessão
     */
    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Registra um evento
     */
    trackEvent(eventName, properties = {}) {
        const event = {
            id: this.generateEventId(),
            sessionId: this.sessionId,
            eventName,
            properties,
            timestamp: Date.now(),
            url: window.location.href,
            userAgent: navigator.userAgent
        };

        this.events.push(event);
        console.log('Analytics Event:', event);

        // Salvar no localStorage para persistência
        this.saveToLocalStorage();

        // Atualizar métricas em tempo real
        this.updateMetrics(eventName, properties);
    }

    /**
     * Gera ID único para evento
     */
    generateEventId() {
        return 'event_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    /**
     * Atualiza métricas baseado no evento
     */
    updateMetrics(eventName, properties) {
        switch (eventName) {
            case 'page_view':
                this.metrics.pageViews++;
                break;
            case 'proposal_generated':
                this.metrics.proposalsGenerated++;
                if (properties.generationTime) {
                    this.updateAverageGenerationTime(properties.generationTime);
                }
                break;
            case 'proposal_saved':
                this.metrics.proposalsSaved++;
                break;
            case 'pdf_downloaded':
                this.metrics.pdfDownloads++;
                break;
        }

        // Calcular taxa de conversão
        if (this.metrics.proposalsGenerated > 0) {
            this.metrics.conversionRate = (this.metrics.proposalsSaved / this.metrics.proposalsGenerated) * 100;
        }
    }

    /**
     * Atualiza tempo médio de geração
     */
    updateAverageGenerationTime(newTime) {
        const currentAvg = this.metrics.averageGenerationTime;
        const count = this.metrics.proposalsGenerated;
        
        if (count === 1) {
            this.metrics.averageGenerationTime = newTime;
        } else {
            this.metrics.averageGenerationTime = ((currentAvg * (count - 1)) + newTime) / count;
        }
    }

    /**
     * Salva eventos no localStorage
     */
    saveToLocalStorage() {
        try {
            const data = {
                sessionId: this.sessionId,
                events: this.events,
                metrics: this.metrics,
                lastUpdated: Date.now()
            };
            localStorage.setItem('analytics_data', JSON.stringify(data));
        } catch (error) {
            console.error('Erro ao salvar analytics no localStorage:', error);
        }
    }

    /**
     * Carrega dados do localStorage
     */
    loadFromLocalStorage() {
        try {
            const data = localStorage.getItem('analytics_data');
            if (data) {
                const parsed = JSON.parse(data);
                
                // Se for uma nova sessão, manter apenas métricas acumuladas
                if (parsed.sessionId !== this.sessionId) {
                    this.metrics = { ...parsed.metrics };
                    this.events = []; // Limpar eventos da sessão anterior
                } else {
                    this.events = parsed.events || [];
                    this.metrics = parsed.metrics || this.metrics;
                }
            }
        } catch (error) {
            console.error('Erro ao carregar analytics do localStorage:', error);
        }
    }

    /**
     * Rastreia visualização de página
     */
    trackPageView(pageName = null) {
        this.trackEvent('page_view', {
            pageName: pageName || document.title,
            path: window.location.pathname,
            referrer: document.referrer
        });
    }

    /**
     * Rastreia início de geração de proposta
     */
    trackProposalGenerationStart(scope) {
        this.trackEvent('proposal_generation_start', {
            scopeLength: scope.length,
            scopeWordCount: scope.split(' ').length
        });
    }

    /**
     * Rastreia conclusão de geração de proposta
     */
    trackProposalGenerated(data, generationTime, aiModel = 'qwen/qwen3-coder:free') {
        this.trackEvent('proposal_generated', {
            generationTime,
            aiModel,
            ifpugPoints: data.ifpug?.adjustedFP,
            estimatedValue: data.pricing?.total,
            projectCategory: data.project?.category,
            rolesCount: data.analysis?.roles?.length,
            flowsCount: data.analysis?.flows?.length
        });
        
        // Rastrear uso por modelo de IA
        const modelKey = `aiModel_${aiModel.replace(/[^a-zA-Z0-9]/g, '_')}`;
        if (!this.metrics[modelKey]) {
            this.metrics[modelKey] = 0;
        }
        this.metrics[modelKey]++;
    }

    /**
     * Rastreia salvamento de proposta
     */
    trackProposalSaved(proposalId) {
        this.trackEvent('proposal_saved', {
            proposalId
        });
    }

    /**
     * Rastreia download de PDF
     */
    trackPdfDownload(proposalId) {
        this.trackEvent('pdf_downloaded', {
            proposalId
        });
    }

    /**
     * Rastreia erros
     */
    trackError(errorType, errorMessage, context = {}) {
        this.trackEvent('error', {
            errorType,
            errorMessage,
            context,
            stack: new Error().stack
        });
    }

    /**
     * Rastreia tempo gasto em uma etapa
     */
    trackStepTime(stepNumber, timeSpent) {
        this.trackEvent('step_time', {
            stepNumber,
            timeSpent
        });
    }

    /**
     * Rastreia validação de escopo
     */
    trackScopeValidation(validationResult) {
        this.trackEvent('scope_validation', {
            isValid: validationResult.isValid,
            score: validationResult.score,
            issues: validationResult.issues?.length || 0
        });
    }

    /**
     * Obtém relatório de analytics
     */
    getAnalyticsReport() {
        const sessionDuration = Date.now() - this.startTime;
        
        return {
            session: {
                id: this.sessionId,
                duration: sessionDuration,
                startTime: this.startTime,
                eventsCount: this.events.length
            },
            metrics: { ...this.metrics },
            events: [...this.events],
            performance: this.getPerformanceMetrics(),
            userBehavior: this.getUserBehaviorMetrics()
        };
    }

    /**
     * Obtém métricas de performance
     */
    getPerformanceMetrics() {
        const generationEvents = this.events.filter(e => e.eventName === 'proposal_generated');
        const errorEvents = this.events.filter(e => e.eventName === 'error');
        
        return {
            averageGenerationTime: this.metrics.averageGenerationTime,
            errorRate: this.events.length > 0 ? (errorEvents.length / this.events.length) * 100 : 0,
            successRate: generationEvents.length > 0 ? 
                ((generationEvents.length - errorEvents.length) / generationEvents.length) * 100 : 0
        };
    }

    /**
     * Obtém métricas de comportamento do usuário
     */
    getUserBehaviorMetrics() {
        const stepEvents = this.events.filter(e => e.eventName === 'step_time');
        const validationEvents = this.events.filter(e => e.eventName === 'scope_validation');
        
        const avgStepTime = stepEvents.length > 0 ? 
            stepEvents.reduce((sum, e) => sum + e.properties.timeSpent, 0) / stepEvents.length : 0;
        
        const validationAttempts = validationEvents.length;
        const successfulValidations = validationEvents.filter(e => e.properties.isValid).length;
        
        return {
            averageStepTime: avgStepTime,
            validationAttempts,
            validationSuccessRate: validationAttempts > 0 ? 
                (successfulValidations / validationAttempts) * 100 : 0,
            bounceRate: this.metrics.pageViews > 0 && this.metrics.proposalsGenerated === 0 ? 100 : 0
        };
    }

    /**
     * Exporta dados para análise externa
     */
    exportData() {
        const report = this.getAnalyticsReport();
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics_${this.sessionId}_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /**
     * Limpa dados antigos (manter apenas últimos 30 dias)
     */
    cleanOldData() {
        const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
        this.events = this.events.filter(event => event.timestamp > thirtyDaysAgo);
        this.saveToLocalStorage();
    }

    /**
     * Obtém insights automáticos
     */
    getInsights() {
        const insights = [];
        
        // Insight sobre taxa de conversão
        if (this.metrics.conversionRate < 50 && this.metrics.proposalsGenerated > 5) {
            insights.push({
                type: 'warning',
                title: 'Taxa de Conversão Baixa',
                message: `Apenas ${this.metrics.conversionRate.toFixed(1)}% das propostas geradas são salvas. Considere melhorar a UX.`,
                priority: 'high'
            });
        }

        // Insight sobre tempo de geração
        if (this.metrics.averageGenerationTime > 10000) { // 10 segundos
            insights.push({
                type: 'warning',
                title: 'Tempo de Geração Alto',
                message: `Tempo médio de geração: ${(this.metrics.averageGenerationTime / 1000).toFixed(1)}s. Considere otimizações.`,
                priority: 'medium'
            });
        }

        // Insight sobre erros
        const errorRate = this.getPerformanceMetrics().errorRate;
        if (errorRate > 10) {
            insights.push({
                type: 'error',
                title: 'Taxa de Erro Alta',
                message: `${errorRate.toFixed(1)}% dos eventos resultaram em erro. Verifique a estabilidade do sistema.`,
                priority: 'high'
            });
        }

        // Insight positivo sobre uso
        if (this.metrics.proposalsGenerated > 10 && this.metrics.conversionRate > 70) {
            insights.push({
                type: 'success',
                title: 'Excelente Engajamento',
                message: `Alta taxa de conversão (${this.metrics.conversionRate.toFixed(1)}%) com ${this.metrics.proposalsGenerated} propostas geradas.`,
                priority: 'low'
            });
        }

        return insights;
    }

    /**
     * Inicializa o sistema de analytics
     */
    init() {
        this.loadFromLocalStorage();
        this.trackPageView();
        
        // Limpar dados antigos periodicamente
        this.cleanOldData();
        
        // Configurar limpeza automática a cada hora
        setInterval(() => {
            this.cleanOldData();
        }, 60 * 60 * 1000);

        console.log('Analytics inicializado:', this.sessionId);
    }
}

// Exportar para uso global
window.Analytics = Analytics;