"""
Script pontual para testar conexão com Oracle MV (homologação).
Execute: python testar_oracle.py
"""
import sys
import os
import oracledb

DSN  = "10.224.190.224:1521/hmlmv.hab.rah"
USER = "dbamv"
PWD  = "dbamv123"

# ─── Thick mode (necessário para Oracle com autenticação 10g/DES) ─────────────
# Ajuste o caminho para onde o Instant Client foi extraído
INSTANT_CLIENT_DIR = r"C:\Oracle\instantclient_12_1"

if os.path.isdir(INSTANT_CLIENT_DIR):
    oracledb.init_oracle_client(lib_dir=INSTANT_CLIENT_DIR)
    print(f"[thick mode] Instant Client: {INSTANT_CLIENT_DIR}")
else:
    print("[thin mode] Instant Client nao encontrado em:", INSTANT_CLIENT_DIR)
    print("  -> Baixe em: https://www.oracle.com/database/technologies/instant-client/winx64-64-downloads.html")
    print("  -> Extraia para C:\\oracle\\instantclient_21 e rode novamente.\n")

print(f"Conectando em {DSN} como {USER}...")

try:
    conn = oracledb.connect(user=USER, password=PWD, dsn=DSN)
    print("Conexao OK!\n")

    cur = conn.cursor()

    # Testa cada tabela necessária
    tabelas = ["DBAMV.LEITO", "DBAMV.UNID_INT", "DBAMV.ATENDIME", "DBAMV.PACIENTE"]
    for tabela in tabelas:
        cur.execute(f"SELECT COUNT(*) FROM {tabela}")
        (total,) = cur.fetchone()
        print(f"  {tabela}: {total} registros")

    print("\n--- Amostra: leitos ocupados (internados ativos) ---")
    cur.execute("""
        SELECT
            l.CD_LEITO,
            l.DS_LEITO,
            u.DS_UNID_INT,
            p.NM_PACIENTE,
            a.DT_ATENDIMENTO,
            a.SN_RECEBE_VISITA,
            a.SN_ACOMPANHANTE
        FROM
            DBAMV.LEITO      l
            JOIN DBAMV.UNID_INT  u ON u.CD_UNID_INT = l.CD_UNID_INT
            JOIN DBAMV.ATENDIME  a ON a.CD_LEITO     = l.CD_LEITO
                                  AND a.TP_ATENDIMENTO = 'I'
                                  AND a.DT_ALTA        IS NULL
            JOIN DBAMV.PACIENTE  p ON p.CD_PACIENTE  = a.CD_PACIENTE
        ORDER BY u.DS_UNID_INT, l.DS_LEITO
        FETCH FIRST 10 ROWS ONLY
    """)
    cols = [c[0] for c in cur.description]
    rows = cur.fetchall()
    if rows:
        print("  " + " | ".join(cols))
        print("  " + "-" * 100)
        for row in rows:
            print("  " + " | ".join(str(v) if v is not None else "-" for v in row))
        print(f"\n  Total retornado: {len(rows)} (limitado a 10)")
    else:
        print("  Nenhum leito ocupado encontrado.")

    conn.close()

except oracledb.DatabaseError as e:
    print(f"\nERRO de conexao: {e}")
    print("\nVerifique:")
    print("  - O IP/porta/service_name estao corretos")
    print("  - A rede permite acesso a porta 1521")
    print("  - A credencial DBAMV esta ativa em homologacao")
    print("  - O Instant Client esta extraido em C:\\oracle\\instantclient_21")
