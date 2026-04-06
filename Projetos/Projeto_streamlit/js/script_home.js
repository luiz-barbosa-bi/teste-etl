// script.js

// --- Variáveis Globais para os Modais e Dados ---
let messageModal;
let resultadoModal;
let painelAuditoriaModal;
let dadosControleEspecificacoes = []; // Global para armazenar os dados carregados
const SETORES_OPCOES = [
    'AUTOMAÇOES OPERACIONAIS',
    'BPO CONTABIL',
    'BPO FISCAL',
    'BPO QA',
    'BACKOFFICE',
    'BUSINESS DEVELOPMENT',
    'CERTAUNIVERSITY',
    'COMPRAS',
    'CONSULTORIA ESTRATEGICA',
    'CONTRATOS',
    'CONTABILIDADE',
    'CONSELHO DIRETOR',
    'CREDITOS TRIBUTARIOS',
    'CUSTOMER SUCCESS',
    'DEPARTAMENTO PESSOAL',
    'DEVOPS',
    'DIRETORIA CSC',
    'DIRETORIA CERTASKY',
    'EVENTOS & ENDOMARKETING',
    'FACILITIES',
    'FINANCEIRO',
    'GOVERNANÇA',
    'INDICADORES ESTRATEGICOS',
    'INFRAESTRUTURA',
    'INTEGRAÇAO DE DADOS',
    'INTEGRAÇAO DE ERP',
    'MARKETING',
    'PARCERIAS',
    'PRE-VENDAS',
    'PREVENTIVO FISCALIZATORIO',
    'PROJETOS',
    'PROJETOS ESPECIAIS',
    'QUALIDADE',
    'PRODUTOS',
    'RECEITAS',
    'RECEPÇAO',
    'RH',
    'SOLUÇOES SISTEMICAS',
    'STATUS',
    'VENDAS CL',
    'VENDAS SH'
];

// Auditorias disponÃ­veis globais
const AUDITORIAS_DISPONIVEIS = [
    { id: '0', nome: 'Horas Esperadas Projuris', slug: 'horas_esperadas_projuris', number: '0', category: 'horas' },
    { id: '1', nome: 'Horas Esperadas', slug: 'horas_esperadas', number: '1', category: 'horas' },
    { id: '2', nome: 'N de Tarefas sem alocados', slug: 'tarefas_sem_alocados', number: '2', category: 'tarefas' },
    { id: '3', nome: 'Tarefas fechadas sem alocados', slug: 'tarefas_fechadas_sem_alocados', number: '3', category: 'tarefas' },
    { id: '4', nome: 'Tarefas com atraso', slug: 'tarefas_atraso', number: '4', category: 'tarefas' },
    { id: '5', nome: 'Proporçao horas interno x cliente', slug: 'proporcao_horas_clientes', number: '5', category: 'horas' },
    { id: '6', nome: 'Classificacao das Tarefas - Tipo', slug: 'classificacao_tarefas_internas', number: '6', category: 'tarefas' },
    { id: '7', nome: 'Tarefas sem data estimada de entrega interna', slug: 'tarefas_sem_data_internas', number: '7', category: 'tarefas' },
    { id: '8', nome: 'Classificacao das tarefas - Projeto', slug: 'classificacao_projetos', number: '8', category: 'tarefas' },
    { id: '9', nome: 'Tarefa de Check in - Gestor', slug: 'tarefas_checkin_gestor', number: '9', category: 'validacao' },
    { id: '10', nome: 'Tarefas de Daily', slug: 'daily', number: '10', category: 'tarefas' },
    { id: '12', nome: 'Ediçao de Horas', slug: 'edicao_horas', number: '12', category: 'validacao' },
    { id: '13', nome: 'Reincidencia de Apontamentos', slug: 'reincidencia_apontamentos', number: '13', category: 'validacao' },
    { id: '14', nome: 'Ponto Eletronico', slug: 'ponto_eletronico', number: '14', category: 'ponto' },
    { id: '15', nome: 'Validacao de check in - Play/Pause', slug: 'tarefas_checkin_playpause', number: '15', category: 'validacao' }
];

function buildSetorSelectHtml(elementId) {
    const checkboxes = SETORES_OPCOES.map((s, idx) => `
        <label style="display:flex; align-items:center; gap:6px; padding:4px 8px; cursor:pointer; border-radius:4px; transition: background 0.2s;" 
               onmouseover="this.style.background='#f0f0f0'" 
               onmouseout="this.style.background='transparent'">
            <input type="checkbox" class="setor-checkbox-${elementId}" value="${s}" style="cursor:pointer;" onchange="updateSetorLabel('${elementId}')">
            <span style="font-size:13px;">${s}</span>
        </label>
    `).join('');

    return `
        <div style="position:relative; width:100%;">
            <div id="${elementId}-display" style="padding:8px 10px; border:1px solid #ccc; border-radius:6px; background:white; cursor:pointer; min-height:38px; display:flex; align-items:center; justify-content:space-between;" onclick="toggleSetorDropdown('${elementId}')">
                <span id="${elementId}-label" style="color:#666;">Todos os setores (padrao)</span>
                <i class="fas fa-chevron-down" style="font-size:12px; color:#666;"></i>
            </div>
            <div id="${elementId}-dropdown" style="display:none; position:absolute; top:100%; left:0; right:0; margin-top:4px; background:white; border:1px solid #ccc; border-radius:6px; max-height:300px; overflow-y:auto; z-index:1000; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                <div style="padding:8px; border-bottom:1px solid #eee; background:#f9f9f9; display:flex; gap:8px;">
                    <button onclick="selectAllSetores('${elementId}'); event.stopPropagation();" style="flex:1; padding:6px 12px; background:#4CAF50; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px;">
                        <i class="fas fa-check-double"></i> Selecionar Todos
                    </button>
                    <button onclick="clearAllSetores('${elementId}'); event.stopPropagation();" style="flex:1; padding:6px 12px; background:#f44336; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px;">
                        <i class="fas fa-times"></i> Limpar Todos
                    </button>
                </div>
                <div style="padding:8px;">
                    ${checkboxes}
                </div>
            </div>
        </div>
    `;
}

// FunÃ§Ã£o para abrir/fechar dropdown de setores
function toggleSetorDropdown(elementId) {
    const dropdown = document.getElementById(`${elementId}-dropdown`);
    const isVisible = dropdown.style.display === 'block';

    // Fechar todos os outros dropdowns
    document.querySelectorAll('[id$="-dropdown"]').forEach(d => d.style.display = 'none');

    dropdown.style.display = isVisible ? 'none' : 'block';

    if (!isVisible) {
        // Adicionar listener para fechar ao clicar fora
        setTimeout(() => {
            const closeHandler = (e) => {
                if (!e.target.closest(`#${elementId}-display`) && !e.target.closest(`#${elementId}-dropdown`)) {
                    dropdown.style.display = 'none';
                    document.removeEventListener('click', closeHandler);
                }
            };
            document.addEventListener('click', closeHandler);
        }, 100);
    }

    updateSetorLabel(elementId);
}

// FunÃ§Ã£o para atualizar o label com setores selecionados
function updateSetorLabel(elementId) {
    const checkboxes = document.querySelectorAll(`.setor-checkbox-${elementId}:checked`);
    const label = document.getElementById(`${elementId}-label`);

    if (checkboxes.length === 0) {
        label.textContent = 'Todos os setores (padrao)';
        label.style.color = '#666';
    } else if (checkboxes.length === SETORES_OPCOES.length) {
        label.textContent = 'Todos os setores selecionados';
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    } else if (checkboxes.length <= 3) {
        label.textContent = Array.from(checkboxes).map(cb => cb.value).join(', ');
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    } else {
        label.textContent = `${checkboxes.length} setores selecionados`;
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    }
}

// FunÃ§Ã£o para selecionar todos os setores
function selectAllSetores(elementId) {
    document.querySelectorAll(`.setor-checkbox-${elementId}`).forEach(cb => cb.checked = true);
    updateSetorLabel(elementId);
}

// FunÃ§Ã£o para limpar todos os setores
function clearAllSetores(elementId) {
    document.querySelectorAll(`.setor-checkbox-${elementId}`).forEach(cb => cb.checked = false);
    updateSetorLabel(elementId);
}

// FunÃ§Ã£o para obter setores selecionados
function getSelectedSetores(elementId) {
    const checkboxes = document.querySelectorAll(`.setor-checkbox-${elementId}:checked`);
    if (checkboxes.length === 0) return null;
    return Array.from(checkboxes).map(cb => {
        if (cb.value === 'EVENTOS & ENDOMARKETING') {
            return 'EVENTOS';
        }
        return cb.value;
    });
}
let sidebarState = false; // Controla o estado do sidebar

// --- Funçoes da Tela de Carregamento (Loading) ---

/**
 * Exibe a tela de carregamento (spinner).
 */
function showLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'flex';
    }
}

/**
 * Oculta a tela de carregamento.
 */
function hideLoading() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

/**
 * Formata uma data para Exibiçao, mantendo o formato original se não conseguir converter
 * @param {string|Date} data - A data a ser formatada
 * @returns {string} - A data formatada ou o valor original
 */
function formatarData(data) {
    if (!data) return '';

    // Se for uma string de data ISO, converte para formato brasileiro
    if (typeof data === 'string' && data.includes('T')) {
        const dataObj = new Date(data);
        if (!isNaN(dataObj)) {
            return dataObj.toLocaleDateString('pt-BR');
        } else {
            return data; // Mantém o valor original se não conseguir converter
        }
    }

    // Se for um objeto Date, converte para formato brasileiro
    if (data instanceof Date) {
        return data.toLocaleDateString('pt-BR');
    }

    // Para outros tipos, retorna o valor original
    return data;
}

// --- Funçoes do Sidebar ---

/**
 * Toggle do sidebar - abre ou fecha
 */
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebarState = !sidebarState;
        if (sidebarState) {
            sidebar.classList.add('collapsed');
        } else {
            sidebar.classList.remove('collapsed');
        }
    }
}

/**
 * Fecha o sidebar
 */
function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar && sidebarState) {
        sidebar.classList.remove('collapsed');
        sidebarState = false;
    }
}

/**
 * Abre o sidebar
 */
function openSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar && !sidebarState) {
        sidebar.classList.add('collapsed');
        sidebarState = true;
    }
}

// --- Inicializacao Centralizada de Componentes ---
document.addEventListener("DOMContentLoaded", function () {
    console.log("Inicializando componentes...");

    // Inicializa os modais
    messageModal = document.getElementById('messageModal');
    resultadoModal = document.getElementById('resultadoModal');
    painelAuditoriaModal = document.getElementById('painelAuditoriaModal');

    // Configuracao do botÃ£o de toggle do sidebar
    const sidebarToggle = document.getElementById("sidebarToggle");
    if (sidebarToggle) {
        sidebarToggle.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            toggleSidebar();
        });
    } else {
        console.error("BotÃ£o de toggle do sidebar não encontrado");
    }

    // Fecha o sidebar ao clicar fora dele (apenas em telas pequenas)
    document.addEventListener('click', function (event) {
        const sidebar = document.getElementById('sidebar');
        const toggleButton = document.getElementById('sidebarToggle');

        // Verifica se está em tela pequena (mobile)
        if (window.innerWidth < 768) {
            // Se clicou fora do sidebar e do botÃ£o de toggle, fecha o sidebar
            if (sidebarState &&
                !sidebar.contains(event.target) &&
                !toggleButton.contains(event.target)) {
                closeSidebar();
            }
        }
    });

    // Fecha o sidebar ao clicar em botÃµes dentro dele (exceto accordion)
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.addEventListener('click', function (event) {
            // Se clicou em um botÃ£o (exceto accordion), fecha o sidebar em mobile
            if (window.innerWidth < 768 &&
                (event.target.tagName === 'BUTTON' ||
                    event.target.closest('button')) &&
                !event.target.closest('.nav-toggle')) {
                closeSidebar();
            }
        });
    }

    // Fecha o sidebar ao redimensionar a tela para desktop
    window.addEventListener('resize', function () {
        if (window.innerWidth >= 768) {
            closeSidebar();
        }
    });

    // Inicializa o comportamento dos toggles do sidebar
    const navToggles = document.querySelectorAll('.nav-toggle');
    navToggles.forEach(toggle => {
        toggle.addEventListener('click', function (event) {
            event.preventDefault();
            const target = this.getAttribute('data-target');
            const content = document.getElementById(target);

            // Toggle active class
            this.classList.toggle('active');

            // Toggle content visibility
            if (content) {
                content.classList.toggle('active');
            }
        });
    });
});

// --- Auditoria: Modal de seleÃ§Ã£o e chamada da API ---
function abrirPainelAuditoria() {
    const modal = document.getElementById('painelAuditoriaModal');
    const body = document.getElementById('painelAuditoriaBody');
    if (body) {
        // Definir auditorias com categorias para cores diferentes
        const auditorias = [
            { slug: 'horas_esperadas_projuris', label: 'Horas Esperadas Projuris', number: '0', category: 'horas' },
            { slug: 'horas_esperadas', label: 'Horas Esperadas', number: '1', category: 'horas' },
            { slug: 'tarefas_sem_alocados', label: 'N de Tarefas sem alocados', number: '2', category: 'tarefas' },
            { slug: 'tarefas_fechadas_sem_alocados', label: 'Tarefas fechadas sem alocados', number: '3', category: 'tarefas' },
            { slug: 'tarefas_atraso', label: 'Tarefas com atraso', number: '4', category: 'tarefas' },
            { slug: 'proporcao_horas_clientes', label: 'Proporçao horas interno x cliente', number: '5', category: 'horas' },
            { slug: 'classificacao_tarefas_internas', label: 'Classificacao das Tarefas - Tipo', number: '6', category: 'tarefas' },
            { slug: 'tarefas_sem_data_internas', label: 'Tarefas sem data estimada de entrega interna', number: '7', category: 'tarefas' },
            { slug: 'classificacao_projetos', label: 'Classificacao das tarefas - Projeto', number: '8', category: 'tarefas' },
            { slug: 'tarefas_checkin_gestor', label: 'Tarefa de Check in - Gestor', number: '9', category: 'validacao' },
            { slug: 'daily', label: 'Tarefas de Daily', number: '10', category: 'tarefas' },
            { slug: 'edicao_horas', label: 'Ediçao de Horas', number: '12', category: 'validacao' },
            { slug: 'reincidencia_apontamentos', label: 'Reincidencia de Apontamentos', number: '13', category: 'validacao' },
            { slug: 'ponto_eletronico', label: 'Ponto Eletronico', number: '14', category: 'ponto' },
            { slug: 'tarefas_checkin_playpause', label: 'Validacao de check in - Play/Pause', number: '15', category: 'validacao' }
        ];

        body.innerHTML = `
            <div class="audit-panel-modern">
                <!-- SeÃ§Ã£o de Periodo -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-calendar-alt"></i>
                        </div>
                        <h3 class="audit-section-title">Periodo de Analise</h3>
                    </div>
                    <div class="audit-period-controls">
                        <button class="action-btn success" id="painelBtnPeriodoTodo">
                            <i class="fas fa-calendar-check"></i>
                            Periodo Inteiro
                        </button>
                        <input 
                            type="text" 
                            id="painelInputPeriodo" 
                            class="audit-input-modern" 
                            placeholder="MM/AAAA" 
                            maxlength="7"
                        />
                    </div>
                </div>

                <!-- SeÃ§Ã£o de Setor -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-building"></i>
                        </div>
                        <h3 class="audit-section-title">Setor (Opcional)</h3>
                    </div>
                    ${buildSetorSelectHtml('painelSetor')}
                </div>

                <!-- Seção de Gestor -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-user-tie"></i>
                        </div>
                        <h3 class="audit-section-title">Gestor</h3>
                    </div>
                    <div style="position:relative; width:100%;">
                        <select id="painelGestor" style="width:100%; padding:8px 10px; border:1px solid #ccc; border-radius:6px; background:white; cursor:pointer; min-height:38px; font-size:14px; color:#333;" onchange="handleGestorChange()">
                            <option value="">Selecione um gestor (Opcional)</option>
                        </select>
                    </div>
                </div>

                <!-- SeÃ§Ã£o de Auditorias -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-tasks"></i>
                        </div>
                        <h3 class="audit-section-title">Selecione as Auditorias</h3>
                    </div>
                    
                    <!-- Contador de SeleÃ§Ã£o -->
                    <div class="audit-selection-counter" id="auditSelectionCounter">
                        <span class="count">0</span>
                        <span class="label">auditorias selecionadas</span>
                    </div>

                    <!-- BotÃµes de acao RÃ¡pida -->
                    <div class="audit-quick-actions">
                        <button class="audit-quick-btn select-all" id="selectAllAudits">
                            <i class="fas fa-check-double"></i>
                            Selecionar Todas
                        </button>
                        <button class="audit-quick-btn clear-all" id="clearAllAudits">
                            <i class="fas fa-times-circle"></i>
                            Limpar Seleçao
                        </button>
                    </div>

                    <!-- Grid de Cards -->
                    <div class="audit-cards-grid" id="painelChecklist">
                        ${auditorias.map(item => `
                            <div class="audit-card-modern" data-category="${item.category}" data-slug="${item.slug}">
                                <div class="audit-card-content">
                                    <input 
                                        type="checkbox" 
                                        class="audit-card-checkbox painel-aud-checkbox" 
                                        value="${item.slug}"
                                        id="audit-${item.slug}"
                                    />
                                    <div class="audit-card-info">
                                        <span class="audit-card-number">${item.number}</span>
                                        <p class="audit-card-label">${item.label}</p>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        // Event listeners para Periodo
        const btnPeriodoTodo = document.getElementById('painelBtnPeriodoTodo');
        const inputPeriodo = document.getElementById('painelInputPeriodo');
        if (btnPeriodoTodo) {
            btnPeriodoTodo.onclick = () => {
                if (inputPeriodo) {
                    inputPeriodo.value = '';
                    inputPeriodo.setAttribute('data-periodo', 'periodo_todo');
                }
            };
        }

        // Event listeners para cards e checkboxes
        const checkboxes = document.querySelectorAll('.painel-aud-checkbox');
        const counter = document.getElementById('auditSelectionCounter');

        function updateCounter() {
            const checked = document.querySelectorAll('.painel-aud-checkbox:checked').length;
            if (counter) {
                counter.querySelector('.count').textContent = checked;
                counter.querySelector('.label').textContent = checked === 1 ? 'auditoria selecionada' : 'auditorias selecionadas';
            }
        }

        function updateCardState(checkbox) {
            const card = checkbox.closest('.audit-card-modern');
            if (card) {
                if (checkbox.checked) {
                    card.classList.add('selected');
                } else {
                    card.classList.remove('selected');
                }
            }
        }

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                updateCounter();
                updateCardState(checkbox);
            });

            // Permitir clicar no card inteiro para selecionar
            const card = checkbox.closest('.audit-card-modern');
            if (card) {
                card.addEventListener('click', (e) => {
                    if (e.target !== checkbox && !e.target.closest('.audit-card-checkbox')) {
                        checkbox.checked = !checkbox.checked;
                        checkbox.dispatchEvent(new Event('change'));
                    }
                });
            }
        });

        // BotÃ£o selecionar todas
        const selectAllBtn = document.getElementById('selectAllAudits');
        if (selectAllBtn) {
            selectAllBtn.onclick = () => {
                checkboxes.forEach(cb => {
                    cb.checked = true;
                    updateCardState(cb);
                });
                updateCounter();
            };
        }

        // BotÃ£o Limpar Seleçao
        const clearAllBtn = document.getElementById('clearAllAudits');
        if (clearAllBtn) {
            clearAllBtn.onclick = () => {
                checkboxes.forEach(cb => {
                    cb.checked = false;
                    updateCardState(cb);
                });
                updateCounter();
            };
        }

        // Carregar gestores
        carregarGestores();
    }

    if (modal) modal.classList.add('show');


    const btnSelecionadas = document.getElementById('btnGerarSelecionadas');
    const btnTodas = document.getElementById('btnGerarTodas');
    const btnPorSetor = document.getElementById('btnGerarPorSetor');
    if (btnSelecionadas) btnSelecionadas.onclick = () => enviarDoPainel(false);
    if (btnTodas) btnTodas.onclick = () => enviarDoPainel(true);
    if (btnPorSetor) btnPorSetor.onclick = () => gerarPorSetor();
}

function fecharPainelAuditoria() {
    const modal = document.getElementById('painelAuditoriaModal');
    if (modal) modal.classList.remove('show');
}

/**
 * Carrega a lista de gestores do backend
 */
function carregarGestores() {
    const select = document.getElementById('painelGestor');
    if (!select) return;

    fetch('/api/auditoria/gestores')
        .then(res => res.json())
        .then(gestores => {
            if (Array.isArray(gestores)) {
                gestores.forEach(g => {
                    const opt = document.createElement('option');
                    opt.value = g;
                    opt.textContent = g;
                    select.appendChild(opt);
                });
            }
        })
        .catch(err => console.error('Erro ao carregar gestores:', err));
}

/**
 * Manipula a mudança de gestor selecionado
 */
let gestorSetoresCache = [];
function handleGestorChange() {
    const gestor = document.getElementById('painelGestor').value;
    const setorDisplay = document.getElementById('painelSetor-display');
    const setorLabel = document.getElementById('painelSetor-label');

    if (!gestor) {
        gestorSetoresCache = [];
        if (setorDisplay) setorDisplay.style.opacity = '1';
        if (setorDisplay) setorDisplay.style.pointerEvents = 'auto';
        updateSetorLabel('painelSetor');
        return;
    }

    // Se gestor selecionado, buscar seus setores e desabilitar o campo setor manual (visualmente)
    fetch(`/api/auditoria/gestor_setores/${encodeURIComponent(gestor)}`)
        .then(res => res.json())
        .then(setores => {
            gestorSetoresCache = setores;
            if (setorLabel) {
                setorLabel.textContent = `${setores.length} setores do gestor selecionados`;
                setorLabel.style.color = '#2196F3';
                setorLabel.style.fontWeight = '600';
            }
            if (setorDisplay) {
                setorDisplay.style.opacity = '0.6';
                setorDisplay.style.pointerEvents = 'none';
            }
        })
        .catch(err => {
            console.error('Erro ao buscar setores do gestor:', err);
            gestorSetoresCache = [];
        });
}

function coletarPeriodoDoPainel() {
    const inputPeriodo = document.getElementById('painelInputPeriodo');
    const marcadoPeriodoTodo = inputPeriodo?.getAttribute('data-periodo') === 'periodo_todo';
    if (marcadoPeriodoTodo) return 'periodo_todo';
    const valor = (inputPeriodo?.value || '').trim();
    if (!valor) {
        showMessage('Periodo obrigatÃ³rio', 'Selecione "Periodo inteiro" ou informe um Periodo no formato MM/AAAA.');
        return null;
    }
    if (!/^\d{2}\/\d{4}$/.test(valor)) {
        showMessage('Periodo invalido', 'Informe no formato MM/AAAA, por exemplo 07/2025, ou use Periodo inteiro.');
        return null;
    }
    return valor;
}

