import streamlit as st
from auth import check_auth
from utils import load_css, page_header, render_sidebar
from activity_logger import get_logs

st.set_page_config(page_title="Logs do Sistema", page_icon="📋", layout="wide")

check_auth()

load_css("assets/styles.css")

render_sidebar(
    st.session_state.user_name,
    st.session_state.user_role
)

page_header(
    "Logs do Sistema",
    "Registro de atividades dos usuários"
)

logs = get_logs()

if logs.empty:
    st.info("Nenhum log registrado ainda.")
else:

    col1, col2, col3 = st.columns(3)

    usuario = col1.selectbox(
        "Filtrar usuário",
        ["Todos"] + sorted([str(x) for x in logs["usuario"].dropna().unique()])
    )

    evento = col2.selectbox(
        "Filtrar evento",
        ["Todos"] + sorted([str(x) for x in logs["evento"].dropna().unique()])
    )

    if usuario != "Todos":
        logs = logs[logs["usuario"] == usuario]

    if evento != "Todos":
        logs = logs[logs["evento"] == evento]

    st.dataframe(logs, width="stretch", height=600)