// Formulário Integrado - Usuários RunRun.it
// Este arquivo contém as funções específicas para o formulário quando integrado na página principal

// Variáveis globais
let todosUsuarios = [];
let usuarioSelecionado = null;
let usuariosSelecionados = new Set();

/**
 * Inicializa o formulário integrado
 */
function inicializarFormularioIntegrado() {
    carregarOpcoesCampos();
    configurarEventListeners();
    
    // Definir data atual como padrão para os campos de data
    const hoje = new Date().toISOString().split('T')[0];
    const dtCriacao = document.getElementById('dt_criacao');
    const mudanca = document.getElementById('mudanca');
    if (dtCriacao) dtCriacao.value = hoje;
    if (mudanca) mudanca.value = hoje;
}

/**
 * Carrega as opções dos campos dropdown
 */
async function carregarOpcoesCampos() {
    try {
        const response = await fetch('/api/usuarios_rr/opcoes');
        const data = await response.json();
        
        if (response.ok) {
            preencherOpcoesCampos(data);
        } else {
            showAlert('Erro ao carregar opções: ' + data.erro, 'error');
        }
    } catch (error) {
        console.error('Erro ao carregar opções:', error);
        showAlert('Erro ao carregar opções dos campos', 'error');
    }
}

/**
 * Preenche os campos dropdown com as opções
 */
