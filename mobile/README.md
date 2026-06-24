# NutriOmni 🥗 (mobile)

App de dieta completo em **React Native + Expo**, para rodar no seu celular. Funciona **100% offline** — todos os dados ficam salvos no próprio aparelho (AsyncStorage), sem login e sem internet.

## ✨ Funcionalidades

- **Painel** — anel de calorias restantes, barras de macros, hidratação, sequência de dias, peso e IMC.
- **Diário alimentar** — registro por refeição (café, almoço, lanche, jantar) com navegação por dia; segure um item para remover.
- **Banco de alimentos** — ~39 alimentos brasileiros já embutidos (base TACO/USDA) + criação/edição dos seus próprios.
- **Controle de água** — botões rápidos (+250/+500 ml) com meta diária.
- **Peso & progresso** — gráfico de evolução (SVG), IMC, variação total e histórico.
- **Perfil & metas** — calcula **TMB** (Mifflin-St Jeor), **gasto total (GET)** e **meta calórica** pelo objetivo (emagrecer / manter / ganhar), com distribuição de macros configurável.

## 📱 Como rodar no celular (Expo Go)

1. Instale o app **Expo Go** na Play Store / App Store.
2. No computador, dentro da pasta do projeto:
   ```bash
   npm install
   npx expo start
   ```
3. **Android:** abra o Expo Go e escaneie o QR code do terminal.
   **iPhone:** escaneie o QR code com a câmera e toque na notificação.

> Celular e computador precisam estar na **mesma rede Wi-Fi**. Se a rede bloquear a conexão,
> rode `npx expo start --tunnel`.

## 🛠️ Stack

- **Expo SDK 56** + **React Native 0.85** + **React 19** + **TypeScript**
- **React Navigation** (bottom tabs)
- **AsyncStorage** (persistência local)
- **react-native-svg** (anéis e gráficos) + **@expo/vector-icons**

## 📂 Estrutura

```
App.tsx              # navegação por abas + providers
lib/
  store.tsx          # estado global + persistência (AsyncStorage)
  nutrition.ts       # cálculos (TMB, GET, macros, IMC)
  foods.ts           # banco de alimentos embutido
  types.ts, date.ts, theme.ts
components/           # Card, ProgressRing, MacroBar, WeightChart, AddFoodSheet
screens/             # Dashboard, Diary, Foods, Weight, Profile
```

## 📦 Gerar APK (opcional, depois)

Para um app instalável no Android sem o Expo Go:

```bash
npm install -g eas-cli
eas build -p android --profile preview
```

> Os macros de cada registro do diário são "congelados" no momento do lançamento — editar ou
> excluir um alimento depois não altera o histórico já registrado.
