import ErrorMessage from "@/components/common/ErrorMessage"
import { render ,screen} from "@testing-library/react"
import userEvent from "@testing-library/user-event"

describe("ErrorMessage",()=>{
    test("デフォルトで読み込めませんでしたが表示されること",()=>{
        render(<ErrorMessage />)
        expect(screen.getByText("読み込めませんでした。")).toBeInTheDocument()
    })
    test("onRetryを渡したとき再読み込みボタンが表示されることクリックするとonReTryがよばれること", async()=>{
        const handleClick = jest.fn();
            const user = userEvent.setup();
        
            render(<ErrorMessage onRetry={handleClick}/>);
        
            const button = screen.getByRole("button", { name: "再読み込み" });
            expect(button).toBeInTheDocument();
        
            await user.click(button);
            expect(handleClick).toHaveBeenCalledTimes(1);
    })

    test("onRetryを渡したとき再読み込みボタンが表示されることクリックするとonReTryがよばれること", async()=>{
        const handleClick = jest.fn();
            const user = userEvent.setup();
        
            render(<ErrorMessage onRetry={handleClick}/>);
        
            const button = screen.queryByRole("button", { name: "再読み込み" });
            expect(button).toBeInTheDocument();
        
            await user.click(button);
            expect(handleClick).toHaveBeenCalledTimes(1);
    })
})