function enviarDoPainel(todas = false) {
    console.log('enviarDoPainel chamada, todas:', todas);

    // Se for "Gerar todas" (agora "Gerar Pastas"), usar a nova rota consolidada
    if (todas) {
        const periodo = coletarPeriodoDoPainel();
        console.log('Periodo coletado:', periodo);
        if (!periodo) return;

        // Prioridade: Gestor selecionado
        let setores = gestorSetoresCache.length > 0 ? gestorSetoresCache : getSelectedSetores('painelSetor');
        console.log('Setores para processamento:', setores);

        // Coletar auditorias selecionadas
        const checkboxes = Array.from(document.querySelectorAll('.painel-aud-checkbox'));
        const selecionadas = checkboxes.filter(cb => cb.checked).map(cb => cb.value);
        console.log('Auditorias selecionadas para Gerar Pastas:', selecionadas);

        if (!selecionadas.length) {
            showMessage('Seleção vazia', 'Selecione ao menos uma auditoria para gerar as pastas.');
            return;
        }

        showLoading();

        fetch('/api/auditoria/gerar_todas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ filtro_data: periodo, setores: setores, auditorias: selecionadas })
        })
            .then(async (res) => {
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.erro || `HTTP ${res.status}`);
                return data;
            })
            .then((data) => {
                if (data.status === 'success') {
                    showMessage('Auditorias por Setor',
                        `O processo foi iniciado. As pastas serão criadas em: C:\\Users\\marcio.souza\\Desktop\\Auditorias\\Auditorias\n` +
                        `Setores processados: ${setores ? setores.length : 'Todos'}\n` +
                        `Auditorias selecionadas: ${selecionadas.length}`);
                } else {
                    showMessage('Aviso', data.message || 'Processo concluído com avisos.');
                }
                fecharPainelAuditoria();
            })
            .catch((err) => {
                console.error(err);
                showMessage('Erro', String(err?.message || err));
            })
            .finally(() => hideLoading());

        return;
    }

    // Lógica original para auditorias selecionadas
    const checkboxes = Array.from(document.querySelectorAll('.painel-aud-checkbox'));
    console.log('Checkboxes encontrados:', checkboxes.length);
    const selecionadas = checkboxes.filter(cb => cb.checked).map(cb => cb.value);
    console.log('Auditorias selecionadas:', selecionadas);
    if (!selecionadas.length) {
        showMessage('SeleÃ§Ã£o vazia', 'Selecione ao menos uma auditoria ou clique em Gerar Todas.');
        return;
    }
    const periodo = coletarPeriodoDoPainel();
    console.log('Periodo coletado:', periodo);
    if (!periodo) return;

    // Prioridade: Gestor selecionado
    const setores = gestorSetoresCache.length > 0 ? gestorSetoresCache : getSelectedSetores('painelSetor');
    console.log('Setores selecionados:', setores);

    showLoading();
    Promise.allSettled(selecionadas.map(slug => {
        return fetch(`/api/auditoria/${encodeURIComponent(slug)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ filtro_data: periodo, setores: setores })
        }).then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.erro || data?.message || `Falha ao enviar ${slug}`);
            return { slug, ok: true };
        });
    }))
        .then((results) => {
            const ok = results.filter(r => r.status === 'fulfilled').length;
            const falhas = results.filter(r => r.status === 'rejected').length;
            showMessage('Solicitacao enviada', `${ok} auditorias enviadas com sucesso. ${falhas ? falhas + ' falharam.' : ''}`);
            fecharPainelAuditoria();
        })
        .catch((err) => {
            console.error(err);
            showMessage('Erro', String(err?.message || err));
        })
        .finally(() => hideLoading());
}

function gerarPorSetor() {
    console.log('gerarPorSetor chamada');

    // Coletar Periodo
    const periodo = coletarPeriodoDoPainel();
    if (!periodo) return;

    // Coletar setores - Prioridade Gestor
    const setores = gestorSetoresCache.length > 0 ? gestorSetoresCache : getSelectedSetores('painelSetor');

    // Coletar auditorias selecionadas
    const checkboxes = document.querySelectorAll('.painel-aud-checkbox:checked');
    if (checkboxes.length === 0) {
        showMessage('Nenhuma auditoria selecionada', 'Selecione pelo menos uma auditoria para gerar por setor.');
        return;
    }

    showLoading();

    // Para cada auditoria selecionada, chamar o endpoint de geracao por setor
    const requests = Array.from(checkboxes).map(checkbox => {
        const auditoriaId = checkbox.value;

        return fetch('/api/auditoria/gerar-por-setor', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({
                auditoria_id: auditoriaId,
                filtro_data: periodo,
                setores: setores
            })
        })
            .then(async (res) => {
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(data.erro || `Falha ao gerar auditoria ${auditoriaId}`);
                return { auditoriaId, ok: true, arquivos: data.arquivos_gerados || 0 };
            })
            .catch(err => {
                console.error(`Erro na auditoria ${auditoriaId}:`, err);
                return { auditoriaId, ok: false, erro: err.message };
            });
    });

    Promise.allSettled(requests)
        .then((results) => {
            const sucessos = results.filter(r => r.status === 'fulfilled' && r.value.ok);
            const falhas = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.ok));

            const totalArquivos = sucessos.reduce((sum, r) => sum + (r.value?.arquivos || 0), 0);

            let mensagem = `${sucessos.length} auditoria(s) gerada(s) com sucesso!\n`;
            mensagem += `Total de ${totalArquivos} arquivo(s) criado(s) por setor.`;

            if (falhas.length > 0) {
                mensagem += `\n\n${falhas.length} auditoria(s) falharam.`;
            }

            showMessage('Geracao por Setor ConcluÃ­da', mensagem);
            fecharPainelAuditoria();
        })
        .catch((err) => {
            console.error(err);
            showMessage('Erro', String(err?.message || err));
        })
        .finally(() => hideLoading());
}

function executarAuditoria() {
    console.log('executarAuditoria() called');
    const modalLabel = document.getElementById('resultadoModalLabel');
    const modalBody = document.getElementById('resultadoModalBody');
    try {
        if (modalLabel) modalLabel.textContent = 'Executar Auditoria - Horas Esperadas';
        if (modalBody) {
            modalBody.innerHTML = `
                <div class="auditoria-modal">
                    <p>Escolha uma das opÃ§Ãµes para gerar a auditoria:</p>
                    <div class="auditoria-actions" style="display:flex; gap: 12px; flex-wrap: wrap; align-items: center;">
                        <button class="action-btn success" id="btnPeriodoTodo">
                            <i class="fas fa-calendar-check"></i>
                            Gerar Periodo inteiro
                        </button>
                        <div style="display:flex; gap:8px; align-items:center;">
                            <input type="text" id="inputPeriodo" placeholder="MM/AAAA" style="padding:8px 10px; border:1px solid #ccc; border-radius:6px; width:120px;" maxlength="7" />
                            <button class="action-btn info" id="btnGerarPeriodo">
                                <i class="fas fa-filter"></i>
                                Gerar Periodo
                            </button>
                        </div>
                        <div style="display:flex; gap:8px; align-items:center; width:100%; margin-top:6px;">
                            <label for="selectSetorAud" style="font-size:12px; color:#666;">Setor (opcional):</label>
                            ${buildSetorSelectHtml('selectSetorAud')}
                        </div>
                        <div style="font-size:12px; color:#666; width:100%; margin-top:6px;">
                            Formato aceito: MM/AAAA (ex.: 07/2025) ou escolha Periodo inteiro.
                        </div>
                    </div>
                </div>
            `;

            // Bind events
            const btnPeriodoTodo = document.getElementById('btnPeriodoTodo');
            const btnGerarPeriodo = document.getElementById('btnGerarPeriodo');
            const inputPeriodo = document.getElementById('inputPeriodo');

            if (btnPeriodoTodo) {
                btnPeriodoTodo.onclick = () => enviarAuditoria('periodo_todo');
            }
            if (btnGerarPeriodo) {
                btnGerarPeriodo.onclick = () => {
                    const valor = (inputPeriodo?.value || '').trim();
                    if (!/^\d{2}\/\d{4}$/.test(valor)) {
                        showMessage('Periodo invalido', 'Informe no formato MM/AAAA, por exemplo 07/2025.');
                        return;
                    }
                    enviarAuditoria(valor);
                };
            }
        }
    } catch (err) {
        console.error('Erro em executarAuditoria:', err);
        if (modalBody) modalBody.innerHTML = '<div class="text-center p-3">Erro ao montar o conteudo da auditoria. Verifique o console.</div>';
    } finally {
        if (resultadoModal) resultadoModal.classList.add('show');
    }
}

// Nova funÃ§Ã£o para Horas Esperadas Projuris
function executarAuditoriaHorasEsperadasProjuris() {
    console.log('executarAuditoriaHorasEsperadasProjuris() called');
    const modalLabel = document.getElementById('resultadoModalLabel');
    const modalBody = document.getElementById('resultadoModalBody');
    try {
        if (modalLabel) modalLabel.textContent = 'Executar Auditoria - Horas Esperadas Projuris';
        if (modalBody) {
            modalBody.innerHTML = `
                <div class="auditoria-modal">
                    <p>Escolha uma das opÃ§Ãµes para gerar a auditoria Projuris:</p>
                    <div class="auditoria-actions" style="display:flex; gap: 12px; flex-wrap: wrap; align-items: center;">
                        <button class="action-btn success" id="btnPeriodoTodo">
                            <i class="fas fa-calendar-check"></i>
                            Gerar Periodo inteiro
                        </button>
                        <div style="display:flex; gap:8px; align-items:center;">
                            <input type="text" id="inputPeriodo" placeholder="MM/AAAA" style="padding:8px 10px; border:1px solid #ccc; border-radius:6px; width:120px;" maxlength="7" />
                            <button class="action-btn info" id="btnGerarPeriodo">
                                <i class="fas fa-filter"></i>
                                Gerar Periodo
                            </button>
                        </div>
                        <div style="display:flex; gap:8px; align-items:center; width:100%; margin-top:6px;">
                            <label for="selectSetorAud" style="font-size:12px; color:#666;">Setor (opcional):</label>
                            ${buildSetorSelectHtml('selectSetorAudProjuris')}
                        </div>
                        <div style="font-size:12px; color:#666; width:100%; margin-top:6px;">
                            Formato aceito: MM/AAAA (ex.: 07/2025) ou escolha Periodo inteiro.
                        </div>
                    </div>
                </div>
            `;

            // Bind events
            const btnPeriodoTodo = document.getElementById('btnPeriodoTodo');
            const btnGerarPeriodo = document.getElementById('btnGerarPeriodo');
            const inputPeriodo = document.getElementById('inputPeriodo');

            if (btnPeriodoTodo) {
                btnPeriodoTodo.onclick = () => enviarAuditoriaProjuris('periodo_todo');
            }
            if (btnGerarPeriodo) {
                btnGerarPeriodo.onclick = () => {
                    const valor = (inputPeriodo?.value || '').trim();
                    if (!/^\d{2}\/\d{4}$/.test(valor)) {
                        showMessage('Periodo invalido', 'Informe no formato MM/AAAA, por exemplo 07/2025.');
                        return;
                    }
                    enviarAuditoriaProjuris(valor);
                };
            }
        }
    } catch (err) {
        console.error('Erro em executarAuditoriaHorasEsperadasProjuris:', err);
        if (modalBody) modalBody.innerHTML = '<div class="text-center p-3">Erro ao montar o conteudo da auditoria. Verifique o console.</div>';
    } finally {
        if (resultadoModal) resultadoModal.classList.add('show');
    }
}

// Helper para chamar a auditoria de tarefas fechadas sem alocados a partir de botÃµes
function executarAuditoriaFechadasSemAlocados() {
    try {
        console.log('executarAuditoriaFechadasSemAlocados() called');
        // rota do backend Ã© /api/auditoria/tarefas_fechadas_sem_alocados
        executarAuditoriaGenerica('tarefas_fechadas_sem_alocados', '3 - Tarefas fechadas sem alocados');
    } catch (err) {
        console.error('Erro ao chamar executarAuditoriaGenerica (tarefas_fechadas_sem_alocados):', err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria. Verifique o console do navegador.');
    }
}

// Helper para chamar a auditoria de tarefas sem alocados a partir de botÃµes
function executarAuditoriaTarefasSemAlocados() {
    executarAuditoriaGenerica('tarefas_sem_alocados', '2 - N de Tarefas sem alocados');
}

// Helper para chamar a auditoria de tarefas com atraso
function executarAuditoriaTarefasAtraso() {
    try {
        console.log('executarAuditoriaTarefasAtraso() called');
        executarAuditoriaGenerica('tarefas_atraso', '4 - Tarefas com atraso');
    } catch (err) {
        console.error('Erro ao iniciar auditoria tarefas_atraso:', err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria. Verifique o console do navegador.');
    }
}

// Helper para chamar a auditoria de Proporçao horas interno x cliente
function executarAuditoriaProporcaoHorasClientes() {
    try {
        console.log('executarAuditoriaProporcaoHorasClientes() called');
        // rota backend: /api/auditoria/proporcao_horas_clientes
        executarAuditoriaGenerica('proporcao_horas_clientes', '5 - Proporçao horas interno x cliente');
    } catch (err) {
        console.error('Erro ao iniciar auditoria proporcao_horas_clientes:', err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria. Verifique o console do navegador.');
    }
}

// Helper para chamar a auditoria de classificacao das tarefas - internas
function executarAuditoriaClassificacaoTarefasInternas() {
    try {
        console.log('executarAuditoriaClassificacaoTarefasInternas() called');
        // rota backend: /api/auditoria/classificacao_tarefas_internas
        executarAuditoriaGenerica('classificacao_tarefas_internas', '6 - Classificacao das Tarefas - Tipo');
    } catch (err) {
        console.error('Erro ao iniciar auditoria classificacao_tarefas_internas:', err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria. Verifique o console do navegador.');
    }
}

// Helper para chamar a auditoria de tarefas sem data estimada interna
function executarAuditoriaTarefasSemDataInternas() {
    try {
        console.log('executarAuditoriaTarefasSemDataInternas() called');
        // rota backend: /api/auditoria/tarefas_sem_data_internas
        executarAuditoriaGenerica('tarefas_sem_data_internas', '7 - Tarefas sem data estimada de entrega interna');
    } catch (err) {
        console.error('Erro ao iniciar auditoria tarefas_sem_data_internas:', err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria. Verifique o console do navegador.');
    }
}

// Helper para chamar a auditoria de tarefas sem data estimada externa
// (Removida) executarAuditoriaTarefasSemDataExternas - audit 8 agora Ã© 'classificacao_projetos'

// --- Novos helpers solicitados (9,10,14,15,17) ---
function executarAuditoriaCheckinGestor() {
    try {
        console.log('executarAuditoriaCheckinGestor() called');
        // slug atualizado para corresponder Ã  rota backend: /api/auditoria/tarefas_checkin_gestor
        executarAuditoriaGenerica('tarefas_checkin_gestor', '9 - Tarefa de Check in - Gestor');
    } catch (err) {
        console.error(err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria de Check in - Gestor.');
    }
}

function executarAuditoriaTarefasDaily() {
    try {
        console.log('executarAuditoriaTarefasDaily() called');
        // usar slug 'daily' que corresponde Ã  rota backend /api/auditoria/daily
        executarAuditoriaGenerica('daily', '10 - Tarefas de Daily');
    } catch (err) {
        console.error(err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria de Tarefas de Daily.');
    }
}

function executarAuditoriaPontoEletronico() {
    try {
        console.log('executarAuditoriaPontoEletronico() called');
        executarAuditoriaGenerica('ponto_eletronico', '14 - Ponto Eletronico');
    } catch (err) {
        console.error(err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria de Ponto Eletronico.');
    }
}

function executarAuditoriaValidacaoCheckin() {
    try {
        console.log('executarAuditoriaValidacaoCheckin() called');
        // usar slug que corresponde Ã  rota backend: /api/auditoria/tarefas_checkin_playpause
        executarAuditoriaGenerica('tarefas_checkin_playpause', '15 - Validacao de check in - Play/Pause');
    } catch (err) {
        console.error(err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria de Validacao de Check in.');
    }
}

function executarAuditoriaClassificacaoProjeto() {
    try {
        console.log('executarAuditoriaClassificacaoProjeto() called');
        // usar slug do backend: /api/auditoria/classificacao_projetos
        executarAuditoriaGenerica('classificacao_projetos', '8 - Classificacao das tarefas - Projeto');
    } catch (err) {
        console.error(err);
        showMessage('Erro', 'Nao foi possivel iniciar a auditoria de Classificacao - Projeto.');
    }
}

// Exibe a mesma interface de filtro de data para outras auditorias (placeholder visual)
function executarAuditoriaGenerica(codigoAuditoria, titulo) {
    console.log(`executarAuditoriaGenerica called â€” codigoAuditoria=${codigoAuditoria}, titulo=${titulo}`);
    const modalLabel = document.getElementById('resultadoModalLabel');
    const modalBody = document.getElementById('resultadoModalBody');
    if (modalLabel) modalLabel.textContent = titulo || 'Executar Auditoria';
    if (modalBody) {
        modalBody.innerHTML = `
            <div class="auditoria-modal">
                <p>Selecione o Periodo para a auditoria:</p>
                <div class="auditoria-actions" style="display:flex; gap: 12px; flex-wrap: wrap; align-items: center;">
                    <button class="action-btn success" id="btnPeriodoTodo">
                        <i class="fas fa-calendar-check"></i>
                        Gerar Periodo inteiro
                    </button>
                    <div style="display:flex; gap:8px; align-items:center;">
                        <input type="text" id="inputPeriodo" placeholder="MM/AAAA" style="padding:8px 10px; border:1px solid #ccc; border-radius:6px; width:120px;" maxlength="7" />
                        <button class="action-btn info" id="btnGerarPeriodo">
                            <i class="fas fa-filter"></i>
                            Gerar Periodo
                        </button>
                    </div>
                    <div style="width:100%; margin-top:12px;">
                        <label style="font-size:12px; color:#666; display:block; margin-bottom:4px;">Setores (opcional):</label>
                        ${buildSetorSelectHtml('selectSetorAud')}
                    </div>
                    <div style="font-size:12px; color:#666; width:100%; margin-top:6px;">
                        Formato aceito: MM/AAAA (ex.: 07/2025) ou escolha Periodo inteiro.
                    </div>
                </div>
            </div>
        `;

        const btnPeriodoTodo = document.getElementById('btnPeriodoTodo');
        const btnGerarPeriodo = document.getElementById('btnGerarPeriodo');
        const inputPeriodo = document.getElementById('inputPeriodo');

        const enviarGenerico = (filtro) => {
            showLoading();
            const setores = getSelectedSetores('selectSetorAud');
            fetch(`/api/auditoria/${encodeURIComponent(codigoAuditoria)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({ filtro_data: filtro, setores: setores })
            })
                .then(async (res) => {
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(data?.erro || data?.message || 'Falha ao executar auditoria');
                    showMessage('Auditoria enviada', `A auditoria foi executada com sucesso (${data.filtro_utilizado || filtro}). O arquivo sera gerado na pasta padrao.`);
                    closeModal();
                })
                .catch((err) => {
                    console.error(err);
                    showMessage('Erro na Auditoria', String(err.message || err));
                })
                .finally(() => {
                    hideLoading();
                });
        };

        if (btnPeriodoTodo) btnPeriodoTodo.onclick = () => enviarGenerico('periodo_todo');
        if (btnGerarPeriodo) btnGerarPeriodo.onclick = () => {
            const valor = (inputPeriodo?.value || '').trim();
            if (!/^\d{2}\/\d{4}$/.test(valor)) {
                showMessage('Periodo invalido', 'Informe no formato MM/AAAA, por exemplo 07/2025.');
                return;
            }
            enviarGenerico(valor);
        };
    }
    if (resultadoModal) resultadoModal.classList.add('show');
}

function enviarAuditoria(filtro) {
    showLoading();
    fetch('/api/auditoria/horas_esperadas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ filtro_data: filtro })
    })
        .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.erro || data?.message || 'Falha ao executar auditoria');
            showMessage('Auditoria enviada', `A auditoria foi executada com sucesso (${data.filtro_utilizado}). O arquivo sera gerado na pasta padrao.`);
            closeModal();
        })
        .catch((err) => {
            console.error(err);
            showMessage('Erro na Auditoria', String(err.message || err));
        })
        .finally(() => {
            hideLoading();
        });
}

function enviarAuditoriaProjuris(filtro) {
    showLoading();
    const setores = getSelectedSetores('selectSetorAudProjuris');
    fetch('/api/auditoria/horas_esperadas_projuris', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ filtro_data: filtro, setores: setores })
    })
        .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.erro || data?.message || 'Falha ao executar auditoria Projuris');
            showMessage('Auditoria Projuris enviada', `A auditoria Projuris foi executada com sucesso (${data.filtro_utilizado}). O arquivo sera gerado na pasta padrao.`);
            closeModal();
        })
        .catch((err) => {
            console.error(err);
            showMessage('Erro na Auditoria Projuris', String(err.message || err));
        })
        .finally(() => {
            hideLoading();
        });
}

// Expor Funçoes importantes no escopo global para chamadas inline (onclick)
try {
    window.executarAuditoriaGenerica = executarAuditoriaGenerica;
    window.executarAuditoriaFechadasSemAlocados = executarAuditoriaFechadasSemAlocados;
    window.executarAuditoriaTarefasSemAlocados = executarAuditoriaTarefasSemAlocados;
    window.executarAuditoria = executarAuditoria;
    window.executarAuditoriaHorasEsperadasProjuris = executarAuditoriaHorasEsperadasProjuris;
    window.enviarAuditoria = enviarAuditoria;
    window.enviarAuditoriaProjuris = enviarAuditoriaProjuris;
    window.executarAuditoriaTarefasAtraso = executarAuditoriaTarefasAtraso;
    window.executarAuditoriaProporcaoHorasClientes = executarAuditoriaProporcaoHorasClientes;
    window.executarAuditoriaClassificacaoTarefasInternas = executarAuditoriaClassificacaoTarefasInternas;
    window.executarAuditoriaTarefasSemDataInternas = executarAuditoriaTarefasSemDataInternas;
    // novos exposures
    window.executarAuditoriaCheckinGestor = executarAuditoriaCheckinGestor;
    window.executarAuditoriaTarefasDaily = executarAuditoriaTarefasDaily;
    window.executarAuditoriaPontoEletronico = executarAuditoriaPontoEletronico;
    window.executarAuditoriaValidacaoCheckin = executarAuditoriaValidacaoCheckin;
    window.executarAuditoriaClassificacaoProjeto = executarAuditoriaClassificacaoProjeto;
    window.abrirPainelAuditoria = abrirPainelAuditoria;
    window.fecharPainelAuditoria = fecharPainelAuditoria;
    // Funçoes de seleÃ§Ã£o de setores
    window.toggleSetorDropdown = toggleSetorDropdown;
    window.updateSetorLabel = updateSetorLabel;
    window.selectAllSetores = selectAllSetores;
    window.clearAllSetores = clearAllSetores;
    window.getSelectedSetores = getSelectedSetores;
    // Funçoes de seleÃ§Ã£o de auditorias
    window.toggleAuditoriaDropdown = toggleAuditoriaDropdown;
    window.updateAuditoriaLabel = updateAuditoriaLabel;
    window.selectAllAuditorias = selectAllAuditorias;
    window.clearAllAuditorias = clearAllAuditorias;
    window.getSelectedAuditorias = getSelectedAuditorias;
    // Funçoes de seleÃ§Ã£o de destinatários
    window.toggleDestinatariosDropdown = toggleDestinatariosDropdown;
    window.updateDestinatariosLabel = updateDestinatariosLabel;
    window.selectAllDestinatarios = selectAllDestinatarios;
    window.clearAllDestinatarios = clearAllDestinatarios;
    window.getSelectedDestinatarios = getSelectedDestinatarios;
    window.filterDestinatarios = filterDestinatarios;
} catch (err) {
    console.warn('Nao foi possivel expor Funçoes globalmente:', err);
}

