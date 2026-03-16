import { faker } from "@faker-js/faker";
import { db } from "./index";
import { analyses, findings, submissions } from "./schema";

const LANGUAGES = [
  "javascript",
  "typescript",
  "python",
  "java",
  "csharp",
  "go",
  "rust",
  "ruby",
  "php",
] as const;

const BADGE_TEMPLATES = {
  critical: [
    {
      title: "Using var instead of const/let",
      description:
        "The var keyword is function-scoped and can lead to unexpected behavior. Use const or let instead.",
      suggestion:
        "Replace 'var' with 'const' for values that won't be reassigned, or 'let' for mutable variables.",
    },
    {
      title: "No error handling",
      description:
        "This code has no try-catch blocks, which can cause unhandled exceptions.",
      suggestion:
        "Wrap risky operations in try-catch blocks to handle errors gracefully.",
    },
    {
      title: "SQL Injection vulnerability",
      description:
        "Using string concatenation to build SQL queries is dangerous.",
      suggestion:
        "Use parameterized queries or an ORM to prevent SQL injection attacks.",
    },
    {
      title: "Hardcoded credentials",
      description:
        "Sensitive information like passwords should not be hardcoded.",
      suggestion:
        "Move sensitive data to environment variables or a secrets manager.",
    },
    {
      title: "Missing input validation",
      description: "User input is not being validated before processing.",
      suggestion:
        "Add validation checks for all user inputs to prevent invalid data.",
    },
  ],
  warning: [
    {
      title: "Avoid console.log in production",
      description:
        "Console statements should be removed or replaced with proper logging.",
      suggestion:
        "Use a logging library like Winston or Pino for production environments.",
    },
    {
      title: "Magic numbers detected",
      description:
        "Using literal numbers without explanation makes code hard to maintain.",
      suggestion:
        "Extract magic numbers into named constants with descriptive names.",
    },
    {
      title: "Nested callbacks",
      description:
        "Deeply nested callbacks lead to callback hell and hard-to-read code.",
      suggestion:
        "Consider using Promises or async/await to flatten the code structure.",
    },
    {
      title: "Unused variable",
      description: "This variable is declared but never used.",
      suggestion: "Remove the unused variable or use it if needed.",
    },
    {
      title: "Inefficient loop",
      description: "This loop could be optimized for better performance.",
      suggestion: "Consider using array methods like map, filter, or reduce.",
    },
    {
      title: "Missing JSDoc comments",
      description:
        "Functions should have documentation for better maintainability.",
      suggestion:
        "Add JSDoc comments to explain function purpose, parameters, and return values.",
    },
  ],
  good: [
    {
      title: "Great use of arrow functions",
      description: "Concise and modern syntax using arrow functions.",
      suggestion: "Continue using this pattern for better readability.",
    },
    {
      title: "Good variable naming",
      description: "Variable names are clear and descriptive.",
      suggestion: "Keep up the good work with naming conventions.",
    },
    {
      title: "Proper error handling",
      description: "This code handles errors appropriately.",
      suggestion: "This is a good pattern to follow elsewhere.",
    },
    {
      title: "Clean code structure",
      description: "The code is well-organized and easy to follow.",
      suggestion: "Maintain this structure in other parts of your codebase.",
    },
    {
      title: "Using modern syntax",
      description: "Great job using up-to-date JavaScript features.",
      suggestion: "Continue staying current with language improvements.",
    },
  ],
  needs_serious_help: [
    {
      title: "Code is unreadable",
      description: "This code is extremely difficult to understand.",
      suggestion:
        "Consider refactoring with meaningful variable names and comments.",
    },
    {
      title: "Anti-pattern detected",
      description: "This pattern is known to cause issues.",
      suggestion: "Research better alternatives for this use case.",
    },
    {
      title: "Security risk",
      description: "This code has potential security vulnerabilities.",
      suggestion:
        "Review OWASP guidelines and fix security issues immediately.",
    },
    {
      title: "Performance concern",
      description: "This implementation may cause performance issues at scale.",
      suggestion: "Profile the code and optimize critical paths.",
    },
  ],
};

