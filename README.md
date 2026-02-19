# Navegação com Expo Router

Projeto de estudo dos fundamentos de navegação com **Expo Router**, explorando na prática os principais padrões de navegação em React Native: Stack, Tabs e Drawer, além de rotas dinâmicas e a API de navegação programática.

---

## Tecnologias

- [React Native](https://reactnative.dev/) 0.81.5
- [Expo](https://expo.dev/) ~54
- [Expo Router](https://docs.expo.dev/router/introduction/) ~6
- [React Navigation](https://reactnavigation.org/) (Drawer & Native)
- TypeScript (modo strict)
- Material Icons (`@expo/vector-icons`)

---

## Como executar

```bash
# Instalar dependências
npm install

# Iniciar o projeto
npx expo start
```

---

## Estrutura do Projeto

```
src/
└── app/
    ├── _layout.tsx                        # Layout raiz — Stack (sem header)
    ├── index.tsx                          # Tela inicial — Login / Criar conta
    ├── signUp.tsx                         # Tela de cadastro
    └── (drawer)/                          # Grupo Drawer (menu lateral)
        ├── _layout.tsx                    # Layout do Drawer
        ├── configs.tsx                    # Tela de Configurações
        └── (tabs)/                        # Grupo Tabs (abas inferiores)
            ├── _layout.tsx                # Layout das Tabs
            ├── index.tsx                  # Aba — Lista de Produtos
            ├── order.tsx                  # Aba — Pedidos
            └── product/                   # Rota aninhada (oculta da tab bar)
                ├── _layout.tsx            # Layout Stack do produto
                └── [id].tsx               # Detalhe do Produto (rota dinâmica)
```

---

## Arquitetura Visual

```
┌─────────────────────────────────────────────────────┐
│                   Stack (raiz)                      │
│                _layout.tsx                          │
│                                                     │
│  ┌──────────┐   ┌──────────────────────────────┐   │
│  │ index.tsx│   │      (drawer)/_layout.tsx     │   │
│  │          │   │                              │   │
│  │ [Login]  │   │  ╔══════════════════════════╗│   │
│  │          │   │  ║  Menu Lateral (Drawer)   ║│   │
│  │ signUp.  │   │  ║                          ║│   │
│  │ tsx      │   │  ║  🏠 Início → (tabs)      ║│   │
│  │          │   │  ║  ⚙️  Configs → configs.tsx║│   │
│  └──────────┘   │  ╚══════════════════════════╝│   │
│                 │                              │   │
│                 │  ┌────────────────────────┐  │   │
│                 │  │  (tabs)/_layout.tsx    │  │   │
│                 │  │                        │  │   │
│                 │  │  ┌────────┬─────────┐  │  │   │
│                 │  │  │Produtos│ Pedidos │  │  │   │
│                 │  │  │(index) │(order)  │  │  │   │
│                 │  │  └────────┴─────────┘  │  │   │
│                 │  │                        │  │   │
│                 │  │  product/ (Stack)      │  │   │
│                 │  │  └── [id].tsx          │  │   │
│                 │  │      (rota dinâmica)   │  │   │
│                 │  └────────────────────────┘  │   │
│                 └──────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

### Fluxo de Navegação

```
index (Login)
  ├── router.navigate("/(drawer)/(tabs)") → Produtos
  └── router.navigate("/signUp")          → Cadastro
        └── router.back()                 → ← volta ao Login

(drawer) Menu Lateral
  ├── Início      → (tabs)/index.tsx  (Lista de Produtos)
  └── Configurações → configs.tsx

(tabs) Abas
  ├── Produtos  → index.tsx
  │     └── router.navigate("/product/52") → product/[id].tsx
  └── Pedidos   → order.tsx
```

---

## Tipos de Navegação

### Stack

O **Stack** empilha telas em cima umas das outras, como uma pilha de cartas. Ao navegar para uma nova tela, ela é colocada no topo da pilha. Ao voltar, a tela do topo é removida.

**Comportamento:** ao navegar para frente a tela é empilhada; ao pressionar voltar, ela é desempilhada.

**Quando usar:** fluxos lineares (login → cadastro → home, detalhes de um item, etc.).

```tsx
// src/app/_layout.tsx
import { Stack } from "expo-router";

export default function Layout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

Neste projeto, o Stack raiz gerencia as rotas de autenticação (`index` e `signUp`) e o grupo `(drawer)`. Há também um Stack interno em `product/` para o detalhe do produto.

---

### Tabs

O **Tabs** exibe uma barra de abas (geralmente na parte inferior), permitindo alternar entre telas de forma não-linear — sem empilhamento, cada aba mantém seu próprio estado.

**Comportamento:** troca de aba não empilha nem destrói a tela anterior; ela permanece "viva" em segundo plano.

**Quando usar:** seções principais do app que o usuário alterna frequentemente (Home, Pedidos, Perfil).

```tsx
// src/app/(drawer)/(tabs)/_layout.tsx
import { Tabs } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarLabelPosition: "beside-icon" }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Produtos",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="list" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="order"
        options={{
          title: "Pedidos",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="shopping-bag" color={color} size={size} />
          ),
        }}
      />
      {/* Oculta a rota "product" da tab bar */}
      <Tabs.Screen name="product" options={{ href: null }} />
    </Tabs>
  );
}
```

> **`href: null`** — remove a aba da tab bar sem desativar a rota. Útil para sub-rotas (como `product/[id]`) que existem dentro do grupo de tabs mas não devem aparecer como aba.

---

### Drawer

O **Drawer** (gaveta) é um menu lateral que desliza da borda da tela. Ideal para navegação principal entre seções distintas do aplicativo.

**Comportamento:** o usuário abre o menu deslizando da borda ou tocando em um ícone de menu (hamburger); ao selecionar um item, navega para a tela correspondente.

**Quando usar:** apps com várias seções de nível superior (Dashboard, Configurações, Perfil, Ajuda).

```tsx
// src/app/(drawer)/_layout.tsx
import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { MaterialIcons } from "@expo/vector-icons";

export default function DrawerLayout() {
  return (
    <GestureHandlerRootView>
      <Drawer screenOptions={{ title: "Fundamentos Expo Router" }}>
        <Drawer.Screen
          name="(tabs)"
          options={{
            drawerLabel: "Início",
            drawerIcon: ({ color, size }) => (
              <MaterialIcons name="home" size={size} color={color} />
            ),
          }}
        />
        <Drawer.Screen
          name="configs"
          options={{
            drawerLabel: "Configurações",
            drawerIcon: ({ color, size }) => (
              <MaterialIcons name="settings" size={size} color={color} />
            ),
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}
```

> O `GestureHandlerRootView` é obrigatório para que os gestos de arrastar funcionem corretamente no Drawer.

---

### Comparativo

| Navegação | Estrutura           | Comportamento                         | Caso de uso típico                    |
|-----------|---------------------|---------------------------------------|---------------------------------------|
| Stack     | Pilha de telas      | Empilha / desempilha (push / pop)     | Fluxos lineares, detalhes de itens    |
| Tabs      | Abas fixas          | Troca de contexto sem destruir estado | Seções principais do app              |
| Drawer    | Menu lateral oculto | Abre / fecha com gesto ou botão       | Navegação global entre seções         |

---

## Roteamento Programático

O Expo Router expõe o objeto `router` para navegação imperativa (disparada por código, não por links declarativos).

```tsx
import { router } from "expo-router";
```

### `router.push(href)`

Empilha uma nova tela no topo da pilha Stack. Mesmo que a rota já esteja na pilha, uma nova instância dela é adicionada.

```tsx
router.push("/signUp");
// A tela de cadastro é empilhada sobre a atual.
// Ao pressionar voltar, retorna para a tela anterior.
```

**Quando usar:** quando você quer que o usuário possa voltar para a tela de origem (ex: abrir um detalhe que permite retornar à lista).

---

### `router.navigate(href)`

Navega para uma rota de forma inteligente:
- Se a rota já existe na pilha, **volta** até ela (sem duplicar).
- Se não existe, **empilha** como um push.

```tsx
router.navigate("/(drawer)/(tabs)");   // vai para a tela de Produtos
router.navigate("/product/52");        // vai para o produto 52
```

**Quando usar:** é a opção mais segura para a maioria dos casos, pois evita duplicação de telas na pilha.

---

### `router.replace(href)`

Substitui a tela atual pela nova rota, sem deixar a tela anterior na pilha. O usuário não consegue voltar para a tela substituída.

```tsx
router.replace("/(drawer)/(tabs)");
// Após login bem-sucedido: substitui a tela de Login
// pela tela principal — o botão "voltar" não retorna ao Login.
```

**Quando usar:** após login, após onboarding, ou em qualquer fluxo onde não faz sentido o usuário retroceder.

---

### `router.back()`

Volta para a tela anterior na pilha (equivalente ao botão "voltar" do dispositivo).

```tsx
router.back();
// Na tela signUp: volta para index (Login)
```

**Quando usar:** para implementar botões "Voltar" customizados ou lógica de retorno manual.

---

### `router.canGoBack()`

Retorna `true` se existe uma tela anterior na pilha para a qual é possível voltar; `false` se for a primeira tela da pilha.

```tsx
if (router.canGoBack()) {
  router.back();
} else {
  router.replace("/"); // fallback caso não haja histórico
}
```

**Quando usar:** antes de chamar `router.back()` para evitar erros ao tentar voltar quando não há histórico de navegação.

---

### `router.dismiss(count?)`

Descarta a tela atual (ou múltiplas telas) do modal Stack. Diferente de `back()`, funciona especificamente com apresentações modais.

```tsx
router.dismiss();      // fecha o modal atual
router.dismiss(2);     // fecha os 2 últimos modais empilhados
```

**Quando usar:** para fechar modais ou apresentações sheet.

---

### `router.dismissAll()`

Descarta todos os modais abertos, voltando para a tela base da pilha.

```tsx
router.dismissAll();
```

**Quando usar:** para limpar toda a pilha de modais de uma vez (ex: após concluir um fluxo multi-etapa em modais).

---

### Comparativo dos métodos

| Método              | Empilha | Permite voltar | Duplica rota | Caso de uso                          |
|---------------------|---------|----------------|--------------|--------------------------------------|
| `router.push()`     | Sim     | Sim            | Sim          | Navegar abrindo nova entrada na pilha|
| `router.navigate()` | Sim*    | Sim            | Não          | Navegação geral (preferida)          |
| `router.replace()`  | Não     | Não            | Não          | Pós-login, substituir tela atual     |
| `router.back()`     | Não     | —              | —            | Voltar manualmente                   |
| `router.canGoBack()`| —       | —              | —            | Verificar se pode voltar             |
| `router.dismiss()`  | Não     | Não            | —            | Fechar modal                         |
| `router.dismissAll()`| Não   | Não            | —            | Fechar todos os modais               |

> \* Se a rota já existe na pilha, `navigate` volta até ela em vez de empilhar novamente.

---

## Rotas Dinâmicas e `useLocalSearchParams`

### Rotas Dinâmicas `[param]`

Arquivos com colchetes no nome (`[id].tsx`) criam rotas dinâmicas — uma única tela que aceita diferentes valores no segmento da URL.

```
product/[id].tsx  →  /product/1
                  →  /product/52
                  →  /product/abc
```

Para navegar passando o parâmetro:

```tsx
router.navigate("/product/52");
// ou usando template string para valores dinâmicos:
router.navigate(`/product/${produto.id}`);
```

---

### `useLocalSearchParams`

Hook do Expo Router que captura os **parâmetros da rota atual** — tanto segmentos dinâmicos (`[id]`) quanto query strings (`?filtro=novo`).

```tsx
// src/app/(drawer)/(tabs)/product/[id].tsx
import { useLocalSearchParams } from "expo-router";

export default function ProductDetails() {
  const { id } = useLocalSearchParams();

  return <Text>Produto: {id}</Text>;
  // Ao navegar para /product/52 → exibe "Produto: 52"
}
```

**`useLocalSearchParams` vs `useGlobalSearchParams`**

| Hook                      | Escopo                  | Quando usar                                              |
|---------------------------|-------------------------|----------------------------------------------------------|
| `useLocalSearchParams()`  | Componente atual        | Na maioria dos casos — retorna params da tela local      |
| `useGlobalSearchParams()` | Toda a URL ativa        | Quando um componente fora da rota precisa ler os params  |

Prefira sempre `useLocalSearchParams` para evitar re-renders desnecessários causados por mudanças em outras rotas.

---

## Referências

- [Expo Router — Introdução](https://docs.expo.dev/router/introduction/)
- [Expo Router — Navegação](https://docs.expo.dev/router/navigating-pages/)
- [Expo Router — Rotas Dinâmicas](https://docs.expo.dev/router/advanced/dynamic-routes/)
- [Expo Router — useLocalSearchParams](https://docs.expo.dev/router/reference/hooks/#uselocalsearchparams)
- [React Navigation — Drawer](https://reactnavigation.org/docs/drawer-navigator/)
- [React Navigation — Stack](https://reactnavigation.org/docs/stack-navigator/)
- [React Navigation — Tabs](https://reactnavigation.org/docs/bottom-tab-navigator/)
