import streamlit as st
import requests
from auth import check_auth, logout_button
from utils import load_css, page_header, section_header, open_card, close_card, kpi_card, render_sidebar, require_page_access
from activity_logger import log_event
st.session_state.current_page = "Rotinas ETL"
log_event("acesso_pagina", "Visualização de Rotinas")

st.set_page_config(page_title="Rotinas ETL", page_icon="⚙️", layout="wide")

check_auth()
require_page_access("etl")
load_css("assets/styles.css")
render_sidebar(st.session_state.user_name, st.session_state.user_role)
logout_button()

page_header(
    "Rotinas ETL",
    "Execução centralizada das cargas, scripts e processos críticos do ambiente"
)

col1, col2, col3 = st.columns(3)
with col1:
    kpi_card("Processos principais", "4", "Rotinas core", "🚀")
with col2:
    kpi_card("Tarefas auxiliares", "4", "Processos de apoio", "📦")
with col3:
    kpi_card("Cadastros e outros", "4", "Manutenções e cargas", "🧾")

section_header("Configuração", "Defina o host da API antes de disparar uma rotina")

open_card("Parâmetros de conexão", "Origem dos endpoints de execução")
api_host = st.text_input("Host da API", value="http://localhost:5000")
close_card()

def trigger_etl(endpoint, method='GET'):
    url = f"{api_host.rstrip('/')}/{endpoint.strip('/')}"
    log_event("disparo_etl", f"Iniciado: {endpoint}")
    try:
        with st.spinner(f"Executando {endpoint}..."):
            if method == 'GET':
                res = requests.get(url, timeout=120)
            else:
                res = requests.post(url, timeout=120)

            if res.status_code == 200:
                st.success(f"Sucesso! ({res.status_code})")
                log_event("execucao_etl", f"Sucesso: {endpoint}")
                open_card("Resposta da API")
                st.code(res.text)
                close_card()
            else:
                st.error(f"Erro! ({res.status_code})")
                log_event("execucao_etl", f"Erro ({res.status_code}): {endpoint}")
                open_card("Detalhes do erro")
                st.code(res.text)
                close_card()
    except Exception as e:
        st.error(f"Erro de conexão com {url}: {e}")

section_header("Execução de Rotinas", "Selecione uma rotina dentro do grupo correspondente")

c1, c2, c3 = st.columns(3)

with c1:
    open_card("Processos Principais", "Rotinas mais recorrentes do ambiente")
    if st.button("Priority Routines", width="stretch"):
        trigger_etl("/run_priority_routines", method='POST')
    if st.button("Rotina Diária (Daily)", width="stretch"):
        trigger_etl("/etl_daily")
    if st.button("Tempo Trabalhado", width="stretch"):
        trigger_etl("/run_tempo_trabalhado")
    if st.button("Horas Úteis", width="stretch"):
        trigger_etl("/etl_horas_uteis")
    close_card()

with c2:
    open_card("Dados e Tarefas", "Execução de rotinas ligadas a tarefas e justificativas")
    if st.button("ETL Tarefas Geral", width="stretch"):
        trigger_etl("/etl_tarefas")
    if st.button("Tarefas Alocadas", width="stretch"):
        trigger_etl("/etl_tarefas_alocadas")
    if st.button("Tarefas na Fila", width="stretch"):
        trigger_etl("/etl_tarefas_na_fila")
    if st.button("Justificativas", width="stretch"):
        trigger_etl("/etl_justificativas")
    close_card()

with c3:
    open_card("Cadastros e Outros", "Rotinas complementares e cadastros integrados")
    if st.button("Ponto Eletrônico", width="stretch"):
        trigger_etl("/etl_ponto")
    if st.button("Produtos Projetos", width="stretch"):
        trigger_etl("/etl_produtos_projetos")
    if st.button("Rateios", width="stretch"):
        trigger_etl("/etl_rateios")
    if st.button("Cadastro Unificado", width="stretch"):
        trigger_etl("/etl_cadastro_unificado")
    close_card()

st.markdown("<br>", unsafe_allow_html=True)

section_header("Rotinas Complementares", "Processos auxiliares do módulo")

ca, cb, cc = st.columns(3)
with ca:
    open_card("Validações")
    if st.button("Check Gestor", width="stretch"):
        trigger_etl("/etl_check_gestor")
    close_card()

with cb:
    open_card("Escalas")
    if st.button("Escala Home Office", width="stretch"):
        trigger_etl("/etl_escala_home_office")
    close_card()

with cc:
    open_card("Processo Combinado")
    if st.button("Portfólio + Backup Binário", width="stretch"):
        trigger_etl("/etl_dim_portfolio")
        trigger_etl("/etl_bkp_binario")
    close_card()