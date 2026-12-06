"use client";

import TreeImage from "../tree/TreeImage";
import Button from "../common/Button";

export default function MemorialCard({tree,onSelect }){
    const dateText = tree.completedAt ?  tree.completedAt.slice(5,10).replace("-", "/") : ""
    function handleClick(){
        //onSelectが存在するかどうか　わからん
        if(onSelect){
            onSelect(tree)
        }
    }
    
    return (
        <div className="flex flex-col items-center rounded-xl border border-stone-200 bg-white p-4 text-center
        shadow-sm">
          <TreeImage variant="fallen" size="small" />
          <p className="mt-2 text-sm font-bold text-stone-800">{tree.title}</p>
          {dateText && (
            <p className="mt-1 text-xs text-stone-600">{dateText}倒れた</p>
          )}
          <p className="mt-1 mb-3 text-xs font-medium text-green-700">
            応援{tree.cheerCount}人
          </p>
          <Button variant="secondary" onClick={handleClick}>
            詳細を見る
          </Button>
        </div>
      );
    }
