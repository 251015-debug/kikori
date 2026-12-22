import RegionChangeNotice from "@/components/region/RegionChangeNotice"
import { render , screen} from "@testing-library/react"



render
describe("RegionChangeNotice",()=>{
    test("hasChanged={true} のとき、「今週はすでに応援地域を変更済みです」を含む案内が表示されること",()=>{
        render(<RegionChangeNotice hasChanged={true} />)
        expect(screen.getByText("今週はすでに応援地域を変更済みです。次の変更は来週から可能です。")).toBeInTheDocument()
    })
    test(" hasChanged={false}（または未指定）のとき、何も表示されないこと（queryByRole(status) が .not.toBeInTheDocument()）",()=>{
        render(<RegionChangeNotice/>)
        expect(screen.queryByRole("status")).not.toBeInTheDocument()
        
    })
})