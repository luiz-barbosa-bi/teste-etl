"""

Funções


fn_fHorariostr_datetime
fn_delete_tabela
fn_apontamentos_ponto
fn_paginado
fn_data_de_carga
fn_caixa_alta_df
fn_datetime_max
fn_carga_etl
fn_engine_sql
fn_carga_range_datas
fn_debug_colunas
fn_data_final
fn_caixa_alta
fn_atualiza_excel_rr
fn_leitura_rr
fn_atualiza_rr
fn_corte_nomes_rr
fn_leitura_api
fn_deleta_dados_15_dias
fn_executa_procedures
fn_padronizar_cnpj
fn_strip
fn_macchips
fn_encontrar_correcao
fn_enviar_email
fn_remover_filtro_aplicado
fn_baixar_anexos_outlook
fn_obter_ultimo_arquivo_modificado
fn_usuario_atual
fn_engine_sql_db_certa_gestao
fn_exibir_mensagem
fn_inserir_dataframe_no_banco
fn_recuperar_dataframe_por_id
fn_mover_arquivos_por_criterio
fn_obter_arquivo_timesheet_hoje
fn_executa_procedures_gestao


Variáveis



var_conn_str
var_nome_projetos
var_Produtos
Var_dicionario_justificativa 
var_query_rr
var_query_rr_full
var_query_check_carregamento
var_df_jusfn_try_gatilho



"""



# _________________________________________________________________________________________________________________________________________________



from datetime import datetime, timedelta
from io import StringIO
import io
from json import dumps, loads
from re import sub
import pythoncom
import win32com.client as win32
from IPython.display import display, Markdown
from fuzzywuzzy import process
from pandas import (
    DataFrame, 
    Timedelta, 
    Timestamp,
    read_json, 
    json_normalize, 
    date_range, 
    read_excel, 
    concat, 
    read_sql, 
    to_datetime, 
    isna, 
    read_pickle,
)
from pyodbc import connect
from requests import request, get, post
from sqlalchemy import create_engine, text
from gzip import GzipFile, compress
from sys import exit
import unicodedata
# import os        # 👈 ADICIONADO 07/01     
from os import makedirs, path, listdir
from shutil import move
from Config.config_vars import *
import logging
import warnings
from  os import path, makedirs, listdir
from  shutil import move



# _________________________________________________________________________________________________________________________________________________

# # ==========================   07/01/26
# # Variáveis Runrun.it - sessão normal
# # Lidas do .env (BISCOITOS_RR, CSRF_RR, TOKEN_XT_RR)
# # ==========================

# var_biscoistos_rr = os.getenv("BISCOITOS_RR")
# var_csrf_rr       = os.getenv("CSRF_RR")
# var_token_xt_rr   = os.getenv("TOKEN_XT_RR")

# # ==========================
# # Versão "ADM"
# # Se não existir no .env BISCOITOS_RR_ADM / CSRF_RR_ADM / TOKEN_XT_RR_ADM,
# # ele reaproveita os mesmos valores da sessão normal
# # ==========================

# var_biscoistos_rr_adm = os.getenv("BISCOITOS_RR_ADM", var_biscoistos_rr)
# var_csrf_rr_adm       = os.getenv("CSRF_RR_ADM", var_csrf_rr)
# var_token_xt_rr_adm   = os.getenv("TOKEN_XT_RR_ADM", var_token_xt_rr)

# _________________________________________________________________________________________________________________________________________________


# Transfoma variável string em lista
excluded_ids = loads(excluded_ids)



# _________________________________________________________________________________________________________________________________________________



nome_usuario = os.getlogin()



# _________________________________________________________________________________________________________________________________________________



# Transforma nomes para e-mail e variável de conexão com o banco
nome = ''
if nome_usuario == 'marcio.souza':
    nome = 'Marcio Souza'
    var_conn_str = var_conn_str_m

elif nome_usuario == 'guilherme.mastelini':
    nome = 'Guilherme Mastelini'
    var_conn_str = var_conn_str_g



# _________________________________________________________________________________________________________________________________________________


def fn_strip_accents(valor):
    """
    Remove acentos (Unicode NFD + retirar marcas de combinação).
    Usar em USER_NAME da VW_TAREFAS e/ou em NOME do cadastro antes de merge.
    """
    if valor is None or isna(valor):
        return valor
    s = str(valor).strip()
    if not s:
        return valor
    return "".join(
        ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn"
    )


def fn_engine_sql(var_conn_str=var_conn_str):
    """
    Cria uma conexão com o banco de dados SQL usando a string de conexão fornecida.

    Esta função utiliza a biblioteca SQLAlchemy para criar um engine de conexão
    com um banco de dados SQL Server através do driver ODBC, usando a string
    de conexão especificada.

    Parameters:
    -----------
    var_conn_str : str, optional
        A string de conexão ODBC para o banco de dados. Se não for fornecida, 
        usa-se a variável global `var_conn_str`.

    Returns:
    --------
    Engine
        Um objeto de engine do SQLAlchemy para a conexão com o banco de dados.
    """
    # Cria e retorna o engine de conexão com o banco de dados
    # type: ignore
    return create_engine(f"mssql+pyodbc:///?odbc_connect={var_conn_str}")


engine = fn_engine_sql()



# _________________________________________________________________________________________________________________________________________________



def fn_fHorariostr_datetime(df, coluna):
    """
    Converte uma coluna de um DataFrame para o tipo datetime, removendo a informação de fuso horário.

    Esta função transforma os valores de uma coluna específica de um DataFrame para o tipo datetime,
    forçando a conversão e removendo a informação de fuso horário (timezone) caso esteja presente.

    Parameters:
    -----------
    df : DataFrame
        O DataFrame que contém os dados a serem manipulados.
    coluna : str
        O nome da coluna que será convertida para o tipo datetime.

    Returns:
    --------
    DataFrame
        O DataFrame original com a coluna especificada convertida para datetime sem fuso horário.
    """
    # Garante que 'df' seja tratado como um DataFrame, caso seja passado algum outro tipo de estrutura
    df = DataFrame(df)

    # Converte a coluna para o tipo datetime, ignorando erros que possam surgir na conversão
    df[coluna] = to_datetime(df[coluna], errors='coerce')

    # Remove informações de fuso horário, se houver
    df[coluna] = df[coluna].dt.tz_localize(None)

    # Retorna o DataFrame com a coluna modificada
    return df



# _________________________________________________________________________________________________________________________________________________



def fn_delete_tabela(engine=engine, table_name='[SCHEMA].[NOME_DA_TABELA]'):
    """
    Deleta todos os dados de uma tabela específica no banco de dados.

    Esta função se conecta ao banco de dados e executa um comando DELETE para remover
    todos os registros da tabela especificada. Se ocorrer um erro durante o processo,
    uma mensagem de erro é exibida e a transação é revertida.

    Parameters:
    -----------
    table_name : str
        O nome da tabela da qual os dados serão deletados.

    Returns:
    --------
    None
        A função não retorna nenhum valor, mas imprime mensagens de status na execução.
    """
    # Conecta ao banco de dados usando a string de conexão definida
    conn = engine.raw_connection()  # type: ignore
    cursor = conn.cursor()  # type: ignore

    # Comando SQL para deletar todos os dados da tabela especificada
    delete_query = f"DELETE FROM {table_name}"

    try:
        # Executa o comando de delete
        cursor.execute(delete_query)
        conn.commit()  # Confirma as mudanças no banco de dados
        print(
            f"Todos os dados da tabela {table_name} foram deletados com sucesso.")
    except Exception as e:
        # Imprime uma mensagem de erro e reverte as mudanças em caso de falha
        print(f"Ocorreu um erro ao deletar os dados: {e}")
        conn.rollback()  # Reverte as alterações feitas
    finally:
        # Fecha o cursor e a conexão independentemente do resultado da operação
        cursor.close()
        conn.close()  # type: ignore

    # Imprime uma mensagem de conclusão
    return print('FINISH\n')



