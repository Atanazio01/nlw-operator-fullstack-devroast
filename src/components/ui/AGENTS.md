# Padrões de Componentes UI

## Estrutura de Arquivos

```
src/components/ui/
├── button.tsx
├── input.tsx
└── ...
```

## Padrões Obrigatórios

### 1. Named Exports

Sempre use named exports, nunca default exports:

```typescript
// ✅ Correto
export { Button }
export { buttonVariants }

// ❌ Errado
export default Button
```

### 2. Uso de cva (class-variance-authority)

Use `cva` para definir variantes do componente. Não use `twMerge` manualmente.

```typescript
import { cva, type VariantProps } from "class-variance-authority"

export const buttonVariants = cva(
  "classes base aqui",
  {
    variants: {
      variant: {
        default: "classes para variant default",
        secondary: "classes para variant secondary",
      },
      size: {
        default: "classes para size default",
        large: "classes para size large",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}
```

### 3. Extensão de Props Nativas

Extenda as propriedades nativas do elemento HTML correspondente:

```typescript
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}
```

### 4. Componente com forwardRef

Use `React.forwardRef` para permitir referência ao elemento DOM:

```typescript
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={buttonVariants({ variant, size, className })}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"
```

### 5. Fonte JetBrains Mono

Todos os componentes de UI devem usar a fonte JetBrains Mono definida no layout:

```typescript
"font-[family-name:var(--font-jetbrains-mono)] text-[13px] font-medium"
```

### 6. Propriedades de Tamanho

Sempre inclua as variantes de tamanho:
- `default` - tamanho padrão
- `large` - tamanho maior
- `small` - tamanho menor

### 7. Arquivo de Utils

Mantenha a função `cn()` em `src/lib/utils.ts` para casos onde não está usando cva:

```typescript
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

## Bibliotecas Necessárias

```bash
pnpm add clsx tailwind-merge class-variance-authority
```
