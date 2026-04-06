import streamlit as st
from utils import load_login_css
from activity_logger import log_event

USERS = {
    "vinicius": {
        "password": "123456",
        "name": "Vinicius Silva",
        "role": "Administrador"
    },
    "gestor": {
        "password": "abc123",
        "name": "Gestor Operacional",
        "role": "Gestor"
    },
    "auditoria": {
        "password": "aud123",
        "name": "Usuário Auditoria",
        "role": "Auditoria"
    }
}


def do_login(username: str, password: str):
    user = USERS.get(username)
    if user and user["password"] == password:
        st.session_state.authenticated = True
        st.session_state.user_name = user["name"]
        st.session_state.user_role = user["role"]
        st.session_state.username = username
        return True
    return False


def login_form():
    load_login_css()

    st.markdown(
        """
        <style>
            [data-testid="stSidebar"] {display: none !important;}
            header[data-testid="stHeader"] {background: transparent !important;}
            .block-container {
                padding-top: 1.2rem !important;
                padding-bottom: 1rem !important;
                max-width: 1250px !important;
            }
        </style>
        """,
        unsafe_allow_html=True
    )

    st.markdown('<div class="login-page-marker"></div>', unsafe_allow_html=True)

    col_left, col_right = st.columns([1, 1], gap="large")

    with col_left:
        st.markdown('<div class="login-left-marker"></div>', unsafe_allow_html=True)
        st.markdown('<h1 class="login-title">WELCOME</h1>', unsafe_allow_html=True)
        st.markdown(
            '<p class="login-subtitle">Acesse o ambiente corporativo da Central App</p>',
            unsafe_allow_html=True
        )

        with st.form("login_form", clear_on_submit=False):
            username = st.text_input(
                "Usuário",
                placeholder="Username",
                label_visibility="collapsed",
                key="user_field"
            )

            password = st.text_input(
                "Senha",
                type="password",
                placeholder="Password",
                label_visibility="collapsed",
                key="pass_field"
            )

            st.markdown(
                """
                <div class="login-meta-row">
                    <div class="login-remember">Remember</div>
                    <div class="login-forgot">Forgot Password?</div>
                </div>
                """,
                unsafe_allow_html=True
            )

            submitted = st.form_submit_button(
                "SUBMIT",
                width="stretch",
                type="primary"
            )

            if submitted:
                if do_login(username, password):
                    log_event("login", "Usuário realizou login")
                    st.success("Login realizado com sucesso.")
                    st.rerun()
                else:
                    st.error("Usuário ou senha inválidos.")

    with col_right:
        st.markdown('<div class="login-right-marker"></div>', unsafe_allow_html=True)
        st.image("static/Workflow-2-600x600.png", width="stretch")

def check_auth():
    if not st.session_state.get("authenticated", False):
        st.switch_page("app.py")
        st.stop()

def logout_button():
    if st.sidebar.button("Sair", width="stretch"):
        log_event("logout", "Usuário realizou logout")
        st.session_state.authenticated = False
        st.session_state.user_name = ""
        st.session_state.user_role = ""
        st.session_state.username = ""
        st.rerun()