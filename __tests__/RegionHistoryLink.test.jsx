import RegionHistoryLink from "@/components/region/RegionHistoryLink"
import { render , screen} from "@testing-library/react"
render
describe("RegionHistoryLink",()=>{
    test("regionCode=hokkaido、regionName=北海道を渡したとき、「北海道の過去の記録を見る」が表示され、リンク先（href）が/regions/hokkaido/history になっていること",()=>{
        render(<RegionHistoryLink regionCode={"hokkaido"} regionName="北海道"/>)
        
        expect(screen.getByText("北海道の過去の記録を見る")).toBeInTheDocument();
        
        const link = screen.getByRole("link")
        expect(link).toHaveAttribute("href","/regions/hokkaido/history")
    })
})