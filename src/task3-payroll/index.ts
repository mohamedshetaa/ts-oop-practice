===== package.json =====
{
  "name": "ts-oop-practice",
  "version": "1.0.0",
  "private": true,
  "description": "Route Academy - React Native track - TypeScript OOP practice projects",
  "scripts": {
    "task1": "tsx src/task1-library/index.ts",
    "task2": "tsx src/task2-bank/index.ts",
    "task3": "tsx src/task3-payroll/index.ts",
    "check": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.7.2",
    "tsx": "^4.19.2",
    "@types/node": "^22.10.2"
  }
}

===== tsconfig.json =====
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "bundler",
    "strict": true,
    "noImplicitOverride": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "outDir": "dist"
  },
  "include": ["src"]
}

===== README.md =====
# TypeScript OOP Basics — Practice Projects

Three console projects built for the Route Academy React Native (TypeScript) track.
Each project adds new OOP syntax on top of the previous one.

| Folder | Project | Focus |
| --- | --- | --- |
| `src/task1-library` | Library Management System | classes, constructors, access modifiers, readonly, parameter properties, getters/setters, static, interfaces |
| `src/task2-bank` | Bank Account System | extends, super, protected, override, ES #private fields, custom errors, instanceof |
| `src/task3-payroll` | Employee Payroll System | abstract classes, polymorphism, multiple interfaces, enum, generic classes, static factory, method overloading |

## Setup

```bash
npm init -y
npm i -D typescript tsx @types/node
npx tsc --init
```

`tsconfig.json` uses `"strict": true`, `"noImplicitOverride": true` and `"target": "ES2022"`.

## Run a task

```bash
npx tsx src/task1-library/index.ts
npx tsx src/task2-bank/index.ts
npx tsx src/task3-payroll/index.ts
```

or with the npm scripts:

```bash
npm run task1
npm run task2
npm run task3
```

## Type check

```bash
npx tsc --noEmit
```

The project compiles with zero errors. There is no `any` and no `// @ts-ignore`.

## Console output

### Task 1 — Library

```
#1 Clean Code by Robert Martin (2008), ISBN 978-0132350884 – available
Ahmed borrowed "Clean Code"
Ahmed borrowed "The Pragmatic Programmer"
Ahmed borrowed "Refactoring"
Error: Ahmed cannot borrow more than 3 books
Ahmed returned "The Pragmatic Programmer"
Sara borrowed "Structure and Interpretation of Computer Programs"
Available books: 1
Total books created: 4
Error: Invalid year 1300: must be between 1450 and 2026.
```

### Task 2 — Bank

```
Opened EG-1001 for Sara (Savings, 10,000 EGP)
Opened EG-1002 for Omar (Current, 2,000 EGP, overdraft 5,000)
Transfer 1,500 EGP EG-1001 -> EG-1002: done
Omar withdrew 6,000 EGP -> balance -2500 EGP
InsufficientFunds: needed 4000, available 2500
Sara monthly interest added: 85 EGP
InvalidAmount: Invalid amount: -50. The amount must be greater than 0.
Total deposits in bank: 6085 EGP
Sara history entries: 2
```

### Task 3 — Payroll

```
1 | Mona | Engineering | 27000.00 EGP
2 | Karim | Sales | 9300.00 EGP
3 | Youssef | Engineering | 40000.00 EGP (external)
4 | Nour | HR | 12000.00 EGP
5 | Hoda | Operations | 15000.00 EGP
6 | Tarek | Operations | 12915.00 EGP
Total payroll: 116215.00 EGP
Engineering: 67000.00 · Sales: 9300.00 · HR: 12000.00 · Operations: 27915.00
Highest paid: Youssef (40000.00 EGP)
find(3) -> Youssef
find(name = Mona) -> 1 | Mona | Engineering | 27000.00 EGP
Engineering staff: 2
```

## Structure

```
ts-oop-practice/
├── package.json
├── tsconfig.json
├── README.md
└── src/
    ├── task1-library/index.ts
    ├── task2-bank/index.ts
    └── task3-payroll/index.ts
```
