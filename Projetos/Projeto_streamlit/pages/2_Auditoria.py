import streamlit as st
import requests
import time
from auth import check_auth, logout_button
from utils import load_css, page_header, section_header, open_card, close_card, render_sidebar, kpi_card, require_page_access

from activity_logger import log_event
st.session_state.current_page = "Auditoria"
log_event("acesso_pagina", "Visualização do Painel de Auditoria")

st.set_page_config(page_title="Painel de Auditoria", page_icon="🛡️", layout="wide")

check_auth()
require_page_access("auditoria")
load_css("assets/styles.css")
render_sidebar(st.session_state.user_name, st.session_state.user_role)
logout_button()

page_header(
    "Painel de Auditoria",
    "Geração e controle de auditorias por período, setor e critérios operacionais"
)

SETORES_OPCOES = [
    'AUTOMAÇOES OPERACIONAIS', 'BPO CONTABIL', 'BPO FISCAL', 'BPO QA', 'BACKOFFICE',
    'BUSINESS DEVELOPMENT', 'CERTAUNIVERSITY', 'COMPRAS', 'CONSULTORIA ESTRATEGICA',
    'CONTRATOS', 'CONTABILIDADE', 'CONSELHO DIRETOR', 'CREDITOS TRIBUTARIOS',
    'CUSTOMER SUCCESS', 'DEPARTAMENTO PESSOAL', 'DEVOPS', 'DIRETORIA CSC',
    'DIRETORIA CERTASKY', 'EVENTOS & ENDOMARKETING', 'FACILITIES', 'FINANCEIRO',
    'GOVERNANÇA', 'INDICADORES ESTRATEGICOS', 'INFRAESTRUTURA', 'INTEGRAÇAO DE DADOS',
    'INTEGRAÇAO DE ERP', 'MARKETING', 'PARCERIAS', 'PRE-VENDAS', 'PREVENTIVO FISCALIZATORIO',
    'PROJETOS', 'PROJETOS ESPECIAIS', 'QUALIDADE', 'PRODUTOS', 'RECEITAS', 'RECEPÇAO',
    'RH', 'SOLUÇOES SISTEMICAS', 'STATUS', 'VENDAS CL', 'VENDAS SH'
]

AUDITORIAS_DISPONIVEIS = [
    {"slug": "horas_esperadas_projuris", "label": "Horas Esperadas Projuris"},
    {"slug": "horas_esperadas", "label": "Horas Esperadas"},
    {"slug": "tarefas_sem_alocados", "label": "N de Tarefas sem alocados"},
    {"slug": "tarefas_fechadas_sem_alocados", "label": "Tarefas fechadas sem alocados"},
    {"slug": "tarefas_atraso", "label": "Tarefas com atraso"},
    {"slug": "proporcao_horas_clientes", "label": "Proporçao horas interno x cliente"},
    {"slug": "classificacao_tarefas_internas", "label": "Classificacao das Tarefas - Tipo"},
    {"slug": "tarefas_sem_data_internas", "label": "Tarefas sem data estimada de entrega interna"},
    {"slug": "classificacao_projetos", "label": "Classificacao das tarefas - Projeto"},
    {"slug": "tarefas_checkin_gestor", "label": "Tarefa de Check in - Gestor"},
    {"slug": "daily", "label": "Tarefas de Daily"},
    {"slug": "edicao_horas", "label": "Edição de Horas"},
    {"slug": "reincidencia_apontamentos", "label": "Reincidência de Apontamentos"},
    {"slug": "ponto_eletronico", "label": "Ponto Eletrônico"},
    {"slug": "tarefas_checkin_playpause", "label": "Validação de check in - Play/Pause"}
]

top1, top2, top3 = st.columns(3)
with top1:
    kpi_card("Auditorias disponíveis", str(len(AUDITORIAS_DISPONIVEIS)), "Tipos cadastrados", "🧾")
with top2:
    kpi_card("Setores suportados", str(len(SETORES_OPCOES)), "Segmentos disponíveis", "🏢")
with top3:
    kpi_card("Modo", "Sob demanda", "Execução manual", "▶️")

section_header("Parâmetros e Seleção", "Defina o período, setores e auditorias a serem processadas")