// FunÃ§Ã£o para construir seletor de auditorias com checkboxes
function buildAuditoriaSelectHtml(elementId) {
    const checkboxes = AUDITORIAS_DISPONIVEIS.map((aud, idx) => `
        <label style="display:flex; align-items:center; gap:8px; padding:8px 10px; cursor:pointer; border-radius:4px; transition: background 0.2s; border-left:3px solid #${aud.category === 'horas' ? '2196F3' : aud.category === 'tarefas' ? '4CAF50' : aud.category === 'validacao' ? 'FF9800' : 'FF5722'};" 
               onmouseover="this.style.background='#f0f0f0'" 
               onmouseout="this.style.background='transparent'">
            <input type="checkbox" class="auditoria-checkbox-${elementId}" value="${aud.id}" style="cursor:pointer; width:18px; height:18px;" onchange="updateAuditoriaLabel('${elementId}')">
            <div style="flex:1;">
                <span style="font-weight:600; font-size:14px; color:#333;">${aud.number} - ${aud.nome}</span>
                <span style="font-size:11px; color:#999; display:block; margin-top:2px;">${aud.category}</span>
            </div>
        </label>
    `).join('');

    return `
        <div style="position:relative; width:100%;">
            <div id="${elementId}-display" style="padding:10px 12px; border:1px solid #ddd; border-radius:6px; background:white; cursor:pointer; min-height:42px; display:flex; align-items:center; justify-content:space-between; box-shadow:0 2px 4px rgba(0,0,0,0.05);" onclick="toggleAuditoriaDropdown('${elementId}')">
                <span id="${elementId}-label" style="color:#666; font-weight:500;">Selecionar auditorias...</span>
                <i class="fas fa-chevron-down" style="font-size:12px; color:#999; transition: transform 0.3s;"></i>
            </div>
            <div id="${elementId}-dropdown" style="display:none; position:absolute; top:100%; left:0; right:0; margin-top:6px; background:white; border:1px solid #ddd; border-radius:6px; max-height:400px; overflow-y:auto; z-index:1000; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                <div style="padding:10px; border-bottom:1px solid #eee; background:#f9f9f9; display:flex; gap:8px; position:sticky; top:0;">
                    <button onclick="selectAllAuditorias('${elementId}'); event.stopPropagation();" style="flex:1; padding:8px 12px; background:#2196F3; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px; font-weight:600; transition: background 0.2s;" onmouseover="this.style.background='#1976D2'" onmouseout="this.style.background='#2196F3'">
                        <i class="fas fa-check-double"></i> Selecionar Todos
                    </button>
                    <button onclick="clearAllAuditorias('${elementId}'); event.stopPropagation();" style="flex:1; padding:8px 12px; background:#f44336; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px; font-weight:600; transition: background 0.2s;" onmouseover="this.style.background='#da190b'" onmouseout="this.style.background='#f44336'">
                        <i class="fas fa-times"></i> Limpar Todos
                    </button>
                </div>
                <div style="padding:8px;">
                    ${checkboxes}
                </div>
            </div>
        </div>
    `;
}

// FunÃ§Ã£o para abrir/fechar dropdown de auditorias
function toggleAuditoriaDropdown(elementId) {
    const dropdown = document.getElementById(`${elementId}-dropdown`);
    const display = document.getElementById(`${elementId}-display`);
    const icon = display.querySelector('i');
    const isVisible = dropdown.style.display === 'block';

    // Fechar todos os outros dropdowns
    document.querySelectorAll('[id$="-dropdown"]').forEach(d => {
        if (d !== dropdown) d.style.display = 'none';
    });

    dropdown.style.display = isVisible ? 'none' : 'block';
    icon.style.transform = isVisible ? 'rotate(0deg)' : 'rotate(180deg)';

    if (!isVisible) {
        setTimeout(() => {
            const closeHandler = (e) => {
                if (!e.target.closest(`#${elementId}-display`) && !e.target.closest(`#${elementId}-dropdown`)) {
                    dropdown.style.display = 'none';
                    icon.style.transform = 'rotate(0deg)';
                    document.removeEventListener('click', closeHandler);
                }
            };
            document.addEventListener('click', closeHandler);
        }, 100);
    }

    updateAuditoriaLabel(elementId);
}

// FunÃ§Ã£o para atualizar o label com auditorias selecionadas
function updateAuditoriaLabel(elementId) {
    const checkboxes = document.querySelectorAll(`.auditoria-checkbox-${elementId}:checked`);
    const label = document.getElementById(`${elementId}-label`);

    if (checkboxes.length === 0) {
        label.textContent = 'Selecionar auditorias...';
        label.style.color = '#999';
    } else if (checkboxes.length === AUDITORIAS_DISPONIVEIS.length) {
        label.textContent = 'Todas as auditorias selecionadas';
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    } else if (checkboxes.length <= 2) {
        const nomes = Array.from(checkboxes).map(cb => {
            const aud = AUDITORIAS_DISPONIVEIS.find(a => a.id === cb.value);
            return aud ? `${aud.number}` : cb.value;
        }).join(', ');
        label.textContent = nomes;
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    } else {
        label.textContent = `${checkboxes.length} auditorias selecionadas`;
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    }
}

// FunÃ§Ã£o para selecionar todas as auditorias
function selectAllAuditorias(elementId) {
    document.querySelectorAll(`.auditoria-checkbox-${elementId}`).forEach(cb => cb.checked = true);
    updateAuditoriaLabel(elementId);
}

// FunÃ§Ã£o para limpar todas as auditorias
function clearAllAuditorias(elementId) {
    document.querySelectorAll(`.auditoria-checkbox-${elementId}`).forEach(cb => cb.checked = false);
    updateAuditoriaLabel(elementId);
}

// FunÃ§Ã£o para obter auditorias selecionadas
function getSelectedAuditorias(elementId) {
    const checkboxes = document.querySelectorAll(`.auditoria-checkbox-${elementId}:checked`);
    if (checkboxes.length === 0) return null;
    return Array.from(checkboxes).map(cb => cb.value);
}

// FunÃ§Ã£o para construir seletor de destinatários com checkboxes
function buildDestinatariosSelectHtml(elementId, destinatarios = []) {
    const checkboxes = destinatarios.map((dest, idx) => `
        <label style="display:flex; align-items:center; gap:8px; padding:8px 10px; cursor:pointer; border-radius:4px; transition: background 0.2s;" 
               onmouseover="this.style.background='#f0f0f0'" 
               onmouseout="this.style.background='transparent'">
            <input type="checkbox" class="destinatario-checkbox-${elementId}" value="${dest.email}" style="cursor:pointer; width:18px; height:18px;" onchange="updateDestinatariosLabel('${elementId}')">
            <div style="flex:1;">
                <span style="font-weight:500; font-size:14px; color:#333;">${dest.nome}</span>
                <span style="font-size:11px; color:#999; display:block; margin-top:2px;">${dest.email}</span>
            </div>
        </label>
    `).join('');

    return `
        <div style="position:relative; width:100%;">
            <div id="${elementId}-display" style="padding:10px 12px; border:1px solid #ddd; border-radius:6px; background:white; cursor:pointer; min-height:42px; display:flex; align-items:center; justify-content:space-between; box-shadow:0 2px 4px rgba(0,0,0,0.05);" onclick="toggleDestinatariosDropdown('${elementId}')">
                <span id="${elementId}-label" style="color:#666; font-weight:500;">Selecionar destinatários...</span>
                <i class="fas fa-chevron-down" style="font-size:12px; color:#999; transition: transform 0.3s;"></i>
            </div>
            <div id="${elementId}-dropdown" style="display:none; position:absolute; top:100%; left:0; right:0; margin-top:6px; background:white; border:1px solid #ddd; border-radius:6px; max-height:400px; overflow-y:auto; z-index:1000; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">
                <div style="padding:10px; border-bottom:1px solid #eee; background:#f9f9f9; display:flex; gap:8px; position:sticky; top:0;">
                    <input type="text" id="${elementId}-search" class="destinatarios-search" placeholder="Pesquisar..." style="flex:1; padding:8px 10px; border:1px solid #ddd; border-radius:4px; font-size:12px;" onkeyup="filterDestinatarios('${elementId}')">
                    <button onclick="selectAllDestinatarios('${elementId}'); event.stopPropagation();" style="flex:0 0 auto; padding:8px 12px; background:#2196F3; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px; font-weight:600; transition: background 0.2s; white-space:nowrap;" onmouseover="this.style.background='#1976D2'" onmouseout="this.style.background='#2196F3'">
                        <i class="fas fa-check-double"></i> Todos
                    </button>
                    <button onclick="clearAllDestinatarios('${elementId}'); event.stopPropagation();" style="flex:0 0 auto; padding:8px 12px; background:#f44336; color:white; border:none; border-radius:4px; cursor:pointer; font-size:12px; font-weight:600; transition: background 0.2s; white-space:nowrap;" onmouseover="this.style.background='#da190b'" onmouseout="this.style.background='#f44336'">
                        <i class="fas fa-times"></i> Limpar
                    </button>
                </div>
                <div style="padding:8px;" id="${elementId}-items">
                    ${checkboxes}
                </div>
            </div>
        </div>
    `;
}

// FunÃ§Ã£o para abrir/fechar dropdown de destinatários
function toggleDestinatariosDropdown(elementId) {
    const dropdown = document.getElementById(`${elementId}-dropdown`);
    const display = document.getElementById(`${elementId}-display`);
    const icon = display.querySelector('i');
    const isVisible = dropdown.style.display === 'block';

    // Fechar todos os outros dropdowns
    document.querySelectorAll('[id$="-dropdown"]').forEach(d => {
        if (d !== dropdown) d.style.display = 'none';
    });

    dropdown.style.display = isVisible ? 'none' : 'block';
    icon.style.transform = isVisible ? 'rotate(0deg)' : 'rotate(180deg)';

    if (!isVisible) {
        setTimeout(() => {
            const closeHandler = (e) => {
                if (!e.target.closest(`#${elementId}-display`) && !e.target.closest(`#${elementId}-dropdown`)) {
                    dropdown.style.display = 'none';
                    icon.style.transform = 'rotate(0deg)';
                    document.removeEventListener('click', closeHandler);
                }
            };
            document.addEventListener('click', closeHandler);
        }, 100);
    }

    updateDestinatariosLabel(elementId);
}

// FunÃ§Ã£o para filtrar destinatários na busca
function filterDestinatarios(elementId) {
    const searchInput = document.getElementById(`${elementId}-search`);
    const searchTerm = searchInput.value.toLowerCase();
    const items = document.getElementById(`${elementId}-items`);
    const labels = items.querySelectorAll('label');

    labels.forEach(label => {
        const text = label.textContent.toLowerCase();
        label.style.display = text.includes(searchTerm) ? 'flex' : 'none';
    });
}

// FunÃ§Ã£o para atualizar o label com destinatários selecionados
function updateDestinatariosLabel(elementId) {
    const checkboxes = document.querySelectorAll(`.destinatario-checkbox-${elementId}:checked`);
    const label = document.getElementById(`${elementId}-label`);

    if (checkboxes.length === 0) {
        label.textContent = 'Selecionar destinatários...';
        label.style.color = '#999';
    } else if (checkboxes.length <= 2) {
        const nomes = Array.from(checkboxes).map(cb => {
            const parent = cb.closest('label');
            const nome = parent.querySelector('span').textContent;
            return nome;
        }).join(', ');
        label.textContent = nomes;
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    } else {
        label.textContent = `${checkboxes.length} destinatários selecionados`;
        label.style.color = '#2196F3';
        label.style.fontWeight = '600';
    }
}

// FunÃ§Ã£o para selecionar todos os destinatários
function selectAllDestinatarios(elementId) {
    const items = document.getElementById(`${elementId}-items`);
    const visibleLabels = Array.from(items.querySelectorAll('label')).filter(l => l.style.display !== 'none');
    visibleLabels.forEach(label => {
        const cb = label.querySelector(`input[type="checkbox"]`);
        if (cb) cb.checked = true;
    });
    updateDestinatariosLabel(elementId);
}

// FunÃ§Ã£o para limpar todos os destinatários
function clearAllDestinatarios(elementId) {
    document.querySelectorAll(`.destinatario-checkbox-${elementId}`).forEach(cb => cb.checked = false);
    updateDestinatariosLabel(elementId);
}

// FunÃ§Ã£o para obter destinatários selecionados
function getSelectedDestinatarios(elementId) {
    const checkboxes = document.querySelectorAll(`.destinatario-checkbox-${elementId}:checked`);
    if (checkboxes.length === 0) return null;
    return Array.from(checkboxes).map(cb => cb.value);
}



// --- Funçoes de Exibiçao de Modais ---

/**
 * Exibe uma mensagem simples em um modal.
 * @param {string} title - O Titulo do modal.
 * @param {string} body - O conteudo do corpo do modal (pode conter HTML).
 */
function showMessage(title, body) {
    if (!messageModal) {
        console.error("Modal de mensagem não encontrado. Exibindo alerta como fallback.");
        alert(`${title}\n\n${body}`);
        return;
    }
    try {
        const modalLabel = document.getElementById('messageModalLabel');
        const modalBody = document.getElementById('messageModalBody');

        if (modalLabel) modalLabel.textContent = title;
        if (modalBody) modalBody.innerHTML = body;

        messageModal.classList.add('show');
    } catch (e) {
        console.error("Erro ao mostrar mensagem no modal:", e);
        alert(`${title}\n\n${body}`); // Fallback
    }
}

/**
 * Fecha o modal de mensagem
 */
function closeMessageModal() {
    if (messageModal) {
        messageModal.classList.remove('show');
    }
}

/**
 * Fecha o modal de resultados
 */
function closeModal() {
    if (resultadoModal) {
        resultadoModal.classList.remove('show', 'modal-fullscreen');
    }
}

/**
 * Cria e exibe uma tabela de dados detalhados dentro do modal de resultados.
 * @param {string} title - O Titulo para o modal.
 * @param {Array<Object>} data - Um array de objetos a serem exibidos na tabela.
 */