const CODE_SAMPLES: Record<string, string[]> = {
  javascript: [
    "var x = 1;",
    "const add = (a, b) => a + b;",
    "function foo(){return 1;}",
    "let y = 'hello'; console.log(y);",
    "for(var i=0; i<10; i++) { console.log(i); }",
    "const arr = [1,2,3].map(x => x * 2);",
    "if(true) console.log('always');",
    "const obj = { name: 'test', age: 25 };",
    "fetch('/api/data').then(res => res.json());",
    "try {} catch(e) {}",
  ],
  typescript: [
    "const x: number = 1;",
    "interface User { name: string; age: number; }",
    "function greet(name: string): string { return `Hello ${name}`; }",
    "type Status = 'pending' | 'active' | 'done';",
    "const users: Array<User> = [];",
    "const fn = (x: number) => x * 2;",
    "class Service<T> { private data: T; }",
    "const result = data as string;",
    "function getValue<K>(key: K): K { return key; }",
    "enum Direction { Up, Down, Left, Right }",
  ],
  python: [
    "x = 1",
    "def add(a, b): return a + b",
    "for i in range(10): print(i)",
    "if True: print('always')",
    "class User:\n    pass",
    "import os\nfrom typing import List",
    "try:\n    pass\nexcept:\n    pass",
    "lambda x: x * 2",
    "data = {'key': 'value'}",
    "[x for x in range(10)]",
  ],
  java: [
    "int x = 1;",
    "public static void main(String[] args) {}",
    "List<String> list = new ArrayList<>();",
    "for(int i = 0; i < 10; i++) {}",
    "if(true) System.out.println();",
    "class User { private String name; }",
    "public void doSomething() throws Exception {}",
    "String[] arr = new String[10];",
    "Map<String, Integer> map = new HashMap<>();",
    "@Override\npublic void run() {}",
  ],
  csharp: [
    "var x = 1;",
    "public void Method() {}",
    "List<string> list = new List<string>();",
    "for(int i = 0; i < 10; i++) {}",
    "if(true) Console.WriteLine();",
    "class User { public string Name { get; set; } }",
    "using System.Collections.Generic;",
    "public async Task<Response> GetData() {}",
    "var result = data as string;",
    "[HttpGet]\npublic IActionResult Index() {}",
  ],
  go: [
    "x := 1",
    "func add(a, b int) int { return a + b }",
    "for i := 0; i < 10; i++ {}",
    "if true { fmt.Println() }",
    "type User struct { Name string }",
    "var wg sync.WaitGroup",
    "go func() {}()",
    "defer fmt.Println()",
    "make(chan int)",
    "map[string]int{}",
  ],
  rust: [
    "let x = 1;",
    "fn add(a: i32, b: i32) -> i32 { a + b }",
    "for i in 0..10 {}",
    "if true { println!() }",
    "struct User { name: String }",
    "impl User {}",
    "pub fn new() -> Self {}",
    "match value { Some(v) => v, None => 0 }",
    "let mut x = 1;",
    "use std::collections::HashMap;",
  ],
  ruby: [
    "x = 1",
    "def add(a, b); a + b; end",
    "10.times { |i| puts i }",
    "if true then puts 'always' end",
    "class User; end",
    "attr_accessor :name",
    "puts 'hello'.upcase",
    "[1,2,3].map { |x| x * 2 }",
    "require 'json'",
    "do |item| puts item end",
  ],
  php: [
    "<?php $x = 1; ?>",
    "function add($a, $b) { return $a + $b; }",
    "for($i = 0; $i < 10; $i++) {}",
    "if(true) echo 'always';",
    "class User { public $name; }",
    "public function index() {}",
    "use Illuminate\\Support\\Facades\\DB;",
    "array_map(function($x) { return $x * 2; }, [1,2,3]);",
    "echo $request->input('name');",
    "namespace App\\Models;",
  ],
};

function randomBadge(type: keyof typeof BADGE_TEMPLATES) {
  const templates = BADGE_TEMPLATES[type];
  const template = templates[Math.floor(Math.random() * templates.length)];
  return {
    ...template,
    lineNumber: faker.number.int({ min: 1, max: 50 }),
  };
}

