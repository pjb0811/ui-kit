# ui-kit CLAUDE.md

## 프로젝트 개요

pnpm + turborepo 기반 모노레포. `packages/ui`가 퍼블리시되는 React 컴포넌트 라이브러리이며, `apps/docs`가 Next.js + Storybook 문서 앱이다.

**이 저장소는 재사용 가능한 UI 컴포넌트의 정본(canonical home)이다.** `live-editor` 같은 앱 저장소에서 새 컴포넌트를 만들 때, 그게 다른 프로젝트에서도 쓸 만한 범용 UI 프리미티브/합성 컴포넌트라면 그 앱 저장소에 바로 구현하지 말고 여기(`packages/ui`)에 먼저 구현하고 배포한 뒤 의존성으로 가져다 쓰게 한다. 자세한 판단 기준과 절차는 공유 `shared-library-first` 스킬 참고.

```
ui-kit/
├── apps/
│   ├── docs/          # Next.js + Storybook (port 3001 / storybook port 6006)
│   └── web/           # Docusaurus 랜딩 페이지 (port 3000)
└── packages/
    ├── ui/            # @repo/ui — 퍼블리시 대상
    ├── eslint-config/
    └── typescript-config/
```

## 주요 커맨드

```bash
pnpm dev              # 전체 워크스페이스 dev 서버 실행
pnpm build            # 전체 빌드
pnpm lint             # 전체 lint
pnpm format           # prettier 포맷

# packages/ui 내부
pnpm generate:component   # turbo gen으로 컴포넌트 스캐폴딩
pnpm check-types          # 타입 체크
pnpm build                # tsdown 빌드

# apps/docs 내부
pnpm storybook            # Storybook dev (port 6006)
pnpm test-storybook       # 모든 스토리·play 함수를 headless Chromium에서 실행 (CI와 동일)
```

## packages/ui 컴포넌트 구조

### 계층 (Atomic Design)

```
src/components/
├── atoms/       # 단일 UI 요소 (Button, Input, Checkbox ...)
├── molecules/   # 복합 요소 (Card, Splitter, Menu ...)
├── organisms/   # 페이지 수준 패턴 (Modal, Drawer, List ...)
└── templates/   # 레이아웃
```

컴포넌트는 서브컴포넌트 유무에 따라 두 가지 형태로 구성한다.

- **서브컴포넌트가 없는 컴포넌트**: `{계층}/{kebab-case-name}.tsx` 파일 하나로 구성한다 (폴더 없음). 예: `atoms/button.tsx`.
- **서브컴포넌트가 있는 컴포넌트(조합 컴포넌트)**: `{계층}/{kebab-case-name}/` 폴더를 유지하고 아래처럼 분리한다.
  - `{kebab-case-name}.tsx` — 메인 구현. `Component.Sub = Sub` 부착은 여기서 하지 않는다.
  - 서브컴포넌트마다 파일 하나 (`{sub}.tsx`. 그 서브컴포넌트에 또 서브컴포넌트가 있으면 동일 규칙을 재귀 적용해 폴더로, 예: `menu/item/`)
  - `index.ts` — 순수 배럴. 메인 컴포넌트와 서브컴포넌트(들)를 import해 `Component.Sub = Sub`를 부착하고, `export default Component`와 `export type { Props }`(및 기존에 내보내던 다른 named export)를 재노출한다.

**폴더명/파일명은 kebab-case, 컴포넌트/Props 이름은 PascalCase**를 유지한다 (예: 파일 `float-button/float-button.tsx`, 컴포넌트 `FloatButton`). 서브컴포넌트도 동일하게 적용한다 (예: `typography/title.tsx` → `Typography.Title`).

### 코어 프리미티브

`src/core/`에는 Base UI 프리미티브 래퍼와 라이브러리가 소유하는 저수준 UI 기반이 있다. 스타일은 shadcn의 Base UI 구현을 초기 참고점으로 삼았지만, 이후에는 이 저장소가 직접 소유하고 유지한다. 컴포넌트는 코어를 직접 임포트해서 확장하되, **반드시 상대경로로 임포트한다.**

```ts
import { button } from '../../core';

const Core = button.Button;
```