function showDataInModal(title, data) {
    console.log('=== DEBUG SHOW DATA IN MODAL ===');
    console.log('Titulo recebido:', title);
    console.log('Dados recebidos:', data);
    console.log('Tipo de dados:', typeof data);
    console.log('Ã‰ array?', Array.isArray(data));
    console.log('Tamanho dos dados:', data ? data.length : 'N/A');

    if (!resultadoModal) {
        console.error("O modal de resultados não foi encontrado. A Exibiçao foi cancelada.");
        showMessage("Erro de Interface", "Nao foi possivel exibir a janela de resultados.");
        return;
    }

    const modalLabel = document.getElementById('resultadoModalLabel');
    const modalBody = document.getElementById('resultadoModalBody');

    console.log('Modal label encontrado:', !!modalLabel);
    console.log('Modal body encontrado:', !!modalBody);

    if (modalLabel) modalLabel.innerText = title;
    if (modalBody) modalBody.innerHTML = ""; // Limpa conteudo anterior

    if (!Array.isArray(data) || data.length === 0) {
        console.log('Dados vazios ou não sÃ£o array');
        if (modalBody) modalBody.innerHTML = `
            <div class="text-center text-muted p-5">
                <i class="fas fa-inbox fa-3x mb-3"></i>
                <h5>Nenhum resultado encontrado</h5>
                <p>Nao há dados para exibir no momento.</p>
            </div>`;
    } else {
        console.log('Processando dados...');
        // Verifica se sÃ£o dados de Especificaçoes (formato especial)
        const isEspecificacoes = title.includes('Especificaçoes');
        console.log('Ã‰ Especificaçoes?', isEspecificacoes);

        // ConfiguraÃ§Ãµes de paginacao
        const ITEMS_PER_PAGE = 50; // Mostra apenas 50 itens por vez
        let currentPage = 1;
        let filteredData = [...data]; // CÃ³pia dos dados para filtros

        // Verifica se Ã© "usuarios Atuais runrun.it" ou "Ver usuarios Legado runrun.it" para aplicar layout especial
        const isUsuariosAtuais = title.includes('usuarios Atuais');
        const isUsuariosLegado = title.includes('usuarios Legado');
        const isUsuariosEspecial = isUsuariosAtuais || isUsuariosLegado;

        // Adiciona barra de pesquisa e controles de paginacao
        const searchContainer = document.createElement('div');
        searchContainer.className = 'search-container';

        if (isUsuariosEspecial) {
            // Para usuarios atuais e legado - apenas barra de pesquisa, sem paginacao
            const placeholder = isUsuariosAtuais ? "Pesquisar usuarios..." : "Pesquisar usuarios legado...";
            const countText = isUsuariosAtuais ? "usuarios encontrados" : "usuarios legado encontrados";
            searchContainer.innerHTML = `
                 <div class="search-input-wrapper">
                     <input type="text" class="search-input" placeholder="${placeholder}" id="searchInput">
                     <span class="search-count" id="resultCount">${data.length} ${countText}</span>
                 </div>
             `;
        } else {
            // Para outros tipos - com paginacao
            searchContainer.innerHTML = `
                 <div class="search-input-wrapper">
                     <input type="text" class="search-input" placeholder="Pesquisar..." id="searchInput">
                     <span class="search-count" id="resultCount">${data.length} resultados</span>
                 </div>
                 <div class="pagination-controls">
                     <span class="pagination-info">PÃ¡gina:</span>
                     <select id="pageSelect" class="page-select">
                     </select>
                     <span class="pagination-info">de <span id="totalPages">1</span></span>
                 </div>
             `;
        }
        modalBody.appendChild(searchContainer);

        if (isEspecificacoes) {
            // Cria tabela para Especificaçoes com design melhorado
            const tableContainer = document.createElement('div');
            tableContainer.className = 'table-container';

            // Cria wrapper para scroll interno
            const tableWrapper = document.createElement('div');
            tableWrapper.className = 'table-wrapper';

            const table = document.createElement("table");
            table.classList.add("table");
            table.id = "especificacoesTable";

            // Cria cabecalho da tabela
            const thead = document.createElement("thead");
            thead.innerHTML = `
                <tr>
                    <th style="width: 8%; min-width: 60px; text-align: center;">#</th>
                    <th style="width: 92%;">Descricao da Especificacao</th>
                </tr>
            `;

            // Cria tbody vazio que sera preenchido dinamicamente
            const tbody = document.createElement("tbody");
            tbody.id = "especificacoesTableBody";

            table.appendChild(thead);
            table.appendChild(tbody);
            tableWrapper.appendChild(table);
            tableContainer.appendChild(tableWrapper);
            modalBody.appendChild(tableContainer);

            // Funcao para renderizar apenas os itens da pagina atual
            function renderCurrentPage() {
                const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
                const endIndex = startIndex + ITEMS_PER_PAGE;
                const pageData = filteredData.slice(startIndex, endIndex);

                tbody.innerHTML = ''; // Limpa o tbody

                pageData.forEach((item, index) => {
                    const globalIndex = startIndex + index;
                    let descricao = '';

                    if (typeof item === 'object' && item !== null) {
                        const campos = [];

                        // Adiciona campos relevantes se existirem
                        if (item.DESCR_PROD_BU) campos.push(`Produto: ${item.DESCR_PROD_BU}`);
                        if (item.RAZAO_SOCIAL) campos.push(`Cliente: ${item.RAZAO_SOCIAL}`);
                        if (item.NR_CONTRATO) campos.push(`Numero do Contrato: ${item.NR_CONTRATO}`);
                        if (item.CNPJ_RADICAL) campos.push(`CNPJ: ${item.CNPJ_RADICAL}`);
                        if (item.COD_PRODUTO) campos.push(`Codigo: ${item.COD_PRODUTO}`);
                        if (item.BU_DEPARTAMENTO) campos.push(`Departamento: ${item.BU_DEPARTAMENTO}`);
                        if (item.TIPO_SISTEMATICA) campos.push(`Sistematica: ${item.TIPO_SISTEMATICA}`);
                        if (item.VALOR_HONORARIO && !isNaN(item.VALOR_HONORARIO)) {
                            campos.push(`Valor: R$ ${item.VALOR_HONORARIO.toLocaleString('pt-BR')}`);
                        }

                        if (campos.length === 0) {
                            const valoresValidos = Object.entries(item)
                                .filter(([key, value]) => value !== null && value !== undefined && value !== '' && !isNaN(value) || (typeof value === 'string' && value.trim() !== ''))
                                .map(([key, value]) => `${key}: ${value}`)
                                .slice(0, 5);

                            if (valoresValidos.length > 0) {
                                descricao = valoresValidos.join(' | ');
                            } else {
                                descricao = 'Dados disponiveis mas sem informacoes principais';
                            }
                        } else {
                            descricao = campos.join(' | ');
                        }
                    } else if (typeof item === 'string') {
                        descricao = item;
                    } else {
                        descricao = String(item);
                    }

                    const row = document.createElement("tr");
                    row.innerHTML = `
                        <td class="fw-bold text-center text-primary" style="font-size: 14px;">${globalIndex + 1}</td>
                        <td style="font-size: 15px; line-height: 1.4;">${descricao}</td>
                    `;
                    tbody.appendChild(row);
                });
            }

            // Funcao para atualizar controles de paginação
            function updatePagination() {
                const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
                const pageSelect = document.getElementById('pageSelect');
                const totalPagesSpan = document.getElementById('totalPages');

                totalPagesSpan.textContent = totalPages;

                // Atualiza o select de pÃ¡ginas
                pageSelect.innerHTML = '';
                for (let i = 1; i <= totalPages; i++) {
                    const option = document.createElement('option');
                    option.value = i;
                    option.textContent = i;
                    if (i === currentPage) option.selected = true;
                    pageSelect.appendChild(option);
                }

                // Atualiza contador de resultados
                const resultCount = document.getElementById('resultCount');
                resultCount.textContent = `${filteredData.length} resultados`;
                resultCount.className = filteredData.length === 0 ? 'search-count error' : 'search-count';
            }

            // Funcao para filtrar dados
            function filterData(searchTerm) {
                if (!searchTerm) {
                    filteredData = [...data];
                } else {
                    filteredData = data.filter(item => {
                        if (typeof item === 'object' && item !== null) {
                            return Object.values(item).some(value =>
                                String(value).toLowerCase().includes(searchTerm.toLowerCase())
                            );
                        }
                        return String(item).toLowerCase().includes(searchTerm.toLowerCase());
                    });
                }
                currentPage = 1; // Volta para primeira pÃ¡gina
                renderCurrentPage();
                updatePagination();
            }

            // Event listeners
            const searchInput = document.getElementById('searchInput');
            const pageSelect = document.getElementById('pageSelect');

            // Debounce para pesquisa (otimiza performance)
            let searchTimeout;
            searchInput.addEventListener('input', function () {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    filterData(this.value);
                }, 300); // Aguarda 300ms apos parar de digitar
            });

            pageSelect.addEventListener('change', function () {
                currentPage = parseInt(this.value);
                renderCurrentPage();
            });

            // Renderiza primeira pÃ¡gina
            renderCurrentPage();
            updatePagination();

        } else {
            // Processamento para usuarios do runrun.it e outros dados (mantÃ©m lÃ³gica original)
            const isUsuarios = data[0] && data[0].hasOwnProperty("ID_UP") && data[0].hasOwnProperty("NOME");
            console.log('E usuarios?', isUsuarios);
            console.log('Primeiro item:', data[0]);

            if (isUsuarios) {
                console.log('Processando dados de usuarios...');

                // Verifica se Ã© "usuarios Atuais runrun.it" ou "Ver usuarios Legado runrun.it" para aplicar layout especial
                const isUsuariosAtuais = title.includes('usuarios Atuais');
                const isUsuariosLegado = title.includes('usuarios Legado');
                const isUsuariosEspecial = isUsuariosAtuais || isUsuariosLegado;

                let tableContainer, tableWrapper, table;

                if (isUsuariosEspecial) {
                    // Layout especial para usuarios atuais e legado - tabela maior sem paginacao
                    tableContainer = document.createElement('div');
                    tableContainer.className = isUsuariosAtuais ? 'table-container usuarios-atuais' : 'table-container usuarios-legado';

                    // Cria wrapper para scroll interno
                    tableWrapper = document.createElement('div');
                    tableWrapper.className = 'table-wrapper';

                    table = document.createElement("table");
                    table.classList.add("table");
                    table.id = isUsuariosAtuais ? "usuariosAtuaisTable" : "usuariosLegadoTable";
                } else {
                    // Layout padrao para outros tipos de usuarios
                    tableContainer = document.createElement('div');
                    tableContainer.className = 'table-container';

                    // Cria wrapper para scroll interno
                    tableWrapper = document.createElement('div');
                    tableWrapper.className = 'table-wrapper';

                    table = document.createElement("table");
                    table.classList.add("table");
                    table.id = "usuariosTable";
                }

                // Cabeçalho otimizado para usuarios
                const thead = document.createElement("thead");
                thead.innerHTML = `
                    <tr>
                        <th>ID UP</th>
                        <th>ID RR</th>
                        <th>Nome</th>
                        <th>Email</th>
                        <th>Cargo</th>
                        <th>Gerente</th>
                        <th>Setor</th>
                        <th>Departamento</th>
                        <th>Filtro BI</th>
                        <th>Data Criacao</th>
                        <th>Mudança</th>
                        <th>Status</th>
                    </tr>
                `;

                const tbody = document.createElement("tbody");
                data.forEach(item => {
                    const row = document.createElement("tr");

                    // Determina o status baseado nos dados
                    let status = 'Ativo';
                    let statusClass = 'status-badge success';

                    // Formata a data de mudança para comparação - exibe exatamente como está no banco
                    let mudancaDate = null;
                    if (item.MUDANÇA) {
                        // Se for uma string de data ISO, converte para formato brasileiro
                        if (typeof item.MUDANÇA === 'string' && item.MUDANÇA.includes('T')) {
                            const data = new Date(item.MUDANÇA);
                            if (!isNaN(data)) {
                                mudancaDate = data.toLocaleDateString('pt-BR');
                            } else {
                                mudancaDate = item.MUDANÇA; // Mantém o valor original se não conseguir converter
                            }
                        } else {
                            mudancaDate = item.MUDANÇA; // Mantém o valor original
                        }
                    }

                    // Lógica de status baseada na data de mudança
                    if (mudancaDate === '30/12/2025') {
                        status = 'Ativo';
                        statusClass = 'status-badge success';
                    } else {
                        status = 'Legado';
                        statusClass = 'status-badge warning';
                    }

                    row.innerHTML = `
                        <td class="fw-bold text-primary">${item.ID_UP || ''}</td>
                        <td class="text-secondary">${item.ID_RR || ''}</td>
                        <td class="fw-semibold">${item.NOME || ''}</td>
                        <td><small>${item.EMAIL || ''}</small></td>
                        <td><span class="status-badge info">${item.CARGO || ''}</span></td>
                        <td>${item.GERENTE || ''}</td>
                        <td>${item.SETOR || ''}</td>
                        <td>${item.DEPARTAMENTO || ''}</td>
                        <td><span class="status-badge info">${item.FILTRO_BI || ''}</span></td>
                        <td>${formatarData(item.DT_CRIACAO)}</td>
                        <td>${mudancaDate || 'N'}</td>
                        <td><span class="${statusClass}">${status}</span></td>
                    `;
                    tbody.appendChild(row);
                });

                table.appendChild(thead);
                table.appendChild(tbody);
                tableWrapper.appendChild(table);
                tableContainer.appendChild(tableWrapper);

                // Adicionar barra de pesquisa simples para carga de usuarios
                const isCargaUsuarios = title.includes('Carga usuarios -');
                if (isCargaUsuarios) {
                    const searchBar = document.createElement('div');
                    searchBar.className = 'simple-search-bar';
                    searchBar.innerHTML = `
                        <div class="search-bar-container">
                            <input type="text" id="simpleSearchInput" placeholder="ðŸ” Pesquisar usuarios..." class="simple-search-input">
                            <span class="search-results-count" id="simpleSearchCount">${data.length} resultados</span>
                        </div>
                    `;
                    modalBody.appendChild(searchBar);

                    // Adicionar funcionalidade de pesquisa
                    const searchInput = document.getElementById('simpleSearchInput');
                    const searchCount = document.getElementById('simpleSearchCount');

                    searchInput.addEventListener('input', function () {
                        const searchTerm = this.value.toLowerCase();
                        const rows = tbody.querySelectorAll('tr');
                        let visibleCount = 0;

                        rows.forEach(row => {
                            const text = row.textContent.toLowerCase();
                            if (text.includes(searchTerm)) {
                                row.style.display = '';
                                visibleCount++;
                            } else {
                                row.style.display = 'none';
                            }
                        });

                        searchCount.textContent = `${visibleCount} resultados`;
                        searchCount.className = visibleCount === 0 ? 'search-results-count no-results' : 'search-results-count';
                    });
                }

                modalBody.appendChild(tableContainer);

                // Adiciona funcionalidade de pesquisa
                const searchInput = document.getElementById('searchInput');
                const resultCount = document.getElementById('resultCount');

                searchInput.addEventListener('input', function () {
                    const searchTerm = this.value.toLowerCase();
                    const rows = tbody.querySelectorAll('tr');
                    let visibleCount = 0;

                    rows.forEach(row => {
                        const cells = row.querySelectorAll('td');
                        let found = false;

                        cells.forEach(cell => {
                            if (cell.textContent.toLowerCase().includes(searchTerm)) {
                                found = true;
                            }
                        });

                        row.style.display = found ? '' : 'none';
                        if (found) visibleCount++;
                    });

                    if (isUsuariosEspecial) {
                        const countText = isUsuariosAtuais ? "usuarios encontrados" : "usuarios legado encontrados";
                        resultCount.textContent = `${visibleCount} ${countText}`;
                    } else {
                        resultCount.textContent = `${visibleCount} resultados`;
                    }
                    resultCount.className = visibleCount === 0 ? 'search-count error' : 'search-count';
                });
            } else {
                // Tabela genÃ©rica para outros tipos de dados
                const columns = Object.keys(data[0] || {});

                const tableContainer = document.createElement('div');
                tableContainer.className = 'table-container';

                // Cria wrapper para scroll interno
                const tableWrapper = document.createElement('div');
                tableWrapper.className = 'table-wrapper';

                const table = document.createElement("table");
                table.classList.add("table");
                table.id = "dataTable";

                const thead = document.createElement("thead");
                thead.innerHTML = `<tr>${columns.map(col => `<th>${col}</th>`).join('')}</tr>`;

                const tbody = document.createElement("tbody");
                data.forEach(item => {
                    const row = document.createElement("tr");
                    columns.forEach(col => {
                        const td = document.createElement("td");
                        let valor = item[col];

                        // Formatacao de datas
                        if (typeof valor === 'string' && valor.includes('T') && valor.includes('-')) {
                            const dataFormatada = new Date(valor);
                            if (!isNaN(dataFormatada)) {
                                valor = dataFormatada.toLocaleString('pt-BR');
                            }
                        }

                        // Formatacao de valores nulos/vazios
                        if (valor === null || valor === undefined || valor === '') {
                            valor = '-';
                            td.className = 'text-muted';
                        }

                        td.textContent = valor;
                        row.appendChild(td);
                    });
                    tbody.appendChild(row);
                });

                table.appendChild(thead);
                table.appendChild(tbody);
                tableWrapper.appendChild(table);
                tableContainer.appendChild(tableWrapper);
                modalBody.appendChild(tableContainer);

                // Adiciona funcionalidade de pesquisa
                const searchInput = document.getElementById('searchInput');
                const resultCount = document.getElementById('resultCount');

                searchInput.addEventListener('input', function () {
                    const searchTerm = this.value.toLowerCase();
                    const rows = tbody.querySelectorAll('tr');
                    let visibleCount = 0;

                    rows.forEach(row => {
                        const cells = row.querySelectorAll('td');
                        let found = false;

                        cells.forEach(cell => {
                            if (cell.textContent.toLowerCase().includes(searchTerm)) {
                                found = true;
                            }
                        });

                        row.style.display = found ? '' : 'none';
                        if (found) visibleCount++;
                    });

                    resultCount.textContent = `${visibleCount} resultados`;
                    resultCount.className = visibleCount === 0 ? 'search-count error' : 'search-count';
                });
            }
        }
    }

    console.log('Exibindo modal...');
    console.log('Modal element:', resultadoModal);
    console.log('Modal classes before:', resultadoModal.className);

    // Verificar se Ã© a carga de usuarios para aplicar modal em tela cheia
    const isCargaUsuarios = title.includes('Carga usuarios -');
    if (isCargaUsuarios) {
        resultadoModal.classList.add('show', 'modal-fullscreen');
        console.log('Modal de carga de usuarios - aplicando tela cheia');
    } else {
        resultadoModal.classList.add('show');
    }

    console.log('Modal classes after:', resultadoModal.className);
    console.log('Modal display style:', window.getComputedStyle(resultadoModal).display);
    console.log('Modal position:', window.getComputedStyle(resultadoModal).position);
    console.log('Modal z-index:', window.getComputedStyle(resultadoModal).zIndex);
    console.log('Modal exibido com sucesso!');
}

// --- Lógica de Comunicacao com o Backend ---

/**
 * Busca dados de uma URL e os exibe no modal de resultados.
 * @param {string} url - A URL da API para buscar os dados.
 * @param {string} title - O Titulo a ser exibido no modal de resultados.
 */
function fetchAndShowDataInModal(url, title) {
    console.log(`Buscando dados de: ${url}`);
    showLoading();

    fetch(url, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        },
        mode: 'cors'
    })
        .then(response => {
            console.log('Status da resposta:', response.status);
            console.log('URL da resposta:', response.url);
            console.log('Headers da resposta:', [...response.headers.entries()]);

            if (!response.ok) {
                return response.text().then(text => {
                    console.log('Resposta de erro (texto):', text);
                    try {
                        const errorData = JSON.parse(text);
                        throw new Error(errorData.message || errorData.erro || `Erro na requisiÃ§Ã£o: ${response.statusText}`);
                    } catch (parseError) {
                        throw new Error(`Erro na requisiÃ§Ã£o: ${response.statusText}. Resposta: ${text}`);
                    }
                });
            }

            // Sempre lÃª como texto primeiro para tratar caracteres especiais
            return response.text().then(text => {
                console.log('Resposta bruta da API (texto):', text.substring(0, 500) + '...');
                console.log('Tamanho da resposta:', text.length);

                try {
                    // Tenta fazer parse do JSON
                    const data = JSON.parse(text);
                    console.log('Dados JSON parseados com sucesso');
                    return data;
                } catch (parseError) {
                    console.error('Erro ao fazer parse do JSON:', parseError);
                    console.error('Primeiros 1000 caracteres da resposta:', text.substring(0, 1000));

                    // Tenta limpar a resposta antes de fazer parse
                    try {
                        // Remove valores NaN que podem estar causando problemas
                        let cleanedText = text.replace(/:\s*NaN/g, ': null');
                        cleanedText = cleanedText.replace(/:\s*Infinity/g, ': null');
                        cleanedText = cleanedText.replace(/:\s*-Infinity/g, ': null');

                        const data = JSON.parse(cleanedText);
                        console.log('Dados JSON parseados apos limpeza');
                        return data;
                    } catch (secondParseError) {
                        console.error('Erro mesmo apos limpeza:', secondParseError);
                        throw new Error('Resposta da API não Ã© um JSON vÃ¡lido mesmo apos tentativa de limpeza');
                    }
                }
            });
        })
        .then(data => {
            console.log("Resposta da API processada:", data);
            console.log("Tipo dos dados:", typeof data);

            // Verifica se os dados sÃ£o diretamente um array
            if (Array.isArray(data)) {
                console.log("Dados recebidos sÃ£o diretamente um array");
                dataArray = data;
            } else {
                console.log("Chaves disponÃ­veis:", Object.keys(data));

                // Tenta encontrar o array de dados em diferentes chaves comuns
                if (title.includes('Especificaçoes')) {
                    // Para Especificaçoes, usa a chave especÃ­fica
                    dataArray = data.arquivos_carregados || data.dados || data.arquivos || data.usuarios || data;
                    console.log('Chave encontrada para Especificaçoes:', dataArray ? 'encontrada' : 'não encontrada');
                    console.log('Tipo da chave arquivos_carregados:', typeof data.arquivos_carregados);
                    if (data.arquivos_carregados) {
                        console.log('Tamanho do array arquivos_carregados:', data.arquivos_carregados.length);
                    }
                } else {
                    // Para outros tipos de dados, verifica chaves comuns
                    dataArray = data.dados || data.result || data.items || data.payload || data.arquivos_carregados || data.arquivos || data.usuarios || data;
                }
            }

            if (!Array.isArray(dataArray)) {
                console.error("Dados recebidos não sÃ£o um array:", dataArray);
                console.error("Tipo dos dados:", typeof dataArray);
                console.error("Estrutura completa dos dados:", data);
                showMessage("Erro de Resposta", "O servidor não retornou um formato de lista esperado.");
                return;
            }

            console.log("Array de dados processado:", dataArray);
            console.log("numerode itens:", dataArray.length);
            showDataInModal(title, dataArray);
        })
        .catch(error => {
            console.error("Erro ao buscar dados:", error);
            console.error("Stack trace:", error.stack);
            showMessage("Erro ao Buscar Dados", `A requisiÃ§Ã£o para ${url} falhou: ${error.message}. Verifique a conexão e o servidor.`);
        })
        .finally(() => {
            hideLoading();
        });
}

/**
 * Executa uma tarefa genÃ©rica no backend.
 * @param {string} taskType - O tipo da tarefa a ser executada.
 */
function executeTask(taskType) {
    console.log(`Executando tarefa do tipo: ${taskType}`);

    if (taskType === 'unitarios') {
        // Para tarefas unitÃ¡rias, pegamos os checkboxes selecionados
        var checkboxes = document.querySelectorAll(`#unitarios input[type="checkbox"]:checked`);
        var tasks = [];

        // Armazenar as IDs das tarefas selecionadas
        checkboxes.forEach(function (checkbox) {
            tasks.push(checkbox.id); // Pega o 'id' de cada checkbox
        });

        if (tasks.length === 0) {
            showMessage('Atencao', 'Por favor, selecione pelo menos uma tarefa unitÃ¡ria para executar.');
            return;
        }

        // Exibir o carregador enquanto as requisiÃ§Ãµes estão sendo feitas
        showLoading();

        // Enviar mÃºltiplas requisiÃ§Ãµes para cada tarefa selecionada
        tasks.forEach(function (taskId) {
            let url = `http://192.168.0.189:5000/task/${taskId}`; // Usando o id da tarefa na URL

            // Envia a requisiÃ§Ã£o para o backend
            fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
            })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(err => { throw new Error(err.message || response.statusText); });
                    }
                    return response.json();
                })
                .then(data => {
                    console.log(data);  // Voce pode verificar no console o que foi retornado
                    showMessage('Sucesso', `Tarefa '${taskId}' executada com sucesso!`);
                })
                .catch(error => {
                    console.error('Erro:', error);
                    showMessage('Erro', `Ocorreu um erro ao executar a tarefa: ${taskId}`);
                })
                .finally(() => {
                    // Esconde o carregador depois da execuÃ§Ã£o
                    hideLoading();
                });
        });
    } else {
        // Para tarefas Ãºnicas, envia uma requisiÃ§Ã£o para a URL correspondente
        let url = `http://192.168.0.189:5000/task/${taskType}`;

        // Exibir o carregador enquanto a requisiÃ§Ã£o Ã© feita
        showLoading();

        // Envia a requisiÃ§Ã£o para o backend
        fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
        })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(err => { throw new Error(err.message || response.statusText); });
                }
                return response.json();
            })
            .then(data => {
                console.log(data);  // Voce pode verificar no console o que foi retornado
                showMessage('Sucesso', `Tarefa '${taskType}' executada com sucesso!`);
            })
            .catch(error => {
                console.error('Erro:', error);
                showMessage('Erro', `Ocorreu um erro ao executar a tarefa: ${taskType}`);
            })
            .finally(() => {
                // Esconde o carregador depois da execuÃ§Ã£o
                hideLoading();
            });
    }
}

/**
 * Carrega e exibe dados de carga em formato de tabela.
 */
function carregarCargaDados() {
    console.log('Iniciando carregamento de dados de carga...');
    showLoading();

    fetch('http://192.168.0.189:5000/get_table', {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        },
        mode: 'cors'
    })
        .then(response => {
            console.log('Status da resposta:', response.status);
            console.log('Headers da resposta:', [...response.headers.entries()]);

            if (!response.ok) {
                return response.text().then(text => {
                    console.log('Resposta de erro (texto):', text);
                    try {
                        const errorData = JSON.parse(text);
                        throw new Error(errorData.message || errorData.erro || `Erro na requisiÃ§Ã£o: ${response.statusText}`);
                    } catch (parseError) {
                        throw new Error(`Erro na requisiÃ§Ã£o: ${response.statusText}. Resposta: ${text}`);
                    }
                });
            }

            return response.text().then(text => {
                console.log('Resposta bruta da API (texto):', text.substring(0, 500) + '...');
                console.log('Tamanho da resposta:', text.length);

                try {
                    const data = JSON.parse(text);
                    console.log('Dados JSON parseados com sucesso');
                    return data;
                } catch (parseError) {
                    console.error('Erro ao fazer parse do JSON:', parseError);
                    console.error('Primeiros 1000 caracteres da resposta:', text.substring(0, 1000));

                    // Tenta limpar a resposta antes de fazer parse
                    try {
                        let cleanedText = text.replace(/:\s*NaN/g, ': null');
                        cleanedText = cleanedText.replace(/:\s*Infinity/g, ': null');
                        cleanedText = cleanedText.replace(/:\s*-Infinity/g, ': null');

                        const data = JSON.parse(cleanedText);
                        console.log('Dados JSON parseados apos limpeza');
                        return data;
                    } catch (secondParseError) {
                        console.error('Erro mesmo apos limpeza:', secondParseError);
                        throw new Error('Resposta da API não Ã© um JSON vÃ¡lido mesmo apos tentativa de limpeza');
                    }
                }
            });
        })
        .then(data => {
            console.log("Resposta da API processada:", data);
            console.log("Tipo dos dados:", typeof data);

            // Verifica se os dados sÃ£o diretamente um array
            let dataArray;
            if (Array.isArray(data)) {
                console.log("Dados recebidos sÃ£o diretamente um array");
                dataArray = data;
            } else {
                console.log("Chaves disponÃ­veis:", Object.keys(data));
                // Tenta encontrar o array de dados em diferentes chaves comuns
                dataArray = data.dados || data.result || data.items || data.payload || data.arquivos_carregados || data.arquivos || data.usuarios || data;
            }

            if (!Array.isArray(dataArray)) {
                console.error("Dados recebidos não sÃ£o um array:", dataArray);
                console.error("Tipo dos dados:", typeof dataArray);
                console.error("Estrutura completa dos dados:", data);
                showMessage("Erro de Resposta", "O servidor não retornou um formato de lista esperado.");
                return;
            }

            console.log("Array de dados processado:", dataArray);
            console.log("numerode itens:", dataArray.length);
            showDataInModal('Carga de Dados', dataArray);
        })
        .catch(error => {
            console.error("Erro ao buscar dados:", error);
            console.error("Stack trace:", error.stack);
            showMessage("Erro ao Buscar Dados", `A requisiÃ§Ã£o para http://192.168.0.189:5000/get_table falhou: ${error.message}. Verifique a conexão e o servidor.`);
        })
        .finally(() => {
            hideLoading();
        });
}

// --- Funçoes EspecÃ­ficas dos BotÃµes ---

function testarAPI() {
    const url = 'http://192.168.0.189:5000/listar_especificacoes_carregadas';
    console.log('Testando API:', url);

    fetch(url, {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        }
    })
        .then(response => {
            console.log('Status:', response.status);
            console.log('Headers:', [...response.headers.entries()]);
            return response.text();
        })
        .then(text => {
            console.log('Resposta bruta:', text);
            try {
                const data = JSON.parse(text);
                console.log('JSON vÃ¡lido:', data);
            } catch (e) {
                console.error('JSON invalido:', e);
            }
        })
        .catch(error => {
            console.error('Erro no teste:', error);
        });
}

function verificarEspecificacoes() {
    const url = 'http://192.168.0.189:5000/listar_especificacoes_carregadas';
    console.log('Chamando verificarEspecificacoes com URL:', url);
    fetchAndShowDataInModal(url, 'Especificaçoes Carregadas');
}

function verificarEspecificacoesFila() {
    fetchAndShowDataInModal('http://192.168.0.189:5000/listar_arquivos_especificacoes', 'Especificaçoes na Fila de Carga');
}

function cargaEspecificacoes() {
    console.log('Executando carga de Especificaçoes...');
    showLoading();

    fetch('http://192.168.0.189:5000/task/Carga_especificacao_direta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }
    })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.message || response.statusText); });
            }
            return response.json();
        })
        .then(data => {
            if (data.status === 'success') {
                showMessage('Sucesso', data.message || 'Carga de Especificaçoes executada com sucesso!');
            } else {
                showMessage('Erro', data.message || 'Falha na execuÃ§Ã£o da carga de Especificaçoes');
            }
        })
        .catch(error => {
            console.error('Erro na carga de Especificaçoes:', error);
            showMessage('Erro', 'A especificacao gerou algum erro e não foi possivel realizar a carga, por favor cheque o arquivo e suas colunas');
        })
        .finally(() => {
            hideLoading();
        });
}

function verificarRunrunitLegado() {
    fetchAndShowDataInModal('http://192.168.0.189:5000/listar_legado_rr', 'usuarios Legado runrun.it');
}

