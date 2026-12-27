# Valorant

Catálogo interativo e não oficial de Valorant, desenvolvido para o portfólio de Luan Ferreira. Esta versão é uma modernização independente do projeto [original](https://github.com/luanferreirab/Valorant)`.

## Preview

![Preview do Valorant Protocol mostrando o seletor de agentes](docs/project-preview.png)

## Funcionalidades

- Dossiês de agentes com seleção, classes e descrição de habilidades.
- Arsenal com categorias, preços, estatísticas de dano e seleção de skins por arma.
- Mapas com informações, regiões e plantas táticas quando fornecidas pela API.
- Pesquisa por nome ou categoria, filtros, navegação anterior/próximo e favoritos locais.
- Interface adaptável a dispositivos móveis, navegação por teclado e preferência de movimento reduzido.
- API pública Valorant API em português do Brasil, com snapshot local dos dados para indisponibilidade temporária. As imagens continuam externas e precisam de conexão. Não há autenticação nem dados de partidas.

## Executar

Requisitos: Node.js 20 ou superior e npm.

```bash
npm ci
npm run dev
```

Abra http://localhost:3000.

### Validação e produção

```bash
npm run typecheck
npm run build
npm test
npm start
```

O build gera o diretório estático `out/`, que pode ser publicado em um serviço de hospedagem estática. Para Vercel, importe o repositório e use o preset Next.js (ou exportação estática com diretório de saída `out`). As URLs das imagens e a API são externas.

## Estrutura

```
src/
  components/Protocol.tsx  # Interface e componentes de detalhe
  data/catalog.json       # Snapshot de dados obtido em 27/12/2026
  data/weapon-skins.json  # Skins e imagens por arma
  lib/catalog.ts          # API, filtros auxiliares e normalização
  pages/                 # Pages Router e metadados
  styles/globals.scss    # Design responsivo e animações
  types/catalog.ts        # Entidades tipadas
public/font/             # Fontes reaproveitadas do projeto original
```

## O que mudou

O projeto original utilizava Next.js 13.4.19, React 18.2, Sass, TypeScript, Swiper e uma página de agentes. A versão atual mantém Pages Router, React, Sass, TypeScript, Phosphor Icons, Valorant API e Swiper, atualiza Next.js para 15.5.31, inclui arsenal e mapas, e permite explorar skins no painel de cada arma.

Para manter a instalação simples, o projeto usa animações CSS e estado React, sem bibliotecas de animação adicionais. O estado dos favoritos é armazenado apenas no navegador. A data e os itens disponíveis no snapshot refletem a consulta à API, não necessariamente o conteúdo competitivo ativo no jogo.

## Créditos

Este é um projeto de fãs/portfólio, sem vínculo com a Riot Games. Nomes, imagens e demais conteúdos de Valorant são de seus respectivos titulares. Dados e URLs de mídia: [Valorant API](https://valorant-api.com/). Respeite os termos aplicáveis antes de redistribuir ou publicar. O repositório original permanece intacto.
