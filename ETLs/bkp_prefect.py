# -*- coding: utf-8 -*-
# Configuração de encoding UTF-8
from encoding_config import configure_encoding
configure_encoding()

from prefect import flow, serve
from ETL_ponto import etl_ponto
from etll_projetos import etl_projetos
from ETL_carga_justificativas import etl_justificativas
from ETL_tempo_trabalhado import etl_tempo_trabalhado
from ETL_tarefas import etl_tarefas
from ETL_tarefas_alocadas import etl_tarefas_alocadas
from ETL_tarefas_na_fila import etl_tarefas_na_fila
from ETL_rateios import etl_rateios
from ETL_carga_horas_uteis import etl_horas_uteis
from ETL_TT_full import etl_tempo_trabalhado_full
from ETL_cadastro_unificado import etl_cadastro_unificado
from ETL_chek import etl_check_gestor
from ETL_daily import etl_daily
from ETL_range_escala_home import etl_escala_home_office
from ETL_portifolio_produtos import etl_dim_portfolio
from ETL_bkp_binario import etl_bkp_binario
from get_datas import get_table
from ETL_especificacao_forecas import etl_fina_forecast_test, processar_arquivos_duplicados
from prefect import flow, get_run_logger
from prefect.states import Completed
from etl_utils import test_api_urls_runrun_it
from Etl_feedz import elt_processo_fedcoins
from ETL_Feedz_blocos import fn_requisitar_feedz_celebracoes, fn_requisitar_feedz_humor, fn_requisitar_feedz_usuarios
from ETL_log import etl_log_runrun_it
from BKP_usuarios_rr import bkp_usuarios_rr
from Requests_RR import fazer_requisicao_formulario_recep, fazer_requisicao_justificativas, fazer_requisicao_users , fazer_requisicao_log
from ETL_sala_reunioes import etl_sala_de_reuniao
from ETL_Fluxo_Caixa import etl_executar_analise_fluxo_caixa
from ETL_E110 import pipeline_e110

@flow(log_prints=True)
def etl_daily_task(name: str = "Daily", goodbye: bool = False):
    etl_daily()  # Chama a funcão do ETL
    print("Conclusao: Fluxo etl_daily")
    
    if goodbye:
        print(f"Goodbye {name}!")

@flow(log_prints=True)
def etl_ponto_task(name: str = "Ponto Macchips", goodbye: bool = False):
    etl_ponto()  # Chama a funcão do ETL
    print("Conclusao: Fluxo Ponto Macchips")
    
    if goodbye:
        print(f"Goodbye {name}!")

@flow(log_prints=True)
def etl_projetos_task(name: str = "Projetos Runruni.it", goodbye: bool = False):
    etl_projetos()# Chama a funcão do ETL
    print("Conclusao: Fluxo Projetos Runruni.it")
    
    if goodbye:
        print(f"Goodbye {name}!")
        
@flow(log_prints=True)
def etl_check_gestor_task(name: str = "check in  Gestor", goodbye: bool = False):
    etl_check_gestor() # Chama a funcão do ETL
    print("Conclusao: Fluxo check in Gestor")
    
    if goodbye:
        print(f"Goodbye {name}!")
##---------------------------------------------------------------------------------

@flow(log_prints=True)
def run_priority_routines_flow():
    """
    Executa o fluxo de rotinas prioritárias, verificando primeiro o status das APIs.
    Se as APIs estiverem disponíveis, inicia as rotinas de ETL; caso contrário, exibe uma mensagem de erro.
    """
    
    if test_api_urls_runrun_it() == False:
        print("❌ APIs fora do ar.")
        raise RuntimeError("❌ APIs fora do ar.")
    else:
        print("✅ Iniciando Rotina de ETL.")
        etl_tempo_trabalhado()
        etl_rateios()
        etl_tempo_trabalhado_full()
        print("✔️ Conclusao: Fluxo etl_tempo_trabalhado")
        
        etl_ponto()
        print("✔️ Conclusao: Fluxo etl_ponto")
        
        etl_projetos()
        print("✔️ Conclusao: Fluxo etl_projetos")
        
        etl_tarefas()
        print("✔️ Conclusao: Fluxo etl_tarefas")
        
        etl_tarefas_alocadas()
        print("✔️ Conclusao: Fluxo etl_tarefas_alocadas")
        
        etl_tarefas_na_fila()
        print("✔️ Conclusao: Fluxo etl_tarefas_na_fila")
        etl_horas_uteis()
        print("✔️ Conclusao: Fluxo etl_horas_uteis")
        
        etl_check_gestor()
        print("✔️ Conclusao: Fluxo etl_check_gestor")
        
        etl_daily()
        print("✔️ Conclusao: Fluxo etl_daily")

    
