# Inglês Intensivo 2000

App de estudo de inglês (PT→EN) com vocabulário, flashcards, quiz, gírias,
sistema de progresso estilo Memrise, meta diária, streak e gerador de tema de
conversação para praticar com outras IAs (Gemini/Grok).

🔗 **App publicado (PWA):** https://rodriguessaulosilva-lang.github.io/odireitodoapostador/

É instalável como app no computador (Chrome/Edge → botão **Instalar**) e no
celular (Android: *Adicionar à tela inicial*; iPhone: Safari → Compartilhar →
*Adicionar à Tela de Início*). Funciona **offline** depois da primeira abertura.

---

## Para outra IA / dev: como mexer neste projeto

**Leia isto antes de editar — o projeto é simples de propósito:**

- É **um único arquivo**: [`index.html`](index.html). Sem build, sem npm, sem bundler.
- Usa **React 18 via CDN (jsDelivr)** com **`React.createElement`** — **NÃO há JSX e NÃO há Babel**.
  Todo código novo deve seguir o mesmo padrão `h(...)`, onde `const h = React.createElement`.
  (Escrever JSX quebra o app, porque não há etapa de compilação.)
- Os **dados ficam embutidos no próprio `index.html`**, em scripts no topo:
  - `window.__WORDS__` — vocabulário, cada item é `[id, inglês, português, exemplo, categoria, extra]`
  - `window.__CATS__` — categorias `{id, label, color}`
  - `window.__HOMO__` — homônimos
  - `window.__PHRASES__` — tempos verbais
  - `const SLANG = [...]` — gírias/contrações (mesmo formato de `__WORDS__`, ids a partir de 90001)
- O **progresso é salvo no navegador** (`localStorage`), **por perfil**. Chaves (sufixo = id do perfil):
  `eng_profiles_v1`, `eng_status_`, `eng_custom_`, `eng_daily_`, `eng_goal_`,
  `eng_streak_`, `eng_learnedat_`, `eng_notes_`.
- Estados por palavra (status): `undefined` = não aprendida · `"review"` = 🔖 para fixação · `"learned"` = 🎓 aprendida.

### Arquivos do PWA (não apague)
- `manifest.webmanifest` — nome, ícones e cores do app
- `sw.js` — service worker (cache/offline + atualização automática)
- `icon-192.png`, `icon-512.png` — ícones do app

### Como testar localmente
Abrir o `index.html` direto no navegador já roda o app. Para testar o PWA/offline,
é preciso servir por HTTP:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

---

## Como funciona a atualização automática

Fluxo: **editar os arquivos → enviar pro GitHub (branch publicada) → o GitHub Pages
serve a versão nova → os apps instalados se atualizam sozinhos.**

- O `sw.js` usa **network-first para a página**: sempre que houver internet, o app
  baixa a versão mais recente do `index.html`; o cache é usado só quando está offline.
  **Mudanças no conteúdo do `index.html` aparecem sozinhas** — não é preciso mexer em nada.
- **Só** é preciso trocar a versão do cache em `sw.js` (`const CACHE = "ingles2000-v2"` → `-v3`…)
  quando você **mudar o próprio `sw.js`** ou os **ícones/manifest** (arquivos servidos em cache-first).

### Quem consegue atualizar de forma automática
- **IA com acesso ao repositório** (dá `git push`): atualização automática de ponta a ponta.
- **IA de chat comum** (ChatGPT/Gemini no navegador): ela devolve o `index.html` editado e
  **você sobe no GitHub** (pode arrastar o arquivo em github.com e confirmar o commit).
  A partir daí, os apps instalados se atualizam sozinhos.

> ⚠️ Editar uma cópia baixada no seu computador **não** atualiza os apps instalados.
> A alteração precisa **chegar ao GitHub** para o GitHub Pages servir a nova versão.

---

## Deploy

Hospedado via **GitHub Pages** (Settings → Pages → Deploy from a branch →
branch `claude/session-m0u8bi`, pasta `/root`). Qualquer push na branch publicada
atualiza o site em ~1–2 minutos.
