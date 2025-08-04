// PDF Generator - Gerador de PDF Profissional
class PDFGenerator {
    constructor() {
        this.doc = null;
        this.currentY = 0;
        this.pageHeight = 297; // A4 height in mm
        this.margin = 20;
        this.lineHeight = 7;
    }

    async generateProposal(proposalData) {
        // Carregar jsPDF se não estiver carregado
        if (typeof window.jsPDF === 'undefined') {
            await this.loadJsPDF();
        }

        this.doc = new window.jsPDF();
        this.currentY = this.margin;

        try {
            // Gerar cada seção do PDF
            this.addCover(proposalData);
            this.addNewPage();
            this.addExecutiveSummary(proposalData);
            this.addNewPage();
            this.addTechnicalDetails(proposalData);
            this.addNewPage();
            this.addIFPUGCalculation(proposalData);
            this.addNewPage();
            this.addTimeline(proposalData);
            this.addNewPage();
            this.addTermsAndConditions();

            return this.doc.output('blob');
        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            throw new Error('Falha na geração do PDF: ' + error.message);
        }
    }

    async loadJsPDF() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    addCover(data) {
        // Header com logo/empresa
        this.doc.setFontSize(24);
        this.doc.setFont(undefined, 'bold');
        this.doc.text('PROPOSTA COMERCIAL', this.margin, this.currentY);
        this.currentY += 15;

        // Linha decorativa
        this.doc.setDrawColor(59, 130, 246); // blue-500
        this.doc.setLineWidth(2);
        this.doc.line(this.margin, this.currentY, 190, this.currentY);
        this.currentY += 20;

        // Título do projeto
        this.doc.setFontSize(18);
        this.doc.setFont(undefined, 'bold');
        this.doc.text(data.project?.title || 'Projeto de Software', this.margin, this.currentY);
        this.currentY += 15;

        // Informações básicas
        this.doc.setFontSize(12);
        this.doc.setFont(undefined, 'normal');
        
        const basicInfo = [
            `Data: ${new Date().toLocaleDateString('pt-BR')}`,
            `Categoria: ${data.project?.category || 'Desenvolvimento de Software'}`,
            `Complexidade: ${this.translateComplexity(data.project?.complexity)}`,
            `Duração Estimada: ${data.estimate?.workDays || 0} dias úteis`,
            `Valor Total: ${this.formatCurrency(data.pricing?.total || 0)}`
        ];

        basicInfo.forEach(info => {
            this.doc.text(info, this.margin, this.currentY);
            this.currentY += this.lineHeight;
        });

        this.currentY += 20;

        // Box com resumo
        this.addBox('RESUMO EXECUTIVO', data.project?.scope?.substring(0, 300) + '...', 160, 60);
    }

    addExecutiveSummary(data) {
        this.addSectionTitle('SUMÁRIO EXECUTIVO');

        // Visão geral do projeto
        this.addSubtitle('Visão Geral');
        const overview = `Este documento apresenta a proposta para desenvolvimento do projeto "${data.project?.title || 'Sistema'}". 
A análise foi realizada utilizando metodologia IFPUG (International Function Point Users Group) para garantir 
precisão na estimativa de esforço e custos.`;
        this.addParagraph(overview);

        // Objetivos
        this.addSubtitle('Objetivos');
        const objectives = data.analysis?.flows?.slice(0, 3).map(flow => `• ${flow.name}`).join('\n') || 
                          '• Desenvolver sistema conforme especificações\n• Garantir qualidade e performance\n• Entregar dentro do prazo';
        this.addParagraph(objectives);

        // Benefícios esperados
        this.addSubtitle('Benefícios Esperados');
        const benefits = `• Automatização de processos manuais
• Melhoria na eficiência operacional
• Redução de custos operacionais
• Maior controle e visibilidade dos dados
• Interface moderna e intuitiva`;
        this.addParagraph(benefits);

        // Resumo financeiro
        this.addSubtitle('Resumo Financeiro');
        const financial = `Pontos de Função: ${data.ifpug?.adjustedFP || 0} PF
Valor por Ponto: ${this.formatCurrency(data.pricing?.valuePerFP || 0)}
Valor Total: ${this.formatCurrency(data.pricing?.total || 0)}
Forma de Pagamento: ${this.translatePaymentMethod(data.pricing?.paymentMethod)}`;
        this.addParagraph(financial);
    }

