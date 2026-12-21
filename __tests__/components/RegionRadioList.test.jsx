import RegionRadioList from "@/components/region/RegionRadioList"
import { render , screen} from "@testing-library/react"
import userEvent from "@testing-library/user-event"
describe("RegionRadioList",()=>{
    test(" regions={[{ code: hokkaido, name: 北海道 }, { code: kanto, name: 関東 }]}を渡したとき、ラジオボタンをクリックすると onChange が kanto などの地域コードで呼ばれること", async()=>{
        const regions=[{ code: "hokkaido", name: "北海道" }, { code: "kanto", name: "関東" }]
        const handleClick = jest.fn();
        const user = userEvent.setup();
        render(<RegionRadioList regions={regions} onChange={handleClick}/>)
        const radio = screen.getByRole("radio", { name: "北海道" });
        expect(radio).toBeInTheDocument();    
        await user.click(radio);
        expect(handleClick).toHaveBeenCalledWith("hokkaido")
    })
    test("disabled={true} のとき、ラジオボタンが無効（toBeDisabled()）になっていること",()=>{
        const regions=[{ code: "hokkaido", name: "北海道" }, { code: "kanto", name: "関東" }]
        render(<RegionRadioList regions = {regions} disabled={true}/>)
        const radio = screen.getByRole("radio",{name:"関東"})
        expect(radio).toBeDisabled()

    })
})