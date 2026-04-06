import os
import pandas as pd
import logging
import warnings

# Suprime globalmente os avisos relacionados à extensão de validação de dados
warnings.filterwarnings("ignore", message="Data Validation extension is not supported")

def fn_comparar_colunas_especificacao(pasta):
    """
    Lê os arquivos Excel de uma pasta e compara as colunas. 
    Se houverem diferenças nas colunas, grava em um arquivo de texto.
    
    Args:
        pasta (str): Caminho da pasta contendo os arquivos Excel.
    
    Returns:
        bool: Retorna True se todos os arquivos possuem as mesmas colunas, False caso contrário.
    """
    arquivo_diferencas = os.path.join(pasta, "diferencas_colunas.txt")
    colunas_referencia = None
    diferencas = []

    # Configura o logging
    logging.basicConfig(filename=os.path.join(pasta, 'log_comparacao.log'), level=logging.INFO)

    # Itera por todos os arquivos na pasta
    for arquivo in os.listdir(pasta):
        if arquivo.endswith(".xlsx") or arquivo.endswith(".xls"):  # Filtra arquivos Excel
            caminho_arquivo = os.path.join(pasta, arquivo)
            try:
                # Leia o arquivo Excel
                df = pd.read_excel(caminho_arquivo)
                colunas_atuais = set(df.columns)

                # Configura as colunas de referência no primeiro arquivo
                if colunas_referencia is None:
                    colunas_referencia = colunas_atuais
                else:
                    # Compara as colunas
                    if colunas_atuais != colunas_referencia:
                        diferencas_encontradas = {
                            "arquivo": arquivo,
                            "faltando_no_modelo": colunas_atuais - colunas_referencia,
                            "extras_no_arquivo": colunas_referencia - colunas_atuais
                        }
                        diferencas.append(diferencas_encontradas)

            except Exception as e:
                logging.error(f"Erro ao ler {arquivo}: {e}")

    # Geração do arquivo .txt com as diferenças
    if diferencas:
        with open(arquivo_diferencas, "w") as f:
            for diferenca in diferencas:
                f.write(f"Arquivo: {diferenca['arquivo']}\n")
                f.write(f"Colunas faltando no modelo: {diferenca['faltando_no_modelo']}\n")
                f.write(f"Colunas extras no arquivo: {diferenca['extras_no_arquivo']}\n")
                f.write("\n")
        logging.info(f"Diferenças encontradas e salvas em: {arquivo_diferencas}")
        return False  # Retorna False se houverem diferenças nas colunas
    else:
        logging.info("Todos os arquivos possuem as mesmas colunas.")
        return True  # Retorna True se todas as colunas forem iguais


def fn_combinar_arquivos_especificacao(pasta):
    """
    Lê os arquivos Excel de uma pasta e combina todos os DataFrames em um único DataFrame.
    
    Args:
        pasta (str): Caminho da pasta contendo os arquivos Excel.
    
    Returns:
        pd.DataFrame: DataFrame combinado de todos os arquivos válidos.
    """
    dataframes = []
    for arquivo in os.listdir(pasta):
        if arquivo.endswith(".xlsx") or arquivo.endswith(".xls"):  # Filtra por arquivos Excel
            caminho_arquivo = os.path.join(pasta, arquivo)
            try:
                # Leia o arquivo Excel e adicione à lista
                df = pd.read_excel(caminho_arquivo)
                dataframes.append(df)
                print(f"Lido: {arquivo}")
            except Exception as e:
                print(f"Erro ao ler {arquivo}: {e}")

    # Combine todos os DataFrames em um único
    if dataframes:
        df_completo = pd.concat(dataframes, ignore_index=True)
        print("DataFrames combinados com sucesso.")
        return df_completo
    else:
        print("Nenhum arquivo válido encontrado para combinar.")
        return pd.DataFrame()  # Retorna um DataFrame vazio se não houver arquivos válidos

## ------------------------------------------------------------------------------------------------------------------------
import os
import shutil

def mover_arquivos_especificacao(pasta_origem, pasta_destino):
    """
    Move todos os arquivos de uma pasta de origem para uma pasta de destino.
    
    Args:
        pasta_origem (str): Caminho da pasta de origem contendo os arquivos.
        pasta_destino (str): Caminho da pasta de destino para onde os arquivos serão movidos.
    
    Returns:
        None
    """
    # Verifica se a pasta de destino existe, se não, cria
    if not os.path.exists(pasta_destino):
        os.makedirs(pasta_destino)

    # Itera sobre todos os arquivos na pasta de origem
    for arquivo in os.listdir(pasta_origem):
        caminho_arquivo_origem = os.path.join(pasta_origem, arquivo)
        caminho_arquivo_destino = os.path.join(pasta_destino, arquivo)

        # Verifica se é um arquivo (e não uma subpasta)
        if os.path.isfile(caminho_arquivo_origem):
            try:
                # Move o arquivo
                shutil.move(caminho_arquivo_origem, caminho_arquivo_destino)
                print(f"Arquivo {arquivo} movido para {pasta_destino}")
            except Exception as e:
                print(f"Erro ao mover o arquivo {arquivo}: {e}")


##____________________________________________________________________________________________________________________________

Responsavel_especificacao = ({
    "CASSIA SANTANA": "REC. CRÉDITOS - CATS",
    "PAULO BECERRA": "REC. CRÉDITOS - CATS",
    "ALEXANDRE VEIGA": "CERTASKY",
    "JAQUELINE OLIVEIRA": "JUR - PROJETOS ESPECIAIS",
    "DRA. MÁRCIA": "JUR - PROJETOS ESPECIAIS",
    "ARTHUR NASCIMENTO": "CERTASKY",
    "HIRAIDES GARCIA": "PROJETOS MG",
    "CASSIA SANTANA/PAULO BECERRA": "REC. CRÉDITOS - CATS",
    "WILECY GOBI": "CERTASKY FISCAL",
    "MARCIA BACCHIN":"JURIDICO"
})

