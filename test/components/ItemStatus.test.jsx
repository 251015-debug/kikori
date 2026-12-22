import ItemStatus from "@/components/region/ItemStatus"
import { render , screen} from "@testing-library/react"
render
describe("ItemStatus",()=>{
    test("アイテムが使えるとき、使用可能と表示されること",()=>{
        render(<ItemStatus hasItem={true}/>)
        
        expect(screen.getByText("応援アイテムを使える")).toBeInTheDocument();
    })

    test("アイテムが使えず次回時刻があるとき、利用可能時刻が表示されること",()=>{
        render(<ItemStatus hasItem={false} nextItemAt="15:30"/>)
        expect(screen.getByText("次は 15:30 に使えます")).toBeInTheDocument()
    })
})
