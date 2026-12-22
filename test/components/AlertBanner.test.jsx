import { screen,render } from "@testing-library/react";
import AlertBanner from "@/components/common/AlertBanner";

describe("AlertBanner",()=>{
    test("messageを渡したとき role=alertでメッセージが表示されること",()=>{
        render(<AlertBanner message="テスト"/>)
        expect(screen.getByRole("alert")).toHaveTextContent("テスト")
    })

    test("messageが未指定又は空文字の時、なにも表示されないこと",()=>{
        render(<AlertBanner />)
        expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    })
})