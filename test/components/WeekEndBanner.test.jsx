import WeekEndBanner from "@/components/top/WeekEndBanner"
import { render , screen} from "@testing-library/react"
render
describe("WeekEndBanner",()=>{
    test("デフォルトのメッセージが表示されること",()=>{
        render(<WeekEndBanner/>)
        expect(screen.getByText("今週の伐採は終了しました")).toBeInTheDocument()
    })

    test("message = テスト告知 を渡したとき、「テスト告知」が表示されること",()=>{
        render(<WeekEndBanner message="テスト告知"/>)
        expect(screen.getByText("テスト告知")).toBeInTheDocument()
    })
})