## --------------------------------------------------------------------------------------

@flow(log_prints=True)
def run_tempo_trabalhado_processado(name: str = "Tempo Trabalhado", goodbye: bool = False):
    if test_api_urls_runrun_it() == False:
        print("❌ APIs fora do ar.")
    else:
        print(f"Início: {name}")
        etl_tempo_trabalhado()  # Chama o ETL de tempo trabalhado
        etl_rateios()  # Chama o ETL de rateios
        etl_tempo_trabalhado_full()
        print(f"Conclusao: {name}")
    
        if goodbye:
            print(f"Goodbye {name}!")

@flow(log_prints=True)
def run_secondary_routines(name: str = "Bloco Secundário", goodbye: bool = False):
    print(f"Início: {name}")
    etl_cadastro_unificado()
    etl_escala_home_office()
    etl_dim_portfolio()
    etl_sala_de_reuniao()
    print(f"Conclusao: {name}")
    
    if goodbye:
        print(f"Goodbye {name}!")

@flow(log_prints=True)
def run_weekly_backup():
    if test_api_urls_runrun_it() == False:
        print("❌ APIs fora do ar.")
    else:
        print("Início:")
        etl_bkp_binario()
        print("Conclusao:")
    
    
@flow(log_prints=True)
def etl_ponto_flow(name: str = "Fluxo etl_ponto", goodbye: bool = False):
    logger = get_run_logger()
    try:
        logger.info(f"Início: {name}")
        etl_ponto()  # Chama a funcão do ETL
        logger.info(f"Conclusao: {name}")
    except Exception as e:
        logger.warning(f"Erro suprimido no fluxo {name}: {e}")
        return Completed(message="Fluxo concluído com erros suprimidos.")
    if goodbye:
        logger.info(f"Goodbye {name}!")

        

@flow(log_prints=True)
def etl_produtos_projetos_flow(name: str = "Fluxos ETLProdutos e ETLProjetos", goodbye: bool = False):
    print(f"Início: {name}")
    etl_projetos()  # Chama o primeiro ETL
    print(f"Conclusao: {name}")
    
    if goodbye:
        print(f"Goodbye {name}!")


@flow(log_prints=True)
def etl_justificativas_flow(name: str = "Fluxo etl_justificativas", goodbye: bool = False):
    print(f"Início: {name}")
    etl_justificativas()  # Chama a funcão do ETL
    print(f"Conclusao: {name}")
    
    if goodbye:
        print(f"Goodbye {name}!")

@flow(log_prints=True)
def etl_tarefas_flow(name: str = "Fluxo etl_tarefas", goodbye: bool = False):
    print(f"Início: {name}")
    etl_tarefas()  # Chama a funcão do ETL
    print(f"Conclusao: {name}")
    
    if goodbye:
        print(f"Goodbye {name}!")

@flow(log_prints=True)
def etl_tarefas_alocadas_flow(name: str = "Fluxo etl_tarefas_alocadas", goodbye: bool = False):
    print(f"Início: {name}")
    etl_tarefas_alocadas()  # Chama a funcão do ETL
    print(f"Conclusao: {name}")
    if goodbye:
        print(f"Goodbye {name}!")
        
        
@flow(log_prints=True)
def etl_tarefas_alocadas_flow2():
    print(f"Inicio: ETL tarefas com alocados")
    etl_tarefas_alocadas()  # Chama a funcao do ETL
    print(f"Conclusao: ETL tarefas com alocados")

@flow(log_prints=True)
def etl_fina_foreacast_frow():
    print(f"Inicio: ETL tarefas com alocados")
    processar_arquivos_duplicados()
    etl_fina_forecast_test()  # Chama a funcao do ETL
    print(f"Conclusao: ETL tarefas com alocados")
    
