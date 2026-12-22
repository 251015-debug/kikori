import ThrowItemButton from "@/components/region/ThrowItemButton"
import { render , screen} from "@testing-library/react"
import userEvent from "@testing-library/user-event"

jest.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: jest.fn() }),
}));

describe("ThrowItemButton",()=>{
    test("canThrow={true} のとき、「アイテムを投げる」ボタンが表示され、クリックすると onThrowが呼ばれること（userEvent を使用）", async()=>{
        const handleClick = jest.fn();
        const user = userEvent.setup();
        
        render(<ThrowItemButton canThrow={true} onThrow={handleClick}/>)

        const button = screen.getByRole("button", { name: "アイテムを投げる" });
        expect(button).toBeInTheDocument();    
        await user.click(button);
        expect(handleClick).toHaveBeenCalledTimes(1)
    })

    test(" canThrow={false} と disabledReason=アイテムがありませんを渡したとき、「アイテムがありません」が表示され、ボタンが無効（toBeDisabled()）であること",()=>{
        render(<ThrowItemButton canThrow ={false} disabledReason="アイテムがありません"/>)
        expect(screen.getByText("アイテムがありません")).toBeInTheDocument()
        const button = screen.getByRole("button",{name: "アイテムがありません"})
        expect(button).toBeDisabled()
    })
})
