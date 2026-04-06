
from pandas import DataFrame, to_datetime, ExcelWriter
from tqdm import tqdm
import os
import glob

def processar_arquivos_sped_110(arquivos_speds):
    # Lista para armazenar os dados extraídos
    dados_extraidos = []

    # Loop pelos arquivos SPED com barra de progresso
    for arquivo_sped in tqdm(arquivos_speds, desc="Processando arquivos SPED"):
        data = None
        cnpj = None
        razao_social = None

        # Ler o arquivo SPED e extrair a data, o CNPJ e a razão social do registro 0000
        with open(arquivo_sped, 'r', encoding='latin1') as file:
            for line in file:
                if line.startswith('|0000|'):
                    dados_0000 = line.strip('|').split('|')
                    data = to_datetime(dados_0000[3], format='%d%m%Y').date()
                    cnpj = dados_0000[6]
                    razao_social = dados_0000[5]
                    break

        # Verificar se o arquivo contém o registro 9900
        with open(arquivo_sped, 'r', encoding='latin1') as file:
            contains_9900 = any('|9900|' in line for line in file)

        if contains_9900:
            # Extrair os dados do registro E110
            with open(arquivo_sped, 'r', encoding='latin1') as file:
                for line in file:
                    if '|E110|' in line:
                        dados_e110 = line.strip('|').split('|')
                        if len(dados_e110) >= 15:
                            registro = dados_e110[0]
                            vl_tot_deb = float(dados_e110[1].replace(',', '.'))
                            vl_aj_deb = float(dados_e110[2].replace(',', '.'))
                            vl_tot_aj_deb = float(dados_e110[3].replace(',', '.'))
                            vl_estorn = float(dados_e110[4].replace(',', '.'))
                            vl_tot_cred = float(dados_e110[5].replace(',', '.'))
                            vl_aj_cred = float(dados_e110[6].replace(',', '.'))
                            vl_tot_aj_cred = float(dados_e110[7].replace(',', '.'))
                            vl_estorn_deb = float(dados_e110[8].replace(',', '.'))
                            vl_sld_cred_ant = float(dados_e110[9].replace(',', '.'))
                            vl_sld_apurado = float(dados_e110[10].replace(',', '.'))
                            vl_tot_ded = float(dados_e110[11].replace(',', '.'))
                            vl_icms_recolher = float(dados_e110[12].replace(',', '.'))
                            vl_sld_cred_transportar = float(dados_e110[13].replace(',', '.'))
                            deb_esp = float(dados_e110[14].replace(',', '.'))

                            # Adicionar os dados extraídos à lista
                            dados_extraidos.append({
                                'Registro': registro, 
                                'Data': data, 
                                'CNPJ': cnpj, 
                                'Razao_Social': razao_social, 
                                'VL_TOT_DEBITOS': vl_tot_deb, 
                                'VL_AJ_DEBITOS': vl_aj_deb, 
                                'VL_TOT_AJ_DEBITOS': vl_tot_aj_deb, 
                                'VL_ESTORNOS_CRED': vl_estorn, 
                                'VL_TOT_CREDITOS': vl_tot_cred, 
                                'VL_AJ_CREDITOS': vl_aj_cred, 
                                'VL_TOT_AJ_CREDITOS': vl_tot_aj_cred, 
                                'VL_ESTORNOS_DEB': vl_estorn_deb, 
                                'VL_SLD_CREDOR_ANT': vl_sld_cred_ant, 
                                'VL_SLD_APURADO': vl_sld_apurado, 
                                'VL_TOT_DED': vl_tot_ded, 
                                'VL_ICMS_RECOLHER': vl_icms_recolher, 
                                'VL_SLD_CREDOR_TRANSPORTAR': vl_sld_cred_transportar, 
                                'DEB_ESP': deb_esp
                            })
                        break
    
    # Retorna os dados extraídos como um DataFrame
    return DataFrame(dados_extraidos)

def processar_arquivos_sped_e111(arquivos_speds):
    # Lista para armazenar os dados extraídos
    dados_extraidos = []

    # Loop pelos arquivos SPED com barra de progresso
    for arquivo_sped in tqdm(arquivos_speds, desc="Processando arquivos SPED"):
        data = None
        cnpj = None
        razao_social = None

        # Ler o arquivo SPED e extrair a data, o CNPJ e a razão social do registro 0000
        with open(arquivo_sped, 'r', encoding='latin1') as file:
            for line in file:
                if line.startswith('|0000|'):
                    dados_0000 = line.strip('|').split('|')
                    data = to_datetime(dados_0000[3], format='%d%m%Y').date()
                    cnpj = dados_0000[6]
                    razao_social = dados_0000[5]
                    break

        # Verificar se o arquivo contém o registro 9900
        with open(arquivo_sped, 'r', encoding='latin1') as file:
            contains_9900 = any('|9900|' in line for line in file)

        if contains_9900:
            # Extrair os dados do registro E111
            with open(arquivo_sped, 'r', encoding='latin1') as file:
                for line in file:
                    if '|E111|' in line:
                        dados_e111 = line.strip('|').split('|')
                        if len(dados_e111) >= 4:
                            registro = dados_e111[0]
                            COD_AJ_APUR = str(dados_e111[1].replace(',', '.'))
                            DESCR_COMPL_AJ = str(dados_e111[2].replace(',', '.'))
                            VL_AJ_APUR = str(dados_e111[3].replace(',', '.'))

                            # Adicionar os dados extraídos à lista
                            dados_extraidos.append({
                                'Registro': registro, 
                                'Data': data, 
                                'CNPJ': cnpj, 
                                'Razao_Social': razao_social, 
                                'COD_AJ_APUR': COD_AJ_APUR,
                                'DESCR_COMPL_AJ': DESCR_COMPL_AJ,
                                'VL_AJ_APUR': VL_AJ_APUR
                            })
    
    # Retorna os dados extraídos como um DataFrame
    return DataFrame(dados_extraidos)

