# ViRead

Extensão de navegador que ajuda na leitura de páginas web para quem tem dificuldade com o conteúdo como ele aparece na tela. A ideia é pegar a página, tirar o que atrapalha (menus, banners, anúncios, popups) e entregar o texto numa ordem de leitura coerente, com opção de ouvir em voz alta.

Projeto em fase inicial. Já existe uma primeira versão que funciona no Chrome (ver "Testando"), mas ainda é bem crua.

## Testando

Não tem build nem dependência. Para carregar no Chrome:

1. Abra `chrome://extensions` e ligue o "Modo do desenvolvedor".
2. Clique em "Carregar sem compactação" e escolha a pasta deste repositório.
3. Abra uma página de texto (notícia, blog, documentação), clique no ícone do ViRead e em "Ler esta página".

No leitor: clique num parágrafo para começar dali, espaço pausa e retoma, Esc fecha.

## Por que isso

Muita página é difícil de ler com leitor de tela ou com qualquer ajuda de leitura. O HTML nem sempre segue a ordem em que a gente lê: o conteúdo principal fica no meio de barras laterais, cabeçalhos repetidos e blocos de publicidade, e a ordem do DOM pode não bater com a ordem visual. Quem depende de síntese de voz acaba ouvindo tudo isso misturado.

O ViRead tenta resolver só essa parte: achar o conteúdo que importa, ordenar e ler.

## O que a extensão deve fazer

- Extrair o conteúdo principal da página aberta e montar uma versão em texto estruturado (título, subtítulos, parágrafos, listas, tabelas simples), na ordem de leitura.
- Mostrar essa versão num painel limpo, com tamanho de fonte, espaçamento e contraste ajustáveis.
- Ler o texto em voz alta com síntese de voz, com controle de velocidade, pausa e pular por parágrafo ou seção.
- Destacar o trecho que está sendo lido.
- Funcionar em português como idioma principal.

Fora do escopo por enquanto: resumo com IA, tradução, leitura de PDF, suporte a mobile.

## Como pretendo montar

Ainda em aberto, mas o rascunho é este:

1. **Content script** roda na página, identifica o conteúdo principal e devolve uma estrutura (lista de blocos com tipo e texto). Pretendo partir de uma biblioteca de extração de conteúdo já existente em vez de escrever heurísticas do zero, e comparar com o que o próprio navegador faz no modo leitura.
2. **Painel de leitura** (popup ou side panel) recebe essa estrutura e renderiza o texto.
3. **Síntese de voz** pela Web Speech API (`speechSynthesis`), para começar. Se a qualidade das vozes em português for ruim em algum navegador, avaliar alternativa.
4. **Configurações** guardadas no `storage` da extensão (velocidade, fonte, tema).

Alvo inicial: Chrome e navegadores baseados em Chromium (Manifest V3). Firefox fica para depois.

## Estrutura prevista

```
viread/
├── manifest.json
├── src/
│   ├── content/
│   │   ├── extract.js   # extração do conteúdo da página
│   │   └── reader.js    # painel de leitura + voz
│   └── popup/           # botão que abre o leitor
└── README.md
```

Por enquanto o painel e a voz ficam juntos no `reader.js`. Se crescer, separo.

## Roteiro

- [x] Extração básica do conteúdo principal em páginas de texto (heurística própria, sem biblioteca)
- [x] Painel de leitura com ajustes visuais (fonte, tema claro/escuro)
- [x] Leitura em voz alta com controles (ler/pausar, anterior/próximo, velocidade)
- [x] Destaque do trecho lido
- [ ] Trocar a heurística por uma biblioteca de extração, se ela se sair melhor
- [ ] Testes em páginas reais e com leitores de tela
- [ ] Tratar casos difíceis: páginas com conteúdo carregado dinamicamente, tabelas, código
- [ ] Publicar na loja de extensões

## Perguntas em aberto

- Qual biblioteca de extração dá o melhor resultado em páginas em português?
- Como lidar com sites que montam o conteúdo via JavaScript depois do carregamento?
- Vale a pena conversar com pessoas que usam leitor de tela no dia a dia antes de fechar a interface?

## Autor

Danilo Martins Compasso, estudante de Sistemas de Informação no IFG (Goiânia).
