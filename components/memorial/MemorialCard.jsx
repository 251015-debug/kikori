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
        <div className="flex flex-col items-center rounded-2xl border border-stone-200 bg-white p-6 text-center
        shadow-sm">
          <TreeImage variant="fallen" size="small" />
          <p className="mt-3 text-base font-bold text-stone-900">{tree.title}</p>
          {dateText && (
            <p className="mt-2 text-sm text-stone-700">{dateText}倒れた</p>
          )}
          <p className="mb-4 mt-2 text-sm font-semibold text-green-800">
            応援{tree.cheerCount}人
          </p>
          <Button variant="secondary" onClick={handleClick}>
            詳細を見る
          </Button>
        </div>
      );
    }