@flow(log_prints=True)
def etl_log_runrun_it_flow():
    print(f"Inicio: ETL LOG RunRunIt")
    etl_log_runrun_it()  # Chama a funcao do ETL
    print(f"Conclusao: ETL LOG RunRunIt")    
##---------------------------------------------------------------------------------  Requisicões
@flow(log_prints=True)
def etl_processo_fedcoins_flow():
    print(f"Inicio: Feedcoins")
    elt_processo_fedcoins()  # Chama a funcao do ETL
    print(f"Conclusao: ETL Feedcoins")
    
@flow(log_prints=True)
def etl_processo_fedcoins_flow_bloco():
    print(f"Inicio: celebracao")
    fn_requisitar_feedz_celebracoes()
    print(f"Inicio: humor")
    fn_requisitar_feedz_humor()
    print(f"Inicio: Feedcoins")
    fn_requisitar_feedz_usuarios()
    elt_processo_fedcoins()  # Chama a funcao do ETL
    print(f"Conclusao: ETL usuarios")  
         
@flow(log_prints=True)
def Requisicoes_log_runrunit_flow():
    print(f"Inicio: Requisicao_LOG")
    fazer_requisicao_log()  # Chama a funcao do ETL
    print(f"Conclusao: Requisicao realizada")   

@flow(log_prints=True)
def bkp_usuarios_rr_flow():
    print(f"Inicio: BKP USUARIOS_RR_MOV")
    bkp_usuarios_rr  # Chama a funcao do ETL
    print(f"Conclusao: BKP USUARIOS_RR_MOV")
#----------------------------------------------------------------------------------------- Marcio fluxo de caixa
@flow(log_prints=True)
def Etl_fluxo_de_caixa():
    print(f"Inicio: ETL Fluxo de Caixa")
    etl_executar_analise_fluxo_caixa()  # Chama a funcao do ETL
    print(f"Conclusao: ETL Fluxo de Caixa")

#-----------------------------------------------------------------------------------------

@flow(log_prints=True)
def Requisicoes_runrun_it_flow():
    print(f"Inicio: Requisicao Justificativas")
    fazer_requisicao_justificativas()
    print(f"Inicio: Requisicao Usuarios")
    fazer_requisicao_users()
    print(f"Inicio: Requisicao Formularios Recepcao")
    fazer_requisicao_formulario_recep(48309)
    print(f"Inicio: Requisicao log Runrun_it")
    fazer_requisicao_log()
    print(f"Conclusao: Requisicoes realizadas")        
##---------------------------------------------------------------------------------
@flow(log_prints=True)  ## contigencia
def Etl_contigencia_fluxo():
    print(f"Inicio: ETL Justificativas")
    etl_justificativas_flow()
    print(f"Concluido: ETL Justificativas")
    
    print(f"Inicio: run_priority_routines_flow")
    run_priority_routines_flow()
    print(f"Concluido: run_priority_routines_flow")
    
    print(f"Inicio: etl_processo_fedcoins_flow_bloco")
    etl_processo_fedcoins_flow_bloco()
    print(f"Concluido: etl_processo_fedcoins_flow_bloco")
    
    print(f"Inicio: run_secondary_routines")
    run_secondary_routines()
    print(f"Concluido: run_secondary_routines")
    
    print(f"Inicio: etl_log_runrun_it_flow")
    etl_log_runrun_it_flow()
    print(f"Concluido: etl_log_runrun_it_flow")
    
##---------------------------------------------------------------------------------
@flow(log_prints=True)  ## E110 - Extract SPEEDs
def etl_e110():
    print(f"Inicio: ETL_E110")
    pipeline_e110()
    print(f"Concluido: ETL_E110")

##---------------------------------------------------------------------------------