function preencherOpcoesCampos(opcoes) {
    const campos = ['bu', 'departamento', 'setor', 'coordenador', 'gerente', 'diretor', 'regime', 'cargo', 'empresa'];
    
    campos.forEach(campo => {
        const opcoesCampo = opcoes[campo.toUpperCase()] || [];
        const selects = document.querySelectorAll(`select[id$="${campo}"], select[id$="${campo}_alterar"], select[id$="${campo}_massa"]`);
        
        selects.forEach(select => {
            // Manter a primeira opção (Selecione... ou Manter atual)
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
 * Seleciona uma opção (inserir ou alterar)
 */
function selecionarOpcao(tipo) {
    const opcoesContainer = document.querySelector('.opcoes-container');
    const formularioInserir = document.getElementById('formularioInserir');
    const selecaoUsuario = document.getElementById('selecaoUsuario');
    const formularioAlterar = document.getElementById('formularioAlterar');
    const formularioEdicaoMassa = document.getElementById('formularioEdicaoMassa');
    
    // Remover classe active de todos os cards
    document.querySelectorAll('.opcao-card').forEach(card => {
        card.classList.remove('active');
    });
    
    // Adicionar classe active ao card clicado
    event.currentTarget.classList.add('active');
    
    if (tipo === 'inserir') {
        opcoesContainer.style.display = 'none';
        formularioInserir.style.display = 'block';
        selecaoUsuario.style.display = 'none';
        formularioAlterar.style.display = 'none';
        formularioEdicaoMassa.style.display = 'none';
    } else if (tipo === 'alterar') {
        opcoesContainer.style.display = 'none';
        formularioInserir.style.display = 'none';
        selecaoUsuario.style.display = 'block';
        formularioAlterar.style.display = 'none';
        formularioEdicaoMassa.style.display = 'none';
        carregarUsuariosLegado();
    }
}

/**
 * Carrega a lista de usuários legado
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
            todosUsuarios = data.usuarios || [];
            prepararDadosFiltros();
            exibirListaUsuarios();
        } else {
            showAlert('Erro ao carregar usuários: ' + data.erro, 'error');
        }
    } catch (error) {
        console.error('Erro ao carregar usuários:', error);
        showAlert('Erro ao carregar usuários', 'error');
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
 * Preenche os filtros com valores únicos
 */
function preencherFiltros() {
    const nomes = [...new Set(todosUsuarios.map(u => u.NOME).filter(n => n))];
    const setores = [...new Set(todosUsuarios.map(u => u.SETOR).filter(s => s))];
    const departamentos = [...new Set(todosUsuarios.map(u => u.DEPARTAMENTO).filter(d => d))];
    
    preencherSelect('filtroNome', nomes);
    preencherSelect('filtroSetor', setores);
    preencherSelect('filtroDepartamento', departamentos);
    
    filtrarUsuarios();
}

/**
 * Preenche um select com opções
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
 * Filtra usuários baseado nos filtros selecionados
 */
function filtrarUsuarios() {
    const filtroNome = document.getElementById('filtroNome').value;
    const filtroSetor = document.getElementById('filtroSetor').value;
    const filtroDepartamento = document.getElementById('filtroDepartamento').value;
    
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
 * Exibe a lista de usuários
 */
function exibirListaUsuarios(usuariosAgrupados = null) {
    const listaDiv = document.getElementById('listaUsuarios');
    if (!listaDiv) return;
    
    if (!usuariosAgrupados) {
        // Agrupar todos os usuários por nome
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
 * Mostra os registros de um usuário específico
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
 * Volta para a seleção de opção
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
    
    // Limpar seleções
    usuariosSelecionados.clear();
    atualizarContadorSelecao();
}

/**
 * Toggle seleção de usuário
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
 * Toggle seleção de registro individual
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
 * Seleciona todos os usuários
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
 * Limpa a seleção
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
 * Atualiza o contador de seleção
 */
function atualizarContadorSelecao() {
    const contador = document.getElementById('contadorSelecionados');
    const contadorMassa = document.getElementById('contadorSelecionadosMassa');
    
    if (contador) contador.textContent = usuariosSelecionados.size;
    if (contadorMassa) contadorMassa.textContent = usuariosSelecionados.size;
}

/**
 * Atualiza o botão de edição em massa
 */
function atualizarBotaoEdicaoMassa() {
    const btnEditarMassa = document.getElementById('btnEditarMassa');
    if (btnEditarMassa) {
        if (usuariosSelecionados.size > 0) {
            btnEditarMassa.style.display = 'inline-block';
        } else {
            btnEditarMassa.style.display = 'none';
        }
    }
}

/**
 * Abre o formulário de edição em massa
 */
function editarEmMassa() {
    if (usuariosSelecionados.size === 0) {
        showAlert('Selecione pelo menos um usuário para editar', 'warning');
        return;
    }
    
    const selecaoUsuario = document.getElementById('selecaoUsuario');
    const formularioEdicaoMassa = document.getElementById('formularioEdicaoMassa');
    
    selecaoUsuario.style.display = 'none';
    formularioEdicaoMassa.style.display = 'block';
    
    // Mostrar lista de usuários selecionados
    mostrarUsuariosSelecionados();
}

/**
 * Mostra a lista de usuários selecionados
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
 * Edita um usuário específico
 */
function editarUsuario(usuario) {
    const selecaoUsuario = document.getElementById('selecaoUsuario');
    const formularioAlterar = document.getElementById('formularioAlterar');
    
    selecaoUsuario.style.display = 'none';
    formularioAlterar.style.display = 'block';
    
    // Preencher o formulário com os dados do usuário
    preencherPorIdRR(usuario.ID_RR, 'alterar');
}

/**
 * Preenche formulário por ID RR
 */
async function preencherPorIdRR(idRR, tipo) {
    try {
        const response = await fetch(`/api/usuarios_rr/buscar/${idRR}`);
        const data = await response.json();
        
        if (response.ok && data.usuario) {
            const usuario = data.usuario;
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
            showAlert('Usuário não encontrado', 'error');
        }
    } catch (error) {
        console.error('Erro ao buscar usuário:', error);
        showAlert('Erro ao buscar usuário', 'error');
    }
}

/**
 * Limpa o formulário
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
 * Busca ID disponível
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
            optionDefault.textContent = 'Selecione um ID disponível...';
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
            confirmButton.onclick = function() {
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
            cancelButton.onclick = function() {
                if (inputOriginal) inputOriginal.style.display = 'block';
                if (buttonOriginal) buttonOriginal.style.display = 'block';
                selectionContainer.remove();
            };
            buttonsContainer.appendChild(cancelButton);

            selectionContainer.appendChild(buttonsContainer);
            if (idUpContainer) idUpContainer.appendChild(selectionContainer);

        } else {
            showAlert('Nenhum ID disponível encontrado', 'error');
        }
    } catch (error) {
        console.error('Erro ao buscar ID disponível:', error);
        showAlert('Erro ao buscar ID disponível', 'error');
    }
}

/**
 * Configura os event listeners
 */
function configurarEventListeners() {
    // Formulário de inserção
    const formInserir = document.getElementById('formInserir');
    if (formInserir) {
        formInserir.addEventListener('submit', function(e) {
            e.preventDefault();
            enviarFormulario('inserir');
        });
    }
    
    // Formulário de alteração
    const formAlterar = document.getElementById('formAlterar');
    if (formAlterar) {
        formAlterar.addEventListener('submit', function(e) {
            e.preventDefault();
            enviarFormulario('alterar');
        });
    }
    
    // Formulário de edição em massa
    const formEdicaoMassa = document.getElementById('formEdicaoMassa');
    if (formEdicaoMassa) {
        formEdicaoMassa.addEventListener('submit', function(e) {
            e.preventDefault();
            enviarFormulario('massa');
        });
    }
}

/**
 * Envia o formulário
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
            showAlert(result.mensagem || 'Operação realizada com sucesso!', 'success');
            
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
        console.error('Erro ao enviar formulário:', error);
        showAlert('Erro ao enviar formulário', 'error');
    }
}

/**
 * Mostra alerta
 */
function showAlert(message, type = 'info') {
    // Implementar sistema de alerta
    alert(message);
}
