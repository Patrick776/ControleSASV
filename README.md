# ControleSASV

![Logo do projeto](logo-sasv.png)

Sistema web para controle financeiro do SASV, com cadastro de socios, participantes, parcelas, despesas, entradas extras e backup dos dados.

O projeto pode funcionar de 2 formas:

- com API local em `http://127.0.0.1:3000`
- em modo local no navegador com `localStorage`, caso a API nao esteja rodando

## Principais recursos

- Dashboard com saldo atual, entradas, saidas e totais gerais
- Cadastro, edicao e exclusao de socios
- Cadastro de participantes com controle de parcelas
- Marcacao de parcelas pagas e estorno de pagamentos
- Controle de despesas e entradas extras
- Busca e filtros nas tabelas
- Exportacao em CSV
- Exportacao e importacao de backup em JSON
- Relatorio por periodo
- Mensagens visuais de sucesso e erro na interface
- Fallback automatico entre API local e armazenamento no navegador

## Tecnologias usadas

- HTML
- CSS
- JavaScript puro
- Node.js
- API local sem dependencias externas
- Arquivo JSON como persistencia local

## Como executar

### Opcao 1: abrir somente o frontend

Abra o arquivo [index.html](./index.html) no navegador.

Nesse modo, a aplicacao continua funcionando e salva os dados no navegador se a API local nao estiver iniciada.

### Opcao 2: iniciar com API local

Com o Node.js instalado:

```powershell
npm start
```

ou

```powershell
node server.js
```

Se preferir no Windows, tambem e possivel usar:

```powershell
.\INICIAR-API.bat
```

Depois abra:

```text
http://127.0.0.1:3000
```

## Como os dados sao salvos

- Com a API ligada: os dados ficam em `data/storage.json`
- Sem a API: os dados ficam no `localStorage` do navegador

O arquivo `data/storage.json` esta no `.gitignore` para evitar subir dados locais por engano.

## Rotas principais da API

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

## Estrutura do projeto

```text
ControleSASV/
|-- index.html
|-- style.css
|-- script.js
|-- server.js
|-- package.json
|-- INICIAR-API.bat
|-- API-LOCAL.md
|-- CHECKLIST-VALIDACAO.md
|-- SUBIR-GITHUB.md
|-- logo-sasv.png
`-- data/
```

## Arquivos importantes

- [README.md](./README.md): visao geral do projeto
- [API-LOCAL.md](./API-LOCAL.md): instrucoes da API local
- [CHECKLIST-VALIDACAO.md](./CHECKLIST-VALIDACAO.md): roteiro pronto para testes
- [SUBIR-GITHUB.md](./SUBIR-GITHUB.md): guia para publicacao no GitHub

## Validacao recomendada

Antes de usar em producao ou compartilhar com outras pessoas, vale conferir:

- abertura da pagina
- cadastros e edicoes
- calculos do dashboard
- filtros e exportacoes
- backup e importacao
- funcionamento da API local

Checklist completo:

[CHECKLIST-VALIDACAO.md](./CHECKLIST-VALIDACAO.md)

## Proximos passos possiveis

- adicionar login e controle de usuarios
- migrar de JSON para SQLite
- publicar uma versao online
- gerar relatorios mais detalhados
- exportar dados para Excel

## Autor

Patrick Gaspar

## Licenca

Este projeto ainda nao possui uma licenca definida.