`src/core`는 **내부 전용**이다 — 패키지의 public export(`exports` 맵)에서 제거됐으므로(#278 ④) 외부 소비자는 `@jbpark/ui-kit/core`로 import할 수 없다.

**`@repo/ui/core` 스페시파이어는 쓰지 않는다.** tsconfig 별칭(`@repo/ui/*` → `./src/*`) 때문에 `check-types`·`lint`·`@repo/ui` 빌드까지는 전부 통과하지만, `@repo/ui`를 **소스에서 번들하는 앱**(Docusaurus 기반 `docs`/`web`)은 이 스페시파이어를 패키지 `exports` 맵으로 해석하기 때문에 앱 빌드 단계에서 터진다:

```
× Package subpath './core' is not defined by "exports" in packages/ui/package.json
```

`eslint.config.mjs`의 `no-restricted-imports` 규칙이 이걸 lint 단계에서 잡는다. `@repo/ui/utils`, `@repo/ui/providers`는 여전히 public export이므로 그대로 써도 된다.

Base UI가 이미 담당하는 영역(focus trap/management, 포털 마운트, `aria-*` 배선, 팝오버·드롭다운 위치 계산)은 직접 재구현하지 않는다 — 새 훅/컴포넌트를 만들 때 이 영역은 기본적으로 제외 대상으로 삼는다.

단, 이건 "Base UI가 커버 못 하는 영역은 아예 다루지 않는다"는 뜻이 아니다. 대응 프리미티브가 없는 컴포넌트(예: 커스텀 인터랙션, 이 라이브러리만의 UX 패턴)는 필요하면 그대로 개발한다. 기준은 "Base UI가 이미 잘 하는 걸 다시 만들지 말자"이지 "Base UI 밖은 다루지 말자"가 아니다.

#### 무엇이 `src/core`에 속하는가 (멤버십 기준)

`src/core`에는 성격이 다른 종류의 모듈이 섞여 들어오기 쉽다. 기준을 하나로 둔다:

> **`src/core`에는 (a) Base UI 파트를 조합·배선하는 모듈, (b) 무거운 서드파티 의존성(`react-day-picker`, `react-resizable-panels`)을 감싸는 래퍼, 또는 (c) 공개 컴포넌트나 다른 core 모듈이 위임·재사용하는 repo-owned 저수준 기반만 둔다. 단순히 upstream 파일을 보관하거나 동기화하기 위한 모듈은 두지 않는다.**

오늘 기준으로 적용하면:

- **속함 (Base UI 조합형)** — `select`, `combobox`, `autocomplete`, `dialog`, `drawer`, `accordion`, `popover`, `tooltip`, `tabs`, `scroll-area`, `form`, `radio-group`, `checkbox`, `switch`, `progress`, `separator`, `slider`. 실제 파트 트리·포털·상태 배선을 담당한다.
- **속함 (서드파티 래퍼)** — `calendar`, `resizable`.
- **속함 (repo-owned 기반)** — `badge`, `button`, `field`, `label`, `input`, `textarea`, `skeleton`. Base UI에 직접 대응하는 프리미티브가 없거나, 공개 컴포넌트가 공유하는 스타일·합성 계약을 한곳에서 제공한다. `badge`와 `button`의 polymorphic 합성은 Radix Slot이 아니라 Base UI의 `render`/`useRender` 계약을 따른다.

**왜**: 다중 파트 프리미티브는 **구조·배선**을 Base UI에 위임하고, repo-owned 기반은 여러 소비 컴포넌트가 공유해야 할 스타일·합성 계약만 담당한다. upstream과의 파일 단위 동기화 여부는 더 이상 core 멤버십 기준이 아니다.

#### smell 체크

> **atom이 `core` 프리미티브의 `variant`를 하드코딩하고 있으면, 그 프리미티브가 잘못된 레이어에 있거나 공유 기반의 특정 중립 variant를 의도적으로 고정한 것이다.**

기계적으로 감지 가능하다:

```bash
grep -rn 'variant="' packages/ui/src/components/ | grep -v 'resolvedVariant\|{variant}'
```

`core`로 직접 향하는 히트가 나오면 둘 중 하나를 택한다: 그 프리미티브를 소비 atom으로 흡수하거나, 공유 기반이라면 **왜 그 변형에 고정했는지 코드에 주석으로 남긴다** (`atoms/tag.tsx`의 `CORE_VARIANT` 참고 — core `outline`이 Tag가 원하는 중립 베이스와 정확히 일치해서 고정한 경우다). 주석 없는 하드코딩은 여전히 smell이다. (`float-button`/`modal` 등이 **우리 자신의 `Button`**에 넘기는 `variant=`는 정상 — `core` 프리미티브로 곧장 가는 것만 해당한다.)

고정 자체를 피하는 방법도 있다: **cva는 변형 축에 `null`을 넘기면 그 축을 통째로 건너뛴다.** `atoms/button.tsx`가 `variant={null} size={null}`로 core/button을 감싸는 이유이며, 이러면 프리미티브는 베이스 문자열만 기여하고 색·사이즈 클래스는 전부 atom이 소유한다. 고정할 중립 변형이 마땅치 않으면 이쪽을 먼저 고려한다.

### 기본 요소는 기존 atoms로 조합한다

`src/core/`는 **headless 래퍼를 새로 만들 때만** 손대는 최하위 레이어다. 새 컴포넌트가 어느 계층이든(atom 포함) 버튼·인풋 같은 기본 요소가 필요하면 `src/core/*`를 직접 import하거나 raw 엘리먼트(`<button>`, `<input>` 등)를 새로 만들지 않고, 이미 있는 atom(`atoms/button`, `atoms/input` 등)을 그 atom의 prop으로 조합한다.

- atom도 다른 atom을 조합한다. 예: `atoms/date-picker`는 트리거로 `atoms/button`을, 팝업으로 `atoms/popover`를 쓴다. 유일한 방향 제약은 상위 계층을 import하지 않는 것(atom이 molecule/organism을 import하지 않음)이다.
- 같은 역할의 atom이 있으면 그 atom을 쓴다. `type`/`variant`/`icon`/`shape`/`size`처럼 이미 있는 prop으로 표현되는 것을 raw 엘리먼트나 `className`으로 다시 만들지 않는다. 없으면 atom을 먼저 만들고 가져다 쓴다.
- 기존 prop으로 표현이 안 되면 atom에 prop/variant를 추가하는 것부터 검토한다. 이 컴포넌트에만 필요한 특수한 경우라면 atom 위에 `className`을 얹는 것까지만 허용하고, atom을 건너뛰어 core나 raw 엘리먼트로 내려가지 않는다.
- 전용 atom이 없어 보여도 기존 atom의 prop 조합으로 되는지 먼저 본다. 예: 아이콘 버튼은 `Button`의 `type="text"` + `shape="circle"` + `icon`.
- 기존 조합 예: `organisms/modal.tsx`, `organisms/drawer.tsx`의 `<Button variant="outlined" …>`.

### 컴포넌트 작성 패턴

```tsx
'use client';

// 상호작용이 있는 컴포넌트만 추가
import { cn } from '@repo/ui/utils';

import { someCore } from '../../core';

// Props 인터페이스 이름은 항상 'Props'
export interface Props extends Omit<
  React.ComponentProps<typeof someCore>,
  '...'
> {
  variant?: 'outlined' | 'filled';
  classNames?: {
    // 내부 요소별 className 커스터마이징
    header?: string;
    body?: string;
  };
}

const MyComponent = ({
  className,
  classNames,
  variant = 'outlined',
  ...props
}: Props) => {
  return (
    <div
      className={cn(
        'base-classes',
        variant === 'outlined' && 'border border-gray-200',
        className, //
      )}
      {...props}
    />
  );
};

export default MyComponent;
```

**필수 규칙:**

- Props 인터페이스 이름은 반드시 `Props` (컴포넌트명+Props 형태 금지)
- className은 `cn()`으로 병합, 사용자 className이 마지막에 오도록
- `cn()` 마지막 인자 뒤에 `//` 빈 주석을 붙인다. 인자가 `printWidth` 안에 들어가도 Prettier가 한 줄로 합치지 않고 인자마다 한 줄을 유지한다 (공유 `coding-style` 스킬 J절)
- 하위 요소 커스터마이징은 `classNames` prop 패턴 사용
- 서브컴포넌트는 `Component.Sub = SubComponent` 패턴으로 연결하되, 이 연결은 조합 컴포넌트의 `index.ts` 배럴에서 수행한다 (예: `splitter/index.ts`가 `Splitter.Panel = Panel`을 부착; 메인 구현 파일 `splitter.tsx`는 부착 로직을 갖지 않는다)
- 컴포넌트 폴더/파일명은 kebab-case (예: `atoms/float-button/float-button.tsx`), 컴포넌트 파일 내부의 export 이름은 PascalCase 그대로 유지
- **배럴에서 부착할 때는 반드시 명시적 교차 타입으로 캐스팅한다.** import된 함수 값에 직접 `Main.Sub = Sub`를 대입하면 TS2339 에러가 난다 (TypeScript의 "expando property" 지원은 같은 파일에서 로컬 선언된 함수에만 적용되고, import된 바인딩에는 적용되지 않는다):

  ```ts
  import MainImpl, { type Props } from './main';
  import Sub from './sub';
  
  type MainComponent = typeof MainImpl & { Sub: typeof Sub };
  
  const Main = MainImpl as MainComponent;
  
  Main.Sub = Sub;
  
  export default Main;
  export type { Props };
  ```

### 유틸리티

```ts
import { cn } from '@repo/ui/utils';
// clsx + tailwind-merge
import { renderConditional } from '@repo/ui/utils';

// optional ReactNode 렌더링
```

### 테마 / CSS 변수

Tailwind CSS v4 기반. `Config` 프로바이더로 CSS 변수 오버라이드 가능.
색상은 `--primary`, `--background` 등 CSS 변수를 통해 참조.

### 익스포트 관리

> **default export는 이 저장소의 예외다.** 공유 `coding-style` 스킬 K절은 named export를 기본으로 하지만, 컴포넌트 파일은 `export default`를 유지한다. 각 deep-import subpath(`@jbpark/ui-kit/Button` 등)가 그 파일의 default export를 가리키므로 소비자가 `import Button from '@jbpark/ui-kit/Button'`으로 쓰고 있고, named export로 바꾸면 이 import가 깨진다. 전환은 메이저 버전에서만 하며, 그때 `check-api-surface`(계층 index의 `default as X` 기준)도 함께 바꾼다.

1. 컴포넌트 파일:
   - 서브컴포넌트 없음: `{tier}/my-component.tsx`에서 `export default MyComponent` + `export type { Props }`
   - 서브컴포넌트 있음(조합 컴포넌트): `{tier}/my-component/my-component.tsx`가 구현을 담당하고, `{tier}/my-component/index.ts` 배럴이 `export default MyComponent` + `export type { Props }`(및 서브컴포넌트 부착)를 담당
2. 계층 index: `src/components/{계층}/index.ts`에 `export { default as MyComponent } from './my-component'` 추가 (export 별칭은 PascalCase, import 경로는 kebab-case — 조합 컴포넌트든 아니든 동일하게 `./my-component`로 참조하면 되고, 폴더/파일 어느 쪽이든 자동으로 resolve된다)
3. 루트 `src/index.ts`는 계층 index를 re-export하므로 별도 수정 불필요
4. deep-import subpath: `packages/ui/package.json`의 `exports`(`"./MyComponent": "./src/components/{tier}/my-component.tsx"`, 조합 컴포넌트는 `…/my-component/index.ts`), `package.publish.json`의 `exports`(`./dist/MyComponent.{mjs,d.mts}`), `tsdown.config.ts`의 `entry`에 같은 이름으로 추가한다. 계층 index에 `default as X`로 등록된 컴포넌트는 모두 subpath가 있어야 하고, `check-api-surface`가 세 곳의 누락·경로 불일치를 검사한다 (#545). named export만 있는 `grid`(`Row`/`Col`)는 제외된다.

## apps/docs — Storybook 스토리 작성

파일 위치: `stories/{atoms|molecules|organisms}/{kebab-case-name}/index.stories.tsx` (packages/ui 폴더명과 동일하게 kebab-case)

```tsx
import type { Meta, StoryObj } from '@storybook/nextjs-vite';

import { MyComponent } from '@repo/ui';

const meta: Meta<typeof MyComponent> = {
  title: 'UI/MyComponent', // 'UI/' 프리픽스 유지
  component: MyComponent,
  argTypes: {/* ... */},
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {/* ... */},
};
```

## 임포트 순서 (prettier 자동 정렬)

```ts
import 'react';

// 1. react
import 'next';

// 2. next
// 3. 서드파티
import '@repo/ui';

// 4. @repo/*
import './local';

// 5. 상대경로
```

## 주석

주석은 지금 코드를 처음 읽는 사람을 위해 씁니다. 무엇을 하는지 먼저 쓰고, 이유는 지켜야 할 제약일 때만 현재형으로 쓰며, 과거 이야기는 이슈 번호(`(#N)`)로 대신합니다. 자세한 규칙과 예시는 공유 `coding-style` 스킬의 "C. 주석 작성"을 따릅니다.

## Changeset

- PR에 `.changeset/*.md`가 없으면 `changeset-draft.yml`이 PR 브랜치에 초안 changeset 커밋을 push합니다. 모델이 쓴 문구와 bump라 실제 변경과 맞지 않을 수 있습니다.
- 일부러 changeset을 넣지 않는 PR(문서·CI·리팩터링만 바꾸는 PR, 아직 배포되지 않은 변경을 다듬는 PR 등)에는 저장소 루트에서 `pnpm changeset --empty`로 빈 changeset을 넣습니다. bump와 CHANGELOG 항목 없이 draft만 건너뛰고, CI의 `changeset status`도 통과합니다. 빈 changeset만 쌓인 Version PR은 그 파일을 지우기만 하고 버전은 그대로입니다.
- 머지를 확인할 때 PR head SHA가 로컬 tip과 다르면 추가된 커밋(`git log <local>..<head>`)을 확인합니다. 봇이 넣은 changeset은 다음 Version PR의 CHANGELOG와 GitHub Release로 그대로 나갑니다(live-editor 4.5.0에서 실제로 발생).
- 버전·배포 흐름 전체는 `.claude/skills/version-management/SKILL.md`를 참고합니다.

## 기술 스택 요약

| 항목          | 기술                                                                            |
| ------------- | ------------------------------------------------------------------------------- |
| 런타임        | React 19, Node ≥20                                                              |
| 언어          | TypeScript 6.0                                                                  |
| 스타일        | Tailwind CSS v4                                                                 |
| UI 프리미티브 | Base UI                                                                         |
| 아이콘        | lucide-react                                                                    |
| 애니메이션    | motion (framer), GSAP                                                           |
| 패키지 매니저 | `package.json`의 `packageManager`에 고정된 pnpm                                 |
| 모노레포      | turborepo                                                                       |
| 빌드          | tsdown                                                                          |
| 포맷          | prettier (single quote, 2 spaces, trailing comma)                               |
| 릴리스        | changesets (main의 Version Packages PR 버전 승격) + npm OIDC Trusted Publishing |

---

## 공유 스킬

모든 pjb0811 저장소가 함께 쓰는 결정과 절차는 공개 저장소 [`pjb0811/skills`](https://github.com/pjb0811/skills)에 있습니다. 결정(커밋 메시지와 이슈·PR의 언어·형식, 커밋 작성자, 트레일러와 생성 도구 문구 금지, 코드 스타일 기본값)은 전역 지침 [`global/CLAUDE.md`](https://github.com/pjb0811/skills/blob/main/global/CLAUDE.md)(`~/.claude/CLAUDE.md`로 링크)에, 절차는 아래 전역 Claude Code 스킬에 있습니다. 이 파일은 그 내용을 되풀이하지 않습니다.

| 스킬                                  | 용도                                                                                                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commit`, `pr`, `issue`               | 커밋 메시지, PR·이슈 본문                                                                                                                                                    |
| `coding-style`                        | 컨벤션, 일괄 리네임, 주석(C), boolean 이름(D), 중괄호(E), 서브컴포넌트 구조(F), 빈 줄(G), 컴포넌트 내부 순서(H), 기능 단위 하위 폴더(I), 긴 클래스명(J), 함수·export·타입(K) |
| `changesets-release`, `publish-check` | 릴리스 흐름과 배포 전 점검                                                                                                                                                   |
| `shared-library-first`                | 재사용 UI는 ui-kit, 훅은 use-hooks에 먼저 구현                                                                                                                               |
| `ref-verification`                    | 저장소 상태를 작업 트리가 아니라 git ref 기준으로 확인                                                                                                                       |
| `repo-settings`                       | 저장소 GitHub 설정(머지 방식, auto-merge, 기본 브랜치 ruleset)을 표준에 맞춤                                                                                                 |

### 저장소 스킬

| 스킬                    | 경로                                    | 설명                                 |
| ----------------------- | --------------------------------------- | ------------------------------------ |
| `version-management`    | `.claude/skills/version-management/`    | 이 저장소의 패키지·배포 세부 사항    |
| `component-naming`      | `.claude/skills/component-naming/`      | 컴포넌트 네이밍·구조 점검 체크리스트 |
| `/new-component`        | `.claude/commands/new-component.md`     | 새 컴포넌트 스캐폴딩                 |
| `/new-story`            | `.claude/commands/new-story.md`         | Storybook 스토리 추가·동기화         |
| `react-best-practices`  | `.claude/skills/react-best-practices/`  | Vercel, React 성능 규칙              |
| `composition-patterns`  | `.claude/skills/composition-patterns/`  | Vercel, 컴포넌트 합성 패턴           |
| `web-design-guidelines` | `.claude/skills/web-design-guidelines/` | Vercel, UI·접근성 리뷰               |
| `writing-guidelines`    | `.claude/skills/writing-guidelines/`    | Vercel, 문서 문체 리뷰               |
| `deploy-to-vercel`      | `.claude/skills/deploy-to-vercel/`      | Vercel, `apps/docs`·`apps/web` 배포  |

Vercel 스킬은 [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) `063bee9`에서 수정 없이 가져왔습니다(패키징 파일 `Archive.zip` 제외). `.prettierignore`에 있어 포매터가 바꾸지 않습니다. 갱신할 때는 새 커밋에서 디렉터리를 다시 복사하고 이 커밋을 바꿉니다.
