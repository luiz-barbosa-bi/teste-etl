import streamlit as st
from pathlib import Path

def load_css(relative_path: str):
    css_path = Path(__file__).parent / relative_path
    with open(css_path, "r", encoding="utf-8") as f:
        st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)

def load_login_css():
    css_path = Path(__file__).parent / "assets" / "login.css"
    with open(css_path, "r", encoding="utf-8") as f:
        st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)

def page_header(title: str, subtitle: str):
    st.markdown(
        f"""
        <div class="page-hero">
            <h1>{title}</h1>
            <p>{subtitle}</p>
        </div>
        """,
        unsafe_allow_html=True
    )

def section_header(title: str, subtitle: str = ""):
    st.markdown(
        f"""
        <div class="section-title">
            <h2>{title}</h2>
            <p>{subtitle}</p>
        </div>
        """,
        unsafe_allow_html=True
    )

def open_card(title: str = "", subtitle: str = "", soft: bool = False):
    soft_class = "soft" if soft else ""
    top = f'<div class="crm-card {soft_class}">'
    if title:
        top += f'<div class="card-title">{title}</div>'
    if subtitle:
        top += f'<div class="card-subtitle">{subtitle}</div>'
    st.markdown(top, unsafe_allow_html=True)

def close_card():
    st.markdown("</div>", unsafe_allow_html=True)

def kpi_card(title: str, value: str, footer: str = "", icon: str = "📊"):
    st.markdown(
        f"""
        <div class="kpi-card">
            <div class="kpi-top">
                <div class="kpi-label">{title}</div>
                <div class="kpi-icon">{icon}</div>
            </div>
            <div class="kpi-value">{value}</div>
            <div class="kpi-footer">{footer}</div>
        </div>
        """,
        unsafe_allow_html=True
    )

def render_sidebar(user_name: str, user_role: str):
    with st.sidebar:
        st.markdown(
            """
            <div class="sidebar-brand">
                <h2>Central App</h2>
                <p>Painel corporativo de operações, auditoria e gestão interna</p>
            </div>
            """,
            unsafe_allow_html=True
        )

        st.markdown('<div class="sidebar-section-title">Navegação</div>', unsafe_allow_html=True)

        if has_access(user_role, "home"):
            st.page_link("app.py", label="🏠 Home")

        if has_access(user_role, "etl"):
            st.page_link("pages/1_Rotinas_ETL.py", label="⚙️ Rotinas ETL")

        if has_access(user_role, "auditoria"):
            st.page_link("pages/2_Auditoria.py", label="🛡️ Auditoria")

        if has_access(user_role, "usuarios_rr"):
            st.page_link("pages/3_Usuarios_RR.py", label="👥 Usuários RR")

        if has_access(user_role, "logs"):
            st.page_link("pages/4_Logs_Sistema.py", label="📋 Logs do Sistema")

        st.markdown("<div style='height: 18px;'></div>", unsafe_allow_html=True)

        st.markdown('<div class="sidebar-section-title">Sessão</div>', unsafe_allow_html=True)
        st.markdown(
            f"""
            <div class="sidebar-user">
                <div class="name">{user_name}</div>
                <div class="role">{user_role}</div>
            </div>
            """,
            unsafe_allow_html=True
        )

ROLE_PERMISSIONS = {
    "Administrador": ["home", "etl", "auditoria", "usuarios_rr", "logs"],
    "Gestor": ["home", "etl", "auditoria", "usuarios_rr"],
    "Auditoria": ["auditoria", "usuarios_rr", "logs"]
}

PAGE_CONFIG = {
    "home": {"path": "app.py", "label": "🏠 Home"},
    "etl": {"path": "pages/1_Rotinas_ETL.py", "label": "⚙️ Rotinas ETL"},
    "auditoria": {"path": "pages/2_Auditoria.py", "label": "🛡️ Auditoria"},
    "usuarios_rr": {"path": "pages/3_Usuarios_RR.py", "label": "👥 Usuários RR"},
    "logs": {"path": "pages/4_Logs_Sistema.py", "label": "📋 Logs do Sistema"}
}

def get_first_available_page(role: str):
    allowed = ROLE_PERMISSIONS.get(role, [])
    for key in PAGE_CONFIG.keys():
        if key in allowed:
            return PAGE_CONFIG[key]["path"]
    return None

def has_access(role: str, page_key: str) -> bool:
    allowed = ROLE_PERMISSIONS.get(role, [])
    return page_key in allowed

def require_page_access(page_key: str):
    user_role = st.session_state.get("user_role", "")
    if not has_access(user_role, page_key):
        first_page = get_first_available_page(user_role)
        if first_page:
            st.switch_page(first_page)
        else:
            st.error("Você não tem permissão para acessar nenhuma página do sistema.")
            st.stop()