col_main, col_side = st.columns([2, 1])

with col_side:
    open_card("Parâmetros", "Filtros da geração")
    api_host = st.text_input("Host da API", value="http://localhost:5000")
    periodo_opcao = st.radio("Período de Análise", ["Período Inteiro", "Específico (MM/AAAA)"])
    periodo_input = None
    if periodo_opcao == "Específico (MM/AAAA)":
        periodo_input = st.text_input("Informe o Período", placeholder="MM/AAAA")
    setores_selecionados = st.multiselect("Setor (Opcional)", SETORES_OPCOES)
    gestor_input = st.text_input("Gestor (Opcional)")
    st.markdown('<div class="info-strip">Use a seleção manual de setores enquanto a listagem dinâmica por gestor não estiver integrada.</div>', unsafe_allow_html=True)
    close_card()

with col_main:
    open_card("Selecione as Auditorias", "Marque uma ou mais opções para geração")
    auditorias_status = {}
    cols = st.columns(3)
    for i, aud in enumerate(AUDITORIAS_DISPONIVEIS):
        c = cols[i % 3]
        auditorias_status[aud['slug']] = c.checkbox(aud['label'], key=aud['slug'])
    close_card()

selected_slugs = [slug for slug, checked in auditorias_status.items() if checked]
filtro_data = "periodo_todo" if periodo_opcao == "Período Inteiro" else (periodo_input.strip() if periodo_input else "")

st.markdown("<br>", unsafe_allow_html=True)
section_header("Execução", "Dispare a geração consolidada ou por setor")

b1, b2 = st.columns(2)

with b1:
    open_card("Geração Consolidada", "Executa todas as auditorias selecionadas em uma requisição")
    if st.button("Gerar Auditorias (Todas/Selecionadas)", type="primary", width="stretch"):
        if not selected_slugs:
            st.warning("Selecione ao menos uma auditoria para prosseguir.")
        elif periodo_opcao == "Específico (MM/AAAA)" and not filtro_data:
            st.warning("Especifique o Mês/Ano ou escolha Período Inteiro")
        else:
            payload = {
                "filtro_data": filtro_data,
                "setores": setores_selecionados if setores_selecionados else None,
                "auditorias": selected_slugs
            }
            with st.spinner("Enviando requisição de geração geral..."):
                try:
                    url = f"{api_host.rstrip('/')}/api/auditoria/gerar_todas"
                    res = requests.post(url, json=payload, timeout=600)

                    if res.status_code == 200:
                        data = res.json()
                        st.success(f"Deu certo! {data.get('message', '')}")
                        log_event("geracao_auditoria", f"Consolidada: {', '.join(selected_slugs)}")
                    else:
                        st.error(f"Falhou HTTP {res.status_code} - {res.text}")
                        log_event("geracao_auditoria", f"Erro HTTP {res.status_code} na consolidada")
                except Exception as e:
                    st.error(f"Erro de conexão com API: {e}")
    close_card()

with b2:
    open_card("Geração por Setor", "Dispara cada auditoria de forma separada")
    if st.button("Gerar por Setor Separado", width="stretch"):
        if not selected_slugs:
            st.warning("Selecione ao menos uma auditoria.")
        else:
            st.info("Disparando cada auditoria separada. Observe os retornos na tela.")
            for slug in selected_slugs:
                payload = {
                    "auditoria_id": slug,
                    "filtro_data": filtro_data,
                    "setores": setores_selecionados if setores_selecionados else None
                }
                try:
                    url = f"{api_host.rstrip('/')}/api/auditoria/gerar-por-setor"
                    res = requests.post(url, json=payload, timeout=600)
                    if res.status_code == 200:
                        st.success(f"Rotina {slug} concluída com sucesso.")
                        log_event("geracao_auditoria", f"Setorizado: {slug}")
                    else:
                        st.warning(f"Rotina {slug} retornou erro {res.status_code}")
                        log_event("geracao_auditoria", f"Erro Setorizado ({res.status_code}): {slug}")
                except Exception as e:
                    st.error(f"Erro ao chamar {slug}: {e}")
                time.sleep(1)
    close_card()