def processar_arquivos_sped_e112(arquivos_speds):
    # Lista para armazenar os dados extraídos
    dados_extraidos = []

    # Loop pelos arquivos SPED com barra de progresso
    for arquivo_sped in tqdm(arquivos_speds, desc="Processando arquivos SPED"):
        data = None
        cnpj = None
        razao_social = None

        # Ler o arquivo SPED e extrair a data, o CNPJ e a razão social do registro 0000
        with open(arquivo_sped, 'r', encoding='latin1') as file:
            for line in file:
                if line.startswith('|0000|'):
                    dados_0000 = line.strip('|').split('|')
                    data = to_datetime(dados_0000[3], format='%d%m%Y').date()
                    cnpj = dados_0000[6]
                    razao_social = dados_0000[5]
                    break

        # Verificar se o arquivo contém o registro 9900
        with open(arquivo_sped, 'r', encoding='latin1') as file:
            contains_9900 = any('|9900|' in line for line in file)

        if contains_9900:
            # Extrair os dados do registro E112
            with open(arquivo_sped, 'r', encoding='latin1') as file:
                for line in file:
                    if '|E112|' in line:
                        dados_e112 = line.strip('|').split('|')
                        if len(dados_e112) >= 6:
                            registro = dados_e112[0]
                            NUM_DA = str(dados_e112[1].replace(',', '.'))
                            NUM_PROC = str(dados_e112[2].replace(',', '.'))
                            IND_PROC = int(dados_e112[3].replace(',', '.'))
                            PROC = str(dados_e112[4].replace(',', '.'))
                            TXT_COMPL = str(dados_e112[5].replace(',', '.'))

                            # Função para interpretar IND_PROC
                            def interpretar_ind_proc(ind_proc):
                                if ind_proc == 1:
                                    return '1: Justiça Federal'
                                elif ind_proc == 2:
                                    return '2: Justiça Estadual'
                                elif ind_proc == 0:
                                    return '0: Sefaz'
                                elif ind_proc == 9:
                                    return '9: Outros'
                                else:
                                    return 'Valor desconhecido'

                            # Adicionar os dados extraídos à lista
                            dados_extraidos.append({
                                'Registro': registro, 
                                'Data': data, 
                                'CNPJ': cnpj, 
                                'Razao_Social': razao_social, 
                                'NUM_DA': NUM_DA,
                                'NUM_PROC': NUM_PROC,
                                'IND_PROC': interpretar_ind_proc(IND_PROC),
                                'PROC': PROC,
                                'TXT_COMPL': TXT_COMPL
                            })

    # Retorna os dados extraídos como um DataFrame
    return DataFrame(dados_extraidos)

if __name__ == "__main__":
    # Definir a pasta de origem e destino
    pasta_origem = input("Digite o caminho da pasta de origem dos arquivos SPED: ")
    pasta_destino = pasta_origem

    # Obter a lista de arquivos SPED na pasta de origem
    arquivos_speds = glob.glob(os.path.join(pasta_origem, "*.txt"))

    # Inicializar DataFrames vazios
    df_110, df_111, df_112 = None, None, None

    # Processar os arquivos e obter os DataFrames
    try:
        df_110 = processar_arquivos_sped_110(arquivos_speds)
    except Exception as e:
        print(f"Erro ao processar os arquivos SPED reg E110: {e}")

    try:
        df_111 = processar_arquivos_sped_e111(arquivos_speds)
    except Exception as e:
        print(f"Erro ao processar os arquivos SPED reg E111: {e}")

    try:
        df_112 = processar_arquivos_sped_e112(arquivos_speds)
    except Exception as e:
        print(f"Erro ao processar os arquivos SPED reg E112: {e}")

    # Salvar os dados no arquivo Excel
    path = os.path.join(pasta_origem, "SPED_EXTRAIDO.xlsx")

    try:
        with ExcelWriter(path, engine="xlsxwriter") as writer:
            if df_110 is not None and not df_110.empty:
                df_110.to_excel(writer, sheet_name="E110", index=False)
            if df_111 is not None and not df_111.empty:
                df_111.to_excel(writer, sheet_name="E111", index=False)
            if df_112 is not None and not df_112.empty:
                df_112.to_excel(writer, sheet_name="E112", index=False)

        print(f"Arquivo salvo com sucesso em: {path}")

    except Exception as e:
        print(f"Erro ao salvar o arquivo: {e}")



