
import os
from dotenv import load_dotenv


load_dotenv()


link_api_tempo_trabalhado = os.getenv('LINK_TEMPO_TRABALHADO')
link_api_tempo_etapa = os.getenv('LINK_TEMPO_ETAPA')
link_api_tarefas_alocados = os.getenv('LINK_TAREFAS_ALOCADOS')
link_api_tarefas = os.getenv('LINK_TAREFAS')
link_api_projetos = os.getenv('LINK_PROJETOS')
excluded_ids = os.getenv('EXCLUDED_IDS')
var_conn_str = os.getenv('VAR_CONN_STR')
var_conn_str_g = os.getenv('VAR_CONN_STR_G')
var_conn_str_m = os.getenv('VAR_CONN_STR_M')
var_conn_str_gestao = os.getenv('VAR_CONN_STR_GESTAO')
var_conn_str_ldb_m = os.getenv('VAR_CONN_STR_LDB_M')
headers = os.getenv('HEADERS')
url_login = os.getenv('URL_LOGIN')
chave_playload = os.getenv('CHAVE_PLAYLOAD')
url_apontamentos = os.getenv('URL_APONTAMENTOS')
url_afastamentos = os.getenv('URL_AFASTAMENTOS')
Var_dicionario_justificativa = os.getenv('VAR_DIC_JUSTIFICATIVA')
Var_moinitoramento_acesssos1 = os.getenv('VIEWSTATE_ACESSOS')
Var_moinitoramento_acesssos2 = os.getenv('EVENTVALIDATION_ACESSOS')

Var_dicionario_justificativa = os.getenv('VAR_DIC_JUSTIFICATIVA')
var_token_feedz = os.getenv('TOKEN_FEEDZ')
var_biscoistos_rr = os.getenv('BISCOITOS_RR')
var_csrf_rr  = os.getenv('CSRF_RR')
var_token_xt_rr  = os.getenv('TOKEN_XT_RR')
var_biscoistos_rr_adm = os.getenv('BISCOITOS_RR_ADM')
var_csrf_rr_adm  = os.getenv('CSRF_RR_ADM')
var_token_xt_rr_adm  = os.getenv('TOKEN_XT_RR_ADM')