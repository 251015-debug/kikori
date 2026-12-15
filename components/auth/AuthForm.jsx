"use client"

import { useState } from "react";
import Link from "next/link";
import Button from "../common/Button";
import TextField from "./TextField";

export default function AuthForm({mode ="login", onSubmit, serverError = "", isSubmitting = false}){

    const isSignup = mode === "signup"
    const [displayName , setDisplayName] = useState("")
    const [email , setEmail ] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword , setConfirmPassword] = useState("")
    const [errors , setErrors] = useState({})

    //送信してもいいのかチェック
    function validate(){
        const nextErrors = {}
        //新規登録
        if(isSignup){
            if(!(displayName.trim().length >= 1 && displayName.trim().length <= 12)){
                nextErrors.displayName = "表示名は1〜12文字で入力してください"
            }
            if(!/^\S+@\S+\.\S+$/.test(email.trim())){
                nextErrors.email = "メールアドレスの形式が正しくありません"
            }
            if(password.length < 8){
                nextErrors.password = "パスワードは8文字以上にしてください"
            }
            if(confirmPassword !== password){
                nextErrors.confirmPassword = "パスワードが一致しません"
            }
        //ログイン済み    
        }else{
            //trimが空 また メール形式じゃないｋ
            if(!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())){
                nextErrors.email = "メールアドレスを入力してください"
            }
            if(!password){
                nextErrors.password = "パスワードを入力してください"
            }
        }
                    setErrors(nextErrors)

        return Object.keys(nextErrors).length === 0
    }


    function handleSubmit(e){
        e.preventDefault()
        if(!validate()) return
        if(isSignup){
            onSubmit?.({displayName: displayName.trim(), email : email.trim(), password})
        }else{
            onSubmit?.({email:email.trim(),password})
        }
    }

    const submitLabel = isSubmitting ? (isSignup ? "登録中…" : "ログイン中…") : (isSignup ? "登録する" : "ログイン")
    return (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto w-full max-w-lg space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-md sm:p-8"
        >
          <h1 className="text-2xl font-bold text-stone-900">
            {isSignup ? "新規登録" : "ログイン"}
          </h1>

          {serverError && (
            <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
              {serverError}
            </p>
          )}

          {isSignup && (
            <TextField
              id="displayName"
              label="表示名"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              error={errors.displayName}
            />
          )}

          <TextField
            id="email"
            label="メールアドレス"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />

          <TextField
            id="password"
            label="パスワード"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />

          {isSignup && (
            <TextField
              id="confirmPassword"
              label="パスワード（確認）"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={errors.confirmPassword}
            />
          )}

          <div className="pt-2">
            <Button type="submit" disabled={isSubmitting}>
              {submitLabel}
            </Button>
          </div>

          <p className="text-center text-sm text-stone-600">
            {isSignup ? (
              <>
                すでにお持ちの方は{" "}
                <Link href="/login" className="font-medium text-green-700 underline">
                  ログイン
                </Link>
              </>
            ) : (
              <>
                アカウントをお持ちでない方は{" "}
                <Link href="/signup" className="font-medium text-green-700 underline">
                  新規登録
                </Link>
              </>
            )}
          </p>
        </form>
      );
}
