import streamlit as st
import requests
import pandas as pd
import datetime
from auth import check_auth, logout_button
from utils import load_css, page_header, section_header, open_card, close_card, render_sidebar, kpi_card, require_page_access

from activity_logger import log_event
st.session_state.current_page = "Usuários RR"
log_event("acesso_pagina", "Visualização de Usuários")

st.set_page_config(page_title="Gestão de Usuários RR", page_icon="👥", layout="wide")

check_auth()
require_page_access("usuarios_rr")
load_css("assets/styles.css")
render_sidebar(st.session_state.user_name, st.session_state.user_role)
logout_button()

page_header(
    "Gestão de Usuários RR",
    "Consulta, cadastro e manutenção dos usuários integrados ao RunRun.it"
)

top1, top2, top3 = st.columns(3)
with top1:
    kpi_card("Módulo", "Usuários RR", "Gestão cadastral", "👥")
with top2:
    kpi_card("Modo", "Online", "Conectado à API", "🔗")
with top3:
    kpi_card("Ação", "CRUD", "Consulta, inserção e alteração", "🛠️")

section_header("Conexão", "Defina o host da API para consumo dos dados")

open_card("Parâmetros da API")
api_host = st.text_input("Host da API", value="http://localhost:5000", key="api_host_usr")
close_card()

tab_consulta, tab_inserir, tab_alterar = st.tabs(["Consultar Usuários", "Inserir Novo Usuário", "Alterar Registro"])

@st.cache_data(ttl=60)
def get_usuarios_legado():
    try:
        url = f"{api_host.rstrip('/')}/api/usuarios_rr/usuarios"
        res = requests.get(url, timeout=30)
        if res.status_code == 200:
            return res.json().get('usuarios', {})
        return {}
    except:
        return {}

def flatten_usuarios(usuarios_dict):
    lista = []
    for nm, reg_list in usuarios_dict.items():
        for reg in reg_list:
            reg['NOME_NATIVO'] = nm
            lista.append(reg)
    return lista

def load_opcoes_campos():
    try:
        url = f"{api_host.rstrip('/')}/api/usuarios_rr/opcoes"
        res = requests.get(url, timeout=30)
        return res.json() if res.status_code == 200 else {}
    except:
        return {}

opcoes_bd = load_opcoes_campos()

def safe_options(campo):
    return opcoes_bd.get(campo.upper(), [])

with tab_consulta:
    section_header("Consulta de Base", "Visualize e filtre os registros disponíveis")
    open_card("Consulta de Usuários", "Filtros e grade de visualização")

    if st.button("Recarregar Usuários", key="btn_refresh_users"):
        st.cache_data.clear()

    usuarios_dict = get_usuarios_legado()
    flat_list = flatten_usuarios(usuarios_dict)

    if flat_list:
        df = pd.DataFrame(flat_list)
        col1, col2, col3 = st.columns(3)
        with col1:
            filtro_nome = st.selectbox("Filtrar por Nome", options=['Todos'] + sorted(df['NOME_NATIVO'].unique().tolist()))
        with col2:
            filtro_setor = st.selectbox("Filtrar por Setor", options=['Todos'] + sorted([s for s in df['SETOR'].unique() if s]))
        with col3:
            filtro_dept = st.selectbox("Filtrar por Dept.", options=['Todos'] + sorted([d for d in df['DEPARTAMENTO'].unique() if d]))

        df_view = df.copy()
        if filtro_nome != 'Todos':
            df_view = df_view[df_view['NOME_NATIVO'] == filtro_nome]
        if filtro_setor != 'Todos':
            df_view = df_view[df_view['SETOR'] == filtro_setor]
        if filtro_dept != 'Todos':
            df_view = df_view[df_view['DEPARTAMENTO'] == filtro_dept]

        st.dataframe(df_view, width="stretch", height=420)
    else:
        st.info("Nenhum usuário foi carregado da API ou a API está indisponível.")
    close_card()

