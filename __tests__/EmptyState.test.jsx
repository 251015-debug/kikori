import EmptyState from "@/components/common/EmptyState"
import {render , screen} from "@testing-library/react"

describe("EmptyState",()=>{
    test("デフォルトでまだデータがありませんが表示されること", ()=>{
        render(<EmptyState />)
        expect(screen.getByText("まだデータがありません")).toBeInTheDocument();
    })
})