# _________________________________________________________________________________________________________________________________________________



def fn_apontamentos_ponto(matriculas, data_inicial, data_final):
    """
    Realiza a requisição de apontamentos de ponto de funcionários para um determinado período.

    Esta função faz login em um sistema usando uma API e, em seguida, busca os apontamentos
    de ponto de funcionários (com base nas matrículas fornecidas) para o período especificado.
    Os resultados são retornados em um DataFrame.

    Parameters:
    -----------
    matriculas : list
        Lista de matrículas dos funcionários cujos apontamentos serão buscados.
    data_inicial : str
        Data inicial do período de busca no formato 'AAAA-MM-DD'.
    data_final : str
        Data final do período de busca no formato 'AAAA-MM-DD'.

    Returns:
    --------
    DataFrame
        Um DataFrame contendo os apontamentos de ponto dos funcionários no período especificado.
    """
    # URL de login (substituir pela URL correta)
    # Exemplo: url_login = "https://api.example.com/login"

    # Payload de login: prepara os dados necessários para realizar o login
    # 'chave_playload' precisa estar definida anteriormente
    payload_login = dumps(chave_playload)
    # Remove barras invertidas e ajusta a string
    payload_login = payload_login.replace('\\', '')[1:-1]

    # Headers de login: especifica o tipo de conteúdo para a requisição
    headers_login = {
        'Content-Type': 'application/json'
    }

    # Fazendo a requisição de login para obter o token de acesso
    response_login = request(
        "POST", url_login, headers=headers_login, data=payload_login)

    # Obtendo o token da resposta (ajustar conforme a estrutura da resposta do login)
    token = list(response_login.text.split(','))[
        1].replace('"', '').replace('item2:', '')

    # Payload para buscar apontamentos: define os parâmetros para buscar os dados de ponto
    payload_apontamentos = dumps({
        "Filiais": "",
        "Matriculas": matriculas,
        "Eventos": "",
        "DataInicial": data_inicial,
        "DataFinal": data_final,
        "Resumo": False
    })

    # Headers para buscar apontamentos: inclui o token de autenticação
    headers_apontamentos = {
        'Content-Type': 'application/json',
        'Authorization': f"Bearer {token}"
    }

    # Fazendo a requisição de apontamentos
    response_apontamentos = request(
        "POST", url_apontamentos, headers=headers_apontamentos, data=payload_apontamentos)

    # Convertendo a string JSON para um objeto StringIO
    df = read_json(StringIO(response_apontamentos.text), encoding='utf-8')

    # Normalizando a coluna 'item2' para extrair os dados de forma tabular
    df = json_normalize(df['item2'])

    # Retornando o DataFrame com os apontamentos de ponto
    return df



# _________________________________________________________________________________________________________________________________________________



def fn_paginado(api):
    """
    Realiza uma requisição para uma API e retorna os dados em formato de DataFrame.

    Esta função constrói a URL para a API com base no endpoint fornecido e
    executa uma requisição GET paginada. Os dados retornados pela API são convertidos
    para um DataFrame.

    Parameters:
    -----------
    api : str
        O endpoint da API que será utilizado para a requisição.

    Returns:
    --------
    DataFrame
        Um DataFrame contendo os dados retornados pela API.
    """
    # Lista para armazenar todos os DataFrames de cada página
    all_data = []
    page = 1  # Inicializa a página

    while True:
        # Constrói a URL com o número da página
        url = f"https://runrun.it/api/v1.0/{api}?page={page}"

        # Envia a requisição para o endpoint da API e converte a resposta para JSON
        response = get(url, headers=loads(headers)).json()

        # Verifica se a resposta está vazia ou se não há mais páginas
        if not response:
            break  # Sai do loop se não houver mais dados

        # Normaliza os dados JSON em um DataFrame e adiciona à lista
        df = json_normalize(response)
        all_data.append(df)

        # Incrementa o número da página para buscar a próxima
        page += 1

    # Concatena todos os DataFrames em um único DataFrame
    if all_data:
        final_df = concat(all_data, ignore_index=True)
    else:
        final_df = DataFrame()  # Retorna um DataFrame vazio se não houver dados

    return final_df



# _________________________________________________________________________________________________________________________________________________



def fn_data_de_carga(df):
    """
    Adiciona a data e hora atual ao DataFrame como uma nova coluna.

    Esta função insere a data e hora de carregamento nos registros de um DataFrame.
    A nova coluna chamada 'DATA_CARREGAMENTO' é adicionada com o timestamp atual.

    Parameters:
    -----------
    df : DataFrame
        O DataFrame ao qual a coluna de data e hora será adicionada.

    Returns:
    --------
    DataFrame
        O DataFrame original com a nova coluna 'DATA_CARREGAMENTO' contendo a data e hora do carregamento.
    """
    # Obtém a data e hora atual
    time = datetime.now()

    # Adiciona a nova coluna 'DATA_CARREGAMENTO' com o timestamp atual
    df['DATA_CARREGAMENTO'] = time

    # Retorna o DataFrame com a nova coluna adicionada
    return df



# _________________________________________________________________________________________________________________________________________________



def fn_caixa_alta(df, colunas):
    """
    Converte os valores de colunas específicas de um DataFrame para letras maiúsculas.

    Esta função aplica a transformação de caixa alta (uppercase) aos valores
    das colunas especificadas em um DataFrame. A transformação é realizada
    utilizando a função `apply` em cada coluna listada.

    Parameters:
    -----------
    df : DataFrame
        O DataFrame cujas colunas terão seus valores convertidos para caixa alta.
    colunas : list
        Lista de nomes das colunas que serão convertidas.

    Returns:
    --------
    DataFrame
        O DataFrame original com as colunas especificadas convertidas para caixa alta.
    """
    # Aplica a transformação de caixa alta nas colunas especificadas
    df[colunas] = df[colunas].apply(lambda col: col.str.upper())

    # Retorna o DataFrame com as colunas modificadas
    return df



# _________________________________________________________________________________________________________________________________________________



def fn_caixa_alta_df(df):
    """
    Converte todos os valores de colunas do tipo objeto (strings) de um DataFrame para letras maiúsculas.

    Esta função percorre todas as colunas de um DataFrame e aplica a transformação
    de caixa alta (uppercase) aos valores apenas nas colunas que possuem tipo de dado 'object'.

    Parameters:
    -----------
    df : DataFrame
        O DataFrame cujas colunas de tipo string terão seus valores convertidos para caixa alta.

    Returns:
    --------
    DataFrame
        O DataFrame original com todas as colunas de strings convertidas para caixa alta.
    """
    # Itera sobre cada coluna do DataFrame
    for col in df.columns:
        # Verifica se o tipo de dado da coluna é 'object' (strings)
        if df[col].dtype == 'object':
            # Aplica a transformação de caixa alta nos valores da coluna
            df[col] = df[col].str.upper()

    # Retorna o DataFrame com as colunas modificadas
    return df



# _________________________________________________________________________________________________________________________________________________