function verificarRunrunitAtuais() {
    fetchAndShowDataInModal('http://192.168.0.189:5000/listar_atuais_rr', 'usuarios Atuais runrun.it');
}

// FunÃ§Ã£o para verificar usuarios do Runrun.it
function verificarUsuarios() {
    // Criar modal para entrada do ID
    const modalHtml = `
        <div class="modal" id="idInputModal">
            <div class="modal-overlay"></div>
            <div class="modal-container">
                <div class="modal-header">
                    <h3>
                        <i class="fas fa-users"></i> Carga usuarios Runrun.it
                    </h3>
                    <button class="modal-close" onclick="closeIdInputModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="idInput">
                            <i class="fas fa-id-card"></i> Digite o ID do usuario:
                        </label>
                                                 <input type="text" class="search-input" id="idInput" 
                                placeholder="Ex: 192 ou 192,354 ou 192 354 500">
                                                 <div class="form-help">
                             <i class="fas fa-info-circle"></i> 
                             Voce pode digitar um ID Unico (ex: 192) ou Multiplos IDs separados por Virgula (ex: 192,354,500) ou por Espacos (ex: 192 354 500)
                             <br><strong>Importante:</strong> Nao use Espacos apos a Virgula. Formatos corretos: 192,354,500 ou 192 354 500
                         </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeIdInputModal()">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button class="btn btn-primary" id="confirmarIdBtn">
                        <i class="fas fa-search"></i> Carga
                    </button>
                </div>
            </div>
        </div>
    `;

    // Adicionar modal ao body se não existir
    if (!document.getElementById('idInputModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    // Mostrar modal
    const modal = document.getElementById('idInputModal');
    modal.classList.add('show');

    // Configurar evento do botÃ£o confirmar
    document.getElementById('confirmarIdBtn').onclick = function () {
        const idInput = document.getElementById('idInput').value.trim();
        if (!idInput) {
            showMessage("Erro", "Por favor, digite pelo menos um ID.");
            return;
        }

        // Processar e converter o input para o formato correto
        let processedInput = idInput;

        // Se contÃ©m Espacos, converter para formato com Virgulas
        if (idInput.includes(" ")) {
            // Remove Espacos extras e converte para formato com Virgulas
            processedInput = idInput
                .split(/\s+/) // Divide por Espacos (um ou mais)
                .filter(id => id.trim() !== '') // Remove valores vazios
                .join(','); // Junta com Virgulas
        }

        // Validacao do formato: não pode ter Espacos apos Virgula
        if (processedInput.includes(", ")) {
            showMessage("Erro", "Formato invalido! O padrao deve ser sem Espacos apos a Virgula. Exemplo correto: '200,156' (não '200, 156')");
            return;
        }

        console.log('Input original:', idInput);
        console.log('Input processado:', processedInput);

        closeIdInputModal();
        carregarUsuariosPorId(processedInput);
    };

    // Permitir pressionar Enter para confirmar
    document.getElementById('idInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            document.getElementById('confirmarIdBtn').click();
        }
    });
}

function closeIdInputModal() {
    const modal = document.getElementById('idInputModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// FunÃ§Ã£o para carregar usuarios por ID
function carregarUsuariosPorId(idInput) {
    showLoading();

    const url = 'http://192.168.0.189:5000/carga_usuarios_rr_web';

    console.log('=== DEBUG CARGA USUÃRIOS ===');
    console.log('ID fornecido:', idInput);
    console.log('URL chamada:', url);

    fetch(url, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        },
        body: JSON.stringify({
            id_up: idInput
        }),
        mode: 'cors'
    })
        .then(response => {
            console.log('Status da resposta:', response.status);
            console.log('Headers da resposta:', response.headers);
            console.log('URL final:', response.url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
            }

            return response.text();
        })
        .then(text => {
            console.log('Resposta bruta da API:', text);
            console.log('Tamanho da resposta:', text.length);

            // Verificar se a resposta está vazia
            if (!text || text.trim() === '') {
                console.error('Resposta vazia da API');
                hideLoading();
                showMessage("Erro", "A API retornou uma resposta vazia. Verifique se o ID existe.");
                return;
            }

            // Limpar valores invalidos do JSON
            let cleanedText = text
                .replace(/:\s*NaN/g, ': null')
                .replace(/:\s*Infinity/g, ': null')
                .replace(/:\s*-Infinity/g, ': null');

            try {
                const data = JSON.parse(cleanedText);
                console.log('Dados parseados com sucesso:', data);
                console.log('Tipo de data.resultado:', typeof data.resultado);
                console.log('Ã‰ array?', Array.isArray(data.resultado));
                console.log('Tamanho do array:', data.resultado ? data.resultado.length : 'N/A');

                hideLoading();

                if (data.resultado && Array.isArray(data.resultado) && data.resultado.length > 0) {
                    console.log('Exibindo dados na modal...');
                    showDataInModal(`Carga usuarios - ${data.resultado.length} resultado(s)`, data.resultado);
                } else {
                    console.log('Nenhum resultado encontrado');
                    showMessage("Resultado", `Nenhum usuario encontrado para o(s) ID(s): ${idInput}`);
                }
            } catch (parseError) {
                console.error('Erro ao fazer parse do JSON:', parseError);
                console.error('Texto que causou erro:', cleanedText);
                console.error('PosiÃ§Ã£o do erro:', parseError.message);
                hideLoading();
                showMessage("Erro", `Erro ao processar resposta da API: ${parseError.message}\n\nResposta recebida: ${text.substring(0, 200)}...`);
            }
        })
        .catch(error => {
            console.error('Erro na requisiÃ§Ã£o:', error);
            console.error('Stack trace:', error.stack);
            hideLoading();
            showMessage("Erro", `Erro ao buscar dados: ${error.message}\n\nVerifique se a API está rodando em: ${url}`);
        });
}

// --- Funçoes para Apagar Especificaçoes ---

/**
 * Abre o modal para apagar Especificaçoes
 */
function apagarEspecificacoes() {
    // Criar modal para entrada do ID do contrato
    const modalHtml = `
        <div class="modal" id="apagarEspecificacoesModal">
            <div class="modal-overlay"></div>
            <div class="modal-container">
                <div class="modal-header">
                    <h3>
                        <i class="fas fa-trash"></i> Apagar Especificacoes
                    </h3>
                    <button class="modal-close" onclick="closeApagarEspecificacoesModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="contratoInput">
                            <i class="fas fa-id-card"></i> Digite o numerodo contrato:
                        </label>
                        <input type="text" class="search-input" id="contratoInput" 
                               placeholder="Ex: 12345 ou 12345,67890 (Multiplos contratos separados por Virgula)">
                        <div class="form-help">
                            <i class="fas fa-info-circle"></i> 
                            Voce pode digitar um contrato Unico (ex: 12345) ou Multiplos contratos separados por Virgula (ex: 12345,67890,50000)
                        </div>
                        <div class="warning-message">
                            <i class="fas fa-exclamation-triangle"></i>
                            <strong>Atencao:</strong> Esta acao ira apagar permanentemente as Especificaçoes dos contratos informados.
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeApagarEspecificacoesModal()">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button class="btn btn-danger" id="confirmarApagarBtn">
                        <i class="fas fa-trash"></i> Apagar Especificaçoes
                    </button>
                </div>
            </div>
        </div>
    `;

    // Adicionar modal ao body se não existir
    if (!document.getElementById('apagarEspecificacoesModal')) {
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    // Mostrar modal
    const modal = document.getElementById('apagarEspecificacoesModal');
    modal.classList.add('show');

    // Configurar evento do botÃ£o confirmar
    document.getElementById('confirmarApagarBtn').onclick = function () {
        const contratoInput = document.getElementById('contratoInput').value.trim();
        if (!contratoInput) {
            showMessage("Erro", "Por favor, digite pelo menos um numerode contrato.");
            return;
        }

        // Mostrar caixa de confirmacao
        const confirmacao = confirm("Tem certeza que quer apagar esta especificacao?");
        if (confirmacao) {
            closeApagarEspecificacoesModal();
            executarApagarEspecificacoes(contratoInput);
        }
    };

    // Permitir pressionar Enter para confirmar
    document.getElementById('contratoInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') {
            document.getElementById('confirmarApagarBtn').click();
        }
    });
}

/**
 * Fecha o modal de apagar Especificaçoes
 */
function closeApagarEspecificacoesModal() {
    const modal = document.getElementById('apagarEspecificacoesModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

/**
 * Executa a requisiÃ§Ã£o para apagar Especificaçoes
 * @param {string} nrContrato - NÃºmero(s) do contrato(s) a serem apagados
 */
function executarApagarEspecificacoes(nrContrato) {
    showLoading();

    const url = 'http://192.168.0.189:5000/deletar_especificacoes_forecast';

    console.log('=== DEBUG APAGAR ESPECIFICAÃ‡Ã•ES ===');
    console.log('Contrato(s) fornecido(s):', nrContrato);
    console.log('URL chamada:', url);

    fetch(url, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        },
        body: JSON.stringify({
            nr_contrato: nrContrato
        }),
        mode: 'cors'
    })
        .then(response => {
            console.log('Status da resposta:', response.status);
            console.log('Headers da resposta:', response.headers);
            console.log('URL final:', response.url);

            // Para status 400, vamos ler a resposta para mostrar a mensagem de erro especÃ­fica
            if (response.status === 400) {
                console.log('Status 400 detectado - lendo resposta de erro...');
                return response.text().then(text => {
                    console.log('Resposta de erro (400):', text);
                    try {
                        const errorData = JSON.parse(text);
                        console.log('Dados de erro parseados:', errorData);
                        throw new Error(errorData.erro || 'Contrato não encontrado');
                    } catch (parseError) {
                        console.log('Erro ao fazer parse da resposta de erro:', parseError);
                        throw new Error('Contrato não encontrado no banco de dados');
                    }
                });
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
            }

            return response.text();
        })
        .then(text => {
            console.log('Resposta bruta da API:', text);
            console.log('Tamanho da resposta:', text.length);

            // Verificar se a resposta está vazia
            if (!text || text.trim() === '') {
                console.error('Resposta vazia da API');
                hideLoading();
                showMessage("Erro", "A API retornou uma resposta vazia. Verifique se o contrato existe.");
                return;
            }

            // Limpar valores invalidos do JSON
            let cleanedText = text
                .replace(/:\s*NaN/g, ': null')
                .replace(/:\s*Infinity/g, ': null')
                .replace(/:\s*-Infinity/g, ': null');

            try {
                const data = JSON.parse(cleanedText);
                console.log('Dados parseados com sucesso:', data);

                hideLoading();

                if (data.mensagem) {
                    showMessage("Sucesso", data.mensagem);
                } else if (data.erro) {
                    showMessage("Erro", data.erro);
                } else {
                    showMessage("Resultado", "Operacao concluÃ­da. Verifique o resultado.");
                }
            } catch (parseError) {
                console.error('Erro ao fazer parse do JSON:', parseError);
                console.error('Texto que causou erro:', cleanedText);
                console.error('PosiÃ§Ã£o do erro:', parseError.message);
                hideLoading();
                showMessage("Erro", `Erro ao processar resposta da API: ${parseError.message}\n\nResposta recebida: ${text.substring(0, 200)}...`);
            }
        })
        .catch(error => {
            console.error('Erro na requisiÃ§Ã£o:', error);
            console.error('Stack trace:', error.stack);
            hideLoading();
            showMessage("Erro", `Erro ao apagar Especificaçoes: ${error.message}`);
        });
}

// --- FunÃ§Ã£o de Teste da API ---

function testarAPICarga() {
    console.log('=== TESTE DA API DE CARGA ===');
    console.log('Testando endpoint: http://192.168.0.189:5000/get_table');

    showLoading();

    fetch('http://192.168.0.189:5000/get_table', {
        method: 'GET',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache'
        },
        mode: 'cors'
    })
        .then(response => {
            console.log('Status da resposta:', response.status);
            console.log('Status text:', response.statusText);
            console.log('Headers da resposta:', [...response.headers.entries()]);
            console.log('URL final:', response.url);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status} - ${response.statusText}`);
            }

            return response.text();
        })
        .then(text => {
            console.log('Resposta bruta da API:', text);
            console.log('Tamanho da resposta:', text.length);
            console.log('Primeiros 500 caracteres:', text.substring(0, 500));

            try {
                const data = JSON.parse(text);
                console.log('JSON vÃ¡lido:', data);
                console.log('Tipo de dados:', typeof data);
                console.log('Chaves disponÃ­veis:', Object.keys(data));

                if (Array.isArray(data)) {
                    console.log('Ã‰ um array com', data.length, 'itens');
                    if (data.length > 0) {
                        console.log('Primeiro item:', data[0]);
                        console.log('Chaves do primeiro item:', Object.keys(data[0]));
                    }
                } else if (typeof data === 'object') {
                    console.log('Ã‰ um objeto com as seguintes chaves:', Object.keys(data));
                    Object.keys(data).forEach(key => {
                        console.log(`Chave "${key}":`, typeof data[key], data[key]);
                    });
                }

                hideLoading();
                showMessage('Teste da API', `API funcionando! Resposta recebida com ${text.length} caracteres. Verifique o console para mais detalhes.`);
            } catch (parseError) {
                console.error('Erro ao fazer parse do JSON:', parseError);
                console.error('Texto que causou erro:', text.substring(0, 1000));

                hideLoading();
                showMessage('Erro no Teste', `Erro ao processar resposta: ${parseError.message}\n\nResposta recebida: ${text.substring(0, 200)}...`);
            }
        })
        .catch(error => {
            console.error('Erro na requisiÃ§Ã£o:', error);
            console.error('Stack trace:', error.stack);

            hideLoading();
            showMessage('Erro no Teste', `Erro ao conectar com a API: ${error.message}\n\nVerifique se o servidor está rodando em: http://192.168.0.189:5000`);
        });
}

// --- ExposiÃ§Ã£o de Funçoes Globais para o HTML (onclick) ---

window.executeTask = executeTask;
window.carregarCargaDados = carregarCargaDados;
window.verificarEspecificacoes = verificarEspecificacoes;
window.verificarEspecificacoesFila = verificarEspecificacoesFila;
window.cargaEspecificacoes = cargaEspecificacoes;
window.verificarRunrunitLegado = verificarRunrunitLegado;
window.verificarRunrunitAtuais = verificarRunrunitAtuais;
window.toggleSidebar = toggleSidebar;
window.closeSidebar = closeSidebar;
window.openSidebar = openSidebar;
window.testarAPI = testarAPI;
window.testarAPICarga = testarAPICarga;
window.verificarUsuarios = verificarUsuarios;
window.closeModal = closeModal;
window.closeMessageModal = closeMessageModal;
window.closeIdInputModal = closeIdInputModal;
window.apagarEspecificacoes = apagarEspecificacoes;
window.closeApagarEspecificacoesModal = closeApagarEspecificacoesModal;
window.toggleVisibility = toggleVisibility;
window.carregarFormularioUsuarios = carregarFormularioUsuarios;
window.voltarParaHome = voltarParaHome;

// --- FunÃ§Ã£o para Toggle de Visibilidade ---

/**
 * Alterna a visibilidade de um elemento expandÃ­vel
 * @param {string} id - ID do elemento a ser alternado
 */
function toggleVisibility(id) {
    // Fechar todos os cartÃµes
    var allContents = document.querySelectorAll('.expandable-content');
    allContents.forEach(function (content) {
        content.style.display = "none";
        var button = content.querySelector('.execute-button');
        if (button) {
            button.style.display = "none";
        }
    });

    // Mostrar o conteudo do cartÃ£o clicado
    var content = document.getElementById(id);
    if (content) {
        content.style.display = "block";
        var button = content.querySelector('.execute-button');
        if (button) {
            button.style.display = "block"; // Exibir o botÃ£o de execuÃ§Ã£o
        }
    } else {
        console.error("Elemento com o ID '" + id + "' não encontrado.");
    }
}

// --- Tratamento de Erros Globais (Opcional) ---

window.addEventListener('error', function (event) {
    console.error("Erro global capturado:", event.error);
});

// --- FUNÃ‡Ã•ES DO FORMULÃRIO INTEGRADO ---

/**
 * Carrega o formulÃ¡rio de usuarios RunRun.it na Ã¡rea principal
 */
