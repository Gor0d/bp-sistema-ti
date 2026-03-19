# Portal de Sistemas HAB - TI

Repositório central dos sistemas da TI do Hospital Albert Bezerra, preparados para execução com Docker e Docker Compose.

## Visão Geral

O projeto reúne os módulos abaixo:

- `Portal-HAB`: portal central de acesso aos sistemas
- `Monitoramento-Contratos-HAB-CMAB`: gestão e acompanhamento de contratos
- `Monitoramento-Versoes-ERPs`: monitoramento de versões dos sistemas
- `Monitoramento-Projetos`: acompanhamento de projetos da TI
- `Calendario-Ferias-TI`: calendário e planejamento de férias
- `Sistema-Demandas-Kanban`: gestão de demandas em quadro Kanban

Cada módulo roda em um container próprio e mantém seus dados em volume Docker persistente.

## Arquitetura

- Backend: Node.js + Express
- Banco de dados: SQLite
- Frontend: HTML, CSS e JavaScript
- Orquestração: Docker Compose

## Portas dos Serviços

| Serviço | Porta | URL local |
|---|---:|---|
| Portal HAB | 4000 | `http://localhost:4000` |
| Contratos | 3000 | `http://localhost:3000` |
| Versões ERPs | 3001 | `http://localhost:3001` |
| Projetos | 3002 | `http://localhost:3002` |
| Férias | 3003 | `http://localhost:3003` |
| Demandas Kanban | 3004 | `http://localhost:3004` |

## Estrutura Docker

Os serviços são definidos em [docker-compose.yml](/abs/path/c:/Users/emerson.guimaraes/Projetos%20TI/docker-compose.yml) e usam o [Dockerfile](/abs/path/c:/Users/emerson.guimaraes/Projetos%20TI/Dockerfile) da raiz.

Volumes persistentes criados pelo projeto:

- `portal-data`
- `contratos-data`
- `versoes-data`
- `projetos-data`
- `ferias-data`
- `demandas-data`

Esses volumes armazenam os bancos SQLite de cada módulo.

## Pré-Requisitos

Para executar em servidor Linux ou Windows com Docker:

- Docker 24+ ou compatível
- Docker Compose V2
- Portas `3000` a `3004` e `4000` liberadas localmente ou via proxy reverso

Verificação rápida:

```bash
docker --version
docker compose version
```

## Subida do Ambiente

Na raiz do projeto:

```bash
docker compose up -d --build
```

Verificar se os containers subiram:

```bash
docker compose ps
```

Acompanhar logs:

```bash
docker compose logs -f
```

Parar o ambiente:

```bash
docker compose down
```

Parar sem remover volumes:

```bash
docker compose stop
```

## Atualização no Servidor

Fluxo recomendado para atualização:

```bash
git pull
docker compose up -d --build
```

Se quiser recriar um serviço específico:

```bash
docker compose up -d --build demandas
```

## Persistência de Dados

Os bancos SQLite ficam dentro dos volumes Docker e não se perdem ao recriar os containers.

Mapeamentos usados:

- Portal: `/app/src/database/data`
- Contratos: `/app/src/database/data`
- Versões: `/app/src/database/data`
- Projetos: `/app/src/database/data`
- Férias: `/app/src/database/data`
- Demandas: `/app/src/database/data`

## Backup

Antes de atualização importante, recomenda-se exportar os volumes.

Exemplo de inspeção dos volumes:

```bash
docker volume ls
docker volume inspect demandas-data
```

Uma estratégia simples é copiar os arquivos `.db` a partir do ponto de montagem do volume ou usar um container temporário para empacotar o conteúdo.

## Publicação com Domínio

Em produção, o ideal é não expor diretamente todas as portas ao usuário final.

Recomendado:

- usar Nginx, Traefik ou outro proxy reverso
- expor apenas `80` e `443`
- encaminhar as rotas ou subdomínios para os containers internos

Exemplos de organização:

- `sistemas.seudominio.com` -> Portal HAB
- `sistemas.seudominio.com/contratos` -> Contratos
- `sistemas.seudominio.com/demandas` -> Kanban

## Segurança

Antes de publicar em servidor:

- altere credenciais padrão
- restrinja acesso administrativo
- use HTTPS no proxy reverso
- mantenha backup dos volumes
- limite acesso às portas internas quando possível

## Operação Diária

Comandos úteis:

```bash
docker compose ps
docker compose logs -f portal-hab
docker compose logs -f demandas
docker compose restart
docker compose restart demandas
```

## Desenvolvimento Local

Para execução sem Docker, cada módulo pode ser iniciado individualmente com `npm start`, mas para servidor a recomendação é usar apenas Docker Compose.

## Observações

- O projeto usa SQLite, então o backup dos arquivos de banco é parte importante da operação.
- Como os serviços são separados, falha em um módulo não derruba necessariamente os demais.
- O repositório pode receber, depois, documentação adicional de proxy reverso e rotina automatizada de backup.

## Próximos Passos Recomendados

- adicionar arquivo `.env.example` para padronizar portas e ambiente
- documentar proxy reverso de produção
- documentar backup e restauração por volume
- revisar credenciais padrão antes da publicação definitiva

---

**Organização:** Hospital Adventista de Belém 
**Área:** TI Sistemas  
**Ano:** 2026
**Feito por:** Emerson Gabriel da Silva Guimarães
