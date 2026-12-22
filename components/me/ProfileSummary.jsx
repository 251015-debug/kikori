"use client";

import Link from "next/link";
import Image from "next/image";
import Button from "../common/Button";
import { useState } from "react";
import LumberjackSprite from "../tree/LumberjackSprite";
import ChainsawSprite from "../tree/ChainsawSprite";
import PuncherSprite from "../tree/PuncherSprite";

const CHARACTER_SPRITES = {
  lumberjack: LumberjackSprite,
  chainsaw: ChainsawSprite,
  puncher: PuncherSprite,
};



export default function ProfileSummary({
  profile,
  characters = [],
  items = [],
  onLogout,
}) {
  const [saveError, setSaveError] = useState("");
  const changeStatusText = profile.canChangeRegion ? "まだ可" : "変更済み";
  const [logoutError, setLogoutError] = useState("");
  const [selectedCharacterId, setSelectedCharacterId] = useState(
    profile.selectedCharacterId
  );
  const [selectedItemId, setSelectedItemId] = useState(profile.selectedItemId);
  

  async function handleLogout() {
    const errorMessage = await onLogout?.();
    setLogoutError(errorMessage ?? "");
  }

  async function saveProfileChoice(payload) {
    setSaveError("")
    try{
      const res = await fetch("/api/update-profile",{
        method : "POST",
        headers: { "Content-Type": "application/json"},
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if(!res.ok){
        setSaveError(data.error ?? "設定の保存に失敗しました")
      }
    }catch{
      setSaveError("通信エラーが発生しました")

    }
    
  }

  function handleCharacterChange(event) {
    const nextCharacterId = event.target.value;
    setSelectedCharacterId(nextCharacterId);
    saveProfileChoice({ selectedCharacterId: nextCharacterId})
  }

  function handleItemChange(event) {
    const nextItemId = event.target.value
    setSelectedItemId(nextItemId);
    saveProfileChoice({selectedItemId: nextItemId})
  }

  return (
    <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold text-stone-900">
        マイページ（{profile.displayName}）
      </h1>

      {saveError && (
        <p role="alert" className="text-sm text-red-600">
          {saveError}
        </p>
      )}

      <div className="space-y-3 text-base text-stone-800">
        <p>
          <span className="font-bold">応援中の地域：</span>
          {profile.regionName || "未設定"}（今週の変更：{changeStatusText}）
        </p>

        <p>
          <span className="font-bold">所持アイテム：</span>
          {profile.itemCount}個
        </p>
        {profile.itemCount === 0 && profile.nextItemText && (
          <p className="text-sm text-stone-600">次の復活 {profile.nextItemText}</p>
        )}

        <fieldset className="space-y-3 rounded-xl border border-stone-200 p-4">
          <legend className="px-1 font-bold text-stone-800">
            使用するキャラクター
          </legend>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {characters.map((character) => {
              const CharacterSprite = CHARACTER_SPRITES[character.id];
              const isSelected = selectedCharacterId === character.id;

              return (
                <label
                  key={character.id}
                  className={`relative flex min-h-36 cursor-pointer flex-col items-center justify-end gap-2 rounded-xl border p-3 text-center transition-colors hover:border-green-500 focus-within:ring-2 focus-within:ring-green-700 focus-within:ring-offset-2 ${
                    isSelected
                      ? "border-green-700 bg-green-50 ring-2 ring-green-700/20"
                      : "border-stone-300 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="character"
                    value={character.id}
                    checked={isSelected}
                    onChange={handleCharacterChange}
                    className="absolute left-3 top-3 h-5 w-5 accent-green-700"
                  />

                  <span className="flex h-[88px] w-16 items-start justify-start overflow-hidden">
                    {CharacterSprite && (
                      <CharacterSprite
                        count={1}
                        label={character.name}
                        className="origin-top-left scale-50"
                      />
                    )}
                  </span>

                  <span className="font-semibold text-stone-800">
                    {character.name}
                  </span>
                  {isSelected && (
                    <span className="text-xs font-bold text-green-800">
                      選択中
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-3 rounded-xl border border-stone-200 p-4">
          <legend className="px-1 font-bold text-stone-800">
            使用するアイテム
          </legend>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item) => {
              const isSelected = selectedItemId === item.id;

              return (
                <label
                  key={item.id}
                  className={`relative flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition-colors hover:border-green-500 focus-within:ring-2 focus-within:ring-green-700 focus-within:ring-offset-2 ${
                    isSelected
                      ? "border-green-700 bg-green-50 ring-2 ring-green-700/20"
                      : "border-stone-300 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="item"
                    value={item.id}
                    checked={isSelected}
                    onChange={handleItemChange}
                    className="absolute left-3 top-3 h-5 w-5 accent-green-700"
                  />
                  <Image
                    src={item.imagePath}
                    alt=""
                    width={16}
                    height={16}
                    className="h-10 w-10 [image-rendering:pixelated]"
                  />
                  <span className="font-semibold text-stone-800">
                    {item.name}
                  </span>
                  {isSelected && (
                    <span className="text-xs font-bold text-green-800">
                      選択中
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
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
          <Button variant="secondary" disabled>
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