    addTechnicalDetails(data) {
        this.addSectionTitle('DETALHAMENTO TÉCNICO');

        // Papéis de usuário
        this.addSubtitle('Papéis de Usuário');
        if (data.analysis?.roles?.length > 0) {
            data.analysis.roles.forEach(role => {
                this.addParagraph(`• ${role.name}: ${role.description}`);
                if (role.permissions?.length > 0) {
                    const permissions = role.permissions.slice(0, 3).map(p => `  - ${p}`).join('\n');
                    this.addParagraph(permissions);
                }
                this.currentY += 3;
            });
        }

        // Fluxos principais
        this.addSubtitle('Fluxos Principais');
        if (data.analysis?.flows?.length > 0) {
            data.analysis.flows.forEach((flow, index) => {
                this.addParagraph(`${index + 1}. ${flow.name}`);
                if (flow.description) {
                    this.addParagraph(`   ${flow.description}`);
                }
                this.currentY += 2;
            });
        }

        // Entidades de dados
        this.addSubtitle('Entidades de Dados');
        if (data.analysis?.entities?.length > 0) {
            const entitiesText = data.analysis.entities.map(entity => `• ${entity.name}`).join('\n');
            this.addParagraph(entitiesText);
        }

        // Tecnologias
        this.addSubtitle('Tecnologias Propostas');
        const technologies = data.project?.technologies?.join(', ') || 'HTML5, CSS3, JavaScript, Node.js, PostgreSQL';
        this.addParagraph(`Stack tecnológico: ${technologies}`);

        // Integrações
        if (data.analysis?.integrations?.length > 0) {
            this.addSubtitle('Integrações Externas');
            const integrations = data.analysis.integrations.map(int => `• ${int.name}: ${int.description}`).join('\n');
            this.addParagraph(integrations);
        }
    }

    addIFPUGCalculation(data) {
        this.addSectionTitle('CÁLCULO IFPUG DETALHADO');

        // Explicação da metodologia
        this.addSubtitle('Metodologia IFPUG');
        const methodology = `A estimativa foi realizada seguindo as diretrizes do IFPUG (International Function Point Users Group), 
considerando as funções de dados (ALI e AIE) e funções transacionais (EE, SE e CE) identificadas na análise do projeto.`;
        this.addParagraph(methodology);

        // Tabela de funções
        this.addSubtitle('Detalhamento das Funções');
        
        if (data.ifpug?.functions?.length > 0) {
            // Cabeçalho da tabela
            this.doc.setFont(undefined, 'bold');
            this.doc.text('Tipo', this.margin, this.currentY);
            this.doc.text('Descrição', this.margin + 30, this.currentY);
            this.doc.text('Complexidade', this.margin + 100, this.currentY);
            this.doc.text('Pontos', this.margin + 140, this.currentY);
            this.currentY += this.lineHeight;

            // Linha separadora
            this.doc.line(this.margin, this.currentY, 190, this.currentY);
            this.currentY += 3;

            // Dados da tabela
            this.doc.setFont(undefined, 'normal');
            data.ifpug.functions.forEach(func => {
                this.checkPageBreak();
                this.doc.text(func.type, this.margin, this.currentY);
                this.doc.text(func.description.substring(0, 25), this.margin + 30, this.currentY);
                this.doc.text(func.complexity, this.margin + 100, this.currentY);
                this.doc.text(func.points.toString(), this.margin + 140, this.currentY);
                this.currentY += this.lineHeight;
            });
        }

        this.currentY += 10;

        // Resumo do cálculo
        this.addSubtitle('Resumo do Cálculo');
        const summary = `Pontos de Função Brutos: ${data.ifpug?.grossFP || 0} PF
Fator de Ajuste (VAF): ${data.ifpug?.vaf || 1.0}
Pontos de Função Ajustados: ${data.ifpug?.adjustedFP || 0} PF

Estimativa de Esforço: ${data.estimate?.hours || 0} horas
Tamanho da Equipe: ${data.estimate?.teamSize || 1} pessoa(s)
Prazo Estimado: ${data.estimate?.workDays || 0} dias úteis`;
        this.addParagraph(summary);
    }

    addTimeline(data) {
        this.addSectionTitle('CRONOGRAMA ESTIMADO');

        // Fases do projeto
        const phases = [
            { name: 'Análise e Planejamento', percentage: 15, description: 'Levantamento detalhado de requisitos e arquitetura' },
            { name: 'Design e Prototipação', percentage: 20, description: 'Criação de wireframes e protótipos' },
            { name: 'Desenvolvimento', percentage: 50, description: 'Implementação das funcionalidades' },
            { name: 'Testes e Homologação', percentage: 10, description: 'Testes unitários, integração e aceitação' },
            { name: 'Deploy e Treinamento', percentage: 5, description: 'Implantação e capacitação dos usuários' }
        ];

        const totalDays = data.estimate?.workDays || 30;

        phases.forEach((phase, index) => {
            const phaseDays = Math.ceil(totalDays * phase.percentage / 100);
            
            this.addSubtitle(`Fase ${index + 1}: ${phase.name} (${phaseDays} dias)`);
            this.addParagraph(phase.description);
            
            // Barra de progresso visual
            this.doc.setFillColor(59, 130, 246);
            this.doc.rect(this.margin, this.currentY, phase.percentage * 1.5, 3, 'F');
            this.currentY += 8;
        });

        // Marcos importantes
        this.addSubtitle('Marcos Importantes');
        const milestones = `• Aprovação do protótipo: 25% do projeto
• Primeira versão funcional: 60% do projeto
• Versão para homologação: 85% do projeto
• Entrega final: 100% do projeto`;
        this.addParagraph(milestones);
    }

