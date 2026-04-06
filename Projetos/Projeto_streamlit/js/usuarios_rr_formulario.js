// Variáveis globais
let opcoesCampos = {};
let usuariosLegado = {};
let todosUsuarios = []; // Lista completa de usuários para filtros
let usuarioSelecionado = null; // Usuário atualmente selecionado

// Inicialização da página
document.addEventListener('DOMContentLoaded', function() {
    carregarOpcoesCampos();
    
    // Definir data atual como padrão para os campos de data
    const hoje = new Date().toISOString().split('T')[0];
    document.getElementById('dt_criacao').value = hoje;
    document.getElementById('mudanca').value = hoje;
});

// Função para selecionar opção (alterar ou inserir)
function selecionarOpcao(opcao) {
    // Remover seleção ativa de todas as opções
    document.querySelectorAll('.opcao-card').forEach(card => {
        card.classList.remove('active');
    });
    
    // Adicionar seleção ativa na opção escolhida
    event.currentTarget.classList.add('active');
    
    // Esconder todas as seções
    document.getElementById('selecaoUsuario').style.display = 'none';
    document.getElementById('formularioInserir').classList.remove('active');
    document.getElementById('formularioAlterar').classList.remove('active');
    
    if (opcao === 'alterar') {
        carregarUsuariosLegado();
        document.getElementById('selecaoUsuario').style.display = 'block';
    } else if (opcao === 'inserir') {
        document.getElementById('formularioInserir').classList.add('active');
    }
}

// Função para carregar opções dos campos
async function carregarOpcoesCampos() {
    try {
        const response = await fetch('http://192.168.0.189:5000/api/usuarios_rr/opcoes');
        if (response.ok) {
            opcoesCampos = await response.json();
            preencherOpcoesCampos();
        } else {
            showAlert('Erro ao carregar opções dos campos', 'error');
        }
    } catch (error) {
        console.error('Erro ao carregar opções:', error);
        showAlert('Erro ao carregar opções dos campos', 'error');
    }
}

// Função para preencher as opções nos selects
function preencherOpcoesCampos() {
    const campos = ['bu', 'departamento', 'setor', 'coordenador', 'gerente', 'diretor', 'regime', 'cargo', 'empresa'];
    
    campos.forEach(campo => {
        const select = document.getElementById(campo);
        const selectAlterar = document.getElementById(campo + '_alterar');
        
        if (select && opcoesCampos[campo.toUpperCase()]) {
            opcoesCampos[campo.toUpperCase()].forEach(opcao => {
                const option = document.createElement('option');
                option.value = opcao;
                option.textContent = opcao;
                select.appendChild(option);
            });
        }
        
        if (selectAlterar && opcoesCampos[campo.toUpperCase()]) {
            opcoesCampos[campo.toUpperCase()].forEach(opcao => {
                const option = document.createElement('option');
                option.value = opcao;
                option.textContent = opcao;
                selectAlterar.appendChild(option);
            });
        }
    });
}

// Função para carregar usuários legado
async function carregarUsuariosLegado() {
    const loadingDiv = document.getElementById('loadingUsuarios');
    const listaDiv = document.getElementById('listaUsuarios');
    
    loadingDiv.style.display = 'block';
    listaDiv.innerHTML = '';
    
    try {
        const response = await fetch('http://192.168.0.189:5000/api/usuarios_rr/usuarios');
        if (response.ok) {
            const data = await response.json();
            usuariosLegado = data.usuarios;
            
            // Preparar dados para filtros
            prepararDadosFiltros();
            
            // Exibir lista inicial
            exibirListaUsuarios();
            
            // Mostrar qual tabela está sendo usada
            if (data.tabela_usada) {
                console.log(`Usando tabela: ${data.tabela_usada}`);
            }
        } else {
            showAlert('Erro ao carregar usuários', 'error');
        }
    } catch (error) {
        console.error('Erro ao carregar usuários:', error);
        showAlert('Erro ao carregar usuários', 'error');
    } finally {
        loadingDiv.style.display = 'none';
    }
}

