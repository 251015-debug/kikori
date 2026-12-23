# 木こりの森

木こりの森は、地域ごとの木をみんなで倒すゲームです。

木にあるHPを0にするのがゴールです

HPを減らす方法はアイテムを使うことです
HPが減っていく要素として為替と天気によって減少率が変わります

為替でUSD（米ドル）/ JPYで円高だと

木は一週間で新しくなります

ヘッダーの遊び方にも書いてあります

## 使った技術・サービス

- Next.js App Router
- React 
- Javascript 
- Supabase Auth  
- PostgreSQL
- Jest、React Testing Library
- Tailwind CSS
- Open-Meteo API
- Frankfurter API 
- Github Actions 
- Vercel 
- EDGE (https://takabosoft.com/edge)
## 設計の工夫

## AIを使った場所

アプリの構想を考えるときに壁打ちとしてClaudeと話しました

画像はEDGEで16×16のドット絵を描き、AIに渡してサイズを大きくするのと、ぱっと見でわかるようにGeminiで生成しました。

キャラクター1コマ目を描き、4コマのスプライトシートでGemini生成してアニメーションにしました

Supabaseのローカルで使う方法とVercelをつなげる方法をClaude聞きました

命名をAIに任せました

フォルダ構成を整理整頓ができるように決めさせました

開発の工程も考えてもらい、補助させました

デザインをAntigravityにやらせました

CodexとAntigravityとCopilotを使って
Codingさせました。

Testもおおよそ書かせました

## 感想
最初の方はAIに空のファイルと空の関数を書かせて処理を自分で書いてたが、期限の目算が甘かったため処理も書かせることになってしまった。

途中からスケールを小さくして削るべきだった
