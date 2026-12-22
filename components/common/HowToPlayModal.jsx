"use client";

import Modal from "@/components/common/Modal";

const ITEMS = [
  {
    title: "1週間で木が新しくなります",
    content: (
      <p>
        全8地域の木は、毎週日曜 23:50 に新しい木（HP 1000 / ゲージ 100%）へ切り替わります。
        <br />
        期間内にゲージを 0% にすると「達成（倒れた木）」、倒しきれなければ「未達成」として記録に残ります。
      </p>
    ),
  },
  {
    title: "ゲージの減り方（計算式・例）",
    content: (
      <div className="space-y-3">
        <div className="rounded-lg border border-stone-200 bg-white p-3 font-mono text-xs font-bold text-stone-900 sm:text-sm">
          1時間あたりの減少量 (HP)
          <br />
          = 基本 2 × 天気倍率 × 木こりの人数
        </div>

        <div>
          <p className="mb-1 font-bold text-stone-900">天気倍率</p>
          <ul className="grid grid-cols-2 gap-1 text-xs sm:grid-cols-3">
            <li>☀️ 晴れ：× 1.0</li>
            <li>☁️ 曇り：× 0.8</li>
            <li>🌧️ 雨：× 0.6</li>
            <li>❄️ 雪：× 0.5</li>
            <li>💨 強風：× 0.4</li>
          </ul>
        </div>

        <div>
          <p className="mb-1 font-bold text-stone-900">為替（USD/JPY）と木こりの人数</p>
          <ul className="space-y-0.5 text-xs">
            <li>130円 未満：5人</li>
            <li>130円 以上 〜 145円 未満：4人</li>
            <li>145円 以上 〜 160円 未満：3人</li>
            <li>160円 以上 〜 175円 未満：2人</li>
            <li>175円 以上：1人</li>
          </ul>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
          <p className="font-bold">計算例（晴れ・1ドル = 150円の場合）</p>
          <p className="mt-1">
            基本 2 × 天気倍率 1.0 × 木こり 3人
            <br />
            = <strong>6 HP / 時間</strong>（ゲージは 1時間で 0.6% 減少）
          </p>
        </div>
      </div>
    ),
  },
  {
    title: "応援アイテムの効果",
    content: (
      <p>
        自分の応援地域で応援アイテムを投げると、木の HP が{" "}
        <strong>固定で 20（2%）</strong> 減ります。
        <br />
        1回使うと、<strong>30分後</strong> に再び使えるようになります。
      </p>
    ),
  },
  {
    title: "地域の選び方・木の記録",
    content: (
      <p>
        応援する地域はヘッダーの「地域」から選べます（変更は週に1回まで）。
        <br />
        過去の結果は「木の記録」から地域ごとに確認できます。
      </p>
    ),
  },
  {
    title: "使用しているデータ（API）",
    content: (
      <p>
        天気データは <strong>Open-Meteo</strong>、為替データ（USD/JPY）は{" "}
        <strong>Frankfurter</strong> から取得しています。
      </p>
    ),
  },
];

export default function HowToPlayModal({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="KIKORI の遊び方">
      <div className="divide-y divide-stone-200 rounded-xl border border-stone-200">
        {ITEMS.map((item) => (
          <details key={item.title} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-bold text-stone-900 hover:bg-stone-50">
              <span>{item.title}</span>
              <span className="text-stone-400 transition-transform group-open:rotate-180">
                ▼
              </span>
            </summary>
            <div className="bg-stone-50 px-4 pb-4 pt-2 text-sm leading-relaxed text-stone-700">
              {item.content}
            </div>
          </details>
        ))}
      </div>
      <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        これは天気と為替の情報を取ってきていますが、投資助言や実際の取引ではありません。
      </p>
    </Modal>
  );
}