async function seed() {
  console.log("🌱 Seeding database...");

  const BATCH_SIZE = 20;
  const TOTAL_ROASTS = 100;

  for (let batch = 0; batch < TOTAL_ROASTS / BATCH_SIZE; batch++) {
    console.log(
      `  Processing batch ${batch + 1}/${TOTAL_ROASTS / BATCH_SIZE}...`,
    );

    const submissionsData = [];
    const analysesData = [];
    const findingsData = [];

    for (let i = 0; i < BATCH_SIZE; i++) {
      const language = faker.helpers.arrayElement(LANGUAGES);
      const codeSamples = CODE_SAMPLES[language];
      const code = faker.helpers.arrayElement(codeSamples);

      const score = faker.number.float({
        min: 0.5,
        max: 10,
        fractionDigits: 1,
      });

      const roastMode = faker.datatype.boolean();

      submissionsData.push({
        code,
        language,
        roastMode,
        score: score.toString(),
      });
    }

    const insertedSubmissions = await db
      .insert(submissions)
      .values(submissionsData)
      .returning();

    for (const submission of insertedSubmissions) {
      const status = faker.helpers.arrayElement(["completed"] as const);
      const processingTimeMs = faker.number.int({ min: 50, max: 500 });

      const summaryTypes = ["good", "warning", "critical", "mixed"] as const;
      const summaryType = faker.helpers.arrayElement(summaryTypes);

      let summary = "";
      switch (summaryType) {
        case "good":
          summary = faker.helpers.mustache(
            `Your code shows good practices! {{compliment}}. However, there's still room for improvement.`,
            {
              compliment: faker.lorem.sentence({ min: 3, max: 5 }),
            },
          );
          break;
        case "warning":
          summary = faker.helpers.mustache(
            `This code has some issues that should be addressed. {{issue}}. Consider the suggestions provided.`,
            {
              issue: faker.lorem.sentence({ min: 5, max: 10 }),
            },
          );
          break;
        case "critical":
          summary = faker.helpers.mustache(
            `⚠️ Critical issues found! {{problem}}. This needs immediate attention before going to production.`,
            {
              problem: faker.lorem.sentence({ min: 5, max: 10 }),
            },
          );
          break;
        case "mixed":
          summary = faker.helpers.mustache(
            `Your code has both positives and areas for improvement. {{feedback}}`,
            {
              feedback: faker.lorem.sentence({ min: 8, max: 15 }),
            },
          );
          break;
      }

      analysesData.push({
        submissionId: submission.id,
        status,
        summary,
        processingTimeMs,
      });
    }

    const insertedAnalyses = await db
      .insert(analyses)
      .values(analysesData)
      .returning();

    for (const analysis of insertedAnalyses) {
      const numFindings = faker.number.int({ min: 1, max: 4 });
      const findings = [];

      for (let j = 0; j < numFindings; j++) {
        const typeWeights = [0.1, 0.3, 0.4, 0.2] as const;
        const rand = Math.random();
        let type: keyof typeof BADGE_TEMPLATES;

        if (rand < typeWeights[0]) type = "critical";
        else if (rand < typeWeights[0] + typeWeights[1])
          type = "needs_serious_help";
        else if (rand < typeWeights[0] + typeWeights[1] + typeWeights[2])
          type = "warning";
        else type = "good";

        const badge = randomBadge(type);

        findings.push({
          analysisId: analysis.id,
          type,
          title: badge.title,
          description: badge.description,
          lineNumber: badge.lineNumber,
          suggestion: badge.suggestion,
        });
      }

      findingsData.push(...findings);
    }

    await db.insert(findings).values(findingsData);

    console.log(
      `  ✓ Batch ${batch + 1} completed (${(batch + 1) * BATCH_SIZE} submissions)`,
    );
  }

  console.log(`\n✅ Seeding completed! ${TOTAL_ROASTS} roasts created.`);
}

seed()
  .catch((e) => {
    console.error("Seeding failed:", e);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