def fn_datetime_max(df):
    """
    Define a hora máxima (23:58:00) para todos os registros em uma coluna de DataFrame.

    Esta função altera os valores da coluna 'MUDANÇA' de um DataFrame, definindo a
    hora, minuto, segundo e microsegundo para 23, 58, 0 e 0, respectivamente, para
    todos os registros de data e hora.

    Parameters:
    -----------
    df : DataFrame
        O DataFrame cuja coluna 'MUDANÇA' terá os tempos alterados.

    Returns:
    --------
    DataFrame
        O DataFrame original com a coluna 'MUDANÇA' modificada para ter a hora máxima definida.
    """

    def set_max_time(dt):
        """
        Altera o objeto datetime para ter hora, minuto e segundo máximos.

        Parameters:
        -----------
        dt : datetime
            O objeto datetime que será modificado.

        Returns:
        --------
        datetime
            O objeto datetime alterado com hora definida como 23, minuto como 58 e segundo como 0.
        """
        return dt.replace(hour=23, minute=58, second=0, microsecond=0)

    # Aplica a função set_max_time a cada registro da coluna 'MUDANÇA'
    df['MUDANÇA'] = df['MUDANÇA'].apply(set_max_time)

    # Retorna o DataFrame com a coluna modificada
    return df



# _________________________________________________________________________________________________________________________________________________



