import {
  AnalysisCardBadge,
  AnalysisCardContent,
  AnalysisCardDescription,
  AnalysisCardRoot,
  AnalysisCardTitle,
} from "@/components/ui/analysis-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlock } from "@/components/ui/code-block";
import { DiffLine } from "@/components/ui/diff-line";
import {
  LeaderboardRow,
  LeaderboardRowCode,
  LeaderboardRowLanguage,
  LeaderboardRowRank,
  LeaderboardRowScore,
} from "@/components/ui/leaderboard-row";
import { ScoreRing } from "@/components/ui/score-ring";
import { Toggle } from "@/components/ui/toggle";

export default function ComponentsPage() {
  const buttonVariants = [
    "default",
    "secondary",
    "outline",
    "ghost",
    "destructive",
  ] as const;
  const buttonSizes = ["small", "default", "large"] as const;
  const buttonVariantLabels: Record<(typeof buttonVariants)[number], string> = {
    default: "Primary",
    secondary: "Secondary",
    outline: "Outline",
    ghost: "Ghost",
    destructive: "Danger",
  };

  const badgeVariants = [
    "critical",
    "warning",
    "good",
    "needs_serious_help",
  ] as const;

  return (
    <main className="min-h-screen p-8 bg-neutral-950 text-neutral-50">
      <h1 className="font-mono text-3xl font-bold mb-8">UI Components</h1>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">Button</h2>
        <div className="space-y-10">
          <div>
            <h3 className="font-mono text-sm text-neutral-400 mb-4">
              Variants
            </h3>
            <div className="flex flex-wrap gap-4">
              {buttonVariants.map((variant) => (
                <Button key={variant} variant={variant}>
                  {buttonVariantLabels[variant]}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-sm text-neutral-400 mb-4">Sizes</h3>
            <div className="flex flex-wrap items-center gap-4">
              {buttonSizes.map((size) => (
                <Button key={size} size={size}>
                  {size === "default" ? "md" : size.slice(0, 1) + size.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-mono text-sm text-neutral-400 mb-4">
              Matrix: Variant × Size
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-2 text-neutral-400 font-normal text-sm"></th>
                    {buttonSizes.map((size) => (
                      <th
                        key={size}
                        className="text-left p-2 text-neutral-400 font-normal text-sm"
                      >
                        {size === "default"
                          ? "md"
                          : size.slice(0, 1) + size.slice(1)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {buttonVariants.map((variant) => (
                    <tr key={variant}>
                      <td className="p-2 text-sm text-neutral-400">
                        {buttonVariantLabels[variant]}
                      </td>
                      {buttonSizes.map((size) => (
                        <td key={`${variant}-${size}`} className="p-2">
                          <Button variant={variant} size={size}>
                            {variant === "default" ? "primary" : variant}
                            {size === "default" ? "_md" : `_${size}`}
                          </Button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-sm text-neutral-400 mb-4">
              Disabled
            </h3>
            <div className="flex flex-wrap gap-4">
              {buttonVariants.map((variant) => (
                <Button key={variant} variant={variant} disabled>
                  {buttonVariantLabels[variant]}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">Toggle</h2>
        <div className="flex flex-wrap gap-4">
          <Toggle label="roast mode" defaultPressed />
          <Toggle label="roast mode" />
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">Badge</h2>
        <div className="flex flex-wrap gap-4">
          {badgeVariants.map((variant) => (
            <Badge key={variant} variant={variant} />
          ))}
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">AnalysisCard</h2>
        <div className="flex flex-wrap gap-4">
          <AnalysisCardRoot>
            <AnalysisCardContent>
              <AnalysisCardBadge variant="critical" />
              <AnalysisCardTitle>
                using var instead of const/let
              </AnalysisCardTitle>
              <AnalysisCardDescription>
                the var keyword is function-scoped rather than block-scoped,
                which can lead to unexpected behavior and bugs.
              </AnalysisCardDescription>
            </AnalysisCardContent>
          </AnalysisCardRoot>
          <AnalysisCardRoot>
            <AnalysisCardContent>
              <AnalysisCardBadge variant="warning" />
              <AnalysisCardTitle>
                avoid using console.log in production
              </AnalysisCardTitle>
              <AnalysisCardDescription>
                console statements should be removed or replaced with proper
                logging in production environments.
              </AnalysisCardDescription>
            </AnalysisCardContent>
          </AnalysisCardRoot>
          <AnalysisCardRoot>
            <AnalysisCardContent>
              <AnalysisCardBadge variant="good" />
              <AnalysisCardTitle>
                great use of arrow functions
              </AnalysisCardTitle>
              <AnalysisCardDescription>
                concise and modern syntax using arrow functions for better
                readability.
              </AnalysisCardDescription>
            </AnalysisCardContent>
          </AnalysisCardRoot>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">DiffLine</h2>
        <div className="flex flex-col gap-0 w-[560px] border border-neutral-800">
          <DiffLine type="removed" code="var total = 0;" />
          <DiffLine type="added" code="const total = 0;" />
          <DiffLine
            type="context"
            code="for (let i = 0; i < items.length; i++) {"
          />
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">LeaderboardRow</h2>
        <div className="flex flex-col w-[600px] border border-neutral-800">
          <LeaderboardRow>
            <LeaderboardRowRank>#1</LeaderboardRowRank>
            <LeaderboardRowScore>9.8</LeaderboardRowScore>
            <LeaderboardRowCode>
              const add = (a, b) =&gt; a + b;
            </LeaderboardRowCode>
            <LeaderboardRowLanguage>javascript</LeaderboardRowLanguage>
          </LeaderboardRow>
          <LeaderboardRow>
            <LeaderboardRowRank>#2</LeaderboardRowRank>
            <LeaderboardRowScore>7.5</LeaderboardRowScore>
            <LeaderboardRowCode>
              function subtract(a, b) &123; return a - b; &125;
            </LeaderboardRowCode>
            <LeaderboardRowLanguage>javascript</LeaderboardRowLanguage>
          </LeaderboardRow>
          <LeaderboardRow>
            <LeaderboardRowRank>#3</LeaderboardRowRank>
            <LeaderboardRowScore>5.2</LeaderboardRowScore>
            <LeaderboardRowCode>
              let multiply = (x, y) =&gt; x * y;
            </LeaderboardRowCode>
            <LeaderboardRowLanguage>javascript</LeaderboardRowLanguage>
          </LeaderboardRow>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">ScoreRing</h2>
        <div className="flex flex-wrap items-end gap-16 p-4">
          <div className="flex flex-col items-center gap-2">
            <ScoreRing score={3.5} size="sm" />
            <span className="text-xs text-neutral-500">sm</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ScoreRing score={7.2} size="md" />
            <span className="text-xs text-neutral-500">md</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <ScoreRing score={9.8} size="lg" />
            <span className="text-xs text-neutral-500">lg</span>
          </div>
        </div>
      </section>

      <section className="mb-12">
        <h2 className="font-mono text-xl font-semibold mb-6">CodeBlock</h2>
        <div className="flex flex-wrap gap-4">
          <CodeBlock
            code={`function calculateTotal(items) {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    total += items[i].price;
  }
  return total;
}`}
            language="javascript"
            filename="calculate.js"
          />
        </div>
      </section>
    </main>
  );
}
