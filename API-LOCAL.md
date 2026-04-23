# API Local - Controle Financeiro SASV

Esta API roda localmente no seu computador, sem custo, usando apenas Node.js e um arquivo JSON como banco.

## Como iniciar

1. Abra o terminal na pasta do projeto.
2. Rode:

```powershell
& "C:\Users\gaspa\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server.js
```

Ou, se preferir:

```powershell
.\INICIAR-API.bat
```

3. Abra no navegador:

```text
http://127.0.0.1:3000
```

## Onde os dados ficam salvos

Os dados da API ficam no arquivo:

`data/storage.json`

## Rotas principais

- `GET /api/health`
- `GET /api/state`
- `PUT /api/state`
- `GET /api/socios`
- `POST /api/socios`
- `PUT /api/socios/:id`
- `DELETE /api/socios/:id`
- `GET /api/participantes`
- `POST /api/participantes`
- `PUT /api/participantes/:id`
- `DELETE /api/participantes/:id`
- `GET /api/despesas`
- `POST /api/despesas`
- `PUT /api/despesas/:id`
- `DELETE /api/despesas/:id`

## Observacao

Se a API nao estiver rodando, a aplicacao ainda consegue funcionar com armazenamento local do navegador como fallback.
