# Netlify Easy Start

Segue estes passos pela ordem. Sao poucos.

## 1. Criar o repositorio no GitHub

Cria um repositório vazio no GitHub, por exemplo:

`hoarfenlabs-games`

No fim copia o URL do repositório, por exemplo:

`https://github.com/TEU-UTILIZADOR/hoarfenlabs-games.git`

## 2. Preparar o Git local

No PowerShell, corre:

```powershell
cd C:\Users\nb24233\Documents\Codex\2026-07-15\qu
.\scripts\setup-git-netlify.ps1 -GitHubRepoUrl "https://github.com/TEU-UTILIZADOR/hoarfenlabs-games.git"
```

## 3. Fazer o primeiro push

Ainda no PowerShell:

```powershell
.\scripts\first-push-netlify.ps1
```

## 4. Criar o site no Netlify

1. Entrar em [Netlify](https://app.netlify.com/)
2. Criar um site novo qualquer
3. Abrir:
   `Site configuration > General`
4. Copiar o `Site ID`

## 5. Criar o token do Netlify

1. No Netlify abrir:
   `User settings > Applications`
2. Criar um `Personal access token`
3. Guardar o valor

## 6. Meter os secrets no GitHub

No repositório GitHub abrir:

`Settings > Secrets and variables > Actions`

Criar estes 2 secrets:

- `NETLIFY_AUTH_TOKEN`
- `NETLIFY_SITE_ID`

## 7. Forçar novo deploy se precisares

Sempre que fizeres alterações:

```powershell
cd C:\Users\nb24233\Documents\Codex\2026-07-15\qu
C:\Users\nb24233\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe add .
C:\Users\nb24233\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe commit -m "Atualizar hub"
C:\Users\nb24233\.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd\git.exe push
```

## O que vai publicar

- `Ascendentes`
- `Duelix Solo`

## O que ainda nao vai publicar

- `Duelix Online`
- `Reis & Paulinos na Caverna do Dragao`

Esses continuam a precisar de backend.