// Função para preparar dados dos filtros
function prepararDadosFiltros() {
    todosUsuarios = [];
    
    // Converter dados agrupados em lista plana
    Object.keys(usuariosLegado).forEach(nome => {
        usuariosLegado[nome].forEach(usuario => {
            todosUsuarios.push({
                ...usuario,
                NOME_ORIGINAL: nome
            });
        });
    });
    
    // Preencher filtros
    preencherFiltros();
}

// Função para preencher os filtros
function preencherFiltros() {
    const nomes = [...new Set(todosUsuarios.map(u => u.NOME_ORIGINAL))].sort();
    const setores = [...new Set(todosUsuarios.map(u => u.SETOR).filter(s => s))].sort();
    const departamentos = [...new Set(todosUsuarios.map(u => u.DEPARTAMENTO).filter(d => d))].sort();
    
    // Preencher filtro de nomes
    const filtroNome = document.getElementById('filtroNome');
    filtroNome.innerHTML = '<option value="">Todos os nomes</option>';
    nomes.forEach(nome => {
        const option = document.createElement('option');
        option.value = nome;
        option.textContent = nome;
        filtroNome.appendChild(option);
    });
    
    // Preencher filtro de setores
    const filtroSetor = document.getElementById('filtroSetor');
    filtroSetor.innerHTML = '<option value="">Todos os setores</option>';
    setores.forEach(setor => {
        const option = document.createElement('option');
        option.value = setor;
        option.textContent = setor;
        filtroSetor.appendChild(option);
    });
    
    // Preencher filtro de departamentos
    const filtroDepartamento = document.getElementById('filtroDepartamento');
    filtroDepartamento.innerHTML = '<option value="">Todos os departamentos</option>';
    departamentos.forEach(departamento => {
        const option = document.createElement('option');
        option.value = departamento;
        option.textContent = departamento;
        filtroDepartamento.appendChild(option);
    });
}

// Função para filtrar usuários
function filtrarUsuarios() {
    // Se não há dados de usuários carregados, não fazer nada
    if (!todosUsuarios || todosUsuarios.length === 0) {
        return;
    }
    
    const filtroNome = document.getElementById('filtroNome').value;
    const filtroSetor = document.getElementById('filtroSetor').value;
    const filtroDepartamento = document.getElementById('filtroDepartamento').value;
    
    // Filtrar usuários
    let usuariosFiltrados = todosUsuarios.filter(usuario => {
        const matchNome = !filtroNome || usuario.NOME_ORIGINAL === filtroNome;
        const matchSetor = !filtroSetor || usuario.SETOR === filtroSetor;
        const matchDepartamento = !filtroDepartamento || usuario.DEPARTAMENTO === filtroDepartamento;
        
        return matchNome && matchSetor && matchDepartamento;
    });
    
    // Agrupar por nome
    const usuariosAgrupados = {};
    usuariosFiltrados.forEach(usuario => {
        const nome = usuario.NOME_ORIGINAL;
        if (!usuariosAgrupados[nome]) {
            usuariosAgrupados[nome] = [];
        }
        usuariosAgrupados[nome].push(usuario);
    });
    
    // Exibir lista filtrada
    exibirListaUsuarios(usuariosAgrupados);
}

// Função para limpar filtros
function limparFiltros() {
    // Se estiver na tela de registros de um usuário, voltar para a lista principal
    if (usuarioSelecionado) {
        voltarParaLista();
    }
    
    // Limpar os valores dos filtros
    document.getElementById('filtroNome').value = '';
    document.getElementById('filtroSetor').value = '';
    document.getElementById('filtroDepartamento').value = '';
    
    // Aplicar filtros limpos
    filtrarUsuarios();
}

