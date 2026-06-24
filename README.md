# NutriOmni — App de Dieta 🥗

Aplicativo de dieta completo em duas versões, no mesmo repositório:

| Pasta | Versão | Stack | Como rodar |
| ----- | ------ | ----- | ---------- |
| [`mobile/`](./mobile) | **App de celular** (Expo Go) | React Native + Expo SDK 56, dados **offline** (AsyncStorage) | `cd mobile && npm install && npx expo start` |
| [`web/`](./web) | **App web** | Next.js 15 + Prisma/SQLite + Tailwind | `cd web && npm install && npm run setup && npm run dev` |

## ✨ Funcionalidades (ambas as versões)

- **Metas inteligentes** — cálculo de **TMB** (Mifflin-St Jeor), **gasto total (GET)** pelo nível de atividade e **meta calórica** conforme o objetivo (emagrecer / manter / ganhar), com distribuição de macros configurável.
- **Painel** — anel de calorias, barras de macros, hidratação, sequência de dias, peso e IMC.
- **Diário alimentar** — registro por refeição (café, almoço, lanche, jantar) com navegação por dia.
- **Banco de alimentos** — ~39 alimentos brasileiros embutidos (base TACO/USDA) + alimentos próprios.
- **Controle de água** e **acompanhamento de peso** com gráfico de evolução.

## 📱 Rodar no celular (mais rápido)

```bash
cd mobile
npm install
npx expo start
```

Instale o **Expo Go** no celular e escaneie o QR code. Celular e PC na mesma rede Wi-Fi
(ou use `npx expo start --tunnel`).

## 💻 Rodar a versão web

```bash
cd web
npm install
npm run setup   # cria o banco SQLite + popula alimentos e conta demo
npm run dev     # http://localhost:3015
```

Conta demo: `demo@nutriomni.com` / `demo123`.

---

> A versão **mobile** guarda os dados localmente no aparelho (sem login). A versão **web** usa
> banco SQLite com login multi-usuário. Os macros de cada registro do diário são "congelados" no
> momento do lançamento.
