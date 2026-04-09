import pandas as pd

# Parâmetro padrão para ocultar setores após a data limite (todas as auditorias).
SETORES_NAO_APARECER_APOS_20260131 = {
    "EVENTOS & ENDOMARKETING": "2026-01-31 00:00:00",
    "MARKETING": "2026-01-31 00:00:00",
    "PARCERIAS": "2026-01-31 00:00:00",
    "PARCERIAS ESTRATEGICAS": "2026-01-31 00:00:00",
    "VENDAS": "2026-01-31 00:00:00",
    "VENDAS CL": "2026-01-31 00:00:00",
    "VENDAS MG": "2026-01-31 00:00:00",
    "VENDAS SH": "2026-01-31 00:00:00",
    "BUSINESS DEVELOPMENT": "2025-12-31 00:00:00",
    "BPO QA": "2026-01-31 00:00:00",
    "CONSELHO DIRETOR": "2025-12-31 00:00:00"
}

# Parâmetro padrão para setor não aparecer antes da data definida.
SETORES_NAO_APARECER_ANTES = {
    "BPO CONTABIL": "2026-04-01 00:00:00",
}

# Explicação de uso:
# Este arquivo contém as exceções de auditoria para os items da auditoria, expandidos e agrupados.
# Caso adicione um nome e uma data na exceção expandida, o status da tarefa será alterado para conformidade.
# Caso adicione um nome e uma data na exceção agrupada, o status do setor será alterado para conformidade.

# Modelo para os demais itens:
# - *_expandido: exceção por DIA (não por mês)
#   {"NOME": "YYYY-MM-DD"} ou {"NOME": ["YYYY-MM-DD", ...]}
# - *_agrupado : exceção por MÊS do campo DATA
#   {"SETOR": "YYYY-MM-DD"} ou {"SETOR": ["YYYY-MM-DD", ...]}
# - item 3 (expandido) aceita também ID opcional:
#   {"NOME": [{"DATA": "YYYY-MM-DD", "ID": "123456"}]}
#   Exemplo de uso com ID: # "COLABORADOR": [{"DATA": "2025-05-12 00:00:00", "ID": "100842.0"}]

