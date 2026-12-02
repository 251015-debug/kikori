import LoadingSkeleton from "@/components/common/LoadingSkeleton"
import { render , screen} from "@testing-library/react"

describe("LoadingSkeleton",()=>{
    test("読み込み中が存在すること", ()=>{
        render(<LoadingSkeleton/>)
        expect(screen.getByRole("status",{name: "読み込み中"}))
    })
})