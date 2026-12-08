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
        <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6">
          <div>
            <h1 className="inline-flex rounded-lg bg-white/90 px-5 py-3 text-3xl font-bold text-stone-900 shadow-sm ring-1 ring-stone-200">応援する地域を選ぶ</h1>
            <p className="mt-3 text-base text-stone-700">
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
