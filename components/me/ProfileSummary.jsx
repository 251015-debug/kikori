"use client";

import Link from "next/link";
import Button from "../common/Button";
import { useState } from "react";

export default function ProfileSummary({profile,onLogout}){
    const changeStatusText = profile.canChangeRegion ? "まだ可" : "変更済み"
    const [logoutError, setLogoutError] = useState("");
    async function handleLogout(){
      const errorLog = await onLogout()
      setLogoutError(errorLog)
    }
    
    return (
        <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-stone-900">
            マイページ（{profile.displayName}）
          </h1>

          <div className="space-y-3 text-base text-stone-800">
            <p>
              <span className="font-bold">応援中の地域：</span>
              {profile.regionName || "未設定"}（今週の変更：{changeStatusText}）
            </p>

            <p>
              <span className="font-bold">応援アイテム：</span>
              {profile.itemCount}個
            </p>

            {profile.itemCount === 0 && profile.nextItemText && (
              <p className="text-sm text-stone-600">
                次の復活 {profile.nextItemText}
              </p>
            )}
          </div>

            {logoutError && <p role="alert">{logoutError}</p>}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {profile.canChangeRegion ? (
              <Link
                href="/region"
                className="rounded bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
              >
                地域を変える
              </Link>
            ) : (
              <Button variant="secondary" disabled={true}>
                地域を変える
              </Button>
            )}

            <Button variant="secondary" onClick={handleLogout}>
              ログアウト
            </Button>
          </div>
        </section>
      );
}