if __name__ == "__main__":
    # Criar as implementacões de deploy para cada fluxo
    etl_daily_deploy = etl_daily_task.to_deployment(name="Daily", tags=["onboarding"])
    etl_projetos_deploy = etl_projetos_task.to_deployment(name="Projetos Runrun.it", tags=["onboarding"])
    etl_ponto_deploy = etl_ponto_task.to_deployment(name="Ponto Macchips", tags=["onboarding"])
    etl_ponto_deploy = etl_ponto_task.to_deployment(name="Ponto Macchips", tags=["onboarding"])
    etl_tempo_trabalhado_deploy = run_tempo_trabalhado_processado.to_deployment(name="Tempo Trabalhado", tags=["onboarding"])
    etl_check_deploy = etl_check_gestor_task.to_deployment(name="Check in Gestor", tags=["onboarding"])
    etl_produtos_projetos_deploy = etl_produtos_projetos_flow.to_deployment(name="ETL Produtos e Projetos", tags=["onboarding"])
    etl_tarefas_deploy = etl_tarefas_flow.to_deployment(name="ETL Tarefas", tags=["onboarding"])
    etl_tarefas_alocadas_deploy = etl_tarefas_alocadas_flow.to_deployment(name="ETL Tarefas Alocadas", tags=["onboarding"])
    etl_contigencia_fluxo_deploy = Etl_contigencia_fluxo.to_deployment(name="ETL Contigencia fluxos", tags=["SOS"])
    etl_e110_deploy = etl_e110.to_deployment(name="ETL E110 SPEEDs", tags=["onboarding"])
    
# Criar as implantacões de deploy com agendamento no fuso horário de São Paulo
    run_priority_deploy = run_priority_routines_flow.to_deployment(
    name="run_priority_routines_flow",
    tags=["priority 1"],  cron="30 5 * * *")

    etl_secondary_routines_deploy = run_secondary_routines.to_deployment(
    name="Bloco Secundário",
    tags=["priority 2"],  cron="10 5 * * *")

    etl_weekly_backup_deploy = run_weekly_backup.to_deployment(
    name="Backup Semanal",
    tags=["priority"],  cron="30 4 * * 5")

    etl_justificativas_deploy = etl_justificativas_flow.to_deployment(
    name="ETL Justificativas",
    tags=["priority"],  cron="25 5 * * *")

    etl_fina_foreacast_deploy = etl_fina_foreacast_frow.to_deployment(
    name="Carga de dados Especificação",
    tags=["ongoing"],  cron="30 20 * * *")

    etl_feedcoins_deploy = etl_processo_fedcoins_flow.to_deployment(
    name="Buscar Moedas Feedcoins",
    tags=["priority 1"],  cron="0 11,13,15,19 * * *")

    etl_feed_flow_bloco = etl_processo_fedcoins_flow_bloco.to_deployment(
    name="Carga de dados Feedz",
    tags=["priority"],  cron="0 11,13,15,19 * * *")# Executa às 7h, 15h e 23h
    
    etl_log_runrun_it_deploy = etl_log_runrun_it_flow.to_deployment(
    name="ETL Log RunRunIt",
    tags=["priority 1"],  cron="55 5,19 * * *")
    
    etl_log_requisicao_it_deploy = Requisicoes_log_runrunit_flow.to_deployment(
    name="ETL Log Requisição",
    tags=["priority 1"],  cron="0 19 * * *")
    
    etl_bkp_Usuarios_rr_deploy = bkp_usuarios_rr_flow.to_deployment(
    name="Bkp Usuarios RR",
    tags=["priority 1"],  cron="0 2 * * *")
    
    
    Requisicoes_rr_deploy = Requisicoes_runrun_it_flow.to_deployment(
    name="Requisições Runrun_it Http",
    tags=["Priority 1"],  cron="0 4 * * *")
    
    Etl_fluxo_de_caixa_deploy = Etl_fluxo_de_caixa.to_deployment(
    name="Etl_fluxo_de_caixa",
    tags=["Priority 1"],  cron="0 3 * * *")
    
    # Iniciar todos os fluxos simultaneamente
    serve(Requisicoes_rr_deploy,
          etl_log_requisicao_it_deploy,
          etl_daily_deploy,
          run_priority_deploy,
          etl_check_deploy,
          etl_projetos_deploy,
          etl_ponto_deploy,
          etl_tempo_trabalhado_deploy,
          etl_secondary_routines_deploy,
          etl_weekly_backup_deploy,
          etl_produtos_projetos_deploy,
          etl_justificativas_deploy,
          etl_tarefas_deploy,
          etl_tarefas_alocadas_deploy,
          etl_ponto_deploy,
          etl_fina_foreacast_deploy,
          etl_feedcoins_deploy,
          etl_feed_flow_bloco,
          etl_log_runrun_it_deploy,
          etl_bkp_Usuarios_rr_deploy,
          Etl_fluxo_de_caixa_deploy
         )