// Função para exibir lista de usuários
function exibirListaUsuarios(usuariosAgrupados = null) {
    const listaDiv = document.getElementById('listaUsuarios');
    listaDiv.innerHTML = '';
    
    // Garantir que a lista seja visível
    listaDiv.style.display = 'block';
    
    const dadosParaExibir = usuariosAgrupados || usuariosLegado;
    
    // Se não há dados para exibir, mostrar mensagem
    if (!dadosParaExibir || Object.keys(dadosParaExibir).length === 0) {
        const mensagemDiv = document.createElement('div');
        mensagemDiv.style.textAlign = 'center';
        mensagemDiv.style.padding = '20px';
        mensagemDiv.style.color = '#666';
        mensagemDiv.innerHTML = '<i class="fas fa-info-circle"></i> Nenhum usuário encontrado';
        listaDiv.appendChild(mensagemDiv);
        return;
    }
    
    Object.keys(dadosParaExibir).forEach(nome => {
        const usuarios = dadosParaExibir[nome];
        
        const usuarioItem = document.createElement('div');
        usuarioItem.className = 'usuario-item';
        
        const usuarioInfo = document.createElement('div');
        usuarioInfo.className = 'usuario-info';
        
        const usuarioNome = document.createElement('div');
        usuarioNome.className = 'usuario-nome';
        usuarioNome.textContent = nome;
        
        const usuarioDetalhes = document.createElement('div');
        usuarioDetalhes.className = 'usuario-detalhes';
        
        // Informações detalhadas
        const detalhes = [
            { icon: 'fas fa-list', text: `${usuarios.length} registro(s)` },
            { icon: 'fas fa-id-card', text: `ID RR: ${usuarios[0].ID_RR || 'N/A'}` },
            { icon: 'fas fa-layer-group', text: `Setor: ${usuarios[0].SETOR || 'N/A'}` },
            { icon: 'fas fa-sitemap', text: `Dept: ${usuarios[0].DEPARTAMENTO || 'N/A'}` }
        ];
        
        detalhes.forEach(detalhe => {
            const detalheItem = document.createElement('div');
            detalheItem.className = 'usuario-detalhe-item';
            detalheItem.innerHTML = `<i class="${detalhe.icon}"></i> ${detalhe.text}`;
            usuarioDetalhes.appendChild(detalheItem);
        });
        
        usuarioInfo.appendChild(usuarioNome);
        usuarioInfo.appendChild(usuarioDetalhes);
        
        const usuarioAcoes = document.createElement('div');
        usuarioAcoes.className = 'usuario-acoes';
        
        // Botão para ver registros
        const btnVerRegistros = document.createElement('button');
        btnVerRegistros.className = 'btn-edit';
        btnVerRegistros.innerHTML = `<i class="fas fa-eye"></i>`;
        btnVerRegistros.title = `Ver ${usuarios.length} registro(s)`;
        btnVerRegistros.onclick = () => mostrarRegistrosUsuario(nome, usuarios);
        usuarioAcoes.appendChild(btnVerRegistros);
        
        usuarioItem.appendChild(usuarioInfo);
        usuarioItem.appendChild(usuarioAcoes);
        listaDiv.appendChild(usuarioItem);
    });
}

// Função para mostrar registros de um usuário específico
function mostrarRegistrosUsuario(nome, usuarios) {
    usuarioSelecionado = { nome, usuarios };
    
    // Esconder lista de usuários
    document.getElementById('listaUsuarios').style.display = 'none';
    
    // Mostrar container de registros
    const registrosContainer = document.getElementById('registrosContainer');
    const registrosTitulo = document.getElementById('registrosTitulo');
    const registrosLista = document.getElementById('registrosLista');
    
    registrosTitulo.textContent = `Registros de ${nome}`;
    registrosContainer.style.display = 'block';
    
    // Limpar lista de registros
    registrosLista.innerHTML = '';
    
    // Adicionar registros
    usuarios.forEach((usuario, index) => {
        const registroItem = document.createElement('div');
        registroItem.className = 'registro-item';
        
        const registroInfo = document.createElement('div');
        registroInfo.className = 'registro-info';
        
        const registroNome = document.createElement('div');
        registroNome.className = 'registro-nome';
        registroNome.textContent = `Registro ${index + 1}`;
        
        const registroDetalhes = document.createElement('div');
        registroDetalhes.className = 'registro-detalhes';
        
        // Detalhes do registro
        const detalhes = [
            { icon: 'fas fa-id-card', text: `ID RR: ${usuario.ID_RR || 'N/A'}` },
            { icon: 'fas fa-hashtag', text: `ID UP: ${usuario.ID_UP || 'N/A'}` },
            { icon: 'fas fa-layer-group', text: `Setor: ${usuario.SETOR || 'N/A'}` },
            { icon: 'fas fa-sitemap', text: `Dept: ${usuario.DEPARTAMENTO || 'N/A'}` },
            { icon: 'fas fa-envelope', text: `Email: ${usuario.EMAIL || 'N/A'}` }
        ];
        
        detalhes.forEach(detalhe => {
            const detalheItem = document.createElement('div');
            detalheItem.className = 'registro-detalhe-item';
            detalheItem.innerHTML = `<i class="${detalhe.icon}"></i> ${detalhe.text}`;
            registroDetalhes.appendChild(detalheItem);
        });
        
        registroInfo.appendChild(registroNome);
        registroInfo.appendChild(registroDetalhes);
        
        const registroAcoes = document.createElement('div');
        registroAcoes.className = 'registro-acoes';
        
        // Botão de editar discreto
        const btnEdit = document.createElement('button');
        btnEdit.className = 'btn-edit-registro';
        btnEdit.innerHTML = `<i class="fas fa-pencil-alt"></i>`;
        btnEdit.title = 'Editar registro';
        btnEdit.onclick = () => editarUsuario(usuario);
        registroAcoes.appendChild(btnEdit);
        
        registroItem.appendChild(registroInfo);
        registroItem.appendChild(registroAcoes);
        registrosLista.appendChild(registroItem);
    });
}

