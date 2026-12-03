import ItemStatus from "@/components/region/ItemStatus"
import { render , screen} from "@testing-library/react"
render
describe("ItemStatus",()=>{
    test("count={1}、maxCount={3}、nextItemAt=15:30 のとき、「所持数: 1 / 3 個」と「次の復活:15:30」が表示されること",()=>{
        render(<ItemStatus count={1} maxCount={3} nextItemAt="15:30"/>)
        
        expect(screen.getByText("所持数: 1 / 3 個")).toBeInTheDocument();
        expect(screen.getByText("次の復活: 15:30")).toBeInTheDocument();
    })

    test("count={3}、maxCount={3} のとき、「最大まで所持しています」が表示されること",()=>{
        render(<ItemStatus count={3} maxCount={3}/>)
        expect(screen.getByText("最大まで所持しています")).toBeInTheDocument()
    })
})