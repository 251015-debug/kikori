"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Modal from "@/components/common/Modal";
import Button from "@/components/common/Button";
import RegionRadioList from "@/components/region/RegionRadioList";
import RegionChangeNotice from "@/components/region/RegionChangeNotice";
import { createClient } from "@/lib/supabase/client";

const DEFAULT_REGIONS = [
  { code: "hokkaido", name: "北海道" },
  { code: "tohoku", name: "東北" },
  { code: "kanto", name: "関東" },
  { code: "chubu", name: "中部" },
  { code: "kinki", name: "近畿" },
  { code: "chugoku", name: "中国" },
  { code: "shikoku", name: "四国" },
  { code: "kyushu", name: "九州・沖縄" },
];

export default function RegionSelectModal({
  isOpen,
  onClose,
  regions = DEFAULT_REGIONS,
  currentRegionCode = "",
  hasChanged = false,
  showSkip = true,
}) {
  const router = useRouter();
  const [selectedCode, setSelectedCode] = useState(currentRegionCode ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    let isActive = true;
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isActive) return;
      setIsLoggedIn(Boolean(session?.user));
      setIsCheckingAuth(false);
    });

    async function checkAuth() {
      try {
        const { data, error } = await supabase.auth.getUser();
        if (isActive) {
          setIsLoggedIn(!error && Boolean(data?.user));
        }
      } catch {
        if (isActive) setIsLoggedIn(false);
      } finally {
        if (isActive) setIsCheckingAuth(false);
      }
    }

    checkAuth();
    return () => {
      isActive = false;
      subscription.unsubscribe();
    };
  }, [isOpen]);

  function handleClose() {
    onClose?.();
  }

  const isConfirmDisabled =
    hasChanged || isSubmitting || !selectedCode || selectedCode === currentRegionCode;

  async function handleConfirm() {
    if (isConfirmDisabled) return;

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
        if (res.status === 401) {
          setErrorMessage("ログインまたは新規登録をしてください");
        } else {
          setErrorMessage(data.error ?? "地域の変更に失敗しました");
        }
        return;
      }
      handleClose();
      router.refresh();
    } catch {
      setErrorMessage("通信エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="応援する地域を選ぶ">
      {isCheckingAuth ? (
        <p className="py-4 text-center text-sm text-stone-500">確認中…</p>
      ) : !isLoggedIn ? (
        <div className="space-y-4 py-4 text-center">
          <p role="alert" className="text-base font-bold text-stone-800">
            ログインまたは新規登録をしてください
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/login"
              onClick={handleClose}
              className="rounded-lg bg-green-700 px-4 py-2 text-sm font-bold text-white hover:bg-green-800"
            >
              ログイン
            </Link>
            <Link
              href="/signup"
              onClick={handleClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-800 hover:bg-stone-100"
            >
              新規登録
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <RegionChangeNotice hasChanged={hasChanged} />
          <RegionRadioList
            regions={regions}
            selectedCode={selectedCode}
            onChange={setSelectedCode}
            disabled={hasChanged}
          />
          {errorMessage && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {errorMessage}
            </p>
          )}
          <div className="flex items-center justify-end gap-3 pt-2">
            {showSkip && (
              <Button variant="secondary" onClick={handleClose}>
                スキップする
              </Button>
            )}
            <Button onClick={handleConfirm} disabled={isConfirmDisabled}>
              {isSubmitting ? "保存中…" : "この地域に決める"}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