// Função para voltar para a lista de usuários
function voltarParaLista() {
    document.getElementById('registrosContainer').style.display = 'none';
    document.getElementById('listaUsuarios').style.display = 'block';
    usuarioSelecionado = null;
    
    // Garantir que a lista completa seja exibida
    exibirListaUsuarios();
}

// Função para editar usuário
function editarUsuario(usuario) {
    // Preencher formulário de alteração
    document.getElementById('id_up_alterar').value = usuario.ID_UP || '';
    document.getElementById('nome_alterar').value = usuario.NOME || '';
    document.getElementById('id_rr_alterar').value = usuario.ID_RR || '';
    
    // Tratar datas
    if (usuario.DT_CRIACAO) {
        const dtCriacao = new Date(usuario.DT_CRIACAO);
        document.getElementById('dt_criacao_alterar').value = dtCriacao.toISOString().split('T')[0];
    }
    if (usuario.MUDANÇA) {
        const mudanca = new Date(usuario.MUDANÇA);
        document.getElementById('mudanca_alterar').value = mudanca.toISOString().split('T')[0];
    }
    
    document.getElementById('matricula_macchips_alterar').value = usuario.MATRICULA_MACCHIPS || '';
    document.getElementById('bu_alterar').value = usuario.BU || '';
    document.getElementById('departamento_alterar').value = usuario.DEPARTAMENTO || '';
    document.getElementById('setor_alterar').value = usuario.SETOR || '';
    document.getElementById('coordenador_alterar').value = usuario.COORDENADOR || '';
    document.getElementById('gerente_alterar').value = usuario.GERENTE || '';
    document.getElementById('diretor_alterar').value = usuario.DIRETOR || '';
    document.getElementById('flag_rateio_alterar').value = usuario.FLAG_RATEIO || '';
    document.getElementById('regime_alterar').value = usuario.REGIME || '';
    document.getElementById('cargo_alterar').value = usuario.CARGO || '';
    document.getElementById('email_alterar').value = usuario.EMAIL || '';
    document.getElementById('usuario_justificativa_alterar').value = usuario.USUARIO_JUSTIFICATIVA || '';
    document.getElementById('filtro_bi_alterar').value = usuario.FILTRO_BI || '';
    document.getElementById('empresa_alterar').value = usuario.EMPRESA || '';
    
    // Mostrar formulário de alteração
    document.getElementById('selecaoUsuario').style.display = 'none';
    document.getElementById('formularioAlterar').classList.add('active');
}

// Função para voltar à seleção de usuário
function voltarSelecao() {
    document.getElementById('formularioAlterar').classList.remove('active');
    document.getElementById('selecaoUsuario').style.display = 'block';
    
    // Se estava visualizando registros, voltar para a lista de usuários
    if (usuarioSelecionado) {
        voltarParaLista();
    }
}

// Função para limpar formulário
function limparFormulario() {
    const form = document.getElementById('formInserir');
    form.reset();
}

