from pathlib import Path
from datetime import datetime
import streamlit as st
import pandas as pd
import os

LOG_DIR = Path(__file__).parent / "logs"
LOG_DIR.mkdir(exist_ok=True)

LOG_FILE = LOG_DIR / "activity_log.csv"

def log_event(event, detail=""):
    """Registra evento no sistema"""
    try:
        user = st.session_state.get("username", "desconhecido")
        nome = st.session_state.get("user_name", "desconhecido")
        role = st.session_state.get("user_role", "sem_perfil")
        page = st.session_state.get("current_page", "unknown")

        registro = {
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "usuario": user,
            "nome": nome,
            "perfil": role,
            "pagina": page,
            "evento": event,
            "detalhe": detail
        }

        df = pd.DataFrame([registro])

        if LOG_FILE.exists():
            df.to_csv(LOG_FILE, mode="a", header=False, index=False, encoding="utf-8-sig")
        else:
            df.to_csv(LOG_FILE, index=False, encoding="utf-8-sig")
    except Exception as e:
        # Fallback to console if everything fails, to avoid breaking the UI
        print(f"Erro ao registrar log: {e}")

def get_logs():
    """Carrega os logs"""
    if LOG_FILE.exists():
        try:
            return pd.read_csv(LOG_FILE, encoding="utf-8-sig")
        except:
            return pd.read_csv(LOG_FILE)
    return pd.DataFrame()