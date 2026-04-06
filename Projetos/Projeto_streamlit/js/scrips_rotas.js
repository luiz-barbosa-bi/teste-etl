function toggleVisibility(id) {
    // Fechar todos os cartões
    var allContents = document.querySelectorAll('.expandable-content');
    allContents.forEach(function(content) {
        content.style.display = "none";
        content.querySelector('.execute-button').style.display = "none";
    });

    // Mostrar o conteúdo do cartão clicado
    var content = document.getElementById(id);
    var button = content.querySelector('.execute-button');
    content.style.display = "block";
    button.style.display = "block"; // Exibir o botão de execução
}

function executeTask(id) {
    alert("Tarefa executada para: " + id);
}

// Função para chamar a rota '/run_priority_routines'
function runPriorityRoutines() {
    fetch('/run_priority_routines', {
        method: 'POST',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo:', error);
        alert('Erro ao executar o fluxo.');
    });
}

// Função para chamar a rota '/etl_ponto'
function runEtlPonto() {
    fetch('/etl_ponto', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_ponto:', error);
        alert('Erro ao executar o fluxo etl_ponto.');
    });
}

// Função para chamar a rota '/etl_produtos_projetos'
function runEtlProdutosProjetos() {
    fetch('/etl_produtos_projetos', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_produtos_projetos:', error);
        alert('Erro ao executar o fluxo etl_produtos_projetos.');
    });
}

// Função para chamar a rota '/fn_get_updated_tables'
function runFnGetUpdatedTables() {
    fetch('/fn_get_updated_tables', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo fn_get_updated_tables:', error);
        alert('Erro ao executar o fluxo fn_get_updated_tables.');
    });
}

// Função para chamar a rota '/etl_justificativas'
function runEtlJustificativas() {
    fetch('/etl_justificativas', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_justificativas:', error);
        alert('Erro ao executar o fluxo etl_justificativas.');
    });
}

// Função para chamar a rota '/run_tempo_trabalhado'
function runTempoTrabalhado() {
    fetch('/run_tempo_trabalhado', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo run_tempo_trabalhado:', error);
        alert('Erro ao executar o fluxo run_tempo_trabalhado.');
    });
}

// Função para chamar a rota '/etl_tarefas'
function runEtlTarefas() {
    fetch('/etl_tarefas', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_tarefas:', error);
        alert('Erro ao executar o fluxo etl_tarefas.');
    });
}

// Função para chamar a rota '/etl_tarefas_alocadas'
function runEtlTarefasAlocadas() {
    fetch('/etl_tarefas_alocadas', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_tarefas_alocadas:', error);
        alert('Erro ao executar o fluxo etl_tarefas_alocadas.');
    });
}

// Função para chamar a rota '/etl_tarefas_na_fila'
function runEtlTarefasNaFila() {
    fetch('/etl_tarefas_na_fila', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_tarefas_na_fila:', error);
        alert('Erro ao executar o fluxo etl_tarefas_na_fila.');
    });
}

// Função para chamar a rota '/etl_rateios'
function runEtlRateios() {
    fetch('/etl_rateios', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_rateios:', error);
        alert('Erro ao executar o fluxo etl_rateios.');
    });
}

// Função para chamar a rota '/etl_horas_uteis'
function runEtlHorasUteis() {
    fetch('/etl_horas_uteis', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_horas_uteis:', error);
        alert('Erro ao executar o fluxo etl_horas_uteis.');
    });
}

// Função para chamar a rota '/etl_cadastro_unificado'
function runEtlCadastroUnificado() {
    fetch('/etl_cadastro_unificado', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_cadastro_unificado:', error);
        alert('Erro ao executar o fluxo etl_cadastro_unificado.');
    });
}

// Função para chamar a rota '/etl_check_gestor'
function runEtlCheckGestor() {
    fetch('/etl_check_gestor', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_check_gestor:', error);
        alert('Erro ao executar o fluxo etl_check_gestor.');
    });
}

// Função para chamar a rota '/etl_daily'
function runEtlDaily() {
    fetch('/etl_daily', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_daily:', error);
        alert('Erro ao executar o fluxo etl_daily.');
    });
}

// Função para chamar a rota '/etl_escala_home_office'
function runEtlEscalaHomeOffice() {
    fetch('/etl_escala_home_office', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_escala_home_office:', error);
        alert('Erro ao executar o fluxo etl_escala_home_office.');
    });
}

// Função para chamar a rota '/etl_dim_portfolio'
function runEtlDimPortfolio() {
    fetch('/etl_dim_portfolio', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_dim_portfolio:', error);
        alert('Erro ao executar o fluxo etl_dim_portfolio.');
    });
}

// Função para chamar a rota '/etl_bkp_binario'
function runEtlBkpBinario() {
    fetch('/etl_bkp_binario', {
        method: 'GET',
    })
    .then(response => response.text())
    .then(data => {
        console.log('Resultado:', data);
        alert(data); // Exibe o resultado para o usuário
    })
    .catch(error => {
        console.error('Erro ao executar o fluxo etl_bkp_binario:', error);
        alert('Erro ao executar o fluxo etl_bkp_binario.');
    });
}

