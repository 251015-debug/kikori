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

	function handleConfirm() {
		router.push("/");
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
				<Button onClick={handleConfirm} disabled={isConfirmDisabled}>
					この地域に決める
				</Button>
			</div>
		</>
	);
}
