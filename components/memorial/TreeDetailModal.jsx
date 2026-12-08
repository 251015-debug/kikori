"use client";

import TreeImage from "../tree/TreeImage";
import Modal from "../common/Modal";

export default function TreeDetailModal({ isOpen, onClose, tree, events =[], failedCount =0}){
    
    if(!isOpen || !tree) return null;
    const isCompleted = tree.status === "completed";
    const imageVariant = isCompleted ? "fallen" : "notched"
    //どう"2026年11月22日"に成型するか
    let dateText = ""
    if(isCompleted && tree.completedAt){
        const [year, month,day] = tree.completedAt.slice(0,10).split("-")
        dateText = `${year}年${Number(month)}月${Number(day)}日`
    }
    
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={tree.title}>
          <div className="flex flex-col items-center space-y-4">
            <TreeImage variant={imageVariant} size="detail" />

            <div className="w-full space-y-2 rounded-xl bg-stone-50 p-4 text-sm text-stone-700">
              {isCompleted ? (
                <p>
                  <span className="font-bold">倒れた日：</span>
                  {dateText}
                </p>
              ) : (
                <p>
                  <span className="font-bold">最終ゲージ：</span>
                  {tree.gaugePercent}%
                </p>
              )}

              <p>
                <span className="font-bold">応援した人：</span>
                {tree.cheerCount}人
              </p>

              <div>
                <p className="font-bold">この週のイベント：</p>
                {events.length === 0 ? (
                  <p className="text-xs text-stone-500">イベントはありません</p>
                ) : (
                  <ul className="mt-1 list-inside list-disc space-y-1 text-xs">
                    {events.map((event) => (
                      <li key={event.id}>{event.message}</li>
                    ))}
                  </ul>
                )}
              </div>

              {failedCount > 0 && (
                <p className="rounded bg-amber-50 p-2 text-xs text-amber-800">
                  この週は外部データの取得に失敗した区間が{failedCount}回ありました
                </p>
              )}
            </div>
          </div>
        </Modal>
      );
}
