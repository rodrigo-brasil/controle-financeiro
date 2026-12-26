# Controle de despesas

Planeje um valor por categoria, lance as despesas e veja quanto sobra no mês.

**[Abrir o app](https://controle-financeiro-taupe.vercel.app/)** · **[Ver com dados de exemplo](https://controle-financeiro-taupe.vercel.app/?exemplo)**

![Tela do app: quanto sobra no mês, barra de gastos por categoria, categorias e despesas](docs/preview.webp)

## O que faz

- Mostra quanto sobra no mês e em que categoria o dinheiro foi gasto.
- Avisa quando uma categoria ou o mês passa do planejado.
- Cria, edita e apaga categorias e despesas, com opção de desfazer ao apagar.
- Copia as categorias do mês anterior.
- Compara o gasto e o planejado dos últimos seis meses.
- Funciona em português e inglês, no claro e no escuro, no celular e só com o teclado.

Os dados ficam no `localStorage` do navegador. Nada é enviado para um servidor.

## Como foi feito

React com Context API e `useReducer`, Vite e CSS puro.

| Pasta | O que tem |
| --- | --- |
| `src/state` | regras do app em funções puras, dados salvos e dados de exemplo |
| `src/components` | as partes da tela |
| `src/lib` | dinheiro (somas em centavos) e datas (sem erro de fuso) |
| `src/text` | textos em português e inglês |

As cores das categorias foram checadas para daltonismo, e cada cor aparece sempre com o nome.

## Rodar

```bash
npm install
npm run dev     # desenvolvimento
npm test        # testes das regras
npm run build   # versão final em dist/
```
