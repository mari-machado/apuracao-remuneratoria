# Sistema de cálculo de diferenças remuneratórias

Aplicação web para simular diferenças remuneratórias por período e FOPAG. A tela permite dividir períodos, impede datas duplicadas entre folhas e exporta um demonstrativo Excel (`.xlsx`) com detalhamento e subtotais.

## Requisitos

- Node.js 20 ou superior
- npm

## Executar localmente

```bash
npm ci
npm run dev
```

O Vite informa no terminal o endereço local da aplicação.

## Build de produção

```bash
npm run build
npm run preview
```

O build é criado em `dist/`. Essa pasta é gerada automaticamente e não deve ser commitada.

## Dados e privacidade

Esta versão é somente frontend: os cálculos salvos ficam no `localStorage` do navegador e não são enviados a um servidor nem compartilhados entre usuários. O GitHub Pages não fornece autenticação ou banco de dados para esta aplicação.

Os valores iniciais do projeto são demonstrativos e fictícios. Antes de inserir ou salvar dados reais, considere que eles permanecem no navegador utilizado. Não publique informações pessoais ou remuneratórias em um site público, nem as inclua no código-fonte ou em capturas de tela.
