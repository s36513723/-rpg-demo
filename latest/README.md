# 四封の記録 最新仕様

現行の仕様・データを確認する入口です。リンク先は同じブランチの原本を参照します。

## 正本と仕様の状態

- [現行仕様の正本ミラー](../spec/CURRENT_SPEC.md)（基本ルール、戦闘、拠点、探索、育成、装備）
- [仕様の同期状況と参照元](../spec/spec-manifest.json)
- [確定・要レビューなどの仕様状態](../spec/spec-status.json)
- [仕様の更新手順](../spec/README.md)

正式なExcel正本は `RPG制作_仕様正本_戦場地形完全設計_2026-10-01.xlsx` です。GitHubでは正本ミラーを確認できます。

## スキルとマスタリー

- [スキル437件の設計一覧](../spec/review/skills-437-readable.md)
- [現行スキルDBの定義と対象範囲](../spec/skill-catalog-target.json)
- [スキルデータの確認状況](../spec/skill-normalization-status.json)
- [実装から出力したスキルCSV](../spec/generated/implemented-skills.csv)
- [実装から出力したマスタリーCSV](../spec/generated/implemented-masteries.csv)

437件の一覧の効果欄には設計値が含まれます。個別効果の実装・確認状況は仕様の同期記録を参照してください。

## 戦闘・拠点・探索の実装資料

- [戦闘の実装](../docs/BATTLE_IMPLEMENTATION.md)
- [ターゲットと射程](../docs/TARGETING_SYSTEM.md)
- [戦場地形の実装状況](../spec/terrain-runtime-status.json)
- [拠点と探索の実装](../docs/HUB_IMPLEMENTATION.md)
- [拠点UI](../docs/HUB_UI_VISUALS.md)
- [画像素材の登録状況](../images/ASSET_REGISTRY.md)
- [現行バランスの確認](../docs/BALANCE_CURRENT.md)・[レビュー状態](../spec/balance-review.json)

[最新デモ一覧を開く](https://s36513723.github.io/-rpg-demo/demo/)