async function carregarFormularioUsuarios() {
    try {
        showLoading();

        // Esconder a seÃ§Ã£o de boas-vindas
        const welcomeSection = document.getElementById('welcomeSection');
        if (welcomeSection) {
            welcomeSection.style.display = 'none';
        }

        // Mostrar o container do formulÃ¡rio
        const formularioContainer = document.getElementById('formularioContainer');
        const formularioContentDiv = document.getElementById('formularioContent');

        if (formularioContainer && formularioContentDiv) {
            // Carregar o HTML do formulÃ¡rio diretamente
            formularioContentDiv.innerHTML = `
                <div style="width: 100%; max-width: 1400px; margin: 0 auto; padding: 20px; height: auto; min-height: 100vh; box-sizing: border-box;">
                    <!-- OpÃ§Ãµes -->
                    <div class="opcoes-container" style="display: flex; gap: 20px; margin-bottom: 30px;">
                        <div class="opcao-card" style="flex: 1; background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px; cursor: pointer; transition: all 0.3s ease;" onclick="selecionarOpcao('inserir')">
                            <div style="text-align: center;">
                                <i class="fas fa-user-plus" style="font-size: 2rem; color: #3b82f6; margin-bottom: 10px;"></i>
                                <h3 style="margin: 10px 0; color: #1e293b;">Inserir usuario</h3>
                                <p style="color: #64748b; margin: 0;">Adicionar um novo usuario ao sistema</p>
                            </div>
                        </div>
                        <div class="opcao-card" style="flex: 1; background: white; border: 2px solid #e2e8f0; border-radius: 12px; padding: 20px; cursor: pointer; transition: all 0.3s ease;" onclick="selecionarOpcao('alterar')">
                            <div style="text-align: center;">
                                <i class="fas fa-user-edit" style="font-size: 2rem; color: #10b981; margin-bottom: 10px;"></i>
                                <h3 style="margin: 10px 0; color: #1e293b;">Alterar usuario Existente</h3>
                                <p style="color: #64748b; margin: 0;">Editar informaÃ§Ãµes de usuarios existentes</p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- FormulÃ¡rio de InserÃ§Ã£o -->
                    <div id="formularioInserir" style="display: none; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); margin-bottom: 40px;">
                        <div style="display: flex; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #f1f5f9;">
                            <i class="fas fa-user-plus" style="font-size: 1.5rem; color: #3b82f6; margin-right: 15px;"></i>
                            <h2 style="margin: 0; color: #1e293b;">Inserir Novo usuario</h2>
                        </div>
                        <form id="formInserir" style="display: grid; gap: 20px; width: 100%;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-hashtag" style="margin-right: 8px; color: #3b82f6;"></i>ID DisponÃ­vel
                                    </label>
                                    <div style="display: flex; gap: 10px; align-items: center;">
                                        <input type="number" id="id_up" name="ID_UP" style="flex: 1; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <button type="button" onclick="buscarIdDisponivel()" style="padding: 12px 16px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 12px;">
                                            <i class="fas fa-search"></i> Buscar ID
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user" style="margin-right: 8px; color: #3b82f6;"></i>Nome
                                    </label>
                                    <input type="text" id="nome" name="NOME" required style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-id-card" style="margin-right: 8px; color: #3b82f6;"></i>ID RunRun.it
                                    </label>
                                    <input type="text" id="id_rr" name="ID_RR" required style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-id-badge" style="margin-right: 8px; color: #3b82f6;"></i>MatrÃ­cula Macchips
                                    </label>
                                    <input type="text" id="matricula_macchips" name="MATRICULA_MACCHIPS" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-calendar-plus" style="margin-right: 8px; color: #3b82f6;"></i>Data de Criacao
                                    </label>
                                    <input type="date" id="dt_criacao" name="DT_CRIACAO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-calendar-edit" style="margin-right: 8px; color: #3b82f6;"></i>Data de Mudança
                                    </label>
                                    <input type="date" id="mudanca" name="MUDANÇA" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-building" style="margin-right: 8px; color: #3b82f6;"></i>BU
                                    </label>
                                    <select id="bu" name="BU" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-sitemap" style="margin-right: 8px; color: #3b82f6;"></i>Departamento
                                    </label>
                                    <select id="departamento" name="DEPARTAMENTO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-layer-group" style="margin-right: 8px; color: #3b82f6;"></i>Setor
                                    </label>
                                    <select id="setor" name="SETOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-tie" style="margin-right: 8px; color: #3b82f6;"></i>Coordenador
                                    </label>
                                    <select id="coordenador" name="COORDENADOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-cog" style="margin-right: 8px; color: #3b82f6;"></i>Gerente
                                    </label>
                                    <select id="gerente" name="GERENTE" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-shield" style="margin-right: 8px; color: #3b82f6;"></i>Diretor
                                    </label>
                                    <select id="diretor" name="DIRETOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-percentage" style="margin-right: 8px; color: #3b82f6;"></i>Flag Rateio
                                    </label>
                                    <select id="flag_rateio" name="FLAG_RATEIO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-clock" style="margin-right: 8px; color: #3b82f6;"></i>Regime
                                    </label>
                                    <select id="regime" name="REGIME" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-briefcase" style="margin-right: 8px; color: #3b82f6;"></i>Cargo
                                    </label>
                                    <select id="cargo" name="CARGO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-envelope" style="margin-right: 8px; color: #3b82f6;"></i>Email
                                    </label>
                                    <input type="email" id="email" name="EMAIL" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-comment" style="margin-right: 8px; color: #3b82f6;"></i>usuario Justificativa
                                    </label>
                                    <input type="text" id="usuario_justificativa" name="USUARIO_JUSTIFICATIVA" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-filter" style="margin-right: 8px; color: #3b82f6;"></i>Filtro BI
                                    </label>
                                    <input type="text" id="filtro_bi" name="FILTRO_BI" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div>
                                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                    <i class="fas fa-building" style="margin-right: 8px; color: #3b82f6;"></i>Empresa
                                </label>
                                <select id="empresa" name="EMPRESA" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                    <option value="">Selecione...</option>
                                </select>
                            </div>
                            
                            <div style="display: flex; gap: 15px; margin-top: 30px;">
                                <button type="submit" style="padding: 15px 30px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: 600;">
                                    <i class="fas fa-save" style="margin-right: 8px;"></i>Inserir usuario
                                </button>
                                <button type="button" onclick="limparFormulario()" style="padding: 15px 30px; background: #64748b; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: 600;">
                                    <i class="fas fa-eraser" style="margin-right: 8px;"></i>Limpar
                                </button>
                            </div>
                        </form>
                    </div>
                    
                    <!-- SeÃ§Ã£o de SeleÃ§Ã£o de usuario -->
                    <div id="selecaoUsuario" style="display: none; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); margin-bottom: 40px;">
                        <div style="display: flex; align-items: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #f1f5f9;">
                            <i class="fas fa-users" style="font-size: 1.5rem; color: #10b981; margin-right: 15px;"></i>
                            <h2 style="margin: 0; color: #1e293b;">Selecionar usuarios para Editar</h2>
                        </div>
                        
                        <!-- Filtros -->
                        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
                            <h3 style="margin: 0 0 15px 0; color: #1e293b; display: flex; align-items: center;">
                                <i class="fas fa-filter" style="margin-right: 8px; color: #3b82f6;"></i>Filtros
                            </h3>
                            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                                <div>
                                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #374151;">Nome:</label>
                                    <select id="filtroNome" onchange="filtrarUsuarios()" style="width: 100%; padding: 10px; border: 2px solid #e5e7eb; border-radius: 6px; font-size: 14px;">
                                        <option value="">Todos os nomes</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #374151;">Setor:</label>
                                    <select id="filtroSetor" onchange="filtrarUsuarios()" style="width: 100%; padding: 10px; border: 2px solid #e5e7eb; border-radius: 6px; font-size: 14px;">
                                        <option value="">Todos os setores</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 5px; font-weight: 600; color: #374151;">Departamento:</label>
                                    <select id="filtroDepartamento" onchange="filtrarUsuarios()" style="width: 100%; padding: 10px; border: 2px solid #e5e7eb; border-radius: 6px; font-size: 14px;">
                                        <option value="">Todos os departamentos</option>
                                    </select>
                                </div>
                            </div>
                            <div style="display: flex; gap: 10px;">
                                <button type="button" onclick="limparFiltros()" style="padding: 10px 20px; background: #64748b; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
                                    <i class="fas fa-times" style="margin-right: 5px;"></i>Limpar Filtros
                                </button>
                                <button type="button" onclick="carregarUsuariosLegado()" style="padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
                                    <i class="fas fa-sync" style="margin-right: 5px;"></i>Atualizar
                                </button>
                            </div>
                        </div>
                        
                        <!-- Controles de SeleÃ§Ã£o -->
                        <div style="background: #f8f9fa; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 20px;">
                            <div style="display: flex; gap: 15px; align-items: center; flex-wrap: wrap;">
                                <button type="button" onclick="selecionarTodos()" style="padding: 12px 20px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
                                    <i class="fas fa-check-double" style="margin-right: 5px;"></i>Selecionar Todos
                                </button>
                                <button type="button" onclick="limparSelecao()" style="padding: 12px 20px; background: #64748b; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
                                    <i class="fas fa-times" style="margin-right: 5px;"></i>Limpar Seleçao
                                </button>
                                <button type="button" onclick="editarEmMassa()" id="btnEditarMassa" style="display: none; padding: 12px 20px; background: #f59e0b; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">
                                    <i class="fas fa-edit" style="margin-right: 5px;"></i>Editar (<span id="contadorSelecionados">0</span>)
                                </button>
                            </div>
                        </div>
                        
                        <div id="loadingUsuarios" style="display: none; text-align: center; padding: 40px;">
                            <i class="fas fa-spinner" style="font-size: 2rem; color: #3b82f6; animation: spin 1s linear infinite;"></i>
                            <p style="margin-top: 15px; color: #64748b;">Carregando usuarios...</p>
                        </div>
                        <div id="listaUsuarios"></div>
                        
                        <!-- Container para registros de usuario especÃ­fico -->
                        <div id="registrosContainer" style="display: none;">
                            <div style="display: flex; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #f1f5f9;">
                                <button onclick="voltarParaLista()" style="padding: 10px 15px; background: #64748b; color: white; border: none; border-radius: 6px; cursor: pointer; margin-right: 15px;">
                                    <i class="fas fa-arrow-left" style="margin-right: 5px;"></i>Voltar
                                </button>
                                <h3 id="registrosTitulo" style="margin: 0; color: #1e293b;">Registros do usuario</h3>
                            </div>
                            <div id="registrosLista"></div>
                        </div>
                    </div>
                    
                    <!-- FormulÃ¡rio de Alteracao -->
                    <div id="formularioAlterar" style="display: none; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); margin-bottom: 40px;">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #f1f5f9;">
                            <div style="display: flex; align-items: center;">
                                <i class="fas fa-user-edit" style="font-size: 1.5rem; color: #10b981; margin-right: 15px;"></i>
                                <h2 style="margin: 0; color: #1e293b;">Alterar usuario</h2>
                            </div>
                            <button onclick="voltarSelecao()" style="padding: 12px 20px; background: #64748b; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">
                                <i class="fas fa-arrow-left" style="margin-right: 8px;"></i>Voltar
                            </button>
                        </div>
                        <form id="formAlterar" style="display: grid; gap: 20px; width: 100%;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-hashtag" style="margin-right: 8px; color: #3b82f6;"></i>ID UP
                                    </label>
                                    <input type="number" id="id_up_alterar" name="ID_UP" readonly style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; background: #f9fafb;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user" style="margin-right: 8px; color: #3b82f6;"></i>Nome
                                    </label>
                                    <input type="text" id="nome_alterar" name="NOME" required style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-id-card" style="margin-right: 8px; color: #3b82f6;"></i>ID RunRun.it
                                    </label>
                                    <input type="text" id="id_rr_alterar" name="ID_RR" required style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-id-badge" style="margin-right: 8px; color: #3b82f6;"></i>MatrÃ­cula Macchips
                                    </label>
                                    <input type="text" id="matricula_macchips_alterar" name="MATRICULA_MACCHIPS" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-calendar-plus" style="margin-right: 8px; color: #3b82f6;"></i>Data de Criacao
                                    </label>
                                    <input type="date" id="dt_criacao_alterar" name="DT_CRIACAO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-calendar-edit" style="margin-right: 8px; color: #3b82f6;"></i>Data de Mudança
                                    </label>
                                    <input type="date" id="mudanca_alterar" name="MUDANÇA" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-building" style="margin-right: 8px; color: #3b82f6;"></i>BU
                                    </label>
                                    <select id="bu_alterar" name="BU" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-sitemap" style="margin-right: 8px; color: #3b82f6;"></i>Departamento
                                    </label>
                                    <select id="departamento_alterar" name="DEPARTAMENTO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-layer-group" style="margin-right: 8px; color: #3b82f6;"></i>Setor
                                    </label>
                                    <select id="setor_alterar" name="SETOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-tie" style="margin-right: 8px; color: #3b82f6;"></i>Coordenador
                                    </label>
                                    <select id="coordenador_alterar" name="COORDENADOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-cog" style="margin-right: 8px; color: #3b82f6;"></i>Gerente
                                    </label>
                                    <select id="gerente_alterar" name="GERENTE" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-shield" style="margin-right: 8px; color: #3b82f6;"></i>Diretor
                                    </label>
                                    <select id="diretor_alterar" name="DIRETOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-percentage" style="margin-right: 8px; color: #3b82f6;"></i>Flag Rateio
                                    </label>
                                    <select id="flag_rateio_alterar" name="FLAG_RATEIO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-clock" style="margin-right: 8px; color: #3b82f6;"></i>Regime
                                    </label>
                                    <select id="regime_alterar" name="REGIME" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-briefcase" style="margin-right: 8px; color: #3b82f6;"></i>Cargo
                                    </label>
                                    <select id="cargo_alterar" name="CARGO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Selecione...</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-envelope" style="margin-right: 8px; color: #3b82f6;"></i>Email
                                    </label>
                                    <input type="email" id="email_alterar" name="EMAIL" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-comment" style="margin-right: 8px; color: #3b82f6;"></i>usuario Justificativa
                                    </label>
                                    <input type="text" id="usuario_justificativa_alterar" name="USUARIO_JUSTIFICATIVA" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-filter" style="margin-right: 8px; color: #3b82f6;"></i>Filtro BI
                                    </label>
                                    <input type="text" id="filtro_bi_alterar" name="FILTRO_BI" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div>
                                <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                    <i class="fas fa-building" style="margin-right: 8px; color: #3b82f6;"></i>Empresa
                                </label>
                                <select id="empresa_alterar" name="EMPRESA" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                    <option value="">Selecione...</option>
                                </select>
                            </div>
                            
                            <div style="display: flex; gap: 15px; margin-top: 30px;">
                                <button type="submit" style="padding: 15px 30px; background: #3b82f6; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: 600;">
                                    <i class="fas fa-save" style="margin-right: 8px;"></i>Atualizar usuario
                                </button>
                            </div>
                        </form>
                    </div>
                    
                    <!-- FormulÃ¡rio de Ediçao em Massa -->
                    <div id="formularioEdicaoMassa" style="display: none; background: white; border-radius: 12px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); margin-bottom: 40px;">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #f1f5f9;">
                            <div style="display: flex; align-items: center;">
                                <i class="fas fa-users-cog" style="font-size: 1.5rem; color: #f59e0b; margin-right: 15px;"></i>
                                <h2 style="margin: 0; color: #1e293b;">Ediçao em Massa</h2>
                            </div>
                            <button onclick="voltarSelecao()" style="padding: 12px 20px; background: #64748b; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">
                                <i class="fas fa-arrow-left" style="margin-right: 8px;"></i>Voltar
                            </button>
                        </div>
                        
                        <!-- Lista de usuarios Selecionados -->
                        <div style="background: #e3f2fd; border: 1px solid #bbdefb; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                            <h4 style="color: #1976d2; margin-bottom: 15px; display: flex; align-items: center;">
                                <i class="fas fa-users" style="margin-right: 8px;"></i>usuarios Selecionados (<span id="contadorSelecionadosMassa">0</span>)
                            </h4>
                            <div id="listaUsuariosSelecionados" style="max-height: 200px; overflow-y: auto; margin-top: 15px;"></div>
                        </div>
                        
                        <form id="formEdicaoMassa" style="display: grid; gap: 20px; width: 100%;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-building" style="margin-right: 8px; color: #3b82f6;"></i>BU
                                    </label>
                                    <select id="bu_massa" name="BU" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-sitemap" style="margin-right: 8px; color: #3b82f6;"></i>Departamento
                                    </label>
                                    <select id="departamento_massa" name="DEPARTAMENTO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-layer-group" style="margin-right: 8px; color: #3b82f6;"></i>Setor
                                    </label>
                                    <select id="setor_massa" name="SETOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-tie" style="margin-right: 8px; color: #3b82f6;"></i>Coordenador
                                    </label>
                                    <select id="coordenador_massa" name="COORDENADOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-cog" style="margin-right: 8px; color: #3b82f6;"></i>Gerente
                                    </label>
                                    <select id="gerente_massa" name="GERENTE" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-user-shield" style="margin-right: 8px; color: #3b82f6;"></i>Diretor
                                    </label>
                                    <select id="diretor_massa" name="DIRETOR" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-percentage" style="margin-right: 8px; color: #3b82f6;"></i>Flag Rateio
                                    </label>
                                    <select id="flag_rateio_massa" name="FLAG_RATEIO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                        <option value="0">0</option>
                                        <option value="1">1</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-clock" style="margin-right: 8px; color: #3b82f6;"></i>Regime
                                    </label>
                                    <select id="regime_massa" name="REGIME" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-briefcase" style="margin-right: 8px; color: #3b82f6;"></i>Cargo
                                    </label>
                                    <select id="cargo_massa" name="CARGO" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-building" style="margin-right: 8px; color: #3b82f6;"></i>Empresa
                                    </label>
                                    <select id="empresa_massa" name="EMPRESA" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                        <option value="">Manter atual</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-comment" style="margin-right: 8px; color: #3b82f6;"></i>usuario Justificativa
                                    </label>
                                    <input type="text" id="usuario_justificativa_massa" name="USUARIO_JUSTIFICATIVA" placeholder="Deixe vazio para manter atual" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                                <div>
                                    <label style="display: block; margin-bottom: 8px; font-weight: 600; color: #374151;">
                                        <i class="fas fa-filter" style="margin-right: 8px; color: #3b82f6;"></i>Filtro BI
                                    </label>
                                    <input type="text" id="filtro_bi_massa" name="FILTRO_BI" placeholder="Deixe vazio para manter atual" style="width: 100%; padding: 12px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px;">
                                </div>
                            </div>
                            
                            <div style="display: flex; gap: 15px; margin-top: 30px;">
                                <button type="submit" style="padding: 15px 30px; background: #f59e0b; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px; font-weight: 600;">
                                    <i class="fas fa-save" style="margin-right: 8px;"></i>Atualizar Todos os Selecionados
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            `;

            // Mostrar o container
            formularioContainer.style.display = 'block';

            // Inicializar o formulÃ¡rio
            console.log('Inicializando formulÃ¡rio...');
            carregarOpcoesCampos();
            configurarEventListeners();
            console.log('FormulÃ¡rio inicializado com sucesso!');

            // Definir data atual como padrao para os campos de data
            const hoje = new Date().toISOString().split('T')[0];
            const dtCriacao = document.getElementById('dt_criacao');
            const mudanca = document.getElementById('mudanca');
            if (dtCriacao) dtCriacao.value = hoje;
            if (mudanca) mudanca.value = hoje;
        }

        hideLoading();

    } catch (error) {
        console.error('Erro ao carregar formulÃ¡rio:', error);
        hideLoading();
        showMessage('Erro', `Erro ao carregar o formulÃ¡rio: ${error.message}`);
    }
}

/**
 * Volta para a tela inicial (esconde o formulÃ¡rio)
 */
function voltarParaHome() {
    // Esconder o container do formulÃ¡rio
    const formularioContainer = document.getElementById('formularioContainer');
    if (formularioContainer) {
        formularioContainer.style.display = 'none';
    }

    // Mostrar a seÃ§Ã£o de boas-vindas
    const welcomeSection = document.getElementById('welcomeSection');
    if (welcomeSection) {
        welcomeSection.style.display = 'block';
    }

    // Limpar o conteudo do formulÃ¡rio
    const formularioContent = document.getElementById('formularioContent');
    if (formularioContent) {
        formularioContent.innerHTML = '';
    }
}

// ===== FUNÃ‡Ã•ES DO FORMULÃRIO INTEGRADO =====

// VariÃ¡veis globais do formulÃ¡rio
let todosUsuarios = [];
let usuarioSelecionado = null;
let usuariosSelecionados = new Set();

/**
 * Seleciona uma opÃ§Ã£o (inserir ou alterar)
 */
function selecionarOpcao(tipo) {
    console.log('FunÃ§Ã£o selecionarOpcao chamada com tipo:', tipo);

    const opcoesContainer = document.querySelector('.opcoes-container');
    const formularioInserir = document.getElementById('formularioInserir');
    const selecaoUsuario = document.getElementById('selecaoUsuario');
    const formularioAlterar = document.getElementById('formularioAlterar');
    const formularioEdicaoMassa = document.getElementById('formularioEdicaoMassa');

    console.log('Elementos encontrados:', {
        opcoesContainer: !!opcoesContainer,
        formularioInserir: !!formularioInserir,
        selecaoUsuario: !!selecaoUsuario,
        formularioAlterar: !!formularioAlterar,
        formularioEdicaoMassa: !!formularioEdicaoMassa
    });

    // Remover classe active de todos os cards
    document.querySelectorAll('.opcao-card').forEach(card => {
        card.classList.remove('active');
    });

    // Adicionar classe active ao card clicado
    event.currentTarget.classList.add('active');

    if (tipo === 'inserir') {
        console.log('Mostrando formulÃ¡rio de inserÃ§Ã£o');
        opcoesContainer.style.display = 'none';
        formularioInserir.style.display = 'block';
        selecaoUsuario.style.display = 'none';
        formularioAlterar.style.display = 'none';
        formularioEdicaoMassa.style.display = 'none';
    } else if (tipo === 'alterar') {
        console.log('Mostrando seleÃ§Ã£o de usuarios');
        opcoesContainer.style.display = 'none';
        formularioInserir.style.display = 'none';
        selecaoUsuario.style.display = 'block';
        formularioAlterar.style.display = 'none';
        formularioEdicaoMassa.style.display = 'none';
        carregarUsuariosLegado();
    }
}

/**
 * Carrega as opÃ§Ãµes dos campos dropdown
 */
async function carregarOpcoesCampos() {
    console.log('Carregando opÃ§Ãµes dos campos...');
    try {
        const response = await fetch('/api/usuarios_rr/opcoes');
        const data = await response.json();

        console.log('Resposta da API:', response.status, data);

        if (response.ok) {
            preencherOpcoesCampos(data);
        } else {
            console.error('Erro na resposta da API:', data);
            showAlert('Erro ao carregar opÃ§Ãµes: ' + data.erro, 'error');
        }
    } catch (error) {
        console.error('Erro ao carregar opÃ§Ãµes:', error);
        showAlert('Erro ao carregar opÃ§Ãµes dos campos', 'error');
    }
}

/**
 * Preenche os campos dropdown com as opÃ§Ãµes
 */
function preencherOpcoesCampos(opcoes) {
    const campos = ['bu', 'departamento', 'setor', 'coordenador', 'gerente', 'diretor', 'regime', 'cargo', 'empresa'];

    campos.forEach(campo => {
        const opcoesCampo = opcoes[campo.toUpperCase()] || [];
        const selects = document.querySelectorAll(`select[id$="${campo}"], select[id$="${campo}_alterar"], select[id$="${campo}_massa"]`);

        selects.forEach(select => {
            // Manter a primeira opÃ§Ã£o (Selecione... ou Manter atual)
            const primeiraOpcao = select.options[0];
            select.innerHTML = '';
            select.appendChild(primeiraOpcao);

            opcoesCampo.forEach(opcao => {
                if (opcao && opcao.trim() !== '') {
                    const option = document.createElement('option');
                    option.value = opcao;
                    option.textContent = opcao;
                    select.appendChild(option);
                }
            });
        });
    });
}

/**
 * Carrega a lista de usuarios legado
 */
async function carregarUsuariosLegado() {
    try {
        const loadingDiv = document.getElementById('loadingUsuarios');
        const listaDiv = document.getElementById('listaUsuarios');

        if (loadingDiv) loadingDiv.style.display = 'block';
        if (listaDiv) listaDiv.innerHTML = '';

        const response = await fetch('/api/usuarios_rr/usuarios');
        const data = await response.json();

        if (response.ok) {
            console.log('Dados recebidos da API:', data);

            // Converter o objeto de usuarios agrupados em array plano
            if (data.usuarios && typeof data.usuarios === 'object') {
                todosUsuarios = [];
                Object.values(data.usuarios).forEach(grupo => {
                    if (Array.isArray(grupo)) {
                        todosUsuarios.push(...grupo);
                    }
                });
            } else {
                todosUsuarios = data.usuarios || [];
            }

            console.log('usuarios processados:', todosUsuarios);

            prepararDadosFiltros();
            exibirListaUsuarios();
        } else {
            showAlert('Erro ao carregar usuarios: ' + data.erro, 'error');
        }
    } catch (error) {
        console.error('Erro ao carregar usuarios:', error);
        showAlert('Erro ao carregar usuarios', 'error');
    } finally {
        const loadingDiv = document.getElementById('loadingUsuarios');
        if (loadingDiv) loadingDiv.style.display = 'none';
    }
}

/**
 * Prepara os dados para os filtros
 */
function prepararDadosFiltros() {
    preencherFiltros();
}

/**
 * Preenche os filtros com valores Unicos
 */
function preencherFiltros() {
    console.log('Preenchendo filtros com usuarios:', todosUsuarios);

    if (!Array.isArray(todosUsuarios)) {
        console.error('todosUsuarios não Ã© um array:', todosUsuarios);
        todosUsuarios = [];
        return;
    }

    const nomes = [...new Set(todosUsuarios.map(u => u.NOME).filter(n => n))];
    const setores = [...new Set(todosUsuarios.map(u => u.SETOR).filter(s => s))];
    const departamentos = [...new Set(todosUsuarios.map(u => u.DEPARTAMENTO).filter(d => d))];

    console.log('Valores Unicos encontrados:', { nomes, setores, departamentos });

    preencherSelect('filtroNome', nomes);
    preencherSelect('filtroSetor', setores);
    preencherSelect('filtroDepartamento', departamentos);

    filtrarUsuarios();
}

/**
 * Preenche um select com opÃ§Ãµes
 */
function preencherSelect(selectId, opcoes) {
    const select = document.getElementById(selectId);
    if (select) {
        const primeiraOpcao = select.options[0];
        select.innerHTML = '';
        select.appendChild(primeiraOpcao);

        opcoes.sort().forEach(opcao => {
            const option = document.createElement('option');
            option.value = opcao;
            option.textContent = opcao;
            select.appendChild(option);
        });
    }
}

/**
 * Filtra usuarios baseado nos filtros selecionados
 */
function filtrarUsuarios() {
    const filtroNome = document.getElementById('filtroNome').value;
    const filtroSetor = document.getElementById('filtroSetor').value;
    const filtroDepartamento = document.getElementById('filtroDepartamento').value;

    if (!Array.isArray(todosUsuarios)) {
        console.error('todosUsuarios não Ã© um array em filtrarUsuarios:', todosUsuarios);
        return;
    }

    let usuariosFiltrados = todosUsuarios;

    if (filtroNome) {
        usuariosFiltrados = usuariosFiltrados.filter(u => u.NOME === filtroNome);
    }
    if (filtroSetor) {
        usuariosFiltrados = usuariosFiltrados.filter(u => u.SETOR === filtroSetor);
    }
    if (filtroDepartamento) {
        usuariosFiltrados = usuariosFiltrados.filter(u => u.DEPARTAMENTO === filtroDepartamento);
    }

    // Agrupar por nome
    const usuariosAgrupados = {};
    usuariosFiltrados.forEach(usuario => {
        if (!usuariosAgrupados[usuario.NOME]) {
            usuariosAgrupados[usuario.NOME] = [];
        }
        usuariosAgrupados[usuario.NOME].push(usuario);
    });

    exibirListaUsuarios(usuariosAgrupados);
}

/**
 * Limpa os filtros
 */
function limparFiltros() {
    document.getElementById('filtroNome').value = '';
    document.getElementById('filtroSetor').value = '';
    document.getElementById('filtroDepartamento').value = '';

    if (usuarioSelecionado) {
        voltarParaLista();
    } else {
        filtrarUsuarios();
    }
}

/**
 * Exibe a lista de usuarios
 */
function exibirListaUsuarios(usuariosAgrupados = null) {
    const listaDiv = document.getElementById('listaUsuarios');
    if (!listaDiv) return;

    if (!usuariosAgrupados) {
        // Agrupar todos os usuarios por nome
        usuariosAgrupados = {};
        todosUsuarios.forEach(usuario => {
            if (!usuariosAgrupados[usuario.NOME]) {
                usuariosAgrupados[usuario.NOME] = [];
            }
            usuariosAgrupados[usuario.NOME].push(usuario);
        });
    }

    let html = '';
    Object.keys(usuariosAgrupados).forEach(nome => {
        const usuarios = usuariosAgrupados[nome];
        const primeiroUsuario = usuarios[0];

        html += `
            <div class="usuario-item">
                <div class="usuario-info">
                    <div class="usuario-nome">
                        <input type="checkbox" class="checkbox-usuario" data-nome="${nome}" onchange="toggleSelecaoUsuario('${nome}')">
                        <strong>${nome}</strong>
                        <span class="badge">${usuarios.length} registro${usuarios.length > 1 ? 's' : ''}</span>
                    </div>
                    <div class="usuario-detalhes">
                        <div class="usuario-detalhe-item">
                            <i class="fas fa-id-card"></i>
                            <span>ID RR: ${primeiroUsuario.ID_RR || 'N/A'}</span>
                        </div>
                        <div class="usuario-detalhe-item">
                            <i class="fas fa-layer-group"></i>
                            <span>Setor: ${primeiroUsuario.SETOR || 'N/A'}</span>
                        </div>
                        <div class="usuario-detalhe-item">
                            <i class="fas fa-sitemap"></i>
                            <span>Dept: ${primeiroUsuario.DEPARTAMENTO || 'N/A'}</span>
                        </div>
                    </div>
                </div>
                <div class="usuario-acoes">
                    <button class="btn-edit" onclick="mostrarRegistrosUsuario('${nome}', ${JSON.stringify(usuarios).replace(/"/g, '&quot;')})">
                        <i class="fas fa-eye"></i> Ver Registros
                    </button>
                </div>
            </div>
        `;
    });

    listaDiv.innerHTML = html;
    atualizarContadorSelecao();
}

