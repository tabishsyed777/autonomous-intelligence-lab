# Contributing to Autonomous Intelligence Lab

Keep the fictional retailer and the enterprise reporting scenario distinct. Trace each change from its input assumptions through the calculator and owner brief.

## Reproduce the change

Use Node.js 22 and npm. The final command checks the GitHub Pages project path in a POSIX shell.

```sh
npm ci
npm run typecheck
npm run verify:reporting
NEXT_PUBLIC_BASE_PATH=/autonomous-intelligence-lab npm run build
```

## What to include in a pull request

Include the before and after figures with units. Confirm a missing submission keeps the report in draft and a duplicate cannot change the authoritative amount. For layout changes include narrow and wide screenshots.

Start from a new branch off `main`. Keep the change focused and include a regression case for any bug fix. Describe what you ran and which checks you skipped. Use synthetic examples and remove credentials, local paths and customer data from logs before sharing them.
