"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import RegionRadioList from "./RegionRadioList";
import RegionChangeNotice from "./RegionChangeNotice";
import Button from "@/components/common/Button";

export default function RegionChoiceForm({ regions, currentRegionCode, hasChanged }) {
	const router = useRouter();
	const [selectedCode, setSelectedCode] = useState(currentRegionCode ?? "");
	const isConfirmDisabled = hasChanged || !selectedCode || selectedCode === currentRegionCode;

	
      const [isSubmitting, setIsSubmitting] = useState(false);
      const [errorMessage, setErrorMessage] = useState("");

      async function handleConfirm() {
        if (isConfirmDisabled || isSubmitting) return;

        setIsSubmitting(true);
        setErrorMessage("");

        try {
          const res = await fetch("/api/select-region", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ regionCode: selectedCode }),
          });

          const data = await res.json();
          if (!res.ok) {
            setErrorMessage(data.error ?? "地域の変更に失敗しました");
            return;
          }

          router.push("/");
          router.refresh();
        } catch {
          setErrorMessage("通信エラーが発生しました");
        } finally {
          setIsSubmitting(false);
        }
      }


	return (
		<>
			<RegionChangeNotice hasChanged={hasChanged} />
			<RegionRadioList
				regions={regions}
				selectedCode={selectedCode}
				onChange={setSelectedCode}
				disabled={hasChanged}
			/>
			<div className="pt-2">
				{errorMessage && <p role="alert" className="text-sm text-red-
  600">{errorMessage}</p>}
				<Button onClick={handleConfirm} disabled={isConfirmDisabled}>
					この地域に決める
				</Button>
			</div>
		</>
	);
}
