# Tee Mz — publicação (Vercel + domínio)

Estado actual:

| Item | Estado |
| --- | --- |
| Conta Vercel | `hernanio` (plano hobby), equipa `team_zcXH6O2d16Dd5ak1DPY3V5UY` |
| Projecto Vercel | **`teemz-shop`** — `prj_xx7r6o0TmAmE6hQqonzFRKgJsBZL` (preset Vite, build `npm run build`, output `dist`) |
| Build | verificado num clone limpo: `npm install` (3 s) + `vite build` (4,6 s) → `dist/index.html` 653 kB (263 kB gzip) + `dist/img` 26 MB |
| Domínio `teemz.shop` | adicionado à conta e ligado ao projecto, mas **não resolve** (NXDOMAIN) — o domínio ainda não está registado/delegado |
| Repositório Git | criado localmente no workspace, branch `main`, 406 ficheiros, tudo commitado |

O conector da Vercel não consegue enviar ficheiros binários (as 369 imagens em `public/img`), por isso
o caminho é **repositório Git → Vercel** (build automático a cada `git push`).

---

## 1. Repositório

### Rota A — eu faço o push (preciso de um token teu)

1. github.com → Settings → Developer settings → **Personal access tokens (classic)** → Generate new token.
2. Scope: **`repo`**. Expiração: 7 dias (podes revogar logo depois do push).
3. Cola o token no chat. Eu crio o repositório `hernanio/teemz-shop`, faço o push de `main`
   e ligo-o ao projecto Vercel.
4. Quando eu confirmar, revoga o token.

> O token nunca é escrito em nenhum ficheiro do projecto nem fica no histórico do Git.

### Rota B — tu fazes o push

No teu computador, com o projecto exportado:

```bash
cd teemz-shop
git init && git add -A && git commit -m "Tee Mz storefront"
git branch -M main
git remote add origin https://github.com/hernanio/teemz-shop.git
git push -u origin main
```

Depois: Vercel → **Add New… → Project → Import Git Repository** → `teemz-shop`.
Se o preset não vier sozinho: Framework **Vite**, Build `npm run build`, Output `dist`,
Root `.` (Node 20+).

> Se a app da Vercel no GitHub estiver limitada a "repositórios seleccionados",
> acrescenta o `teemz-shop` em github.com/settings/installations antes de importar.

---

## 2. Domínio `teemz.shop`

O domínio **não está registado** (nenhum DNS do mundo responde por ele). Ordem a seguir:

1. Comprar `teemz.shop` — na própria Vercel (Domains → Buy, o mais simples, liga-se sozinho)
   ou num registrador (Porkbun, Namecheap, Cloudflare, GoDaddy).
2. Apontar o DNS para a Vercel, uma destas formas:
   - **Nameservers** (recomendado, cobre `teemz.shop` e `www.teemz.shop`):
     ```
     ns1.vercel-dns.com
     ns2.vercel-dns.com
     ```
   - **Registos directos**, se quiseres manter o DNS no registrador:
     ```
     A      @      216.198.79.1        (alternativa: 76.76.21.21)
     A      @      64.29.17.1
     CNAME  www    c045ccba70c27a50.vercel-dns-017.com.
     ```
3. O domínio já está na conta e ligado ao `teemz-shop`, por isso basta a propagação
   (5 min a algumas horas). Confirmo com uma consulta DNS depois.

Enquanto o domínio não existir, o site fica acessível no URL gratuito
`teemz-shop.vercel.app` (e nos URLs de cada deployment).

---

## 3. Alterações futuras

Com o repositório ligado, o ciclo é: alteração no código → `git commit` → `git push`
→ a Vercel reconstrói e publica em ~30 s. Nada mais a fazer à mão.
