# NutriOmni 🥗

Aplicativo de dieta completo: calcule suas metas calóricas, registre o que come, controle a água e acompanhe seu peso — tudo em um só lugar.

## ✨ Funcionalidades

- **Login e cadastro** — autenticação com JWT em cookie httpOnly (multi-usuário).
- **Perfil & metas** — calcula automaticamente:
  - Taxa metabólica basal (TMB) pela fórmula de **Mifflin-St Jeor**;
  - Gasto energético total (GET) pelo nível de atividade;
  - Meta calórica diária conforme o objetivo (emagrecer / manter / ganhar massa);
  - Distribuição de macros (proteínas, carboidratos, gorduras) configurável.
- **Painel** — anéis e barras de progresso de calorias, macros, hidratação, sequência de dias, peso e IMC.
- **Diário alimentar** — registro por refeição (café, almoço, lanche, jantar) com navegação por dia.
- **Banco de alimentos** — ~40 alimentos brasileiros já cadastrados (base TACO/USDA) + criação de alimentos próprios.
- **Controle de água** — adicione copos rapidamente e acompanhe a meta diária.
- **Peso & progresso** — gráfico de evolução, IMC, variação total e histórico.

## 🛠️ Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Prisma** + **SQLite** (banco local, zero configuração)
- **Tailwind CSS** + **lucide-react**
- **jose** (JWT) + **bcryptjs**

## 🚀 Como rodar

```bash
npm install
npm run setup   # gera o client, cria o banco e popula alimentos + conta demo
npm run dev     # http://localhost:3015
```

### Conta de demonstração

| E-mail               | Senha     |
| -------------------- | --------- |
| `demo@nutriomni.com` | `demo123` |

Já vem com perfil preenchido, histórico de peso, água e diário do dia para você ver o app "vivo".

## 📜 Scripts

| Script           | Descrição                                            |
| ---------------- | ---------------------------------------------------- |
| `npm run dev`    | Servidor de desenvolvimento (porta **3015**)         |
| `npm run build`  | Build de produção                                    |
| `npm run setup`  | Prisma generate + db push + seed                     |
| `npm run db:seed`| Popula alimentos e conta demo                        |
| `npm run db:studio` | Abre o Prisma Studio                              |
| `npm run db:reset` | Recria o banco do zero e popula novamente          |

## 📂 Estrutura

```
app/
  (app)/              # área autenticada (painel, diário, alimentos, peso, perfil)
  api/                # rotas: auth, profile, foods, diary, water, weight, dashboard
  login/              # tela de entrada/cadastro
components/           # AppShell, ProgressRing, WeightChart, AddFoodModal, Modal...
lib/                  # auth, db (prisma), nutrition (cálculos), utils, types
prisma/               # schema + seed
```

> Os macros de cada registro do diário são "congelados" no momento do lançamento — editar ou
> excluir um alimento depois não altera o histórico já registrado.
