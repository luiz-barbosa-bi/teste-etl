import streamlit as st
from auth import login_form, logout_button, check_auth
from utils import load_css, page_header, section_header, kpi_card, open_card, close_card, render_sidebar, require_page_access

st.set_page_config(
    page_title="Central App",
    page_icon="🏢",
    layout="wide",
    initial_sidebar_state="expanded",
)

if "authenticated" not in st.session_state:
    st.session_state.authenticated = False
if "user_name" not in st.session_state:
    st.session_state.user_name = ""
if "user_role" not in st.session_state:
    st.session_state.user_role = ""

if not st.session_state.authenticated:
    login_form()
    st.stop()

st.session_state.current_page = "Home"
check_auth()
require_page_access("home")
load_css("assets/styles.css")
from activity_logger import log_event # Added import here if not already available or via utils
log_event("acesso_pagina", "Visualização do Dashboard")
render_sidebar(st.session_state.user_name, st.session_state.user_role)
logout_button()

page_header(
    "Dashboard Central",
    "Painel executivo para acompanhamento das rotinas, auditorias e gestão operacional"
)

col1, col2, col3, col4 = st.columns(4)
with col1:
    kpi_card("Rotinas disponíveis", "12", "ETLs e cargas operacionais", "⚙️")
with col2:
    kpi_card("Módulos ativos", "3", "Ambientes em produção", "🧩")
with col3:
    kpi_card("Usuário logado", "1", st.session_state.user_role, "👤")
with col4:
    kpi_card("Status geral", "Online", "Ambiente operacional", "🟢")

section_header("Visão Geral", "Acesse rapidamente as áreas principais do sistema")

col_a, col_b = st.columns([1.5, 1])

with col_a:
    open_card("Módulos da Plataforma", "Resumo das áreas disponíveis")
    st.markdown("""
    <span class="stat-pill">ETL</span>
    <span class="stat-pill">Auditoria</span>
    <span class="stat-pill">Usuários RR</span>
    <span class="stat-pill">Operações</span>
    """, unsafe_allow_html=True)
    st.markdown("""
    A Central App consolida a execução de rotinas operacionais, geração de auditorias e manutenção da base de usuários.  
    O objetivo é concentrar tarefas críticas em um ambiente mais controlado, padronizado e corporativo.
    """)
    close_card()

with col_b:
    open_card("Ações rápidas", "Navegação principal")
    st.page_link("pages/1_Rotinas_ETL.py", label="Ir para Rotinas ETL")
    st.page_link("pages/2_Auditoria.py", label="Ir para Auditoria")
    st.page_link("pages/3_Usuarios_RR.py", label="Ir para Usuários RR")
    close_card()

st.markdown("<br>", unsafe_allow_html=True)

col_c, col_d = st.columns([1, 2])

with col_c:
    open_card("Comunicados", "Informações do ambiente")
    st.markdown('<div class="info-strip">Sistema migrado para arquitetura Python + Streamlit com identidade visual corporativa.</div>', unsafe_allow_html=True)
    close_card()

with col_d:
    open_card("Resumo Operacional", "Base visual para crescer como um CRM interno")
    st.markdown("""
    - Estrutura pronta para autenticação por perfil  
    - Páginas organizadas por contexto de negócio  
    - Componentes padronizados com cards, headers e KPIs  
    - Base preparada para logs, históricos e monitoramento
    """)
    close_card()