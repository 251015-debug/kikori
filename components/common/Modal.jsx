"use client";

import Button from "./Button";
export default function Modal({isOpen,onClose,title = "",children}){
    if(!isOpen) return null;

     return (
        <div
          role="dialog"
          aria-modal="true"
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            {/* ヘッダー（タイトルと閉じるボタン） */}
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-lg font-bold text-stone-800">{title ?? ""}</h2>
              <Button variant="secondary" onClick={onClose}>
                閉じる
              </Button>
            </div>

            {/* 中身 */}
            <div className="max-h-[70vh] overflow-y-auto">{children}</div>
          </div>
        </div>
      );
}
