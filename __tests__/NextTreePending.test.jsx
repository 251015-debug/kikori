import NextTreePending from "@/components/top/NextTreePending"
import { render , screen} from "@testing-library/react"
render
describe("NextTreePending",()=>{
    test("「次の木を準備中です」が表示されること",()=>{
        render(<NextTreePending/>)
        expect(screen.getByText("次の木を準備中です")).toBeInTheDocument()
    })
})