// Event listeners para formulários
document.addEventListener('DOMContentLoaded', function() {
    // Formulário de inserção
    document.getElementById('formInserir').addEventListener('submit', async function(e) {
        e.preventDefault();
        await enviarFormulario('inserir');
    });
    
    // Formulário de alteração
    document.getElementById('formAlterar').addEventListener('submit', async function(e) {
        e.preventDefault();
        await enviarFormulario('alterar');
    });
});

// Função para buscar ID disponível
async function buscarIdDisponivel() {
    try {
        const response = await fetch('http://192.168.0.189:5000/api/usuarios_rr/ids_disponiveis');
        const result = await response.json();
        
        if (response.ok && result.ids_disponiveis && result.ids_disponiveis.length > 0) {
            // Criar container para seleção de ID
            const selectionContainer = document.createElement('div');
            selectionContainer.className = 'id-selection-container';
            
            // Criar um select com os IDs disponíveis
            const select = document.createElement('select');
            select.style.cssText = 'padding: 12px 15px; border: 2px solid #e0e0e0; border-radius: 8px; font-size: 14px; background: #fafafa; width: 100%;';
            
            // Adicionar opção padrão
            const optionDefault = document.createElement('option');
            optionDefault.value = '';
            optionDefault.textContent = 'Selecione um ID disponível...';
            select.appendChild(optionDefault);
            
            // Adicionar os IDs disponíveis
            result.ids_disponiveis.forEach(id => {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = `ID ${id}`;
                select.appendChild(option);
            });
            
            // Substituir o input pelo select
            const idUpContainer = document.getElementById('id_up_container');
            const inputOriginal = document.getElementById('id_up');
            const buttonOriginal = idUpContainer.querySelector('button');
            
            // Esconder o input e botão originais
            inputOriginal.style.display = 'none';
            buttonOriginal.style.display = 'none';
            
            // Adicionar o select ao container
            selectionContainer.appendChild(select);
            
            // Criar container para botões
            const buttonsContainer = document.createElement('div');
            buttonsContainer.className = 'id-selection-buttons';
            
            // Adicionar botão para confirmar seleção
            const confirmButton = document.createElement('button');
            confirmButton.type = 'button';
            confirmButton.className = 'btn btn-success';
            confirmButton.style.cssText = 'padding: 8px 16px; font-size: 12px;';
            confirmButton.innerHTML = '<i class="fas fa-check"></i>Confirmar ID';
            confirmButton.onclick = function() {
                if (select.value) {
                    inputOriginal.value = select.value;
                    inputOriginal.style.display = 'block';
                    buttonOriginal.style.display = 'block';
                    selectionContainer.remove();
                    showAlert(`ID ${select.value} selecionado`, 'success');
                } else {
                    showAlert('Por favor, selecione um ID', 'error');
                }
            };
            buttonsContainer.appendChild(confirmButton);
            
            // Adicionar botão para cancelar
            const cancelButton = document.createElement('button');
            cancelButton.type = 'button';
            cancelButton.className = 'btn btn-secondary';
            cancelButton.style.cssText = 'padding: 8px 16px; font-size: 12px;';
            cancelButton.innerHTML = '<i class="fas fa-times"></i>Cancelar';
            cancelButton.onclick = function() {
                inputOriginal.style.display = 'block';
                buttonOriginal.style.display = 'block';
                selectionContainer.remove();
            };
            buttonsContainer.appendChild(cancelButton);
            
            // Adicionar botões ao container
            selectionContainer.appendChild(buttonsContainer);
            
            // Adicionar o container ao formulário
            idUpContainer.appendChild(selectionContainer);
            
        } else {
            showAlert('Nenhum ID disponível encontrado', 'error');
        }
    } catch (error) {
        console.error('Erro ao buscar ID disponível:', error);
        showAlert('Erro ao buscar ID disponível', 'error');
    }
}

