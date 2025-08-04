/**
 * Dashboard para gerenciamento de propostas
 * Funcionalidades: listar, pesquisar, filtrar, editar e excluir propostas
 */

class Dashboard {
    constructor(proposalManager) {
        this.proposalManager = proposalManager;
        this.currentProposals = [];
        this.filters = {
            status: 'all',
            dateRange: 'all',
            search: ''
        };
        this.sortBy = 'createdAt';
        this.sortOrder = 'desc';
    }

    /**
     * Inicializa o dashboard
     */
    async init() {
        try {
            await this.loadProposals();
            this.setupEventListeners();
            this.renderDashboard();
        } catch (error) {
            console.error('Erro ao inicializar dashboard:', error);
        }
    }

    /**
     * Carrega todas as propostas
     */
    async loadProposals() {
        try {
            const result = await this.proposalManager.listProposals();
            if (result.success) {
                this.currentProposals = result.proposals;
            } else {
                console.error('Erro ao carregar propostas:', result.error);
                this.currentProposals = [];
            }
        } catch (error) {
            console.error('Erro ao carregar propostas:', error);
            this.currentProposals = [];
        }
    }

    /**
     * Configura os event listeners
     */
    setupEventListeners() {
        // Pesquisa
        const searchInput = document.getElementById('search-proposals');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filters.search = e.target.value;
                this.applyFilters();
            });
        }

        // Filtros
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filters.status = e.target.value;
                this.applyFilters();
            });
        }

        const dateFilter = document.getElementById('date-filter');
        if (dateFilter) {
            dateFilter.addEventListener('change', (e) => {
                this.filters.dateRange = e.target.value;
                this.applyFilters();
            });
        }

        // Ordenação
        const sortSelect = document.getElementById('sort-proposals');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                this.sortBy = sortBy;
                this.sortOrder = sortOrder;
                this.applyFilters();
            });
        }

        // Botão nova proposta
        const newProposalBtn = document.getElementById('new-proposal-btn');
        if (newProposalBtn) {
            newProposalBtn.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }
    }

    /**
     * Aplica filtros e ordenação
     */
    applyFilters() {
        let filtered = [...this.currentProposals];

        // Filtro por status
        if (this.filters.status !== 'all') {
            filtered = filtered.filter(proposal => 
                proposal.metadata?.status === this.filters.status
            );
        }

        // Filtro por data
        if (this.filters.dateRange !== 'all') {
            const now = new Date();
            const filterDate = new Date();
            
            switch (this.filters.dateRange) {
                case 'today':
                    filterDate.setHours(0, 0, 0, 0);
                    break;
                case 'week':
                    filterDate.setDate(now.getDate() - 7);
                    break;
                case 'month':
                    filterDate.setMonth(now.getMonth() - 1);
                    break;
                case 'quarter':
                    filterDate.setMonth(now.getMonth() - 3);
                    break;
            }

            filtered = filtered.filter(proposal => {
                const proposalDate = new Date(proposal.metadata?.createdAt);
                return proposalDate >= filterDate;
            });
        }

        // Filtro por pesquisa
        if (this.filters.search) {
            const searchTerm = this.filters.search.toLowerCase();
            filtered = filtered.filter(proposal => 
                proposal.project?.title?.toLowerCase().includes(searchTerm) ||
                proposal.project?.scope?.toLowerCase().includes(searchTerm) ||
                proposal.project?.category?.toLowerCase().includes(searchTerm)
            );
        }

        // Ordenação
        filtered.sort((a, b) => {
            let aValue, bValue;

            switch (this.sortBy) {
                case 'title':
                    aValue = a.project?.title || '';
                    bValue = b.project?.title || '';
                    break;
                case 'value':
                    aValue = a.pricing?.total || 0;
                    bValue = b.pricing?.total || 0;
                    break;
                case 'status':
                    aValue = a.metadata?.status || '';
                    bValue = b.metadata?.status || '';
                    break;
                default: // createdAt
                    aValue = new Date(a.metadata?.createdAt || 0);
                    bValue = new Date(b.metadata?.createdAt || 0);
            }

            if (this.sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        this.renderProposalsList(filtered);
        this.updateStats(filtered);
    }

    /**
     * Renderiza o dashboard completo
     */
    renderDashboard() {
        const dashboardContainer = document.getElementById('dashboard-container');
        if (!dashboardContainer) return;

        dashboardContainer.innerHTML = `
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <!-- Header -->
                <div class="mb-8">
                    <h1 class="text-3xl font-bold text-gray-900">Dashboard de Propostas</h1>
                    <p class="mt-2 text-gray-600">Gerencie suas propostas de projeto</p>
                </div>

                <!-- Stats Cards -->
                <div id="stats-container" class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <!-- Stats serão inseridas aqui -->
                </div>

                <!-- Filters and Actions -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                    <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div class="flex flex-col sm:flex-row gap-4">
                            <!-- Pesquisa -->
                            <div class="relative">
                                <input
                                    type="text"
                                    id="search-proposals"
                                    placeholder="Pesquisar propostas..."
                                    class="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                <svg class="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                </svg>
                            </div>

                            <!-- Filtro por Status -->
                            <select id="status-filter" class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                <option value="all">Todos os Status</option>
                                <option value="draft">Rascunho</option>
                                <option value="sent">Enviada</option>
                                <option value="approved">Aprovada</option>
                                <option value="rejected">Rejeitada</option>
                            </select>

                            <!-- Filtro por Data -->
                            <select id="date-filter" class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                <option value="all">Todas as Datas</option>
                                <option value="today">Hoje</option>
                                <option value="week">Última Semana</option>
                                <option value="month">Último Mês</option>
                                <option value="quarter">Último Trimestre</option>
                            </select>

                            <!-- Ordenação -->
                            <select id="sort-proposals" class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                <option value="createdAt-desc">Mais Recentes</option>
                                <option value="createdAt-asc">Mais Antigas</option>
                                <option value="title-asc">Título A-Z</option>
                                <option value="title-desc">Título Z-A</option>
                                <option value="value-desc">Maior Valor</option>
                                <option value="value-asc">Menor Valor</option>
                            </select>
                        </div>

                        <!-- Ações -->
                        <div class="flex gap-3">
                            <button id="new-proposal-btn" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                                Nova Proposta
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Proposals List -->
                <div id="proposals-list" class="space-y-4">
                    <!-- Lista de propostas será inserida aqui -->
                </div>
            </div>
        `;

        this.applyFilters();
    }

    /**
     * Renderiza a lista de propostas
     */
    renderProposalsList(proposals) {
        const proposalsContainer = document.getElementById('proposals-list');
        if (!proposalsContainer) return;

        if (proposals.length === 0) {
            proposalsContainer.innerHTML = `
                <div class="text-center py-12">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    <h3 class="mt-2 text-sm font-medium text-gray-900">Nenhuma proposta encontrada</h3>
                    <p class="mt-1 text-sm text-gray-500">Comece criando uma nova proposta.</p>
                    <div class="mt-6">
                        <button id="empty-new-proposal-btn" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            Nova Proposta
                        </button>
                    </div>
                </div>
            `;

            // Event listener para o botão na tela vazia
            document.getElementById('empty-new-proposal-btn')?.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
            return;
        }

        proposalsContainer.innerHTML = proposals.map(proposal => this.renderProposalCard(proposal)).join('');

        // Adicionar event listeners para as ações
        this.setupProposalActions();
    }

    /**
     * Renderiza um card de proposta
     */
    renderProposalCard(proposal) {
        const statusColors = {
            draft: 'bg-gray-100 text-gray-800',
            sent: 'bg-blue-100 text-blue-800',
            approved: 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800'
        };

        const statusLabels = {
            draft: 'Rascunho',
            sent: 'Enviada',
            approved: 'Aprovada',
            rejected: 'Rejeitada'
        };

        const createdAt = new Date(proposal.metadata?.createdAt).toLocaleDateString('pt-BR');
        const status = proposal.metadata?.status || 'draft';
        const value = proposal.pricing?.total || 0;

        return `
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div class="flex items-start justify-between">
                    <div class="flex-1">
                        <div class="flex items-center gap-3 mb-2">
                            <h3 class="text-lg font-semibold text-gray-900">
                                ${proposal.project?.title || 'Projeto sem título'}
                            </h3>
                            <span class="px-2 py-1 text-xs font-medium rounded-full ${statusColors[status]}">
                                ${statusLabels[status]}
                            </span>
                        </div>
                        
                        <p class="text-gray-600 mb-3 line-clamp-2">
                            ${proposal.project?.scope?.substring(0, 150) || 'Sem descrição'}${proposal.project?.scope?.length > 150 ? '...' : ''}
                        </p>
                        
                        <div class="flex items-center gap-6 text-sm text-gray-500">
                            <span>📅 ${createdAt}</span>
                            <span>💰 ${this.formatCurrency(value)}</span>
                            <span>⚡ ${proposal.ifpug?.adjustedFP || 0} PF</span>
                            ${proposal.project?.category ? `<span>🏷️ ${proposal.project.category}</span>` : ''}
                        </div>
                    </div>
                    
                    <div class="flex items-center gap-2 ml-4">
                        <button 
                            class="proposal-action-btn text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                            data-action="view"
                            data-id="${proposal.id}"
                            title="Visualizar"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                            </svg>
                        </button>
                        
                        <button 
                            class="proposal-action-btn text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50 transition-colors"
                            data-action="duplicate"
                            data-id="${proposal.id}"
                            title="Duplicar"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                            </svg>
                        </button>
                        
                        <button 
                            class="proposal-action-btn text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors"
                            data-action="delete"
                            data-id="${proposal.id}"
                            title="Excluir"
                        >
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Configura event listeners para ações das propostas
     */
    setupProposalActions() {
        document.querySelectorAll('.proposal-action-btn').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const action = e.currentTarget.dataset.action;
                const proposalId = e.currentTarget.dataset.id;
                
                switch (action) {
                    case 'view':
                        await this.viewProposal(proposalId);
                        break;
                    case 'duplicate':
                        await this.duplicateProposal(proposalId);
                        break;
                    case 'delete':
                        await this.deleteProposal(proposalId);
                        break;
                }
            });
        });
    }

    /**
     * Visualiza uma proposta
     */
    async viewProposal(proposalId) {
        // Redirecionar para a página de visualização ou abrir modal
        window.location.href = `index.html?view=${proposalId}`;
    }

    /**
     * Duplica uma proposta
     */
    async duplicateProposal(proposalId) {
        try {
            const result = await this.proposalManager.duplicateProposal(proposalId);
            if (result.success) {
                alert('Proposta duplicada com sucesso!');
                await this.loadProposals();
                this.applyFilters();
            } else {
                alert('Erro ao duplicar proposta: ' + result.error);
            }
        } catch (error) {
            console.error('Erro ao duplicar proposta:', error);
            alert('Erro ao duplicar proposta');
        }
    }

    /**
     * Exclui uma proposta
     */
    async deleteProposal(proposalId) {
        if (!confirm('Tem certeza que deseja excluir esta proposta? Esta ação não pode ser desfeita.')) {
            return;
        }

        try {
            const result = await this.proposalManager.deleteProposal(proposalId);
            if (result.success) {
                alert('Proposta excluída com sucesso!');
                await this.loadProposals();
                this.applyFilters();
            } else {
                alert('Erro ao excluir proposta: ' + result.error);
            }
        } catch (error) {
            console.error('Erro ao excluir proposta:', error);
            alert('Erro ao excluir proposta');
        }
    }

    /**
     * Atualiza as estatísticas
     */
    updateStats(proposals) {
        const statsContainer = document.getElementById('stats-container');
        if (!statsContainer) return;

        const total = proposals.length;
        const totalValue = proposals.reduce((sum, p) => sum + (p.pricing?.total || 0), 0);
        const avgValue = total > 0 ? totalValue / total : 0;
        
        const statusCounts = proposals.reduce((acc, p) => {
            const status = p.metadata?.status || 'draft';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        statsContainer.innerHTML = `
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-5 w-0 flex-1">
                        <dl>
                            <dt class="text-sm font-medium text-gray-500 truncate">Total de Propostas</dt>
                            <dd class="text-lg font-medium text-gray-900">${total}</dd>
                        </dl>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <div class="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-5 w-0 flex-1">
                        <dl>
                            <dt class="text-sm font-medium text-gray-500 truncate">Valor Total</dt>
                            <dd class="text-lg font-medium text-gray-900">${this.formatCurrency(totalValue)}</dd>
                        </dl>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <div class="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-5 w-0 flex-1">
                        <dl>
                            <dt class="text-sm font-medium text-gray-500 truncate">Valor Médio</dt>
                            <dd class="text-lg font-medium text-gray-900">${this.formatCurrency(avgValue)}</dd>
                        </dl>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div class="flex items-center">
                    <div class="flex-shrink-0">
                        <div class="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-5 w-0 flex-1">
                        <dl>
                            <dt class="text-sm font-medium text-gray-500 truncate">Aprovadas</dt>
                            <dd class="text-lg font-medium text-gray-900">${statusCounts.approved || 0}</dd>
                        </dl>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Formata valor monetário
     */
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }
}

// Exportar para uso global
window.Dashboard = Dashboard;