def fn_data_final():
    """
    Retorna a data do dia anterior formatada como uma string.

    Esta função calcula a data do dia anterior à data atual e a formata
    como uma string no formato 'YYYY-MM-DD 00:00:00'.

    Returns:
    --------
    str
        A data do dia anterior como uma string no formato 'YYYY-MM-DD 00:00:00'.
    """
    # Calcula a data do dia anterior e formata como string
    return (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d 00:00:00")


# _________________________________________________________________________________________________________________________________________________


def fn_data_atual():
    """
    Retorna a data atual formatada como uma string.

    Esta função obtém a data atual e a formata
    como uma string no formato 'YYYY-MM-DD 00:00:00'.

    Returns:
    --------
    str
        A data atual como uma string no formato 'YYYY-MM-DD 00:00:00'.
    """
    # Obtém a data atual e formata como string
    return datetime.now().strftime("%Y-%m-%d 00:00:00")

# _________________________________________________________________________________________________________________________________________________



def fn_engine_sql_db_certa_gestao(var_conn_str_gestao=var_conn_str_gestao):
    """
    Cria uma conexão com o banco de dados Certa Gestão usando a string de conexão fornecida.

    Esta função utiliza a biblioteca SQLAlchemy para criar um engine de conexão
    com um banco de dados SQL Server através do driver ODBC, usando a string
    de conexão específica para o banco de dados Certa Gestão.

    Parameters:
    -----------
    var_conn_str_gestao : str, optional
        A string de conexão ODBC para o banco de dados Certa Gestão. Se não for fornecida, 
        usa-se a variável global `var_conn_str_gestao`.

    Returns:
    --------
    Engine
        Um objeto de engine do SQLAlchemy para a conexão com o banco de dados Certa Gestão.
    """
    # Cria e retorna o engine de conexão com o banco de dados Certa Gestão
    # type: ignore
    return create_engine(f"mssql+pyodbc:///?odbc_connect={var_conn_str_gestao}")



# _________________________________________________________________________________________________________________________________________________



# Função auxiliar
def criar_dataframe(funcao, nomes, data_inicio, data_fim):
    """
    Cria um DataFrame expandido com base nos nomes e no intervalo de datas fornecido.

    Esta função gera um DataFrame contendo linhas para cada combinação de nomes e datas,
    inicializando colunas adicionais para soma de tempo e flags.

    Args:
        funcao (str): Tipo de função (COORDENADOR, GERENTE, DIRETOR).
        nomes (list): Lista de nomes de coordenadores, gerentes ou diretores.
        data_inicio (str): Data de início no formato 'YYYY-MM-DD'.
        data_fim (str): Data de fim no formato 'YYYY-MM-DD'.

    Returns:
        DataFrame
            Um DataFrame expandido contendo as colunas especificadas.
    """
    # Criação da lista de datas
    datas = date_range(start=data_inicio, end=data_fim)

    # Expansão do DataFrame
    expanded_rows = []
    for nome in nomes:
        for date in datas:
            expanded_rows.append({
                f'NOME_{funcao}': nome,
                'DATE': date,
                'SOMA_TIME': None,
                'FLAG_DIA_UTIL': 0,
                'FLAG_DIA_JUSTIFICADO': 0
            })

    # Criação do DataFrame expandido
    return DataFrame(expanded_rows)


def fn_carga_range_datas(funcao, nomes, data_inicio, data_fim, tabela_destino, deletar_tabela=False):
    """
    Cria e insere os dados na tabela especificada.

    Esta função cria um DataFrame expandido usando os nomes e o intervalo de datas fornecido,
    conecta ao banco de dados e insere os dados na tabela de destino. Se solicitado, pode 
    apagar os dados existentes na tabela antes da inserção.

    Args:
        funcao (str): Tipo de função (COORDENADOR, GERENTE, DIRETOR).
        nomes (list): Lista de nomes de coordenadores, gerentes ou diretores.
        data_inicio (str): Data de início no formato 'YYYY-MM-DD'.
        data_fim (str): Data de fim no formato 'YYYY-MM-DD'.
        tabela_destino (str): Nome da tabela de destino.
        deletar_tabela (bool): Se True, apaga os dados da tabela antes de inserir novos dados.
    """
    # Criar DataFrame expandido
    df = criar_dataframe(funcao, nomes, data_inicio, data_fim)

    # Conectar ao banco de dados
    engine = create_engine(
        f"mssql+pyodbc:///?odbc_connect={var_conn_str}")  # type: ignore

    # Adicionar dados de carga
    df = fn_data_de_carga(df)

    # Verifica se deve deletar os dados existentes na tabela
    if deletar_tabela:
        fn_delete_tabela(tabela_destino)

    # Inserir dados na tabela especificada
    df.to_sql(name=tabela_destino, con=engine,
              schema='api', if_exists='append', index=False)

    print('FINISH\n')



# _________________________________________________________________________________________________________________________________________________



def fn_debug_colunas(df, table):
    """
    Insere colunas individuais de um DataFrame em uma tabela do banco de dados para fins de depuração.

    Esta função itera sobre as colunas de um DataFrame, tentando inserir cada coluna 
    individualmente na tabela especificada. Se a inserção falhar, exibe o conteúdo da coluna.

    Args:
        df (DataFrame): O DataFrame contendo as colunas a serem inseridas.
        table (str): O nome da tabela de destino no banco de dados.

    Returns:
        None
    """

    # Itera sobre as colunas do DataFrame
    for i in range(len(df.columns)):
        # Seleciona a coluna atual
        df1 = df.iloc[:, i:i+1]
        try:
            # Deletar a tabela antes da inserção
            fn_delete_tabela(table)
            # Inserir a coluna na tabela
            df1.to_sql(name=table, con=engine, schema='api',
                       if_exists='append', index=False)
        except Exception as e:
            # Se ocorrer um erro, imprime o conteúdo da coluna
            print(f"Erro ao inserir a coluna {df.columns[i]}: {e}")
            print(df.iloc[:, i:i+1])



# _________________________________________________________________________________________________________________________________________________



def fn_leitura_rr(aba_especifica):
    """
    Lê uma aba específica de um arquivo Excel e retorna um DataFrame.

    Esta função carrega os dados de uma aba específica do arquivo Excel 'USUARIOS_RR.xlsx',
    localizado no OneDrive do usuário. O caminho do arquivo é formatado com o nome do usuário
    para garantir a correta localização do arquivo.

    Args:
        aba_especifica (str): O nome da aba a ser lida do arquivo Excel.

    Returns:
        DataFrame
            Um DataFrame contendo os dados da aba especificada.
    """
    # Lê o arquivo Excel e armazena os dados em um DataFrame
    df = read_excel(
        fr"C:\Users\{nome_usuario}\OneDrive - Certacon\PRODUTOS E BI\BI\ETL\Docs\USUARIOS_RR.xlsx"
        .format(nome_usuario=nome_usuario),
        sheet_name=aba_especifica
    )

    return df



# _________________________________________________________________________________________________________________________________________________



def fn_atualiza_rr(df, tipo, nome_antigo, nome_novo, data):
    """
    Atualiza os registros de um DataFrame com novas informações, incluindo
    a alteração de um nome e a adição de novas entradas.

    A função busca registros no DataFrame onde o campo especificado 
    (tipo) corresponde ao nome antigo e atualiza esses registros com
    a data anterior e outras informações. Em seguida, cria novos registros 
    com o nome novo e a data atual.

    Args:
        df (DataFrame): O DataFrame que contém os registros a serem atualizados.
        tipo (str): O nome da coluna que contém os nomes a serem alterados.
        nome_antigo (str): O nome atual que será substituído.
        nome_novo (str): O novo nome que substituirá o nome antigo.
        data (str): A data no formato 'YYYY-MM-DD' a ser usada para atualização.

    Returns:
        DataFrame
            Um DataFrame atualizado com os novos registros e alterações.
    """
    # Converte a string de data em um objeto datetime
    data_obj = datetime.strptime(data, "%Y-%m-%d")

    # Calcula a data anterior
    data_anterior = data_obj - timedelta(days=1)
    data_anterior_str = data_anterior.strftime("%Y-%m-%d")

    # Filtra o DataFrame para obter registros com o nome antigo
    df_novo = df.loc[df[tipo] == nome_antigo]

    # Atualiza a coluna 'MUDANÇA' com a data anterior
    df.loc[df[tipo] == nome_antigo, 'MUDANÇA'] = data_anterior_str

    # Define a data de criação e a data de mudança para novos registros
    df_novo['DT_CRIACAO'] = data
    df_novo['MUDANÇA'] = '2028-01-01'  # Data fixa para mudança

    # Obtém o próximo ID_UP
    x = df['ID_UP'].max()

    # Atualiza o ID_UP dos novos registros
    for i in range(len(df_novo)):
        x += 1
        df_novo['ID_UP'].iloc[i] = x

    # Atualiza a coluna especificada com o novo nome
    df_novo[tipo] = nome_novo

    # Concatena os DataFrames original e novo
    df = concat([df, df_novo], ignore_index=True)

    return df



# _________________________________________________________________________________________________________________________________________________



def fn_atualiza_excel_rr(df):
    """
    Atualiza um arquivo Excel com os dados de um DataFrame.

    Esta função salva o DataFrame fornecido em um arquivo Excel na
    localização especificada. O arquivo é sobrescrito se já existir.

    Args:
        df (DataFrame): O DataFrame cujos dados serão salvos no arquivo Excel.

    Returns:
        None
    """
    # Salva o DataFrame em um arquivo Excel, sobrescrevendo o existente
    df.to_excel(
        fr"C:\Users\{nome_usuario}\OneDrive - Certacon\PRODUTOS E BI\BI\ETL\Docs\USUARIOS_RR.xlsx",
        index=False  # Não inclui os índices do DataFrame no arquivo
    )

    return



# _________________________________________________________________________________________________________________________________________________



# Query para pegar a rr parcial
var_query_rr = """ 

SELECT [ID_UP]
      ,[NOME]
      ,[ID_RR]
      ,[DT_CRIACAO]
      ,[MUDANÇA]
      ,[CARGO]
      
  FROM [ANALISE_BI_PRODUTOS].[api].[USUARIOS_RR]
  """



# _________________________________________________________________________________________________________________________________________________



# Query para pegar a rr completa
var_query_rr_full = """ 

SELECT *
  FROM [ANALISE_BI_PRODUTOS].[api].[USUARIOS_RR]
  
              """



# _________________________________________________________________________________________________________________________________________________



def fn_corte_nomes_rr(df, data):
    """
    Filtra um DataFrame com base em um intervalo de datas.

    Esta função retorna um DataFrame que contém apenas as linhas
    onde a data especificada está entre as colunas 'DT_CRIACAO' e
    'MUDANÇA'.

    Args:
        df (DataFrame): O DataFrame a ser filtrado.
        data (str): O nome da coluna que contém as datas a serem filtradas.

    Returns:
        DataFrame: Um DataFrame filtrado contendo apenas as linhas que 
        atendem ao critério de data.
    """
    # Filtra o DataFrame com base nas condições de data
    df = df.loc[(df[data] >= df['DT_CRIACAO']) & (df[data] <= df['MUDANÇA'])]

    return df



# _________________________________________________________________________________________________________________________________________________



def fn_deleta_dados_15_dias():
    """
    Executa uma stored procedure para deletar registros antigos de uma tabela.

    Esta função estabelece uma conexão com o banco de dados, executa uma 
    stored procedure para deletar registros que atendem a um critério de 
    idade (neste caso, registros com mais de 15 dias), e trata exceções 
    que possam ocorrer durante o processo.

    Returns:
        None
    """
    conn = connect(var_conn_str)  # type: ignore
    cursor = conn.cursor()  # type: ignore

    # Query para executar a stored procedure
    query = """
    DECLARE @RC int
    -- TODO: Set parameter values here.
    EXECUTE @RC = [dbo].[DeletarRegistrosAntigos] 
    """

    try:
        # Execução da query
        cursor.execute(query)
        conn.commit()  # type: ignore
        print("PROCEDURE EXECUTADA COM SUCESSO")
    except Exception as e:
        print(f"ERRO AO EXECUTAR PROCEDURE: {e}")
        conn.rollback()  # type: ignore
    finally:
        # Fechamento do cursor e da conexão
        cursor.close()
        conn.close()  # type: ignore

    print('FINISH\n')



# _________________________________________________________________________________________________________________________________________________



def fn_executa_procedures(lista_procedures, engine=engine):
    """
    Executa uma lista de stored procedures no banco de dados SQL Server.

    Esta função estabelece uma conexão com o banco de dados, itera sobre 
    uma lista de nomes de stored procedures e as executa uma a uma, 
    tratando exceções que possam ocorrer durante o processo.

    Args:
        lista_procedures (list): Lista de strings contendo os nomes das 
                                  stored procedures a serem executadas.

    Returns:
        None
    """
    # Conexão com o banco de dados SQL Server
    conn = engine.raw_connection()  # type: ignore
    cursor = conn.cursor()  # type: ignore

    for procedure in lista_procedures:
        # Query para executar a stored procedure
        query = f"""
        DECLARE @RC int
        EXECUTE @RC = {procedure}
        """

        try:
            # Execução da query
            cursor.execute(query)
            conn.commit()  # type: ignore
            print(f"PROCEDURE {procedure} EXECUTADA COM SUCESSO")
        except Exception as e:
            print(f"ERRO AO EXECUTAR PROCEDURE {procedure}: {e}")
            conn.rollback()  # type: ignore
        finally:
            print('FINISH\n')

    # Fechamento do cursor e da conexão
    cursor.close()
    conn.close()  # type: ignore



# _________________________________________________________________________________________________________________________________________________



def fn_strip(df):
    """
    Remove espaços em branco do início e do fim das strings em um DataFrame.

    Esta função percorre todas as colunas de um DataFrame que contêm 
    dados do tipo objeto ou string, removendo espaços em branco desnecessários 
    no início e no final de cada string. Além disso, substitui múltiplos 
    espaços por um único espaço dentro das strings.

    Args:
        df (DataFrame): O DataFrame pandas a ser processado.

    Returns:
        DataFrame: O DataFrame atualizado com espaços removidos.
    """
    # Itera sobre as colunas que são do tipo objeto ou string
    for col in df.select_dtypes(include=['object', 'string']):
        # Remove espaços em branco do início e do fim
        df[col] = df[col].apply(
            lambda x: x.strip() if isinstance(x, str) else x)
        # Substitui múltiplos espaços por um único espaço
        df[col] = df[col].apply(lambda x: x.replace(
            '  ', ' ') if isinstance(x, str) else x)
    return df



# _________________________________________________________________________________________________________________________________________________



def fn_padronizar_cnpj(df, coluna):
    """
    Padroniza os CNPJs de uma coluna de um DataFrame do pandas.

    Args:
        df (pd.DataFrame): DataFrame contendo os CNPJs.
        coluna (str): Nome da coluna com os CNPJs.

    Returns:
        pd.DataFrame: DataFrame com a coluna de CNPJs padronizada.
    """

    def formatar_cnpj(cnpj):
        # Remove todos os caracteres que não são dígitos
        cnpj = sub(r'\D', '', str(cnpj))
        # Completa com zeros à esquerda se tiver menos de 14 dígitos
        cnpj = cnpj.zfill(14)
        # Formata o CNPJ no padrão 00.000.000/0000-00
        return f"{cnpj[:2]}.{cnpj[2:5]}.{cnpj[5:8]}/{cnpj[8:12]}-{cnpj[12:]}"

    # Aplica a função de formatação na coluna especificada
    df[coluna] = df[coluna].apply(formatar_cnpj)
    return df



# _________________________________________________________________________________________________________________________________________________



# Query para checar a carga dos dados
var_query_check_carregamento = """

SELECT [DATA_CARREGAMENTO]
      ,[TABELA]
  FROM [ANALISE_BI_PRODUTOS].[dbo].[CARGA_ETL]

        """



# _________________________________________________________________________________________________________________________________________________



# Query para pegar apenas o gegistro mais recente da tabela justificativas
var_df_jus = """

SELECT  
CAST([ID_UP] AS INT) AS ID_UP, 
DATA_JUSTIFICATIVA,
TIPO_JUSTIFICATIVA
FROM [ANALISE_BI_PRODUTOS].[dbo].[VW_DIAS_JUSTIFICADOS]
WHERE   DATA_CARREGAMENTO = (SELECT MAX(DATA_CARREGAMENTO) 
FROM [ANALISE_BI_PRODUTOS].[dbo].[VW_DIAS_JUSTIFICADOS]) AND TIPO_JUSTIFICATIVA = 'Justificativa' AND ID_UP IS NOT NULL

    """



# _________________________________________________________________________________________________________________________________________________



def fn_macchips(metodo, data_ini, data_final):
    """
    Realiza uma requisição à API para obter dados de apontamentos entre duas datas específicas.

    Esta função realiza o login na API e busca os dados de apontamentos para um cliente específico
    e atividade especificada entre as datas de início e fim fornecidas.

    Args:
        metodo (str): O método ou tipo de atividade para busca.
        data_ini (str): A data de início da busca no formato 'YYYY-MM-DD'.
        data_final (str): A data de fim da busca no formato 'YYYY-MM-DD'.

    Returns:
        DataFrame: Um DataFrame pandas contendo os dados de apontamentos obtidos da API.
    """
    # Headers de login
    headers_login = {
        'Content-Type': 'application/json'
    }

    # Payload de login
    payload_login = dumps(chave_playload)
    payload_login = payload_login.replace('\\', '')[1:-1]

    # Fazendo a requisição de login
    response_login = request(
        "POST", url_login, headers=headers_login, data=payload_login)  # type: ignore

    # Obtendo o token
    token = list(response_login.text.split(','))[
        2].replace('"', '').replace('item3:', '')

    # Payload para buscar apontamentos
    payload_apontamentos = dumps({
        "cliente": token,
        "atividade": metodo,
        "datafim": data_final,
        "dataini": data_ini
    })

    # Headers para buscar apontamentos
    headers = {
        'Content-Type': 'application/json'
    }

    # Fazendo a requisição de apontamentos
    response_apontamentos = post(
        url_afastamentos, headers=headers, data=payload_apontamentos)  # type: ignore

    # Convertendo a resposta para DataFrame
    df = read_json(StringIO(response_apontamentos.text), encoding='utf-8')

    return df



# _________________________________________________________________________________________________________________________________________________



def fn_encontrar_correcao(texto, df_correcao, coluna_texto='textos_distintos', coluna_correcao='correcoes', limite_correspondencia=80):
    """
    Encontra a correção mais próxima para um texto fornecido com base em um DataFrame de correções.

    Esta função utiliza a correspondência de texto para identificar a correção mais adequada
    para um texto específico, comparando-o com uma lista de textos distintos em um DataFrame.

    Args:
        texto (str): O texto original que precisa de correção.
        df_correcao (DataFrame): DataFrame contendo textos distintos e suas correções.
        coluna_texto (str, opcional): Nome da coluna no DataFrame que contém os textos distintos. Padrão é 'textos_distintos'.
        coluna_correcao (str, opcional): Nome da coluna no DataFrame que contém as correções. Padrão é 'correcoes'.
        limite_correspondencia (int, opcional): A pontuação mínima para considerar uma correspondência válida. Padrão é 80.

    Returns:
        str or None: A correção encontrada para o texto, ou None se não houver correspondência.
    """
    resultado = process.extractOne(
        texto, df_correcao[coluna_texto], score_cutoff=limite_correspondencia)

    if resultado:
        melhor_correspondencia = resultado[0]
        correcao = df_correcao.loc[df_correcao[coluna_texto]
                                   == melhor_correspondencia, coluna_correcao].values[0]
        # Imprimir o texto original e a correção encontrada
        # print(f"Texto Original: '{texto}' -> Correção: '{correcao}'")
        return correcao

    return None  # Retorna None se não houver correspondência



# _________________________________________________________________________________________________________________________________________________



def fn_enviar_email(destinatario, assunto, corpo_email, caminho_anexo=None, caminho_imagem_assinatura=None, cc=None, bcc=None):
    """
    Envia um e-mail através do Outlook com a opção de anexar arquivos e incluir uma assinatura.

    Args:
        destinatario (str): O endereço de e-mail do destinatário.
        assunto (str): O assunto do e-mail.
        corpo_email (str): O corpo do e-mail em formato HTML.
        caminho_anexo (str, opcional): O caminho do arquivo a ser anexado. Padrão é None.
        caminho_imagem_assinatura (str, opcional): O caminho da imagem da assinatura. Padrão é None.
        cc (list, opcional): Lista de endereços de e-mail para incluir em cópia (CC). Padrão é None.
        bcc (list, opcional): Lista de endereços de e-mail para incluir em cópia oculta (BCC). Padrão é None.
    """
    # Verificar se o anexo existe
    if caminho_anexo and not os.path.exists(caminho_anexo):
        print(f"Arquivo anexo não encontrado: {caminho_anexo}")
        return

    # Verificar se a imagem de assinatura existe
    if caminho_imagem_assinatura and not os.path.exists(caminho_imagem_assinatura):
        print(
            f"Imagem de assinatura não encontrada: {caminho_imagem_assinatura}")
        return

    # Iniciar o Outlook
    outlook = win32.Dispatch('outlook.application')

    # Criar um novo e-mail
    email = outlook.CreateItem(0)

    # Configurar os campos do e-mail
    email.To = destinatario
    email.Subject = assunto

    # Adicionar CC se fornecido
    if cc:
        email.CC = ', '.join(cc)

    # Adicionar BCC se fornecido
    if bcc:
        email.BCC = ', '.join(bcc)

    # Montar o corpo do e-mail com HTML, incluindo a imagem da assinatura
    corpo_email_html = f"""
    <html>
    <body>
        <p>{corpo_email}</p>
        <p>Atenciosamente,<br>
        {nome}<br>
        <br></p>
        <img src="cid:assinatura">
    </body>
    </html>
    """
    email.HTMLBody = corpo_email_html

    # Adicionar a imagem da assinatura
    if caminho_imagem_assinatura:
        # Anexar a imagem da assinatura e definir o Content-ID para 'assinatura'
        anexo_imagem = email.Attachments.Add(caminho_imagem_assinatura)
        anexo_imagem.PropertyAccessor.SetProperty(
            "http://schemas.microsoft.com/mapi/proptag/0x3712001F", "assinatura")

    # Anexar o arquivo se fornecido
    if caminho_anexo:
        email.Attachments.Add(caminho_anexo)

    # Enviar o e-mail
    try:
        email.Send()
        print("E-mail enviado com sucesso!")
    except Exception as e:
        print(f"Erro ao enviar e-mail: {e}")



# _________________________________________________________________________________________________________________________________________________



# Definição das extensões de arquivos Excel permitidas
EXTENSOES_EXCEL = ['.xls', '.xlsx']


def fn_baixar_anexos_outlook(download_folder, date_since=None):
    """
    Baixa anexos Excel dos e-mails na pasta 'Runrun.it\relatorios' do Outlook.

    Args:
        download_folder (str): Pasta onde os anexos serão salvos.
        date_since (datetime, opcional): Apenas e-mails recebidos após esta data serão processados.

    Returns:
        list: Lista de caminhos completos dos arquivos Excel baixados.
    """
    anexos_baixados = []

    # Inicializa a biblioteca COM
    pythoncom.CoInitialize()  # pylint: disable=no-member

    try:
        # Cria a pasta de download se não existir
        if not os.path.isdir(download_folder):
            os.makedirs(download_folder)

        # Inicializa o Outlook
        outlook = win32.Dispatch("Outlook.Application").GetNamespace("MAPI")

        # Acessa a Caixa de Entrada
        inbox = outlook.GetDefaultFolder(6)  # 6 corresponde à Caixa de Entrada

        # Navega para a pasta 'Runrun.it'
        runrun_it_folder = inbox.Folders['Runrun.it']

        # Navega para a subpasta 'relatorios'
        relatorios_folder = runrun_it_folder.Folders['relatorios']

        # Obtém os e-mails da subpasta
        messages = relatorios_folder.Items

        # Aplica filtros
        messages = messages.Restrict("[Unread] = true")
        if date_since:
            date_str = date_since.strftime('%m/%d/%Y %I:%M %p')
            messages = messages.Restrict(f"[ReceivedTime] >= '{date_str}'")

        total_emails = len(messages)
        print(f"Total de e-mails a processar: {total_emails}")

        # Itera de trás para frente para evitar problemas ao modificar a coleção
        for i in range(total_emails, 0, -1):
            try:
                message = messages.Item(i)
                attachments = message.Attachments
                attachment_count = attachments.Count

                if attachment_count > 0:
                    for j in range(1, attachment_count + 1):
                        attachment = attachments.Item(j)
                        filename = attachment.FileName
                        _, extensao = os.path.splitext(filename)

                        if extensao.lower() not in EXTENSOES_EXCEL:
                            continue

                        filepath = os.path.join(download_folder, filename)

                        if not os.path.exists(filepath):
                            attachment.SaveAsFile(filepath)
                            anexos_baixados.append(filepath)
                            print(f"Anexo salvo: {filepath}")
                # Marca o e-mail como lido
                message.UnRead = False

            except Exception as e:
                print(f"Erro ao processar o e-mail {i}: {e}")

    except Exception as e:
        print(f"Erro geral durante o processo: {e}")

    finally:
        # Desinicializa a biblioteca COM
        pythoncom.CoUninitialize()
    return anexos_baixados



# _________________________________________________________________________________________________________________________________________________



def fn_remover_filtro_aplicado(excel_path):
    """
    Remove a aba 'filtro aplicado' de um arquivo Excel.

    Args:
        excel_path (str): Caminho completo para o arquivo Excel.
    """
    nome_aba = "filtro aplicado"  # Nome da aba a ser removida

    # Inicializa a biblioteca COM
    pythoncom.CoInitialize()  # pylint: disable=no-member

    try:
        # Inicializa o Excel via COM
        excel = win32.Dispatch("Excel.Application")
        excel.Visible = False
        excel.DisplayAlerts = False  # Evita prompts de confirmação

        # Abre o arquivo Excel
        workbook = excel.Workbooks.Open(excel_path)

        # Verifica se a aba existe e remove
        aba_existe = False
        for sheet in workbook.Worksheets:
            if sheet.Name.lower() == nome_aba.lower():
                sheet.Delete()
                aba_existe = True
                print(f"Aba '{nome_aba}' removida de: {excel_path}")
                break

        if not aba_existe:
            print(f"Aba '{nome_aba}' não encontrada em: {excel_path}")

        # Salva e fecha o arquivo
        workbook.Save()
        workbook.Close()

    except Exception as e:
        print(
            f"Erro ao remover a aba '{nome_aba}' do arquivo {excel_path}: {e}")

    finally:
        # Encerra a aplicação Excel
        excel.Quit()
        # Desinicializa a biblioteca COM
        pythoncom.CoUninitialize()  # pylint: disable=no-member



# _________________________________________________________________________________________________________________________________________________



def fn_obter_ultimo_arquivo_modificado(user_folder):
    """
    Obtém o último arquivo modificado em uma pasta.

    Args:
        user_folder (str): Caminho da pasta onde os arquivos estão localizados.

    Returns:
        str: Caminho completo do último arquivo modificado ou None se não houver arquivos.
    """
    # Lista todos os arquivos na pasta com o caminho completo
    arquivos = [
        os.path.join(user_folder, f)
        for f in os.listdir(user_folder)
        if os.path.isfile(os.path.join(user_folder, f))
    ]

    if not arquivos:
        print("Nenhum arquivo encontrado na pasta.")
        return None

    # Pega o arquivo com a última data de modificação
    ultimo_arquivo = max(arquivos, key=os.path.getmtime)
    return ultimo_arquivo



# _________________________________________________________________________________________________________________________________________________



def fn_usuario_atual():
    """
    Obtém o caminho da pasta de consumo de justificativa do usuário atual.

    Returns:
        str: Caminho completo da pasta de consumo de justificativa do usuário.
    """
    user_folder = fr"C:\ConsumoJustificativa"
    return user_folder



# _________________________________________________________________________________________________________________________________________________



def fn_exibir_mensagem(texto):
    """
    Exibe uma mensagem formatada em Markdown.

    Args:
        texto (str): O texto a ser exibido no formato Markdown.
    """
    display(Markdown(texto))  # Exibe o texto formatado em Markdown



# _________________________________________________________________________________________________________________________________________________



def fn_atualizar_mudanca(df):
    """
    Atualiza a coluna 'MUDANÇA' em um DataFrame, ajustando as datas de acordo com a coluna 'DT_CRIACAO'.

    A função atribui a cada linha da coluna 'MUDANÇA' uma data que corresponde à data da próxima linha da 
    coluna 'DT_CRIACAO' menos um dia. Para a última linha de cada grupo de 'ID_RR', se a data em 'MUDANÇA' 
    estiver vazia, é atribuído um valor padrão.

    Args:
        df (pd.DataFrame): DataFrame que deve conter as colunas 'ID_RR', 'DT_CRIACAO' e 'MUDANÇA'.

    Returns:
        pd.DataFrame: DataFrame atualizado com a coluna 'MUDANÇA' ajustada conforme a lógica descrita.
    """
    # Valor padrão de 'MUDANÇA' para a última atualização
    valor_padrao = Timestamp('2025-12-31 23:59:59')

    # Função para ajustar as datas de 'MUDANÇA'
    def ajustar_mudanca(grupo):
        # Ordena o grupo pela coluna 'DT_CRIACAO'
        grupo = grupo.sort_values('DT_CRIACAO').reset_index(drop=True)

        # Para todas as linhas menos a última, atribui a data da próxima linha menos um dia
        for i in range(len(grupo) - 1):
            grupo.at[i, 'MUDANÇA'] = grupo.at[i +
                                              1, 'DT_CRIACAO'] - Timedelta(days=1)

        # Se a última linha de 'MUDANÇA' estiver vazia, ajusta para o valor padrão menos um dia
        if isna(grupo.at[len(grupo) - 1, 'MUDANÇA']):
            grupo.at[len(grupo) - 1, 'MUDANÇA'] = valor_padrao - \
                Timedelta(days=1)

        return grupo

    # Garante que a coluna 'MUDANÇA' seja do tipo datetime inicialmente
    df['MUDANÇA'] = to_datetime(df['MUDANÇA'], errors='coerce')

    # Aplica a função de ajuste a cada grupo de 'ID_RR'
    df = df.groupby('ID_RR', group_keys=False).apply(ajustar_mudanca)

    return df



# _________________________________________________________________________________________________________________________________________________



def fn_inserir_dataframe_no_banco(df, nome_arquivo):
    # Criando a engine do SQLAlchemy
    engine = fn_engine_sql()

    # Criando um objeto BytesIO para armazenar o DataFrame em memória
    buffer = io.BytesIO()
    # Salvando o DataFrame como pickle no objeto BytesIO
    df.to_pickle(buffer)
    # Obtendo os dados binários
    binary_data = buffer.getvalue()

    # Comprimindo os dados binários
    compressed_data = compress(binary_data)

    # Definindo a data e hora da carga
    data_hora_carga = datetime.now()  # Data e hora atuais

    # Conectando ao banco de dados e inserindo os dados
    try:
        with engine.connect() as conn:                       ## alterar para uma tabela de bkp correta
            # Preparando a consulta de inserção
            insert_query = text("""
                INSERT INTO [bkp].BKP_BINARIO (binary_data, data_hora_carga, nome_arquivo)     
                VALUES (:binary_data, :data_hora_carga, :nome_arquivo)
            """)
            
            # Executando a inserção com a tupla de parâmetros
            conn.execute(insert_query, {
                'binary_data': compressed_data,
                'data_hora_carga': data_hora_carga,
                'nome_arquivo': nome_arquivo
            })
            conn.commit()  # Confirma a transação

        # print("Carga realizada com sucesso!")

    except Exception as e:
        print(f"Erro durante a carga: {e}")



# _________________________________________________________________________________________________________________________________________________



def fn_recuperar_dataframe_por_id(id, engine):
    """
    Recupera um DataFrame armazenado em formato binário no banco de dados
    com base no ID fornecido, descompactando-o se necessário.

    Parameters:
    engine: sqlalchemy.engine.Engine
        A engine de conexão com o banco de dados.
    id: int
        O ID do registro a ser recuperado.

    Returns:
    pd.DataFrame
        O DataFrame recuperado.
    """
    # Consulta para obter o DataFrame em binário
    query = text("SELECT * FROM [bkp].BKP_BINARIO WHERE ID = :id")
    query_df = read_sql(query, con=engine, params={'id': id})

    # Verifica se o DataFrame não está vazio
    if query_df.empty:
        raise ValueError(f"Nenhum registro encontrado com ID: {id}")

    # Obtém o dado binário
    binary_data = query_df['binary_data'].iloc[0]

    # Descompactando os dados binários com gzip
    with GzipFile(fileobj=io.BytesIO(binary_data), mode='rb') as f:
        descompactado = f.read()

    # Lendo o DataFrame a partir do dado descompactado
    buffer = io.BytesIO(descompactado)
    df_recovered = read_pickle(buffer)

    return df_recovered

# Exemplo de uso
# engine = create_engine('sua_string_de_conexão_aqui')
# df = recuperar_dataframe_por_id(engine, 12)
# print(df)



# _________________________________________________________________________________________________________________________________________________



def fn_obter_arquivo_timesheet_hoje(user_folder):
    """
    Obtém o arquivo com o nome contendo "timesheet-por-cliente-Y-M-D" onde Y, M e D correspondem à data de hoje.

    Args:
        user_folder (str): Caminho da pasta onde os arquivos estão localizados.

    Returns:
        str: Caminho completo do arquivo se encontrado, ou None se não houver arquivos com a data de hoje.
    """
    # Define o padrão do nome do arquivo com a data de hoje
    data_hoje = datetime.now().strftime("%Y-%m-%d")
    padrao_nome_arquivo = f"timesheet-por-cliente-{data_hoje}"

    # Lista todos os arquivos na pasta com o caminho completo
    arquivos = [
        os.path.join(user_folder, f)
        for f in os.listdir(user_folder)
        if os.path.isfile(os.path.join(user_folder, f)) and padrao_nome_arquivo in f
    ]

    if not arquivos:
        print("Nenhum arquivo com o nome esperado foi encontrado para a data de hoje.")
        return None

    # Retorna o primeiro arquivo encontrado (ou você pode retornar uma lista se houver múltiplos)
    return arquivos[0]



# _________________________________________________________________________________________________________________________________________________



def fn_mover_arquivos_por_criterio(origem):
    """
    Move arquivos da pasta de origem para pastas de destino específicas com base no nome do arquivo ja mapeados.

    Args:
        origem (str): Caminho da pasta onde os arquivos estão localizados.
    """
    # Define os caminhos das pastas de destino
    destino_justificativas = r"C:\ConsumoJustificativa\justificativas"
    destino_usuarios = r"C:\ConsumoJustificativa\usuarios"
    destino_formularios = r"C:\ConsumoJustificativa\formularios"
    destino_outros = r"C:\ConsumoJustificativa\outros"
    
    # Garante que as pastas de destino existam
    makedirs(destino_justificativas, exist_ok=True)
    makedirs(destino_usuarios, exist_ok=True)
    makedirs(destino_formularios, exist_ok=True)
    makedirs(destino_outros, exist_ok=True)
    
    # Lista e processa todos os arquivos na pasta de origem
    for arquivo in listdir(origem):
        caminho_arquivo = path.join(origem, arquivo)
        
        # Verifica se é um arquivo
        if path.isfile(caminho_arquivo):
            # Define o destino com base no nome do arquivo
            if arquivo.startswith("timesheet-por-cliente"):
                destino = destino_justificativas
            elif arquivo.startswith("Usuários"):
                destino = destino_usuarios
            elif arquivo.startswith("FAC_"):
                destino = destino_formularios
            else:
                destino = destino_outros
            
            # Move o arquivo para a pasta de destino
            move(caminho_arquivo, path.join(destino, arquivo))
            print(f"Arquivo '{arquivo}' movido para '{destino}'.")



#____________________________________________________________________________________________________________



def fn_executa_procedures_gestao(lista_procedures, engine):
    """
    Executa uma lista de stored procedures no banco de dados SQL Server.

    Args:
        lista_procedures (list): Lista de nomes das stored procedures.
        engine (SQLAlchemy.Engine): Engine do SQLAlchemy conectada ao banco.

    Returns:
        list: Log das execuções (sucesso ou erro).
    """
    conn = None
    cursor = None
    logs = []

    try:
        conn = engine.raw_connection()
        cursor = conn.cursor()

        for procedure in lista_procedures:
            # Declaração e execução da procedure
            query = f"""
            DECLARE @RC int;
            EXECUTE @RC = {procedure};
            """

            try:
                cursor.execute(query)
                conn.commit()
                logs.append(f"PROCEDURE {procedure} EXECUTADA COM SUCESSO")
            except Exception as e:
                conn.rollback()
                logs.append(f"ERRO AO EXECUTAR PROCEDURE {procedure}: {str(e)}")
    except Exception as e:
        logs.append(f"ERRO GERAL: {str(e)}")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return logs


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
    arquivo_diferencas = path.join(pasta, "diferencas_colunas.txt")
    colunas_referencia = None
    diferencas = []

    # Configura o logging
    logging.basicConfig(filename=path.join(pasta, 'log_comparacao.log'), level=logging.INFO)

    # Itera por todos os arquivos na pasta
    for arquivo in listdir(pasta):
        if arquivo.endswith(".xlsx") or arquivo.endswith(".xls"):  # Filtra arquivos Excel
            caminho_arquivo = path.join(pasta, arquivo)
            try:
                # Leia o arquivo Excel
                df = read_excel(caminho_arquivo)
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
## -------------------------------------------------------------------------------------------------------------

def fn_combinar_arquivos_especificacao(pasta):
    """
    Lê os arquivos Excel de uma pasta e combina todos os DataFrames em um único DataFrame.
    
    Args:
        pasta (str): Caminho da pasta contendo os arquivos Excel.
    
    Returns:
        pd.DataFrame: DataFrame combinado de todos os arquivos válidos.
    """
    dataframes = []
    for arquivo in listdir(pasta):
        if arquivo.endswith(".xlsx") or arquivo.endswith(".xls"):  # Filtra por arquivos Excel
            caminho_arquivo = path.join(pasta, arquivo)
            try:
                # Leia o arquivo Excel e adicione à lista
                df = read_excel(caminho_arquivo)
                dataframes.append(df)
                print(f"Lido: {arquivo}")
            except Exception as e:
                print(f"Erro ao ler {arquivo}: {e}")

    # Combine todos os DataFrames em um único
    if dataframes:
        df_completo = concat(dataframes, ignore_index=True)
        print("DataFrames combinados com sucesso.")
        return df_completo
    else:
        print("Nenhum arquivo válido encontrado para combinar.")
        return DataFrame()  # Retorna um DataFrame vazio se não houver arquivos válidos

## ------------------------------------------------------------------------------------------------------------------------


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
    if not path.exists(pasta_destino):
        makedirs(pasta_destino)

    # Itera sobre todos os arquivos na pasta de origem
    for arquivo in listdir(pasta_origem):
        caminho_arquivo_origem = path.join(pasta_origem, arquivo)
        caminho_arquivo_destino = path.join(pasta_destino, arquivo)

        # Verifica se é um arquivo (e não uma subpasta)
        if path.isfile(caminho_arquivo_origem):
            try:
                # Move o arquivo
                move(caminho_arquivo_origem, caminho_arquivo_destino)
                print(f"Arquivo {arquivo} movido para {pasta_destino}")
            except Exception as e:
                print(f"Erro ao mover o arquivo {arquivo}: {e}")
                
## -------------------------------------------------------------------------------------------------------------                                
def fn_executa_procedures_gestao(lista_procedures, engine):
    """
    Executa uma lista de stored procedures no banco de dados SQL Server.

    Args:
        lista_procedures (list): Lista de nomes das stored procedures.
        engine (SQLAlchemy.Engine): Engine do SQLAlchemy conectada ao banco.

    Returns:
        list: Log das execuções (sucesso ou erro).
    """
    conn = None
    cursor = None
    logs = []

    try:
        conn = engine.raw_connection()
        cursor = conn.cursor()

        for procedure in lista_procedures:
            # Declaração e execução da procedure
            query = f"""
            DECLARE @RC int;
            EXECUTE @RC = {procedure};
            """

            try:
                cursor.execute(query)
                conn.commit()
                logs.append(f"PROCEDURE {procedure} EXECUTADA COM SUCESSO")
            except Exception as e:
                conn.rollback()
                logs.append(f"ERRO AO EXECUTAR PROCEDURE {procedure}: {str(e)}")
    except Exception as e:
        logs.append(f"ERRO GERAL: {str(e)}")
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

    return logs

## -------------------------------------------------------------------------------------------------------------

def fn_verificar_conflitos_usuarios_rr(df):
    """A função fn_verificar_conflitos_usuarios_rr é usada para identificar conflitos de datas relacionadas a mudanças de usuários em um DataFrame.
    Ela verifica se há sobreposição ou inconsistências nas datas de mudança (MUDANÇA) e criação (DT_CRIACAO) 
    para cada usuário no DataFrame fornecido. Um conflito ocorre quando a data de mudança de um registro é 
    posterior à data de criação do próximo registro para o mesmo usuário."""

    conflitos = []
    for usuario in df["NOME"].unique():
        df_usuario = df[df["NOME"] == usuario].reset_index(drop=True)
        for i in range(1, len(df_usuario)):
            if df_usuario.loc[i - 1, "MUDANÇA"] > df_usuario.loc[i, "DT_CRIACAO"]:
                conflitos.append({
                    "NOME": usuario,
                    "Indice_Anterior": df_usuario.index[i - 1],
                    "Indice_Atual": df_usuario.index[i],
                    "DT_CRIACAO_Anterior": df_usuario.loc[i - 1, "DT_CRIACAO"],
                    "MUDANÇA_Anterior": df_usuario.loc[i - 1, "MUDANÇA"],
                    "DT_CRIACAO_Atual": df_usuario.loc[i, "DT_CRIACAO"],
                    "MUDANÇA_Atual": df_usuario.loc[i, "MUDANÇA"]
                })
    return DataFrame(conflitos)

## -------------------------------------------------------------------------------------------------------------

def fn_montar_log_df(df_base: DataFrame, nome_tabela: str, engine) -> None:
    """
    Registra diretamente no banco de dados o log de carregamento, contendo:
    - Data: extraída da coluna 'DATA_CARREGAMENTO' do DataFrame
    - Nome: nome da tabela fornecido
    - Quantidade: número de linhas do DataFrame

    Parâmetros:
    - df_base: DataFrame processado com coluna 'DATA_CARREGAMENTO'
    - nome_tabela: nome da tabela que foi carregada
    - engine: SQLAlchemy engine conectado ao banco de dados
    """
    if 'DATA_CARREGAMENTO' not in df_base.columns:
        raise ValueError("Coluna 'DATA_CARREGAMENTO' não encontrada no DataFrame.")

    datas_unicas = df_base['DATA_CARREGAMENTO'].dropna().unique()
    if len(datas_unicas) != 1:
        raise ValueError(f"Esperado 1 data única em 'DATA_CARREGAMENTO', mas encontrado: {len(datas_unicas)}")

    data_atual = datas_unicas[0]
    qtd_linhas = len(df_base)

    # Cria e insere o log diretamente
    DataFrame([{
        "Data_Carregamento": data_atual,
        "Nome": nome_tabela,
        "Quantidade_linhas": qtd_linhas
    }]).to_sql(
        name='log_dataload',
        con=engine,
        schema='api',
        if_exists='append',
        index=False
    )


        