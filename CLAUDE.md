# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 概要

D-ZERO 株式会社の共有 TypeScript 設定パッケージ (`@d-zero/tsconfig`)。`@tsconfig/recommended`、`@tsconfig/strictest`、`@tsconfig/node-lts` をベースに、Node.js / フロントエンド共通の `tsconfig.json` を提供する。npm パッケージとして公開される（シングルパッケージ）。

## プロジェクト構成

作業前に以下のファイルを確認し、プロジェクトの状態を把握すること:

- `package.json` — `dependencies`（@tsconfig/\* のベース構成）、scripts、Volta（Node 24 / Yarn 4）
- `tsconfig.json` — 公開対象の TypeScript 設定（`files` に列挙）
- `README.md` — パッケージ概要

## コマンド

- `yarn lint` — prettier でルートの`*.{md,json}`と`test/*.{json,mjs,mts}`を整形する（書き換えあり）
- `yarn lint:check` — `prettier --check`（CI 用。書き換えない）
- `yarn test` — インストールされている TypeScript で、共有設定が小さな `.mts` を型検査できること、きびしい設定が効いていることを確かめる。CI は TypeScript 5.9・6.0・7.0 の matrix で同じテストを実行する（`.github/workflows/test.yml` と `full-ci.yml`）
- `yarn update` — `yarn upgrade-interactive`

### コマンド制約

- **yarn のみ使用**: npm / pnpm / bun / deno によるコマンド実行は禁止
- **コマンドの連続実行禁止**: `&&`、`;`、改行によるコマンド連結をしない。1回の Bash 呼び出しで1コマンドのみ実行する。連結されたコマンドは settings.json の permissions allow/deny でパターンマッチできず、毎回ユーザーの手動承認が必要になり効率が大幅に低下する
- **main / dev ブランチでの作業・コミット禁止**: 作業開始前に `git branch --show-current` で現ブランチを確認し、`main` / `dev` にいる場合は `git switch -c <topic>` でトピックブランチを作ってから作業する。これらのブランチでの直接コミットはリポジトリのルールで禁止されている

## リリース

- 系列の定義は `.github/release-lines.json`。現行系列は `dev` で開発し、`main` から公開する
- リリースは自動生成の Release PR（`dev` から `main`）で行う。マージを起点に `publish.yml` が npm に公開し、`main` を `dev` に反映する。バージョンやタグを手で作らない（タグは公開処理の GitHub App だけが作る）
- 公開の後に CI から `npm dist-tag` は実行しない。dist-tag は公開時に付く

## 配布物

`package.json` の `files` フィールドで `tsconfig.json` のみを公開している。新規ファイルを公開対象に追加する場合は `files` を更新すること。

## 依存関係の追加

- バージョンは固定で追加する（`yarn add foo@1.2.3`）。`^` / `~` を付けない
- **追加したら `.github/renovate.json` の `packageRules` を確認する**。そのパッケージが既存の `groupName` グループに入るべきか、新しいグループを作るべきかを判断する
  - `config:recommended` は `group:monorepos` を含むため、**同一 monorepo から公開されるパッケージ群（`@vitest/*`、`@tiptap/*`、`playwright` 系など）は設定なしで自動的に束ねられる**。手で書く必要はない
  - 手当てが必要なのは Renovate が推測できない**ベンダー横断の結合**:
    - 本体と型定義のペア（`debug` + `@types/debug`）。DefinitelyTyped は別リポジトリで公開されるため自動グループ化されない
    - peer dependency で結ばれた別ベンダーのパッケージ（`hono` + `zod` + `@hono/zod-validator`）
    - `resolutions` で固定しているパッケージとその利用側
    - 自前の `@d-zero/*` パッケージ群
  - グループ化の基準は「**片方だけバージョンが上がった状態でビルドと型チェックが通るか**」。通らないなら同じ `groupName` にまとめる
- グループ化を怠ると、Renovate が個別に PR を作り、片方だけマージされた中間状態で CI が赤になる。結果として**両方の PR がマージできなくなる**
- グルーピングの現状は `git branch -r --list 'origin/renovate/*'` で確認できる。`*-monorepo` サフィックスのブランチは `group:monorepos` による自動グループ

