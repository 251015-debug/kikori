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
        <div className="flex flex-col items-center overflow-hidden rounded-xl border border-stone-200 bg-white p-4
        text-center shadow-sm">
          <TreeImage variant="notched" size="small" />
          <div className="mt-2 mb-3 w-full rounded-lg bg-stone-800/75 px-2 py-1.5 text-white">
            <p className="text-sm font-bold">{tree.title}</p>
            <p className="mt-0.5 text-xs">最終{tree.gaugePercent}%</p>
            <p className="mt-0.5 text-xs text-stone-200">応援{tree.cheerCount}人</p>
          </div>
          <Button variant="secondary" onClick={handleClick}>
            詳細を見る
          </Button>
        </div>
      );
}