// Função para enviar formulário
async function enviarFormulario(tipo) {
    const form = tipo === 'inserir' ? document.getElementById('formInserir') : document.getElementById('formAlterar');
    const formData = new FormData(form);
    const data = {};
    
    // Converter FormData para objeto
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    try {
        const url = tipo === 'inserir' 
            ? 'http://192.168.0.189:5000/api/usuarios_rr/inserir'
            : 'http://192.168.0.189:5000/api/usuarios_rr/alterar';
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showAlert(result.mensagem, 'success');
            if (tipo === 'inserir') {
                limparFormulario();
            } else {
                // Voltar para a seleção de usuários e recarregar
                voltarSelecao();
                carregarUsuariosLegado();
            }
        } else {
            showAlert(result.erro || 'Erro ao processar solicitação', 'error');
        }
    } catch (error) {
        console.error('Erro ao enviar formulário:', error);
        showAlert('Erro ao enviar formulário', 'error');
    }
}

// Função para mostrar alertas
function showAlert(message, type) {
    const alertDiv = document.getElementById(type === 'success' ? 'successAlert' : 'errorAlert');
    alertDiv.textContent = message;
    alertDiv.style.display = 'block';
    
    // Auto-hide após 5 segundos
    setTimeout(() => {
        alertDiv.style.display = 'none';
    }, 5000);
}

// Função para buscar usuário por ID RR
async function buscarUsuarioPorId(idRR) {
    try {
        const response = await fetch(`http://192.168.0.189:5000/api/usuarios_rr/buscar/${idRR}`);
        if (response.ok) {
            const data = await response.json();
            return data.usuario;
        }
        return null;
    } catch (error) {
        console.error('Erro ao buscar usuário:', error);
        return null;
    }
}

// Função para preencher automaticamente campos baseado no ID RR
async function preencherPorIdRR(idRR, tipo = 'inserir') {
    const usuario = await buscarUsuarioPorId(idRR);
    if (usuario) {
        const prefix = tipo === 'alterar' ? '_alterar' : '';
        
        document.getElementById(`nome${prefix}`).value = usuario.NOME || '';
        document.getElementById(`matricula_macchips${prefix}`).value = usuario.MATRICULA_MACCHIPS || '';
        document.getElementById(`bu${prefix}`).value = usuario.BU || '';
        document.getElementById(`departamento${prefix}`).value = usuario.DEPARTAMENTO || '';
        document.getElementById(`setor${prefix}`).value = usuario.SETOR || '';
        document.getElementById(`coordenador${prefix}`).value = usuario.COORDENADOR || '';
        document.getElementById(`gerente${prefix}`).value = usuario.GERENTE || '';
        document.getElementById(`diretor${prefix}`).value = usuario.DIRETOR || '';
        document.getElementById(`regime${prefix}`).value = usuario.REGIME || '';
        document.getElementById(`cargo${prefix}`).value = usuario.CARGO || '';
        document.getElementById(`email${prefix}`).value = usuario.EMAIL || '';
        document.getElementById(`usuario_justificativa${prefix}`).value = usuario.USUARIO_JUSTIFICATIVA || '';
        document.getElementById(`filtro_bi${prefix}`).value = usuario.FILTRO_BI || '';
        document.getElementById(`empresa${prefix}`).value = usuario.EMPRESA || '';
        
        // Tratar datas
        if (usuario.DT_CRIACAO) {
            const dtCriacao = new Date(usuario.DT_CRIACAO);
            document.getElementById(`dt_criacao${prefix}`).value = dtCriacao.toISOString().split('T')[0];
        }
        if (usuario.MUDANÇA) {
            const mudanca = new Date(usuario.MUDANÇA);
            document.getElementById(`mudanca${prefix}`).value = mudanca.toISOString().split('T')[0];
        }
        
        showAlert('Campos preenchidos automaticamente com dados do usuário existente', 'success');
    }
}

// Event listeners para preenchimento automático
document.addEventListener('DOMContentLoaded', function() {
    // Para formulário de inserção
    const idRRInput = document.getElementById('id_rr');
    if (idRRInput) {
        idRRInput.addEventListener('blur', function() {
            if (this.value) {
                preencherPorIdRR(this.value, 'inserir');
            }
        });
    }
    
    // Para formulário de alteração
    const idRRAlterarInput = document.getElementById('id_rr_alterar');
    if (idRRAlterarInput) {
        idRRAlterarInput.addEventListener('blur', function() {
            if (this.value) {
                preencherPorIdRR(this.value, 'alterar');
            }
        });
    }
});
