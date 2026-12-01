# 🔐 Calendário com login — passo a passo

Como funciona: o site público tem o contador e um ecrã de login. As mensagens e as fotos estão **cifradas**
(ficheiros ilegíveis) e só abrem com a palavra-passe, que é verificada no telemóvel dela. Mesmo que alguém veja o
repositório do GitHub, só encontra ficheiros embaralhados.

## Pastas
| | |
|---|---|
| `calendario/` | O teu trabalho: `conteudo.js` (textos) e `media/` (fotos/vídeos). **Fica só no teu computador.** |
| `encriptar.html` | Ferramenta para cifrar o conteúdo (abre com duplo clique, funciona offline). |
| `publicar/` | O que vai para o GitHub (já tem o contador + login). |

## Passos (faz antes da meia-noite)

1. **Prepara o conteúdo** em `calendario/conteudo.js` e mete as fotos/vídeos em `calendario/media/`.
   Confirma que está `modoTeste: false`.
2. **(Opcional) Dica no login:** abre `publicar/acesso.js` e escreve a `DICA` (ex.: `'Dica: o nome do nosso primeiro filme'`).
3. **Cifra:** abre `encriptar.html` → escreve a palavra-passe duas vezes → escolhe o `conteudo.js` →
   escolhe a pasta `media` → **Cifrar e descarregar**. Vai descarregar `cofre-advento.zip`.
4. **Descompacta** esse zip. Dá um `cofre.json` e uma pasta `m`. **Copia-os para dentro da pasta `publicar/`.**
5. **GitHub:** abre o repositório → **Add file → Upload files** → arrasta **tudo o que está dentro de `publicar/`**
   (`index.html`, `acesso.js`, `app.js`, `decor.js`, `style.css`, `cofre.json` e a pasta `m`) → **Commit changes**.
   O `index.html` novo substitui o do contador e o link continua o mesmo.
6. **Confirma (janela anónima):** abre o link. Antes da meia-noite vês o contador; depois, o login.
   Experimenta uma palavra-passe errada (tem de dar erro) e a certa (tem de abrir).
7. Dá-lhe a palavra-passe (por mensagem, à parte do link).

## ⚠️ Nunca ponhas no GitHub
`conteudo.js`, a pasta `media/`, nem `encriptar.html`. Só o que está em `publicar/` + `cofre.json` + `m/`.

## Bom saber
- **Palavra-passe fraca = cofre fraco.** Quem tiver o repositório pode tentar adivinhar offline. Usa uma frase ou
  uma data com 12 ou mais caracteres (ex.: `natal dos dois 2026`). Maiúsculas e espaços a mais não contam.
- **Ela só escreve a palavra-passe uma vez**: fica guardada no telemóvel dela. Se tiveres de mudar a palavra-passe,
  repete os passos 3–5 (ela volta a ter de a escrever).
- **Para mudar textos/fotos depois:** edita o `conteudo.js`/`media`, repete os passos 3–5 (carregar só `cofre.json` e `m/` já chega).
  Apaga do GitHub as fotos antigas da pasta `m/` se já não as usares.
- **Esqueceste a palavra-passe?** Não há recuperação: cifra outra vez com uma nova.
- O bloqueio por dia continua a ser "de cortesia": depois de fazer login, quem soubesse mexer nas ferramentas do browser
  conseguiria ler os dias seguintes. Para uma surpresa de casal chega.
- Vídeos grandes são decifrados na memória do telemóvel: mantém-nos pequenos (até uns 30 MB cada).
