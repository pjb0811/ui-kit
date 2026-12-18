---
'@repo/ui': major
---

Remove default exports. Every component is now a named export, including from its deep-import subpath.

The root entry is unchanged (`import { Button } from '@jbpark/ui-kit'` keeps working). Only default imports from a subpath break. To migrate, wrap the name in braces:

```diff
- import Button from '@jbpark/ui-kit/Button';
+ import { Button } from '@jbpark/ui-kit/Button';
- import CodeEditor from '@jbpark/ui-kit/CodeEditor';
+ import { CodeEditor } from '@jbpark/ui-kit/CodeEditor';
```

The same applies to every component subpath (`@jbpark/ui-kit/<ComponentName>`). `typeof import('@jbpark/ui-kit/X').default` becomes `typeof import('@jbpark/ui-kit/X').X`.
