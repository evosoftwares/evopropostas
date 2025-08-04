// Proposal Manager - Gerenciador de Propostas
// ProposalManager será inicializado com a instância do Firebase

class ProposalManager {
    constructor(firebaseConfig = null) {
        this.firebaseConfig = firebaseConfig;
        this.db = null;
        this.collection = 'proposals';
        this.currentProposal = null;
        this.proposals = [];
    }

    init() {
        if (this.firebaseConfig && this.firebaseConfig.isInitialized()) {
            this.db = this.firebaseConfig.getDb();
            return true;
        }
        return false;
    }

    async initialize() {
        try {
            if (!this.init()) {
                console.warn('Firebase não inicializado, usando localStorage como fallback');
            }
            console.log('ProposalManager inicializado com sucesso');
        } catch (error) {
            console.error('Erro ao inicializar ProposalManager:', error);
        }
    }

    async saveProposal(proposalData) {
        try {
            // Validar dados obrigatórios
            this.validateProposalData(proposalData);

            // Preparar dados para salvamento
            const proposalToSave = {
                ...proposalData,
                metadata: {
                    id: proposalData.metadata?.id || this.generateProposalId(),
                    version: proposalData.metadata?.version || 1,
                    createdAt: proposalData.metadata?.createdAt || new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    status: proposalData.metadata?.status || 'draft',
                    tags: proposalData.metadata?.tags || [],
                    userId: proposalData.metadata?.userId || 'anonymous'
                }
            };

            if (this.db) {
                // Usar Firebase
                const docRef = await this.db.collection(this.collection).doc(proposalToSave.metadata.id).set(proposalToSave);
                console.log('Proposta salva com sucesso no Firebase:', proposalToSave.metadata.id);
            } else {
                // Usar localStorage como fallback
                const proposals = this.getLocalProposals();
                proposals[proposalToSave.metadata.id] = proposalToSave;
                localStorage.setItem('proposals', JSON.stringify(proposals));
                console.log('Proposta salva com sucesso no localStorage:', proposalToSave.metadata.id);
            }
            
            // Atualizar proposta atual
            this.currentProposal = proposalToSave;
            
            return {
                success: true,
                id: proposalToSave.metadata.id,
                proposal: proposalToSave
            };

        } catch (error) {
            console.error('Erro ao salvar proposta:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async loadProposal(proposalId) {
        try {
            const proposal = await this.firebase.getProposal(proposalId);
            
            if (proposal) {
                this.currentProposal = proposal;
                console.log('Proposta carregada com sucesso:', proposalId);
                return {
                    success: true,
                    proposal: proposal
                };
            } else {
                return {
                    success: false,
                    error: 'Proposta não encontrada'
                };
            }

        } catch (error) {
            console.error('Erro ao carregar proposta:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async listProposals(filters = {}) {
        try {
            const proposals = await this.firebase.listProposals(filters);
            this.proposals = proposals;
            
            console.log(`${proposals.length} propostas carregadas`);
            return {
                success: true,
                proposals: proposals,
                count: proposals.length
            };

        } catch (error) {
            console.error('Erro ao listar propostas:', error);
            return {
                success: false,
                error: error.message,
                proposals: []
            };
        }
    }

    async deleteProposal(proposalId) {
        try {
            await this.firebase.deleteProposal(proposalId);
            
            // Remover da lista local
            this.proposals = this.proposals.filter(p => p.metadata.id !== proposalId);
            
            // Limpar proposta atual se for a mesma
            if (this.currentProposal?.metadata?.id === proposalId) {
                this.currentProposal = null;
            }
            
            console.log('Proposta excluída com sucesso:', proposalId);
            return { success: true };

        } catch (error) {
            console.error('Erro ao excluir proposta:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async duplicateProposal(proposalId, newTitle = null) {
        try {
            const originalResult = await this.loadProposal(proposalId);
            
            if (!originalResult.success) {
                return originalResult;
            }

            const original = originalResult.proposal;
            
            // Criar cópia com novos metadados
            const duplicate = {
                ...original,
                project: {
                    ...original.project,
                    title: newTitle || `${original.project.title} (Cópia)`
                },
                metadata: {
                    id: this.generateProposalId(),
                    version: 1,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    status: 'draft',
                    tags: [...(original.metadata.tags || []), 'duplicated'],
                    userId: original.metadata.userId,
                    originalId: proposalId
                }
            };

            return await this.saveProposal(duplicate);

        } catch (error) {
            console.error('Erro ao duplicar proposta:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async updateProposalStatus(proposalId, newStatus) {
        try {
            const result = await this.loadProposal(proposalId);
            
            if (!result.success) {
                return result;
            }

            const proposal = result.proposal;
            proposal.metadata.status = newStatus;
            proposal.metadata.updatedAt = new Date().toISOString();

            return await this.saveProposal(proposal);

        } catch (error) {
            console.error('Erro ao atualizar status:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async addProposalTag(proposalId, tag) {
        try {
            const result = await this.loadProposal(proposalId);
            
            if (!result.success) {
                return result;
            }

            const proposal = result.proposal;
            if (!proposal.metadata.tags.includes(tag)) {
                proposal.metadata.tags.push(tag);
                proposal.metadata.updatedAt = new Date().toISOString();
                return await this.saveProposal(proposal);
            }

            return { success: true, proposal: proposal };

        } catch (error) {
            console.error('Erro ao adicionar tag:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async searchProposals(searchTerm) {
        try {
            const allProposals = await this.listProposals();
            
            if (!allProposals.success) {
                return allProposals;
            }

            const searchLower = searchTerm.toLowerCase();
            const filtered = allProposals.proposals.filter(proposal => {
                return (
                    proposal.project?.title?.toLowerCase().includes(searchLower) ||
                    proposal.project?.scope?.toLowerCase().includes(searchLower) ||
                    proposal.project?.category?.toLowerCase().includes(searchLower) ||
                    proposal.metadata?.tags?.some(tag => tag.toLowerCase().includes(searchLower))
                );
            });

            return {
                success: true,
                proposals: filtered,
                count: filtered.length
            };

        } catch (error) {
            console.error('Erro ao buscar propostas:', error);
            return {
                success: false,
                error: error.message,
                proposals: []
            };
        }
    }

    async getProposalStats() {
        try {
            const result = await this.listProposals();
            
            if (!result.success) {
                return result;
            }

            const proposals = result.proposals;
            const stats = {
                total: proposals.length,
                byStatus: {},
                byCategory: {},
                totalValue: 0,
                averageValue: 0,
                averageFunctionPoints: 0,
                recentCount: 0
            };

            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

            proposals.forEach(proposal => {
                // Status
                const status = proposal.metadata?.status || 'unknown';
                stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;

                // Categoria
                const category = proposal.project?.category || 'unknown';
                stats.byCategory[category] = (stats.byCategory[category] || 0) + 1;

                // Valores
                const value = proposal.pricing?.total || 0;
                stats.totalValue += value;

                // Pontos de função
                const fp = proposal.ifpug?.adjustedFP || 0;
                stats.averageFunctionPoints += fp;

                // Recentes
                const createdAt = new Date(proposal.metadata?.createdAt);
                if (createdAt > thirtyDaysAgo) {
                    stats.recentCount++;
                }
            });

            if (proposals.length > 0) {
                stats.averageValue = stats.totalValue / proposals.length;
                stats.averageFunctionPoints = stats.averageFunctionPoints / proposals.length;
            }

            return {
                success: true,
                stats: stats
            };

        } catch (error) {
            console.error('Erro ao calcular estatísticas:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Métodos de validação e utilitários
    validateProposalData(data) {
        const required = ['project', 'analysis', 'ifpug', 'estimate', 'pricing'];
        
        for (const field of required) {
            if (!data[field]) {
                throw new Error(`Campo obrigatório ausente: ${field}`);
            }
        }

        // Validações específicas
        if (!data.project.title || data.project.title.trim().length === 0) {
            throw new Error('Título do projeto é obrigatório');
        }

        if (!data.project.scope || data.project.scope.trim().length < 50) {
            throw new Error('Escopo do projeto deve ter pelo menos 50 caracteres');
        }

        if (!data.pricing.total || data.pricing.total <= 0) {
            throw new Error('Valor total deve ser maior que zero');
        }
    }

    generateProposalId() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `prop_${timestamp}_${random}`;
    }

    getLocalProposals() {
        try {
            const stored = localStorage.getItem('proposals');
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Erro ao ler propostas do localStorage:', error);
            return {};
        }
    }

    formatProposalForDisplay(proposal) {
        return {
            id: proposal.metadata?.id,
            title: proposal.project?.title,
            category: proposal.project?.category,
            status: proposal.metadata?.status,
            value: proposal.pricing?.total,
            functionPoints: proposal.ifpug?.adjustedFP,
            createdAt: proposal.metadata?.createdAt,
            updatedAt: proposal.metadata?.updatedAt,
            tags: proposal.metadata?.tags || []
        };
    }

    exportProposalData(proposal) {
        // Remover dados sensíveis para exportação
        const exportData = {
            ...proposal,
            metadata: {
                ...proposal.metadata,
                userId: undefined // Remover ID do usuário
            }
        };

        return JSON.stringify(exportData, null, 2);
    }

    async importProposalData(jsonData) {
        try {
            const proposalData = JSON.parse(jsonData);
            
            // Gerar novos metadados para importação
            proposalData.metadata = {
                ...proposalData.metadata,
                id: this.generateProposalId(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                status: 'imported'
            };

            return await this.saveProposal(proposalData);

        } catch (error) {
            console.error('Erro ao importar proposta:', error);
            return {
                success: false,
                error: 'Dados de importação inválidos: ' + error.message
            };
        }
    }

    // Getters
    getCurrentProposal() {
        return this.currentProposal;
    }

    getProposals() {
        return this.proposals;
    }

    isInitialized() {
        return this.firebase.isInitialized();
    }
}

export { ProposalManager };