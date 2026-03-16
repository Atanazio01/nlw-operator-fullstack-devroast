# Especificação: Code Editor com Syntax Highlighting

## Pesquisa

### Bibliotecas para Syntax Highlighting

| Biblioteca | Prós | Contras |
|------------|------|---------|
| **Shiki** | Beautiful output, TextMate grammars, já instalado no projeto | Não tem auto-detecção de linguagem |
| Prism.js | Leve, popular | Menos preciso que Shiki |
| Highlight.js | Auto-detecção nativa, leve | Estilo menos customizável |

**Recomendação**: Usar **Shiki** (já instalado) + **highlight.js** apenas para detecção de linguagem.

### shiki no Client-Side

Shiki pode ser usado em componentes cliente usando o bundle `shiki/bundle/web`:

```typescript
import { codeToHtml, createHighlighter } from 'shiki/bundle/web'

// Inicializar highlighter
const highlighter = await createHighlighter({
  langs: ['javascript', 'typescript', 'python', 'rust', 'go', 'java', 'cpp'],
  themes: ['vesper'], // tema escuro do projeto
})

// Highlight
const html = highlighter.codeToHtml(code, { lang: 'javascript', theme: 'vesper' })
```

### Detecção Automática de Linguagem

Shiki **não** oferece detecção automática. Opções:

| Biblioteca | Tamanho | Instalação | Linguagens |
|------------|---------|------------|------------|
| **highlight.js** | ~50KB | `pnpm add highlight.js` | 190+ |
| flourite | ~15KB | `pnpm add flourite` | ~20 |
| lang-detector | ~10KB | `pnpm add lang-detector` | 10 |

**Recomendação**: Usar **highlight.js** apenas para detecção (`highlight.js/lib/core`). Não precisa renderizar - só usar `highlight.detectLanguage(code)`.

---

## Implementação

### Arquivo: `src/components/ui/code-editor.tsx`

#### Estado Necessário
```typescript
const [highlightedCode, setHighlightedCode] = useState('')
const [language, setLanguage] = useState('text')
const [isLoading, setIsLoading] = useState(false)
```

#### Funcionalidades

1. **Syntax Highlighting em Tempo Real**
   - Usar `shiki/bundle/web` para highlight no cliente
   - Debounce de ~300ms para evitar highlight a cada keystroke

2. **Detecção Automática de Linguagem**
   - Usar `highlight.js/lib/core` para detectar linguagem
   - Chamar apenas quando o código mudar significativamente (debounce)

3. **Seleção Manual de Linguagem**
   - Adicionar dropdown/picker para usuário escolher linguagem
   - Linguagens suportadas: javascript, typescript, python, rust, go, java, cpp, html, css, sql, json, markdown

4. **Interface**
   - Header com macOS dots + selector de linguagem
   - Editor com syntax highlighting (sobreposição de textarea)
   - Line numbers

#### Estratégia de Renderização

Duas opções para implementar editor com highlight:

**Opção A: Editor Overlay**
- Textarea transparente sobre div com código highlightado
- Mais complexo para alinhar caracteres

**Opção B: contenteditable**
- Usar div contenteditable em vez de textarea
- Shiki renderiza o conteúdo, usuário edita sopra

**Opção C: Shiki como preview (Recomendada)**
- Textarea simples para edição
- Preview highlightado abaixo ou em modo visualização
- Mais simples de implementar

#### Tema

Usar tema **github-dark** (bundled com Shiki) para manter consistência visual.

---

## TODO

### Fase 1: Setup
- [x] Instalar `highlight.js` para detecção de linguagem
- [x] Criar utilitário de detecção em `src/lib/language-detector.ts`

### Fase 2: CodeEditor Enhancement
- [x] Modificar `CodeEditor` para usar Shiki client-side
- [x] Adicionar estado de linguagem
- [x] Implementar detecção automática ao colar código
- [x] Adicionar dropdown de seleção de linguagem

### Fase 3: UX
- [x] Adicionar debounce para highlight
- [ ] Loading state durante highlight
- [x] Fallback para "text" quando linguagem não detectada

---

## Referências

- Shiki Web Bundle: https://shiki.style/guide/bundles
- highlight.js auto-detection: https://highlightjs.readthedocs.io/
- Code do ray-so: https://github.com/raycast/ray-so
