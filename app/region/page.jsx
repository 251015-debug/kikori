"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { getRegions } from "@/lib/data/regions"
import RegionRadioList from "@/components/region/RegionRadioList"
import RegionChangeNotice from "@/components/region/RegionChangeNotice"
import Button from "@/components/common/Button"

export default function RegionChoicePage(){

    const router = useRouter()
    const [regions ,setRegions] = useState()
    const currentRegionCode = "kanto"
    const [selectedCode, setSelectedCode] = useState()
    const hasChanged = false

    useEffect(() =>{
        getRegions().then((data) => setRegions(data))
    },[])
    const isConfirmDisabled = hasChanged || selectedCode === currentRegionCode
    function handleConfirm(){
        router.push("/")
    }
          return (
        <main className="mx-auto max-w-xl space-y-6 p-4">
          <div>
            <h1 className="text-2xl font-bold text-stone-800">応援する地域を選ぶ</h1>
            <p className="mt-1 text-sm text-stone-600">
              {hasChanged
                ? "今週の変更：変更済み"
                : "今週の変更：まだできます（1回まで）"}
            </p>
          </div>

          <RegionChangeNotice hasChanged={hasChanged} />

          <RegionRadioList
            regions={regions}
            selectedCode={selectedCode}
            onChange={setSelectedCode}
            disabled={hasChanged}
          />

          <div className="pt-2">
            <Button onClick={handleConfirm} disabled={isConfirmDisabled}>
              この地域に決める
            </Button>
          </div>
        </main>
      );
}