    addTermsAndConditions() {
        this.addSectionTitle('TERMOS E CONDIÇÕES');

        const terms = [
            {
                title: 'Validade da Proposta',
                content: 'Esta proposta tem validade de 30 dias a partir da data de emissão.'
            },
            {
                title: 'Forma de Pagamento',
                content: 'Conforme especificado na seção financeira, com possibilidade de parcelamento conforme acordado.'
            },
            {
                title: 'Escopo',
                content: 'O escopo está limitado às funcionalidades descritas neste documento. Alterações serão objeto de aditivo contratual.'
            },
            {
                title: 'Garantia',
                content: 'Garantia de 90 dias para correção de bugs identificados após a entrega, sem custos adicionais.'
            },
            {
                title: 'Propriedade Intelectual',
                content: 'O código fonte desenvolvido será de propriedade do contratante após a quitação integral do projeto.'
            },
            {
                title: 'Responsabilidades do Cliente',
                content: 'Fornecimento de informações necessárias, disponibilidade para validações e ambiente de homologação.'
            }
        ];

        terms.forEach(term => {
            this.addSubtitle(term.title);
            this.addParagraph(term.content);
            this.currentY += 3;
        });

        // Assinatura
        this.currentY += 20;
        this.doc.text('_________________________________', this.margin, this.currentY);
        this.currentY += this.lineHeight;
        this.doc.text('Assinatura do Responsável', this.margin, this.currentY);
        this.currentY += this.lineHeight;
        this.doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, this.margin, this.currentY);
    }

    // Métodos auxiliares
    addSectionTitle(title) {
        this.checkPageBreak(20);
        this.doc.setFontSize(16);
        this.doc.setFont(undefined, 'bold');
        this.doc.text(title, this.margin, this.currentY);
        this.currentY += 12;
        
        // Linha decorativa
        this.doc.setDrawColor(59, 130, 246);
        this.doc.setLineWidth(1);
        this.doc.line(this.margin, this.currentY, 190, this.currentY);
        this.currentY += 8;
    }

    addSubtitle(subtitle) {
        this.checkPageBreak(15);
        this.doc.setFontSize(12);
        this.doc.setFont(undefined, 'bold');
        this.doc.text(subtitle, this.margin, this.currentY);
        this.currentY += 8;
    }

    addParagraph(text) {
        this.doc.setFontSize(10);
        this.doc.setFont(undefined, 'normal');
        
        const lines = this.doc.splitTextToSize(text, 170);
        lines.forEach(line => {
            this.checkPageBreak();
            this.doc.text(line, this.margin, this.currentY);
            this.currentY += this.lineHeight;
        });
        this.currentY += 3;
    }

    addBox(title, content, width, height) {
        this.checkPageBreak(height + 10);
        
        // Desenhar caixa
        this.doc.setDrawColor(200, 200, 200);
        this.doc.setFillColor(248, 250, 252);
        this.doc.rect(this.margin, this.currentY, width, height, 'FD');
        
        // Título da caixa
        this.doc.setFontSize(12);
        this.doc.setFont(undefined, 'bold');
        this.doc.text(title, this.margin + 5, this.currentY + 10);
        
        // Conteúdo da caixa
        this.doc.setFontSize(10);
        this.doc.setFont(undefined, 'normal');
        const lines = this.doc.splitTextToSize(content, width - 10);
        let boxY = this.currentY + 20;
        
        lines.forEach(line => {
            if (boxY < this.currentY + height - 5) {
                this.doc.text(line, this.margin + 5, boxY);
                boxY += this.lineHeight;
            }
        });
        
        this.currentY += height + 10;
    }

    checkPageBreak(requiredSpace = 20) {
        if (this.currentY + requiredSpace > this.pageHeight - this.margin) {
            this.addNewPage();
        }
    }

    addNewPage() {
        this.doc.addPage();
        this.currentY = this.margin;
        
        // Adicionar número da página
        const pageNumber = this.doc.internal.getNumberOfPages();
        this.doc.setFontSize(8);
        this.doc.setFont(undefined, 'normal');
        this.doc.text(`Página ${pageNumber}`, 190, this.pageHeight - 10, { align: 'right' });
    }

    // Métodos de formatação
    formatCurrency(value) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    }

    translateComplexity(complexity) {
        const translations = {
            'low': 'Baixa',
            'medium': 'Média',
            'high': 'Alta'
        };
        return translations[complexity] || complexity;
    }

    translatePaymentMethod(method) {
        const translations = {
            'cash': 'À vista',
            'installments_2': 'Parcelado em 2x',
            'installments_3': 'Parcelado em 3x',
            'installments_6': 'Parcelado em 6x',
            'installments_12': 'Parcelado em 12x'
        };
        return translations[method] || method;
    }
}

export { PDFGenerator };