with tab_inserir:
    section_header("Cadastro", "Insira um novo registro na base")
    open_card("Cadastrar Novo Registro", "Preencha os campos obrigatórios e complementares")

    with st.form("form_inserir"):
        col_id, col_nm = st.columns(2)
        id_up_in = col_id.text_input("ID UP")
        nome_in = col_nm.text_input("Nome")

        col_mat, col_bu = st.columns(2)
        id_rr_in = col_mat.text_input("ID do RR")
        matricula_in = col_bu.text_input("Matrícula Macchips")

        col_dep, col_setor = st.columns(2)
        dept_in = col_dep.selectbox("Departamento", safe_options("DEPARTAMENTO"))
        setor_in = col_setor.selectbox("Setor", safe_options("SETOR"))

        email_in = st.text_input("Email")

        col_cargo, col_regime = st.columns(2)
        cargo_in = col_cargo.selectbox("Cargo", safe_options("CARGO"))
        regime_in = col_regime.selectbox("Regime", safe_options("REGIME"))

        col_ger, col_coord, col_dir = st.columns(3)
        gerente_in = col_ger.selectbox("Gerente", safe_options("GERENTE"))
        coord_in = col_coord.selectbox("Coordenador", safe_options("COORDENADOR"))
        diretor_in = col_dir.selectbox("Diretor", safe_options("DIRETOR"))

        col_est1, col_est2 = st.columns(2)
        bu_in = col_est1.selectbox("BU", safe_options("BU"))
        empresa_in = col_est2.selectbox("Empresa", safe_options("EMPRESA"))

        submitted_insert = st.form_submit_button("Inserir Usuário", type="primary", width="stretch")

    if submitted_insert:
        payload = {
            "ID_UP": id_up_in,
            "NOME": nome_in,
            "ID_RR": id_rr_in,
            "MATRICULA_MACCHIPS": matricula_in,
            "DEPARTAMENTO": dept_in,
            "SETOR": setor_in,
            "EMAIL": email_in,
            "CARGO": cargo_in,
            "REGIME": regime_in,
            "GERENTE": gerente_in,
            "COORDENADOR": coord_in,
            "DIRETOR": diretor_in,
            "BU": bu_in,
            "EMPRESA": empresa_in,
            "DT_CRIACAO": str(datetime.date.today()),
            "MUDANÇA": str(datetime.date.today())
        }
        try:
            url = f"{api_host.rstrip('/')}/api/usuarios_rr/inserir"
            res = requests.post(url, json=payload)
            if res.status_code == 200:
                st.success("Usuário inserido com sucesso!")
                log_event("usuario_rr_insercao", f"Nome: {nome_in}, ID_RR: {id_rr_in}")
            else:
                st.error(f"Erro na inserção: {res.text}")
                log_event("usuario_rr_insercao_erro", f"Nome: {nome_in}, Erro: {res.text[:100]}")
        except Exception as e:
            st.error(f"Falha de conexão: {e}")

    close_card()

with tab_alterar:
    section_header("Alteração", "Atualize os dados de um usuário existente")
    open_card("Alterar Registro Existente", "Informe o ID do RR e os campos a serem alterados")

    st.markdown('<div class="info-strip">Os campos deixados em branco não serão enviados para atualização.</div>', unsafe_allow_html=True)

    with st.form("form_alterar"):
        col_id, col_nm = st.columns(2)
        id_rr_alt = col_id.text_input("ID do RR (Chave Principal)")
        id_up_alt = col_nm.text_input("ID UP")

        nome_alt = st.text_input("Novo Nome")

        col_mat, col_bu = st.columns(2)
        matricula_alt = col_mat.text_input("Matrícula Macchips")
        dept_alt = col_bu.selectbox("Departamento", [""] + safe_options("DEPARTAMENTO"))

        col_dep, col_setor = st.columns(2)
        setor_alt = col_dep.selectbox("Setor", [""] + safe_options("SETOR"))
        email_alt = col_setor.text_input("Email")

        col_cargo, col_regime = st.columns(2)
        cargo_alt = col_cargo.selectbox("Cargo", [""] + safe_options("CARGO"))
        regime_alt = col_regime.selectbox("Regime", [""] + safe_options("REGIME"))

        col_ger, col_coord, col_dir = st.columns(3)
        gerente_alt = col_ger.selectbox("Gerente", [""] + safe_options("GERENTE"))
        coord_alt = col_coord.selectbox("Coordenador", [""] + safe_options("COORDENADOR"))
        diretor_alt = col_dir.selectbox("Diretor", [""] + safe_options("DIRETOR"))

        col_est1, col_est2 = st.columns(2)
        bu_alt = col_est1.selectbox("BU", [""] + safe_options("BU"))
        empresa_alt = col_est2.selectbox("Empresa", [""] + safe_options("EMPRESA"))

        submitted_update = st.form_submit_button("Atualizar Usuário", width="stretch")

    if submitted_update:
        if not id_rr_alt:
            st.error("O ID RR é obrigatório para localizar e alterar o usuário.")
        else:
            payload = {
                "ID_RR": id_rr_alt,
                "ID_UP": id_up_alt,
                "NOME": nome_alt,
                "MATRICULA_MACCHIPS": matricula_alt,
                "DEPARTAMENTO": dept_alt,
                "SETOR": setor_alt,
                "EMAIL": email_alt,
                "CARGO": cargo_alt,
                "REGIME": regime_alt,
                "GERENTE": gerente_alt,
                "COORDENADOR": coord_alt,
                "DIRETOR": diretor_alt,
                "BU": bu_alt,
                "EMPRESA": empresa_alt,
                "MUDANÇA": str(datetime.date.today())
            }

            payload = {k: v for k, v in payload.items() if v and str(v).strip()}
            payload["ID_RR"] = id_rr_alt
            payload["MUDANÇA"] = str(datetime.date.today())

            try:
                url = f"{api_host.rstrip('/')}/api/usuarios_rr/alterar"
                res = requests.post(url, json=payload)
                if res.status_code == 200:
                    st.success("Usuário atualizado com sucesso!")
                    log_event("usuario_rr_alteracao", f"ID_RR: {id_rr_alt}")
                else:
                    st.error(f"Erro na alteração: {res.text}")
                    log_event("usuario_rr_alteracao_erro", f"ID_RR: {id_rr_alt}, Erro: {res.text[:100]}")
            except Exception as e:
                st.error(f"Falha de conexão: {e}")

    close_card()