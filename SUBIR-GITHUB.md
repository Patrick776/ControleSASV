# Como Subir Este Projeto para o GitHub

Este projeto ja esta preparado para ir para o GitHub, mas nesta maquina o `git` nao esta instalado no terminal.

## 1. Instale o Git

Baixe e instale o Git para Windows:

[https://git-scm.com/download/win](https://git-scm.com/download/win)

Depois feche e abra o PowerShell novamente.

## 2. Verifique se o Git ficou disponivel

```powershell
git --version
```

## 3. Entre na pasta do projeto

```powershell
cd "C:\Users\gaspa\OneDrive\Área de Trabalho\Pastas 2024\SASV\ControleSASV"
```

## 4. Inicie o repositório

```powershell
git init
git add .
git commit -m "Primeira versao do Controle SASV com API local"
```

## 5. Crie um repositório no GitHub

No GitHub, crie um repositório novo, por exemplo:

- Nome: `ControleSASV`

Depois copie a URL do repositório, que normalmente fica assim:

```text
https://github.com/SEU-USUARIO/ControleSASV.git
```

## 6. Conecte o projeto ao GitHub

```powershell
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/ControleSASV.git
git push -u origin main
```

## 7. Se o GitHub pedir login

Use:

- seu usuario do GitHub
- um token de acesso pessoal, se o GitHub pedir senha

## 8. O que ja esta pronto neste projeto

- Frontend funcionando
- API local em `server.js`
- Banco local em `data/storage.json`
- Instrucoes da API em `API-LOCAL.md`
- Checklist de validacao em `CHECKLIST-VALIDACAO.md`
- `.gitignore` criado

## 9. Se quiser ajuda depois de instalar o Git

Depois que o `git --version` funcionar, me chame de novo que eu posso te ajudar a:

- inicializar o repositorio
- criar o commit
- configurar o remoto
- revisar o push para o GitHub