## ドキュメント原則

情報は置き場で役割が決まる。**コミットログには Why、コメントには Why not**（Why が必要なときは Why も書く）。

- **計画相対概念の禁止**: 実装計画に由来する相対概念（Phase/Step 番号、「本 PR」「今回」「旧実装」「導入予定」）を README・ドキュメントに書かない。現在の挙動と意図的な不在（Why not）として自己完結に書く。外部参照は issue / PR 番号のみ可
- **ドキュメントと実装の矛盾**: `tsconfig.json` の実際の設定が正としてドキュメントを直す
- **設定値を変えない**（ドキュメントの変更で `tsconfig.json` の値を変えない）: コンパイラオプションや配布対象は、その変更を目的とした PR でだけ変える
- **依存パッケージのバージョン番号をドキュメントに書かない**: バージョンの正は `package.json`
- `@tsconfig/recommended` などのベース設定の挙動を書くときは、根拠の出典 URL をリンクする
- 各ドキュメントで指定されている言語を使う（`README.md` は利用者向け）
- コードやドキュメントの意図が不明なら、推測せずユーザーに確かめる

## セキュリティ

### 機密情報の取り扱い

- `.env`、`.env.*` 等の機密ファイルを読み取り・編集・コミットしない（機密ファイルの判断は `.gitignore` を参考にすること）
- コミット前に `git diff --staged` で機密情報（API キー、トークン、パスワード、企業名、顧客情報）が含まれていないか確認する
- **サンプル値は予約済み慣例に従う**: ドメインは `example.com` / `*.example` / `*.test` 等（RFC 2606/6761）、IP は TEST-NET。実在の無関係ドメイン、未取得の創作ドメイン、案件識別子、実データ・実コーパスの断片を成果物に残さない（詳細は `.claude/skills/git/SKILL.md` のサンプル値慣例チェック）
- 環境変数やシークレットをコード内にハードコードしない

### サプライチェーン保護

- **yarn dlx は完全禁止**: ローカルパッケージを使わずリモートから直接実行するため、サプライチェーン攻撃に脆弱
- **npx は原則使わない**: package.json の scripts で定義されたコマンドを `yarn <script>` で実行すること
- 新しい依存パッケージの追加は慎重に。既存の依存で解決できないか先に確認する
- `yarn add` する前にパッケージの信頼性（ダウンロード数、メンテナンス状況、既知の脆弱性）を確認する
- `yarn add` する場合はバージョンを固定する（例: `yarn add foo@1.2.3`）
- lockfile（yarn.lock）の手動編集は禁止

## スキル

タスクに応じて `.claude/skills/` 配下のスキルを参照すること。

| スキル         | パス                                     | 用途                                                                    |
| -------------- | ---------------------------------------- | ----------------------------------------------------------------------- |
| git            | `.claude/skills/git/SKILL.md`            | コミット作成ルール（粒度、メッセージ形式、コミット前チェック）          |
| pr             | `.claude/skills/pr/SKILL.md`             | PR 作成（プリフライト、base 追従、本文の節構成、CI 監視、マージの検知） |
| merged         | `.claude/skills/merged/SKILL.md`         | マージ後の手順（マージを待つ、完了コメント、issue への報告）            |
| grill-me       | `.claude/skills/grill-me/SKILL.md`       | 計画・設計の合意形成（実装前の徹底質問）                                |
| npm publish    | `.claude/skills/npm-publish/SKILL.md`    | リリース（Release PR の確認とマージ、公開の監視と検証、失敗時の復旧）   |
| major-rotation | `.claude/skills/major-rotation/SKILL.md` | 系列の移行（次メジャーの開始・正式版化、旧系列の終了）                  |

コミットは必ず `.claude/skills/git/SKILL.md`、PR 作成は `.claude/skills/pr/SKILL.md`、リリースは `.claude/skills/npm-publish/SKILL.md` の手順に従うこと。