/**
 * Mostra os registros de um usuario especÃ­fico
 */
function mostrarRegistrosUsuario(nome, usuarios) {
    usuarioSelecionado = nome;
    const registrosContainer = document.getElementById('registrosContainer');
    const registrosTitulo = document.getElementById('registrosTitulo');
    const registrosLista = document.getElementById('registrosLista');
    const listaUsuarios = document.getElementById('listaUsuarios');

    registrosTitulo.textContent = `Registros de ${nome}`;
    listaUsuarios.style.display = 'none';
    registrosContainer.style.display = 'block';

    let html = '';
    usuarios.forEach(usuario => {
        html += `
            <div class="registro-item">
                <div class="registro-info">
                    <div class="registro-nome">
                        <input type="checkbox" class="checkbox-registro" data-id="${usuario.ID_UP}" onchange="toggleSelecaoRegistro(${usuario.ID_UP})">
                        <strong>ID UP: ${usuario.ID_UP}</strong>
                    </div>
                    <div class="registro-detalhes">
                        <div class="registro-detalhe-item">
                            <i class="fas fa-id-card"></i>
                            <span>ID RR: ${usuario.ID_RR || 'N/A'}</span>
                        </div>
                        <div class="registro-detalhe-item">
                            <i class="fas fa-layer-group"></i>
                            <span>Setor: ${usuario.SETOR || 'N/A'}</span>
                        </div>
                        <div class="registro-detalhe-item">
                            <i class="fas fa-sitemap"></i>
                            <span>Dept: ${usuario.DEPARTAMENTO || 'N/A'}</span>
                        </div>
                        <div class="registro-detalhe-item">
                            <i class="fas fa-briefcase"></i>
                            <span>Cargo: ${usuario.CARGO || 'N/A'}</span>
                        </div>
                    </div>
                </div>
                <div class="registro-acoes">
                    <button class="btn-edit-registro" onclick="editarUsuario(${JSON.stringify(usuario).replace(/"/g, '&quot;')})">
                        <i class="fas fa-pencil-alt"></i>
                    </button>
                </div>
            </div>
        `;
    });

    registrosLista.innerHTML = html;
    atualizarContadorSelecao();
}

/**
 * Volta para a lista principal
 */
function voltarParaLista() {
    usuarioSelecionado = null;
    const registrosContainer = document.getElementById('registrosContainer');
    const listaUsuarios = document.getElementById('listaUsuarios');

    registrosContainer.style.display = 'none';
    listaUsuarios.style.display = 'block';
    exibirListaUsuarios();
}

/**
 * Volta para a seleÃ§Ã£o de opÃ§Ã£o
 */
function voltarSelecao() {
    const opcoesContainer = document.querySelector('.opcoes-container');
    const formularioInserir = document.getElementById('formularioInserir');
    const selecaoUsuario = document.getElementById('selecaoUsuario');
    const formularioAlterar = document.getElementById('formularioAlterar');
    const formularioEdicaoMassa = document.getElementById('formularioEdicaoMassa');

    opcoesContainer.style.display = 'flex';
    formularioInserir.style.display = 'none';
    selecaoUsuario.style.display = 'none';
    formularioAlterar.style.display = 'none';
    formularioEdicaoMassa.style.display = 'none';

    // Limpar seleÃ§Ãµes
    usuariosSelecionados.clear();
    atualizarContadorSelecao();
}

/**
 * Toggle seleÃ§Ã£o de usuario
 */
function toggleSelecaoUsuario(nome) {
    const usuariosDoNome = todosUsuarios.filter(u => u.NOME === nome);
    const checkbox = document.querySelector(`input[data-nome="${nome}"]`);

    if (checkbox.checked) {
        usuariosDoNome.forEach(u => usuariosSelecionados.add(u.ID_UP));
    } else {
        usuariosDoNome.forEach(u => usuariosSelecionados.delete(u.ID_UP));
    }

    atualizarContadorSelecao();
    atualizarBotaoEdicaoMassa();
}

/**
 * Toggle seleÃ§Ã£o de registro individual
 */
function toggleSelecaoRegistro(idUp) {
    const checkbox = document.querySelector(`input[data-id="${idUp}"]`);

    if (checkbox.checked) {
        usuariosSelecionados.add(idUp);
    } else {
        usuariosSelecionados.delete(idUp);
    }

    atualizarContadorSelecao();
    atualizarBotaoEdicaoMassa();
}

/**
 * Seleciona todos os usuarios
 */
function selecionarTodos() {
    const checkboxes = document.querySelectorAll('.checkbox-usuario, .checkbox-registro');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
        const nome = checkbox.getAttribute('data-nome');
        const id = checkbox.getAttribute('data-id');

        if (nome) {
            toggleSelecaoUsuario(nome);
        } else if (id) {
            toggleSelecaoRegistro(parseInt(id));
        }
    });
}

/**
 * Limpa a seleÃ§Ã£o
 */
function limparSelecao() {
    const checkboxes = document.querySelectorAll('.checkbox-usuario, .checkbox-registro');
    checkboxes.forEach(checkbox => {
        checkbox.checked = false;
    });

    usuariosSelecionados.clear();
    atualizarContadorSelecao();
    atualizarBotaoEdicaoMassa();
}

/**
 * Atualiza o contador de seleÃ§Ã£o
 */
function atualizarContadorSelecao() {
    const contador = document.getElementById('contadorSelecionados');
    const contadorMassa = document.getElementById('contadorSelecionadosMassa');

    if (contador) contador.textContent = usuariosSelecionados.size;
    if (contadorMassa) contadorMassa.textContent = usuariosSelecionados.size;
}

/**
 * Atualiza o botÃ£o de Ediçao
 */
function atualizarBotaoEdicaoMassa() {
    const btnEditarMassa = document.getElementById('btnEditarMassa');
    if (btnEditarMassa) {
        if (usuariosSelecionados.size > 0) {
            btnEditarMassa.style.display = 'inline-block';

            // Atualizar texto do botÃ£o baseado no numerode selecionados
            const contador = document.getElementById('contadorSelecionados');
            if (contador) {
                if (usuariosSelecionados.size === 1) {
                    btnEditarMassa.innerHTML = '<i class="fas fa-edit" style="margin-right: 5px;"></i>Editar usuario (<span id="contadorSelecionados">1</span>)';
                } else {
                    btnEditarMassa.innerHTML = '<i class="fas fa-edit" style="margin-right: 5px;"></i>Editar em Massa (<span id="contadorSelecionados">' + usuariosSelecionados.size + '</span>)';
                }
            }
        } else {
            btnEditarMassa.style.display = 'none';
        }
    }
}

/**
 * Abre o formulÃ¡rio de Ediçao (individual ou em massa)
 */
function editarEmMassa() {
    if (usuariosSelecionados.size === 0) {
        showAlert('Selecione pelo menos um usuario para editar', 'warning');
        return;
    }

    // Se apenas 1 usuario selecionado, usar Ediçao individual
    if (usuariosSelecionados.size === 1) {
        const idUp = Array.from(usuariosSelecionados)[0];
        const usuario = todosUsuarios.find(u => u.ID_UP === idUp);

        if (usuario) {
            editarUsuario(usuario);
        } else {
            showAlert('usuario não encontrado', 'error');
        }
        return;
    }

    // Se Multiplos usuarios, usar Ediçao em massa
    const selecaoUsuario = document.getElementById('selecaoUsuario');
    const formularioEdicaoMassa = document.getElementById('formularioEdicaoMassa');

    selecaoUsuario.style.display = 'none';
    formularioEdicaoMassa.style.display = 'block';

    // Mostrar lista de usuarios selecionados
    mostrarUsuariosSelecionados();
}

/**
 * Mostra a lista de usuarios selecionados
 */
function mostrarUsuariosSelecionados() {
    const listaDiv = document.getElementById('listaUsuariosSelecionados');
    if (!listaDiv) return;

    const usuariosSelecionadosList = Array.from(usuariosSelecionados).map(id =>
        todosUsuarios.find(u => u.ID_UP === id)
    ).filter(u => u);

    let html = '';
    usuariosSelecionadosList.forEach(usuario => {
        html += `
            <div style="padding: 0.5rem; margin: 0.25rem 0; background: white; border-radius: 4px; border-left: 3px solid #2196F3;">
                <strong>${usuario.NOME}</strong> - ID UP: ${usuario.ID_UP} - Setor: ${usuario.SETOR || 'N/A'}
            </div>
        `;
    });

    listaDiv.innerHTML = html;
}

/**
 * Edita um usuario especÃ­fico
 */
function editarUsuario(usuario) {
    const selecaoUsuario = document.getElementById('selecaoUsuario');
    const formularioAlterar = document.getElementById('formularioAlterar');

    selecaoUsuario.style.display = 'none';
    formularioAlterar.style.display = 'block';

    // Preencher o formulÃ¡rio com os dados do usuario
    preencherPorIdRR(usuario.ID_RR, 'alterar');
}

/**
 * Preenche formulÃ¡rio por ID RR
 */
async function preencherPorIdRR(idRR, tipo) {
    try {
        // Buscar usuario nos dados jÃ¡ carregados
        const usuario = todosUsuarios.find(u => u.ID_RR === idRR);

        if (usuario) {
            const prefix = tipo === 'alterar' ? '_alterar' : '';

            // Preencher campos
            document.getElementById(`id_up${prefix}`).value = usuario.ID_UP || '';
            document.getElementById(`nome${prefix}`).value = usuario.NOME || '';
            document.getElementById(`id_rr${prefix}`).value = usuario.ID_RR || '';
            document.getElementById(`matricula_macchips${prefix}`).value = usuario.MATRICULA_MACCHIPS || '';
            document.getElementById(`email${prefix}`).value = usuario.EMAIL || '';
            document.getElementById(`usuario_justificativa${prefix}`).value = usuario.USUARIO_JUSTIFICATIVA || '';
            document.getElementById(`filtro_bi${prefix}`).value = usuario.FILTRO_BI || '';

            // Preencher selects
            const selects = ['bu', 'departamento', 'setor', 'coordenador', 'gerente', 'diretor', 'regime', 'cargo', 'empresa'];
            selects.forEach(campo => {
                const select = document.getElementById(`${campo}${prefix}`);
                if (select) {
                    select.value = usuario[campo.toUpperCase()] || '';
                }
            });

            // Preencher flag_rateio
            const flagRateio = document.getElementById(`flag_rateio${prefix}`);
            if (flagRateio) {
                flagRateio.value = usuario.FLAG_RATEIO !== null ? usuario.FLAG_RATEIO.toString() : '';
            }

            // Tratar datas
            if (usuario.DT_CRIACAO) {
                const dtCriacao = new Date(usuario.DT_CRIACAO);
                document.getElementById(`dt_criacao${prefix}`).value = dtCriacao.toISOString().split('T')[0];
            }
            if (usuario.MUDANÇA) {
                const mudanca = new Date(usuario.MUDANÇA);
                document.getElementById(`mudanca${prefix}`).value = mudanca.toISOString().split('T')[0];
            }

        } else {
            showAlert('usuario não encontrado', 'error');
        }
    } catch (error) {
        console.error('Erro ao buscar usuario:', error);
        showAlert('Erro ao buscar usuario', 'error');
    }
}

/**
 * Limpa o formulÃ¡rio
 */
function limparFormulario() {
    const form = document.getElementById('formInserir');
    if (form) {
        form.reset();

        // Definir data atual
        const hoje = new Date().toISOString().split('T')[0];
        const dtCriacao = document.getElementById('dt_criacao');
        const mudanca = document.getElementById('mudanca');
        if (dtCriacao) dtCriacao.value = hoje;
        if (mudanca) mudanca.value = hoje;
    }
}

/**
 * Busca ID disponÃ­vel
 */
async function buscarIdDisponivel() {
    try {
        const response = await fetch('/api/usuarios_rr/ids_disponiveis');
        const result = await response.json();

        if (response.ok && result.ids_disponiveis && result.ids_disponiveis.length > 0) {
            const selectionContainer = document.createElement('div');
            selectionContainer.className = 'id-selection-container';

            const select = document.createElement('select');
            select.style.cssText = 'padding: 12px 15px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; background: #fafafa; width: 100%;';

            const optionDefault = document.createElement('option');
            optionDefault.value = '';
            optionDefault.textContent = 'Selecione um ID disponÃ­vel...';
            select.appendChild(optionDefault);

            result.ids_disponiveis.forEach(id => {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = `ID ${id}`;
                select.appendChild(option);
            });

            const idUpContainer = document.getElementById('id_up_container');
            const inputOriginal = document.getElementById('id_up');
            const buttonOriginal = idUpContainer ? idUpContainer.querySelector('button') : null;

            if (inputOriginal) inputOriginal.style.display = 'none';
            if (buttonOriginal) buttonOriginal.style.display = 'none';

            selectionContainer.appendChild(select);

            const buttonsContainer = document.createElement('div');
            buttonsContainer.className = 'id-selection-buttons';

            const confirmButton = document.createElement('button');
            confirmButton.type = 'button';
            confirmButton.className = 'btn btn-success';
            confirmButton.style.cssText = 'padding: 8px 16px; font-size: 12px;';
            confirmButton.innerHTML = '<i class="fas fa-check"></i>Confirmar ID';
            confirmButton.onclick = function () {
                if (select.value) {
                    if (inputOriginal) inputOriginal.value = select.value;
                    if (inputOriginal) inputOriginal.style.display = 'block';
                    if (buttonOriginal) buttonOriginal.style.display = 'block';
                    selectionContainer.remove();
                    showAlert(`ID ${select.value} selecionado`, 'success');
                } else {
                    showAlert('Por favor, selecione um ID', 'error');
                }
            };
            buttonsContainer.appendChild(confirmButton);

            const cancelButton = document.createElement('button');
            cancelButton.type = 'button';
            cancelButton.className = 'btn btn-secondary';
            cancelButton.style.cssText = 'padding: 8px 16px; font-size: 12px;';
            cancelButton.innerHTML = '<i class="fas fa-times"></i>Cancelar';
            cancelButton.onclick = function () {
                if (inputOriginal) inputOriginal.style.display = 'block';
                if (buttonOriginal) buttonOriginal.style.display = 'block';
                selectionContainer.remove();
            };
            buttonsContainer.appendChild(cancelButton);

            selectionContainer.appendChild(buttonsContainer);
            if (idUpContainer) idUpContainer.appendChild(selectionContainer);

        } else {
            showAlert('Nenhum ID disponÃ­vel encontrado', 'error');
        }
    } catch (error) {
        console.error('Erro ao buscar ID disponÃ­vel:', error);
        showAlert('Erro ao buscar ID disponÃ­vel', 'error');
    }
}

/**
 * Configura os event listeners
 */
function configurarEventListeners() {
    console.log('Configurando event listeners...');

    // FormulÃ¡rio de inserÃ§Ã£o
    const formInserir = document.getElementById('formInserir');
    console.log('FormulÃ¡rio inserir encontrado:', !!formInserir);
    if (formInserir) {
        formInserir.addEventListener('submit', function (e) {
            console.log('Submit do formulÃ¡rio inserir capturado');
            e.preventDefault();
            enviarFormulario('inserir');
        });
    }

    // FormulÃ¡rio de alteracao
    const formAlterar = document.getElementById('formAlterar');
    console.log('FormulÃ¡rio alterar encontrado:', !!formAlterar);
    if (formAlterar) {
        formAlterar.addEventListener('submit', function (e) {
            console.log('Submit do formulÃ¡rio alterar capturado');
            e.preventDefault();
            enviarFormulario('alterar');
        });
    }

    // FormulÃ¡rio de Ediçao em massa
    const formEdicaoMassa = document.getElementById('formEdicaoMassa');
    console.log('FormulÃ¡rio Ediçao em massa encontrado:', !!formEdicaoMassa);
    if (formEdicaoMassa) {
        formEdicaoMassa.addEventListener('submit', function (e) {
            console.log('Submit do formulÃ¡rio Ediçao em massa capturado');
            e.preventDefault();
            enviarFormulario('massa');
        });
    }

    console.log('Event listeners configurados com sucesso!');
}

/**
 * Envia o formulÃ¡rio
 */
async function enviarFormulario(tipo) {
    try {
        let formData = {};
        let url = '';

        if (tipo === 'inserir') {
            const form = document.getElementById('formInserir');
            formData = new FormData(form);
            url = '/api/usuarios_rr/inserir';
        } else if (tipo === 'alterar') {
            const form = document.getElementById('formAlterar');
            formData = new FormData(form);
            url = '/api/usuarios_rr/alterar';
        } else if (tipo === 'massa') {
            const form = document.getElementById('formEdicaoMassa');
            formData = new FormData(form);
            formData.append('ids_usuarios', JSON.stringify(Array.from(usuariosSelecionados)));
            url = '/api/usuarios_rr/alterar_massa';
            console.log('Dados para Ediçao em massa:', {
                formData: Object.fromEntries(formData.entries()),
                usuariosSelecionados: Array.from(usuariosSelecionados)
            });
        }

        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            showAlert(result.mensagem || 'Operacao realizada com sucesso!', 'success');

            if (tipo === 'inserir') {
                limparFormulario();
            } else if (tipo === 'alterar') {
                voltarSelecao();
            } else if (tipo === 'massa') {
                usuariosSelecionados.clear();
                voltarSelecao();
            }
        } else {
            showAlert('Erro: ' + (result.erro || 'Erro desconhecido'), 'error');
        }
    } catch (error) {
        showAlert('Erro ao enviar formulÃ¡rio: ' + error.message, 'error');
    }
}

/**
 * Carrega a lista de destinatários do servidor
 */
function carregarDestinatarios() {
    const container = document.getElementById('emailDestinatarios-container');
    if (!container) return;

    // Renderizar seletor vazio primeiro (com estado carregando)
    container.innerHTML = buildDestinatariosSelectHtml('emailDestinatarios', []);

    console.log('Iniciando carregamento de destinatários...');

    fetch('/api/usuarios/lista_email')
        .then(res => {
            console.log('Resposta recebida:', res.status);
            return res.json();
        })
        .then(data => {
            console.log('Dados parseados:', data);

            if (data.erro) {
                console.error('Erro na API:', data.erro);
                const displayElement = document.getElementById('emailDestinatarios-display');
                if (displayElement) {
                    displayElement.innerHTML = '<i class="fas fa-exclamation-circle"></i> Erro: ' + data.erro;
                    displayElement.style.color = '#d32f2f';
                }
                return;
            }

            if (Array.isArray(data) && data.length > 0) {
                console.log(`Carregados ${data.length} destinatários`);
                // Reconstruir o dropdown com os dados carregados
                const containerDest = document.getElementById('emailDestinatarios-container');
                if (containerDest) containerDest.innerHTML = buildDestinatariosSelectHtml('emailDestinatarios', data);

                // Reconstruir o dropdown de CC também, se existir
                const containerCC = document.getElementById('emailCC-container');
                if (containerCC) containerCC.innerHTML = buildDestinatariosSelectHtml('emailCC', data);
            } else {
                console.warn('Nenhum destinatário encontrado:', data);
                const displayElement = document.getElementById('emailDestinatarios-display');
                if (displayElement) {
                    displayElement.innerHTML = '<i class="fas fa-inbox"></i> Nenhum destinatário encontrado';
                    displayElement.style.color = '#999';
                }
            }
        })
        .catch(err => {
            console.error('Erro na requisiÃ§Ã£o:', err);
            const displayElement = document.getElementById('emailDestinatarios-display');
            if (displayElement) {
                displayElement.innerHTML = '<i class="fas fa-exclamation-circle"></i> Erro: ' + err.message;
                displayElement.style.color = '#d32f2f';
            }
        });
}

/**
 * Abre o modal de envio de auditoria por e-mail
 */
function abrirEnvioEmailAuditoria() {
    const modal = document.getElementById('envioEmailAuditoriaModal');
    const body = document.getElementById('envioEmailAuditoriaBody');

    if (body) {
        body.innerHTML = `
            <div class="audit-panel-modern">
                <!-- SeÃ§Ã£o de SeleÃ§Ã£o de Auditoria -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-clipboard-list"></i>
                        </div>
                        <h3 class="audit-section-title">Selecione as Auditorias</h3>
                    </div>
                    ${buildAuditoriaSelectHtml('emailAuditoria')}
                    <small style="color: #666; font-size: 12px; display: block; margin-top: 5px;">
                        <i class="fas fa-info-circle"></i> Selecione uma ou mais auditorias para enviar.
                    </small>
                </div>

                <!-- SeÃ§Ã£o de Periodo -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-calendar-alt"></i>
                        </div>
                        <h3 class="audit-section-title">Periodo de Analise</h3>
                    </div>
                    <div class="audit-period-controls">
                        <button class="action-btn success" id="emailBtnPeriodoTodo">
                            <i class="fas fa-calendar-check"></i>
                            Periodo Inteiro
                        </button>
                        <input 
                            type="text" 
                            id="emailInputPeriodo" 
                            class="audit-input-modern" 
                            placeholder="MM/AAAA" 
                            maxlength="7"
                        />
                    </div>
                </div>

                <!-- SeÃ§Ã£o de Setor -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-building"></i>
                        </div>
                        <h3 class="audit-section-title">Setor (Opcional)</h3>
                    </div>
                    ${buildSetorSelectHtml('emailSetor')}
                </div>

                <!-- SeÃ§Ã£o de Destinatarios -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-envelope"></i>
                        </div>
                        <h3 class="audit-section-title">Destinatarios</h3>
                    </div>
                    <div id="emailDestinatarios-container">
                        <!-- sera preenchido dinamicamente com buildDestinatariosSelectHtml -->
                    </div>
                    <small style="color: #666; font-size: 12px; display: block; margin-top: 5px;">
                        <i class="fas fa-info-circle"></i> Selecione os destinatários e use a busca para filtrar.
                    </small>
                </div>

                <!-- Seção de Cópia (CC) -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-envelope-open-text"></i>
                        </div>
                        <h3 class="audit-section-title">Cópia (CC) (Opcional)</h3>
                    </div>
                    <div id="emailCC-container">
                        <!-- sera preenchido dinamicamente com buildDestinatariosSelectHtml -->
                    </div>
                    <small style="color: #666; font-size: 12px; display: block; margin-top: 5px;">
                        <i class="fas fa-info-circle"></i> Selecione quem receberá cópia do email.
                    </small>
                </div>

                <!-- SeÃ§Ã£o de Mensagem Personalizada -->
                <div class="audit-section-modern">
                    <div class="audit-section-header">
                        <div class="audit-section-icon">
                            <i class="fas fa-comment-alt"></i>
                        </div>
                        <h3 class="audit-section-title">Mensagem Personalizada (Opcional)</h3>
                    </div>
                    <textarea 
                        id="emailMensagem" 
                        class="audit-input-modern" 
                        placeholder="Digite uma mensagem personalizada para o corpo do e-mail (opcional)"
                        rows="4"
                        style="width: 100%; padding: 10px; border: 1px solid #ccc; border-radius: 6px; font-size: 14px; resize: vertical;"
                    ></textarea>
                    <small style="color: #666; font-size: 12px; display: block; margin-top: 5px;">
                        <i class="fas fa-info-circle"></i> Se deixar em branco, sera usada uma mensagem padrao
                    </small>
                </div>
            </div>
        `;

        // Carregar destinatários
        carregarDestinatarios();

        // Event listeners
        const btnPeriodoTodo = document.getElementById('emailBtnPeriodoTodo');
        const inputPeriodo = document.getElementById('emailInputPeriodo');

        if (btnPeriodoTodo) {
            btnPeriodoTodo.onclick = () => {
                if (inputPeriodo) {
                    inputPeriodo.value = '';
                    inputPeriodo.setAttribute('data-periodo', 'periodo_todo');
                    btnPeriodoTodo.style.background = '#4CAF50';
                    btnPeriodoTodo.style.color = 'white';
                }
            };
        }

        if (inputPeriodo) {
            inputPeriodo.oninput = () => {
                inputPeriodo.removeAttribute('data-periodo');
                if (btnPeriodoTodo) {
                    btnPeriodoTodo.style.background = '';
                    btnPeriodoTodo.style.color = '';
                }
            };
        }
    }

    if (modal) {
        modal.classList.add('show');
    }

    // Configurar botÃ£o de envio
    const btnEnviar = document.getElementById('btnEnviarEmailAuditoria');
    if (btnEnviar) {
        btnEnviar.onclick = enviarEmailAuditoria;
    }
}

