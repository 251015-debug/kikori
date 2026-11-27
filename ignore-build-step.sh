#!/bin/bash

# Vercel Ignore Build Step スクリプト
# 戻り値:
#  1: ビルド・デプロイを実行する
#  0: ビルド・デプロイをスキップする

echo "VERCEL_ENV: $VERCEL_ENV"
echo "VERCEL_GIT_COMMIT_REF: $VERCEL_GIT_COMMIT_REF"
echo "VERCEL_GIT_PULL_REQUEST_ID: $VERCEL_GIT_PULL_REQUEST_ID"

# 1. Pull Request作成時・更新時（Previewデプロイ）: 実行
if [ -n "$VERCEL_GIT_PULL_REQUEST_ID" ]; then
  echo "Pull Request detected (#$VERCEL_GIT_PULL_REQUEST_ID). Proceeding with build."
  exit 1
fi

# 2. mainブランチへのPRマージ時（Productionデプロイ）: 実行
# (PRがmainへマージされたコミットを判定)
if [ "$VERCEL_GIT_COMMIT_REF" = "main" ]; then
  echo "Production main branch update. Proceeding with build."
  exit 1
fi

# 3. それ以外の通常の作業ブランチへの直接push: スキップ
echo "Skipping build for direct push on non-PR branch ($VERCEL_GIT_COMMIT_REF)."
exit 0