aud_2_excecoes_expandido = {
    # "ELIZABETH BALISTA": ["2025-10-15 00:00:00"],  # 26/03/2026
    # "OUTRO NOME": "YYYY-MM-DD",
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_2_excecoes_agrupado = {
    # "QUALIDADE": ["2026-01-01 00:00:00"]
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_3_excecoes_expandido = {
    # "MAYARA GAMA": ["2025-04-02 00:00:00"], 
    # "ALESSANDRA ALMEIDA": [{"DATA": "2025-05-12 00:00:00", "ID": "100842.0"}, "2025-07-04 00:00:00"]
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
    }

aud_3_excecoes_agrupado = {
    # "PROJETOS ESPECIAIS": ["2025-12-01 00:00:00", "2025-07-01 00:00:00"],
    # "GERAÇAO DE DEMANDAS": ["2025-01-01 00:00:00"]
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_4_excecoes_expandido = {
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}
aud_4_excecoes_agrupado = {
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_5_excecoes_expandido = {
    # "MARIA MURAO": ["2025-01-23 00:00:00"],
    # "GABRIEL SILVA": ["2025-03-05 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}
aud_5_excecoes_agrupado = {
    # "PROJETOS ESPECIAIS": ["2026-03-01 00:00:00"],
    # "AUTOMAÇOES OPERACIONAIS": ["2025-09-01 00:00:00"]
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

# Expandido: sem setor_nao_aparecer_apos (a remoção por setor/data esvaziava AUD_6_EXP em 2026+).
# O agrupado (aud_6_excecoes_agrupado) mantém a mesma regra global de setores.
aud_6_excecoes_expandido = {
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
    },
}
aud_6_excecoes_agrupado = {
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_7_excecoes_expandido = {
    # "RAÍZA FACCHINI": [{"DATA": "2025-03-28 00:00:00", "ID": "89262"}]
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
    }
aud_7_excecoes_agrupado = {
    # "CONTAS A PAGAR": ["2025-01-01 00:00:00"]
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
    }

aud_8_excecoes_expandido = {
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}
aud_8_excecoes_agrupado = {
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_9_excecoes_expandido = {
    # "ALESSANDRA DE ALMEIDA": ["2025-01-14 00:00:00", "2025-01-15 00:00:00", "2025-01-16 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
        "conformidade_geral_periodo": ("2026-01-01", "2026-01-05")
    },
}
aud_9_excecoes_agrupado = {
    # "AUTOMAÇOES OPERACIONAIS": ["2026-01-01 00:00:00"]
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_10_excecoes_expandido = {
    "THAIS MARTINS": ["2026-02-02 00:00:00", "2025-02-03 00:00:00", "2025-02-04 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "conformidade_geral_periodo": ("2025-12-20", "2026-01-13"),
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}
aud_10_excecoes_agrupado = {
    # "AUTOMAÇOES OPERACIONAIS": ["2026-03-01 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "conformidade_geral_periodo": ("2026-01-05", "2026-01-13"),
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_14_excecoes_expandido = {
    "THAIS MARTINS": ["2026-02-02 00:00:00", "2025-02-03 00:00:00", "2025-02-04 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}
aud_14_excecoes_agrupado = {
    # "AUTOMAÇOES OPERACIONAIS": ["2025-12-01 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

aud_15_excecoes_expandido = {
    "THAIS MARTINS": ["2026-02-02 00:00:00", "2026-02-03 00:00:00", "2026-02-04 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}
aud_15_excecoes_agrupado = {
    # "AUTOMAÇOES OPERACIONAIS": ["2026-01-01 00:00:00"],
    "__PARAMS__": {
        "setor_nao_aparecer_antes": SETORES_NAO_APARECER_ANTES,
        "setor_nao_aparecer_apos": SETORES_NAO_APARECER_APOS_20260131,
    },
}

# ---------------------------------------------------------------------------
# Funções auxiliares para aplicar as exceções, estas funções são importadas
# diretamente no código utilizando os parâmetros: dataframe e lista de exceções.
#
# Exemplo de utilização atual (continua funcionando sem alteração):
# aplicar_excecoes_expandido(df_expanded, aud_2_excecoes_expandido)
# aplicar_excecoes_agrupado(df_agrupado, aud_2_excecoes_agrupado)
#
# Configuração sem alterar ETL:
# Inclua no próprio dicionário de exceções a chave "__PARAMS__".
# Exemplo:
# aud_10_excecoes_expandido = {
#     "__PARAMS__": {
#         "conformidade_geral_periodo": ("2026-01-05", "2026-01-09"),
#         "setor_somente_apos": {"SETOR X": "2026-01-01"},
#         "setor_nao_aparecer_apos": {"SETOR Y": "2026-02-01"},
#     }
# }
#
# Novos parâmetros opcionais adicionados:
#
# 1) setor_somente_apos:
#    Define a data mínima para um setor "aparecer" na auditoria como divergência.
#    Antes dessa data, as linhas do setor são forçadas para status_destino.
#    Exemplo:
#    {"SETOR X": "2026-01-01"}
#
# 2) setor_nao_aparecer_apos:
#    Define a data limite para o setor deixar de aparecer na auditoria como divergência.
#    Após essa data, as linhas do setor são removidas do dataframe.
#    Exemplo:
#    {"SETOR X": "2026-01-01"}
#
# 3) setor_nao_aparecer_antes:
#    Define a data mínima para o setor existir na auditoria.
#    Antes dessa data, as linhas do setor são removidas do dataframe.
#    Exemplo:
#    {"SETOR X": "2025-04-01"}
#
# 4) conformidade_geral_periodo:
#    Janela de conformidade geral da auditoria. Tudo dentro do intervalo recebe
#    status_destino (apenas quando estiver em status_origem).
#    Formatos aceitos:
#    - ("2026-01-01", "2026-01-15")
#    - ["2026-01-01", "2026-01-15"]
#    - {"inicio": "2026-01-01", "fim": "2026-01-15"}
#    Exemplo:
#    conformidade_geral_periodo=("2026-01-01", "2026-01-15")

def _normalizar_texto(serie: pd.Series) -> pd.Series:
    return serie.fillna("").astype(str).str.strip().str.upper()


def _normalizar_data(serie: pd.Series) -> pd.Series:
    return pd.to_datetime(serie, errors="coerce").dt.normalize()


def _extrair_parametros_excecao(excecoes: dict | None) -> tuple[dict, dict]:
    if not excecoes:
        return {}, {}
    params = excecoes.get("__PARAMS__", {})
    excecoes_limpa = {k: v for k, v in excecoes.items() if k != "__PARAMS__"}
    return params if isinstance(params, dict) else {}, excecoes_limpa


def _aplicar_regras_temporais_setor(
    df: pd.DataFrame,
    col_setor: str,
    col_data: str,
    col_status: str,
    status_origem: str,
    status_destino: str,
    setor_somente_apos: dict | None = None,
    setor_nao_aparecer_antes: dict | None = None,
    setor_nao_aparecer_apos: dict | None = None,
    conformidade_geral_periodo: tuple | list | dict | None = None,
) -> pd.DataFrame:
    if df is None or df.empty:
        return df

    datas_df = _normalizar_data(df[col_data])
    setor_df = _normalizar_texto(df[col_setor]) if col_setor in df.columns else None

    if setor_df is not None and setor_somente_apos:
        for setor, data_inicio in setor_somente_apos.items():
            dt_inicio = pd.to_datetime(data_inicio, errors="coerce")
            if pd.isna(dt_inicio):
                continue
            mask = (
                setor_df.eq(str(setor).strip().upper())
                & datas_df.lt(dt_inicio.normalize())
                & df[col_status].eq(status_origem)
            )
            df.loc[mask, col_status] = status_destino

    if setor_df is not None and setor_nao_aparecer_antes:
        mask_remover = pd.Series(False, index=df.index)
        for setor, data_inicio in setor_nao_aparecer_antes.items():
            dt_inicio = pd.to_datetime(data_inicio, errors="coerce")
            if pd.isna(dt_inicio):
                continue
            mask = (
                setor_df.eq(str(setor).strip().upper())
                & datas_df.lt(dt_inicio.normalize())
            )
            mask_remover = mask_remover | mask
        if mask_remover.any():
            df = df.loc[~mask_remover].copy()
            datas_df = _normalizar_data(df[col_data])
            setor_df = _normalizar_texto(df[col_setor]) if col_setor in df.columns else None

    if setor_df is not None and setor_nao_aparecer_apos:
        mask_remover = pd.Series(False, index=df.index)
        for setor, data_limite in setor_nao_aparecer_apos.items():
            dt_limite = pd.to_datetime(data_limite, errors="coerce")
            if pd.isna(dt_limite):
                continue
            mask = (
                setor_df.eq(str(setor).strip().upper())
                & datas_df.gt(dt_limite.normalize())
            )
            mask_remover = mask_remover | mask
        if mask_remover.any():
            df = df.loc[~mask_remover].copy()
            datas_df = _normalizar_data(df[col_data])
            setor_df = _normalizar_texto(df[col_setor]) if col_setor in df.columns else None

    if conformidade_geral_periodo:
        dt_inicio = dt_fim = pd.NaT
        if isinstance(conformidade_geral_periodo, dict):
            dt_inicio = pd.to_datetime(
                conformidade_geral_periodo.get("inicio"),
                errors="coerce",
            )
            dt_fim = pd.to_datetime(
                conformidade_geral_periodo.get("fim"),
                errors="coerce",
            )
        elif isinstance(conformidade_geral_periodo, (list, tuple)) and len(conformidade_geral_periodo) >= 2:
            dt_inicio = pd.to_datetime(conformidade_geral_periodo[0], errors="coerce")
            dt_fim = pd.to_datetime(conformidade_geral_periodo[1], errors="coerce")

        if not pd.isna(dt_inicio) and not pd.isna(dt_fim):
            ini = dt_inicio.normalize()
            fim = dt_fim.normalize()
            if ini > fim:
                ini, fim = fim, ini
            mask = datas_df.between(ini, fim, inclusive="both") & df[col_status].eq(status_origem)
            df.loc[mask, col_status] = status_destino

    return df

def aplicar_excecoes_expandido(
    df: pd.DataFrame,
    excecoes: dict,
    col_nome: str = "NOME",
    col_data: str = "DATA",
    col_status: str = "STATUS",
    status_origem: str = "EM DIVERGENCIA",
    status_destino: str = "EM CONFORMIDADE",
    col_id: str | None = None,
    col_setor: str = "SETOR",
    setor_somente_apos: dict | None = None,
    setor_nao_aparecer_antes: dict | None = None,
    setor_nao_aparecer_apos: dict | None = None,
    conformidade_geral_periodo: tuple | list | dict | None = None,
) -> pd.DataFrame:
    """
    Aplica exceções no expandido por NOME + DIA exato.
    Formatos aceitos para o valor por colaborador:
      - "YYYY-MM-DD"
      - ["YYYY-MM-DD", ...]
      - [{"DATA": "YYYY-MM-DD", "ID": "123"}]  # ID opcional
    """
    if df is None or df.empty:
        return df

    params, excecoes_regras = _extrair_parametros_excecao(excecoes)

    # Usar `is None` para permitir dict vazio {} (desliga remoção por setor sem cair no __PARAMS__).
    if setor_somente_apos is None:
        setor_somente_apos = params.get("setor_somente_apos")
    if setor_nao_aparecer_antes is None:
        setor_nao_aparecer_antes = params.get("setor_nao_aparecer_antes", SETORES_NAO_APARECER_ANTES)
    if setor_nao_aparecer_apos is None:
        setor_nao_aparecer_apos = params.get("setor_nao_aparecer_apos")
    if conformidade_geral_periodo is None:
        conformidade_geral_periodo = params.get("conformidade_geral_periodo")

    df = _aplicar_regras_temporais_setor(
        df=df,
        col_setor=col_setor,
        col_data=col_data,
        col_status=col_status,
        status_origem=status_origem,
        status_destino=status_destino,
        setor_somente_apos=setor_somente_apos,
        setor_nao_aparecer_antes=setor_nao_aparecer_antes,
        setor_nao_aparecer_apos=setor_nao_aparecer_apos,
        conformidade_geral_periodo=conformidade_geral_periodo,
    )

    if not excecoes_regras:
        return df

    for nome_excecao, valor_excecao in excecoes_regras.items():
        registros = (
            list(valor_excecao)
            if isinstance(valor_excecao, (list, tuple, set))
            else [valor_excecao]
        )
        nome_upper = str(nome_excecao).strip().upper()

        for registro in registros:
            id_excecao = None
            if isinstance(registro, dict):
                data_ex = registro.get("DATA", registro.get("data"))
                id_excecao = registro.get("ID", registro.get("id"))
            else:
                data_ex = registro

            data_ex_dt = pd.to_datetime(data_ex, errors="coerce")
            if pd.isna(data_ex_dt):
                continue

            mask = (
                _normalizar_texto(df[col_nome]).eq(nome_upper)
                & _normalizar_data(df[col_data]).eq(data_ex_dt.normalize())
                & df[col_status].eq(status_origem)
            )

            if col_id and id_excecao is not None and str(id_excecao).strip() != "":
                mask = mask & (
                    df[col_id]
                    .fillna("")
                    .astype(str)
                    .str.strip()
                    .eq(str(id_excecao).strip())
                )

            df.loc[mask, col_status] = status_destino

    return df


def aplicar_excecoes_agrupado(
    df: pd.DataFrame,
    excecoes: dict,
    col_setor: str = "SETOR",
    col_data: str = "DATA",
    col_status: str = "STATUS",
    status_origem: str = "EM DIVERGENCIA",
    status_destino: str = "EM CONFORMIDADE",
    setor_somente_apos: dict | None = None,
    setor_nao_aparecer_antes: dict | None = None,
    setor_nao_aparecer_apos: dict | None = None,
    conformidade_geral_periodo: tuple | list | dict | None = None,
) -> pd.DataFrame:
    """
    Aplica exceções no agrupado por SETOR + MÊS.
    Formatos aceitos:
      - {"SETOR": "YYYY-MM-DD"}
      - {"SETOR": ["YYYY-MM-DD", ...]}
    """
    if df is None or df.empty:
        return df

    params, excecoes_regras = _extrair_parametros_excecao(excecoes)

    if setor_somente_apos is None:
        setor_somente_apos = params.get("setor_somente_apos")
    if setor_nao_aparecer_antes is None:
        setor_nao_aparecer_antes = params.get("setor_nao_aparecer_antes", SETORES_NAO_APARECER_ANTES)
    if setor_nao_aparecer_apos is None:
        setor_nao_aparecer_apos = params.get("setor_nao_aparecer_apos")
    if conformidade_geral_periodo is None:
        conformidade_geral_periodo = params.get("conformidade_geral_periodo")

    df = _aplicar_regras_temporais_setor(
        df=df,
        col_setor=col_setor,
        col_data=col_data,
        col_status=col_status,
        status_origem=status_origem,
        status_destino=status_destino,
        setor_somente_apos=setor_somente_apos,
        setor_nao_aparecer_antes=setor_nao_aparecer_antes,
        setor_nao_aparecer_apos=setor_nao_aparecer_apos,
        conformidade_geral_periodo=conformidade_geral_periodo,
    )

    if not excecoes_regras:
        return df

    for setor_excecao, valor_excecao in excecoes_regras.items():
        datas = (
            list(valor_excecao)
            if isinstance(valor_excecao, (list, tuple, set))
            else [valor_excecao]
        )
        setor_upper = str(setor_excecao).strip().upper()

        for data_ex in datas:
            data_ex_dt = pd.to_datetime(data_ex, errors="coerce")
            if pd.isna(data_ex_dt):
                continue

            mask = (
                df[col_setor]
                .fillna("")
                .astype(str)
                .str.strip()
                .str.upper()
                .eq(setor_upper)
                & pd.to_datetime(df[col_data], errors="coerce")
                .dt.to_period("M")
                .dt.to_timestamp()
                .eq(data_ex_dt.to_period("M").to_timestamp())
                & df[col_status].eq(status_origem)
            )
            df.loc[mask, col_status] = status_destino

    return df


def linhas_afetadas_setor_nao_aparecer_apos(
    df: pd.DataFrame,
    setor_nao_aparecer_apos: dict | None,
    col_setor: str = "SETOR",
    col_data: str = "DATA",
) -> pd.DataFrame:
    """
    Debug: linhas que seriam removidas por `setor_nao_aparecer_apos`
    (mesma regra de _aplicar_regras_temporais_setor: DATA > limite).
    Útil para explicar sumiço de setores no agrupado mensal (ex.: fev/mar após 2026-01-31).
    """
    if df is None or df.empty or not setor_nao_aparecer_apos:
        return pd.DataFrame()

    datas_df = pd.to_datetime(df[col_data], errors="coerce").dt.normalize()
    setor_df = df[col_setor].fillna("").astype(str).str.strip().str.upper()

    mask_remover = pd.Series(False, index=df.index)
    for setor, data_limite in setor_nao_aparecer_apos.items():
        dt_limite = pd.to_datetime(data_limite, errors="coerce")
        if pd.isna(dt_limite):
            continue
        mask = setor_df.eq(str(setor).strip().upper()) & datas_df.gt(
            dt_limite.normalize()
        )
        mask_remover = mask_remover | mask

    return df.loc[mask_remover].copy()


# -------------------------------------------------
def preparar_expandido_para_banco(df):
    if df is None or df.empty or "STATUS" not in df.columns:
        return df
    df = df.copy()
    df["STATUS"] = df["STATUS"].astype(str).str.strip().str.upper()
    df = df[df["STATUS"] == "EM DIVERGENCIA"].copy()
    if not df.empty:
        df["STATUS"] = "EM DIVERGENCIA"
    return df