/**
 * Fecha o modal de envio de auditoria por e-mail
 */
function fecharEnvioEmailAuditoria() {
    const modal = document.getElementById('envioEmailAuditoriaModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

/**
 * Coleta o Periodo selecionado no modal de e-mail
 */
function coletarPeriodoEmail() {
    const inputPeriodo = document.getElementById('emailInputPeriodo');
    const marcadoPeriodoTodo = inputPeriodo?.getAttribute('data-periodo') === 'periodo_todo';

    if (marcadoPeriodoTodo) {
        return 'periodo_todo';
    }

    const valor = (inputPeriodo?.value || '').trim();
    if (!valor) {
        showMessage('Periodo obrigatÃ³rio', 'Selecione "Periodo inteiro" ou informe um Periodo no formato MM/AAAA.');
        return null;
    }

    if (!/^\d{2}\/\d{4}$/.test(valor)) {
        showMessage('Periodo invalido', 'Informe no formato MM/AAAA, por exemplo 07/2025, ou use Periodo inteiro.');
        return null;
    }

    return valor;
}

/**
 * Envia a auditoria por e-mail
 */
function enviarEmailAuditoria() {
    console.log('enviarEmailAuditoria chamada');

    // Validar seleÃ§Ã£o de auditoria (MÃºltipla) - usando novo seletor com checkboxes
    const auditoriaIds = getSelectedAuditorias('emailAuditoria');

    if (!auditoriaIds || auditoriaIds.length === 0) {
        showMessage('Auditoria não selecionada', 'Por favor, selecione pelo menos uma auditoria para enviar.');
        return;
    }

    // Coletar Periodo
    const periodo = coletarPeriodoEmail();
    if (!periodo) return;

    // Coletar setores
    const setores = getSelectedSetores('emailSetor');

    // Coletar destinatários (usando novo seletor com checkboxes)
    const destinatariosList = getSelectedDestinatarios('emailDestinatarios');

    if (!destinatariosList || destinatariosList.length === 0) {
        showMessage('Destinatarios obrigatÃ³rios', 'Por favor, selecione pelo menos um destinatário na lista.');
        return;
    }

    const destinatarios = destinatariosList.join(', ');

    // Coletar CC (novo)
    const ccList = getSelectedDestinatarios('emailCC');
    const cc = ccList ? ccList.join(', ') : null;

    // Coletar mensagem personalizada (opcional)
    const mensagemTextarea = document.getElementById('emailMensagem');
    const mensagem = mensagemTextarea?.value.trim() || null;

    console.log('Dados coletados:', {
        auditoriaIds,
        periodo,
        setores,
        destinatarios,
        mensagem
    });

    // Preparar payload
    const payload = {
        auditoria_ids: auditoriaIds,
        filtro_data: periodo,
        filtro_data: periodo,
        destinatarios: destinatarios,
        cc: cc
    };

    if (setores && setores.length > 0) {
        payload.setores = setores;
    }

    if (mensagem) {
        payload.mensagem = mensagem;
    }

    // Mostrar loading
    showLoading();

    // Enviar requisiÃ§Ã£o
    fetch('/api/auditoria/preview_email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
    })
        .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.erro || `HTTP ${res.status}`);
            }
            return data;
        })
        .then((data) => {
            console.log('Resposta do servidor:', data);

            if (data.status === 'success') {
                mostrarPreviewEmailv2(data, payload);
                // showMessage(
                // 'E-mail Enviado com Sucesso! âœ…',
                // `As auditorias foram enviadas para ${destinatariosCount} destinatário(s).\n\n` +
                // `Arquivo(s): ${data.arquivo}\n\n` +
                // `Destinatarios: ${Array.isArray(data.destinatarios) ? data.destinatarios.join(', ') : data.destinatarios}`
                // );
            } else {
                showMessage('Aviso', data.message || 'Processo concluído com avisos.');
            }
        })
        .catch((err) => {
            console.error('Erro ao enviar e-mail:', err);
            showMessage(
                'Erro ao Enviar E-mail',
                `Ocorreu um erro ao enviar o e-mail:\n\n${err.message}\n\n` +
                `Por favor, verifique:\n` +
                `- Se as configurações SMTP estão corretas no arquivo .env\n` +
                `- Se há conexão com a internet`
            );
        })
        .finally(() => {
            hideLoading();
        });
}

/**
 * Mostra o modal de preview do e-mail (VersÃ£o 2 com Tabela de Dados)
 */
function mostrarPreviewEmailv2(previewData, originalPayload) {
    let modalPreview = document.getElementById('emailPreviewModal');

    if (!modalPreview) {
        modalPreview = document.createElement('div');
        modalPreview.id = 'emailPreviewModal';
        modalPreview.className = 'modal';
        modalPreview.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-container" style="max-width: 900px; width: 95%;">
                <div class="modal-header">
                    <h3><i class="fas fa-eye"></i> Preview do E-mail</h3>
                    <button class="modal-close" onclick="fecharPreviewEmail()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body" id="emailPreviewBody" style="max-height: 80vh; overflow-y: auto;">
                    <!-- conteudo injetado via JS -->
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="fecharPreviewEmail()">
                        <i class="fas fa-times"></i> Cancelar Envio
                    </button>
                    <button class="btn btn-primary" id="btnConfirmarEnvioEmail">
                        <i class="fas fa-paper-plane"></i> Confirmar Envio
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modalPreview);
    }

    const body = document.getElementById('emailPreviewBody');

    // Construir lista de anexos com preview de dados
    const anexosHtml = previewData.anexos.map(a => {
        let html = `<li style="padding: 15px 0; border-bottom: 1px solid #eee;">
            <div style="display: flex; align-items: center; margin-bottom: 10px;">
                <i class="fas fa-file-excel" style="color: #217346; font-size: 1.2em; margin-right: 10px;"></i> 
                <strong style="font-size: 1.1em;">${a}</strong>
            </div>`;

        // Check for preview data
        if (previewData.previews && previewData.previews[a]) {
            const records = previewData.previews[a];
            if (Array.isArray(records) && records.length > 0 && !records[0].Erro) {
                // Create table
                const headers = Object.keys(records[0]);
                html += `
                    <div style="margin-top: 5px; overflow-x: auto; border: 1px solid #e0e0e0; border-radius: 6px; background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                        <table style="width: 100%; font-size: 11px; border-collapse: collapse; font-family: 'Segoe UI', sans-serif;">
                            <thead>
                                <tr style="background: #f1f3f5; color: #495057;">
                                    ${headers.map(h => `<th style="padding: 8px 10px; text-align: left; border-bottom: 2px solid #dee2e6; white-space: nowrap; font-weight: 600;">${h}</th>`).join('')}
                                </tr>
                            </thead>
                            <tbody>
                                ${records.map((row, i) => `
                                    <tr style="${i % 2 === 0 ? 'background: #fff;' : 'background: #f8f9fa;'} border-bottom: 1px solid #eee;">
                                        ${headers.map(h => `<td style="padding: 6px 10px; white-space: nowrap; color: #333;">${row[h] !== undefined && row[h] !== null ? row[h] : ''}</td>`).join('')}
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <div style="font-size: 11px; color: #6c757d; margin-top: 6px; display: flex; align-items: center;">
                        <i class="fas fa-info-circle" style="margin-right: 5px;"></i> 
                        <em>Visualização das primeiras ${records.length} linhas. O arquivo gerado conterá todos os dados.</em>
                    </div>
                `;
            } else if (Array.isArray(records) && records[0] && records[0].Erro) {
                html += `<div style="color: #721c24; background-color: #f8d7da; border-color: #f5c6cb; padding: 10px; border-radius: 4px; font-size: 12px; margin-top: 5px;">
                            <i class="fas fa-exclamation-triangle"></i> <strong>Erro ao carregar preview:</strong> ${records[0].Erro}
                          </div>`;
            } else {
                html += `<div style="font-size: 12px; color: #6c757d; margin-top: 5px; font-style: italic; padding: 5px; background: #f8f9fa; border-radius: 4px;">
                            Nenhum dado retornado para pré-visualização.
                         </div>`;
            }
        }

        html += `</li>`;
        return html;
    }).join('');

    body.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr; gap: 20px;">
            <div style="background: #fff; padding: 20px; border-radius: 8px; border: 1px solid #e0e0e0; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <h4 style="margin: 0 0 10px 0; color: #2c3e50;">Detalhes do Envio</h4>
                    <p style="margin: 5px 0;"><strong>Para:</strong> <span style="color: #555;">${previewData.destinatarios}</span></p>
                    ${previewData.cc ? `<p style="margin: 5px 0;"><strong>CC:</strong> <span style="color: #555;">${previewData.cc}</span></p>` : ''}
                    <p style="margin: 5px 0;"><strong>Assunto:</strong> <span style="color: #555;">${previewData.assunto}</span></p>
                </div>
                
                <div>
                    <h5 style="margin: 0 0 10px 0; color: #2c3e50;">Anexos e Dados (${previewData.anexos.length})</h5>
                    <ul style="list-style: none; padding-left: 0; margin: 0;">
                        ${anexosHtml}
                    </ul>
                </div>
            </div>
            
            <div>
                <h4 style="margin-bottom: 10px; color: #2c3e50;">Corpo do E-mail</h4>
                <div style="border: 1px solid #e0e0e0; padding: 20px; border-radius: 8px; background: white; min-height: 200px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                    ${previewData.corpo_html}
                </div>
            </div>
        </div>
    `;

    // Configurar botÃ£o de confirmacao
    const btnConfirmar = document.getElementById('btnConfirmarEnvioEmail');
    btnConfirmar.onclick = () => confirmarEnvioEmail(originalPayload);

    // Abrir modal
    modalPreview.classList.add('show');
}

/**
 * Fecha o modal de preview
 */
function fecharPreviewEmail() {
    const modal = document.getElementById('emailPreviewModal');
    if (modal) {
        modal.classList.remove('show');
        // Remove from DOM after animation to prevent layout bugs
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    }
}

/**
 * Executa o envio real apos confirmacao
 */
function confirmarEnvioEmail(payload) {
    fecharPreviewEmail();
    showLoading();

    fetch('/api/auditoria/enviar_email', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
    })
        .then(async (res) => {
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.erro || `HTTP ${res.status}`);
            return data;
        })
        .then((data) => {
            if (data.status === 'success') {
                const destinatariosCount = Array.isArray(data.destinatarios) ? data.destinatarios.length : 1;
                showMessage(
                    'E-mail Enviado com Sucesso!',
                    `As auditorias foram enviadas para ${destinatariosCount} destinatário(s).\n\n` +
                    `Arquivo(s): ${data.arquivo}\n\n` +
                    `Destinatarios: ${Array.isArray(data.destinatarios) ? data.destinatarios.join(', ') : data.destinatarios}` +
                    (data.cc ? `\n\nCC: ${Array.isArray(data.cc) ? data.cc.join(', ') : data.cc}` : '')
                );
                fecharEnvioEmailAuditoria(); // Fecha o modal original de seleÃ§Ã£o
            } else {
                showMessage('Aviso', data.message || 'Processo concluído com avisos.');
            }
        })
        .catch((err) => {
            console.error('Erro ao enviar e-mail:', err);
            showMessage(
                'Erro ao Enviar E-mail',
                `Ocorreu um erro ao enviar o e-mail:\n\n${err.message}\n\n` +
                `Por favor, verifique:\n` +
                `- Se as configurações SMTP estão corretas no arquivo .env\n` +
                `- Se há conexão com a internet`
            );
        })
        .finally(() => {
            hideLoading();
        });
}

function abrirSincronizacao() {
    const modal = document.getElementById('sincronizacaoModal');
    if (modal) {
        modal.classList.add('show');
        verificarSincronizacao(); // Atualiza automaticamente ao abrir
    }
}

function fecharSincronizacao() {
    const modal = document.getElementById('sincronizacaoModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function verificarSincronizacao() {
    const body = document.getElementById('sincronizacaoBody');
    if (!body) return;

    body.innerHTML = '<div class="loading-spinner" style="margin: 0 auto;"></div><p>Verificando...</p>';

    fetch('/api/usuarios_rr/last_modified')
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.error || 'Erro desconhecido'); });
            }
            return response.json();
        })
        .then(data => {
            body.innerHTML = `
                <div style="margin-top: 20px;">
                    <i class="fas fa-file-excel" style="font-size: 3rem; color: #217346; margin-bottom: 1rem;"></i>
                    <h4>USUARIOS_RR.xlsx</h4>
                    <p style="margin-top: 1rem; font-size: 1.1rem;">
                        Última atualização: <strong>${data.last_modified}</strong>
                    </p>
                </div>
            `;
        })
        .catch(error => {
            console.error('Erro na sincronização:', error);
            body.innerHTML = `
                <div style="color: #d32f2f;">
                    <i class="fas fa-exclamation-circle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                    <h4>Erro ao verificar arquivo</h4>
                    <p>${error.message}</p>
                </div>
            `;
        });
}

// --- Funções para Controle de Especificações ---

/**
 * Abre o modal de Controle de Especificações e carrega os dados
 */
function abrirControleEspecificacoes() {
    const modal = document.getElementById('controleEspecificacoesModal');
    if (!modal) return;

    modal.classList.add('show');
    showLoading();

    fetch('/api/especificacoes/controle')
        .then(res => res.json())
        .then(data => {
            if (data.dados) {
                dadosControleEspecificacoes = data.dados;
                renderizarControleEspecificacoes(dadosControleEspecificacoes);

                // Inicializa os listeners de filtros
                document.getElementById('filterNomeForecast').addEventListener('input', filtrarControleEspecificacoes);
                document.getElementById('filterCnpjRadical').addEventListener('input', filtrarControleEspecificacoes);
                document.getElementById('filterStatus').addEventListener('change', filtrarControleEspecificacoes);
            } else {
                showMessage('Aviso', 'Nenhum dado encontrado ou erro na resposta.');
            }
        })
        .catch(err => {
            console.error('Erro ao carregar controle de especificações:', err);
            showMessage('Erro', 'Falha ao carregar dados: ' + err.message);
        })
        .finally(() => hideLoading());
}

/**
 * Fecha o modal
 */
function fecharControleEspecificacoes() {
    const modal = document.getElementById('controleEspecificacoesModal');
    if (modal) modal.classList.remove('show');

    // Limpar filtros ao fechar
    document.getElementById('filterNomeForecast').value = '';
    document.getElementById('filterCnpjRadical').value = '';
    document.getElementById('filterStatus').value = '';
}

/**
 * Renderiza os dados na tabela do modal
 * @param {Array} dados - Lista de registros
 */
function renderizarControleEspecificacoes(dados) {
    const tbody = document.getElementById('bodyControleEspecificacoes');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (dados.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 20px;">Nenhum registro encontrado.</td></tr>';
        return;
    }

    const statusOpcoes = [
        'PENDENTE CADASTRO',
        'PENDENTE GOVERNANÇA',
        'PENDENTE BACKOFFICE',
        'PENDENTE RECEITAS',
        'PENDENTE CONSULTORIA INTERNA',
        'CONCLUÍDO'
    ];

    dados.forEach(item => {
        const row = document.createElement('tr');
        row.setAttribute('data-contrato', item.NR_CONTRATO);
        row.setAttribute('data-orig-pedido', item.NR_PEDIDO_VENDA || '');
        row.setAttribute('data-orig-status', (item.STATUS || '').trim());

        // Criar as opções do select de status com uma opção vazia inicial
        let statusHtml = `<select class="row-status" style="width: 100%; padding: 4px; border-radius: 4px; border: 1px solid #ced4da;">`;
        statusHtml += `<option value="">Selecione...</option>`;
        statusOpcoes.forEach(opt => {
            const selected = (item.STATUS || '').trim() === opt ? 'selected' : '';
            statusHtml += `<option value="${opt}" ${selected}>${opt}</option>`;
        });
        statusHtml += `</select>`;

        row.innerHTML = `
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">${item.NOME_FORECAST || ''}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">${item.CNPJ_RADICAL || ''}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">
                <input type="text" class="row-pedido" value="${item.NR_PEDIDO_VENDA || ''}" 
                       style="width: 100%; padding: 4px; border-radius: 4px; border: 1px solid #ced4da; text-transform: uppercase;">
            </td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">${statusHtml}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">${item.NR_CONTRATO || ''}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">${item.BU_DEPARTAMENTO || ''}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">${item.DT_ENTRADA_FORECAST || ''}</td>
            <td style="padding: 10px; border-bottom: 1px solid #eee; font-size: 0.85rem;">${item.TIPO_SISTEMATICA || ''}</td>
        `;

        // Adicionar listeners para marcar a linha como modificada
        const inputPedido = row.querySelector('.row-pedido');
        const selectStatus = row.querySelector('.row-status');

        inputPedido.addEventListener('input', () => row.classList.add('row-modified'));
        selectStatus.addEventListener('change', () => row.classList.add('row-modified'));

        tbody.appendChild(row);
    });
}

/**
 * Filtra os dados da tabela com base nos inputs do topo
 */
function filtrarControleEspecificacoes() {
    const nome = document.getElementById('filterNomeForecast').value.toLowerCase();
    const cnpj = document.getElementById('filterCnpjRadical').value.toLowerCase();
    const status = document.getElementById('filterStatus').value;

    const filtrados = dadosControleEspecificacoes.filter(item => {
        const matchNome = (item.NOME_FORECAST || '').toLowerCase().includes(nome);
        const matchCnpj = (item.CNPJ_RADICAL || '').toLowerCase().includes(cnpj);
        const matchStatus = !status || (item.STATUS || '').trim() === status;

        return matchNome && matchCnpj && matchStatus;
    });

    renderizarControleEspecificacoes(filtrados);
}

/**
 * Coleta as alterações e salva no banco
 */
function salvarControleEspecificacoes() {
    const rows = document.querySelectorAll('#bodyControleEspecificacoes tr.row-modified');
    const dadosParaSalvar = [];

    rows.forEach(row => {
        const nrContrato = row.getAttribute('data-contrato');
        if (!nrContrato) return;

        const nrPedido = row.querySelector('.row-pedido').value.toUpperCase().trim();
        const status = row.querySelector('.row-status').value;

        const origPedido = row.getAttribute('data-orig-pedido');
        const origStatus = row.getAttribute('data-orig-status');

        let payload = { NR_CONTRATO: nrContrato };
        let changed = false;

        // Se o valor do campo for diferente do original, adiciona no payload
        if (nrPedido !== origPedido) {
            payload.NR_PEDIDO_VENDA = nrPedido;
            changed = true;
        }

        if (status !== origStatus) {
            payload.STATUS = status;
            changed = true;
        }

        if (changed) {
            dadosParaSalvar.push(payload);
        }
    });

    if (dadosParaSalvar.length === 0) {
        showMessage('Aviso', 'Nenhuma alteração detectada para salvar.');
        return;
    }

    showLoading();

    fetch('/api/especificacoes/controle/atualizar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ dados: dadosParaSalvar })
    })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                showMessage('Sucesso', 'Alterações salvas com sucesso!');
                // Recarrega os dados para garantir que a grid reflita o estado do banco
                abrirControleEspecificacoes();
            } else {
                showMessage('Erro', 'Erro ao salvar: ' + (data.message || data.erro));
            }
        })
        .catch(err => {
            console.error('Erro ao salvar controle de especificações:', err);
            showMessage('Erro', 'Falha na requisição: ' + err.message);
        })
        .finally(() => hideLoading());
}

/**
 * Exporta os dados atualmente exibidos na tabela para Excel
 */
function exportarControleEspecificacoes() {
    const rows = document.querySelectorAll('#bodyControleEspecificacoes tr');
    const dadosParaExportar = [];

    // Se nÃ£o houver linhas (tabela vazia ou carregando)
    if (rows.length === 0 || (rows.length === 1 && rows[0].cells.length === 1)) {
        showMessage('Aviso', 'NÃ£o hÃ¡ dados exibidos para exportar.');
        return;
    }

    rows.forEach(row => {
        const cells = row.cells;
        if (cells.length < 8) return;

        dadosParaExportar.push({
            "NOME_FORECAST": cells[0].textContent.trim(),
            "CNPJ_RADICAL": cells[1].textContent.trim(),
            "NR_PEDIDO_VENDA": row.querySelector('.row-pedido').value.toUpperCase().trim(),
            "STATUS": row.querySelector('.row-status').value,
            "NR_CONTRATO": cells[4].textContent.trim(),
            "BU_DEPARTAMENTO": cells[5].textContent.trim(),
            "DT_ENTRADA_FORECAST": cells[6].textContent.trim(),
            "TIPO_SISTEMATICA": cells[7].textContent.trim()
        });
    });

    showLoading();

    fetch('/api/especificacoes/controle/exportar', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ dados: dadosParaExportar })
    })
        .then(async response => {
            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err.erro || 'Falha ao gerar arquivo Excel');
            }
            return response.blob();
        })
        .then(blob => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            a.href = url;
            a.download = `Relatorio_Especificacoes_${timestamp}.xlsx`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        })
        .catch(err => {
            console.error('Erro ao exportar:', err);
            showMessage('Erro', 'Falha na exportaÃ§Ã£o: ' + err.message);
        })
        .finally(() => hideLoading());
}
