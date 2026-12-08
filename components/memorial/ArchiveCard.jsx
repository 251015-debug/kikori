"use client";

import TreeImage from "../tree/TreeImage";
import Button from "../common/Button";

export default function ArchiveCard({tree,onSelect}){

    function handleClick(){
        if(onSelect){
            onSelect(tree)
        }
    }
       return (
        <div className="flex flex-col items-center overflow-hidden rounded-2xl border border-stone-200 bg-white p-6
        text-center shadow-sm">
          <TreeImage variant="notched" size="small" />
          <div className="mb-4 mt-3 w-full rounded-xl bg-stone-800 px-4 py-3 text-white">
            <p className="text-base font-bold">{tree.title}</p>
            <p className="mt-1 text-sm">最終 {tree.gaugePercent}%</p>
            <p className="mt-1 text-sm text-stone-200">応援 {tree.cheerCount}人</p>
          </div>
          <Button variant="secondary" onClick={handleClick}>
            詳細を見る
          </Button>
        </div>
      );
}