loc_colunas_especificacao = [
    'ISSUES',
    'PROJETO_MACRO',
    'NR_CONTRATO',
    'NOME_FORECAST',
    'RAZAO_SOCIAL',
    'CNPJ_RADICAL', 
    'TIPO_SISTEMATICA',
    'GRUPO_ECONOMICO_REDE',
    'NOS_CONFORMES_CAD',
    'BU_DEPARTAMENTO',
    'DESCR_PROD_BU',
    'COD_PRODUTO',
    'TIPO_DE_RECEITA',
    'DT_REF_INIC',
    'DT_REF_FIN', 
    'DT_ABERTURA',
    'PREVISAO_FINALIZACAO',
    'COMERCIAL', 
    'LOCAL_EXECUCAO',
    'CNPJ_FATURAMENTO',
    'PERIODO_ROT',
    'MEDIA_DEB_MENSAL',
    'UTILIZACAO_CRED',
    'POLITICA_DE_FATURAMENTO',
    'EMPRESA_FATURAMENTO',
    'COND_PARCEIRO',
    'PARCEIRO',
    'PERC_PARCEIRO', 
    'VR_EXPECTATIVA',
    'PERCENTUAL_FATURAMENTO',
    'TIPO_FATURAMENTO',
    'VALOR_HONORARIO',
    'PERC_HONORARIO',
    'FLOAT',
    'EMAIL_CLIENTE',
    'DT_ENTRADA_FORECAST',
    'PERC_IMPOSTOS',
    'VALOR_IMPOSTOS', 
    'VALOR_PARCEIRO',
    'VALOR_HONORARIO_LIQUIDO',
    'VALOR_LIQUIDO',
    'VR_PLEITEADO'
]

colunas_rename_especificacao = {
    "ID do Cliente": "ISSUES",    
    "CNPJ": "CNPJ_RADICAL",
    "CNPJ Faturamento": "CNPJ_FATURAMENTO",
    "Código da Receita": "COD_PRODUTO",
    "Comercial": "COMERCIAL",
    "Condição de faturamento": "COND_PARCEIRO",
    "Data de Abertura": "DT_ABERTURA",
    "Departamento - BU": "BU_DEPARTAMENTO",
    "DT Envio": "DT_ENTRADA_FORECAST",
    "Email do Cliente": "EMAIL_CLIENTE",
    "Empresa Faturamento": "EMPRESA_FATURAMENTO",
    "Expectativa de Crédito": "VR_EXPECTATIVA",
    "Gestão Operacional": "RESPONSAVEL",    
    "Grupo Economico (REDE)": "GRUPO_ECONOMICO_REDE",
    "Honorários %": "PERC_HONORARIO",
    "ID ": "NR_CONTRATO",
    "Local Execução": "LOCAL_EXECUCAO",
    "Média Debito mensal (cat 42)": "MEDIA_DEB_MENSAL",
    "Nome Forecast": "NOME_FORECAST",
    "Nota Nos Conformes": "NOS_CONFORMES_CAD",
    "Parceiro": "PARCEIRO",
    "Percentual - Parceiro": "PERC_PARCEIRO",
    "Percentual de Faturamento": "PERCENTUAL_FATURAMENTO",
    "Período final": "DT_REF_FIN",
    "Período Início": "DT_REF_INIC",
    "Período ROT": "PERIODO_ROT",
    "Política de Faturamento": "POLITICA_DE_FATURAMENTO",
    "Prazo Cobrança - Float": "FLOAT",
    "Previsão de Finalização": "PREVISAO_FINALIZACAO",
    "Produto": "TIPO_SISTEMATICA",
    "Produto da BU": "DESCR_PROD_BU",
    "PROJETO MACRO / PIPELINE": "PROJETO_MACRO",
    "Razão Social": "RAZAO_SOCIAL",
    "Tipo da Receita ": "TIPO_DE_RECEITA",
    "Tipo Faturamento": "TIPO_FATURAMENTO",
    "Utilização dos creditos": "UTILIZACAO_CRED",
    "Valor Honorarios": "VALOR_HONORARIO"}

tipagem_especificacao = { 
    'NOME_FORECAST': 'string',
    'CNPJ_RADICAL': 'string',
    'TIPO_SISTEMATICA': 'string',
    'DT_REF_INIC': 'string',
    'DT_REF_FIN': 'string',
    'TIPO_FATURAMENTO': 'string',
    'PROJETO_MACRO': 'string',
    'RAZAO_SOCIAL': 'string',
    'NOS_CONFORMES_CAD': 'string',
    'COD_PRODUTO': 'string',
    'BU_DEPARTAMENTO': 'string',
    'TIPO_DE_RECEITA': 'string',
    'COND_PARCEIRO': 'string', 
    'EMPRESA_FATURAMENTO': 'string',
    'PARCEIRO': 'string',
    'DESCR_PROD_BU': 'string',
    'EMAIL_CLIENTE': 'string',
    'GRUPO_ECONOMICO_REDE': 'string',
    'COMERCIAL': 'string',
    'LOCAL_EXECUCAO': 'string',
    'POLITICA_DE_FATURAMENTO': 'string',
    'PERIODO_ROT': 'string',
    'CNPJ_FATURAMENTO': 'string',
    'UTILIZACAO_CRED': 'string'
}