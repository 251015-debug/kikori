import EventHistoryCard from "@/components/region/EventHistoryCard"
import { render , screen} from "@testing-library/react"
render
describe("EventHistoryCard",()=>{
    test("events が空（または未指定）のとき、「まだイベントはありません」が表示されること",()=>{
        render(<EventHistoryCard/>)
        expect(screen.getByText("まだイベントはありません")).toBeInTheDocument()
    })

    test("events={[{ id: 1, message: テスト, createdAt: 12:00 }]}を渡したとき、「テスト」と「12:00」が表示されること",()=>{
        const events= [{ id: "1", message: "テスト", createdAt: "12:00" }]
        render(<EventHistoryCard events ={events}/>)
        expect(screen.getByText("テスト")).toBeInTheDocument()
        expect(screen.getByText("12:00")).toBeInTheDocument()

    })
})