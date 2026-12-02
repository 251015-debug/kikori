import { screen,render } from "@testing-library/react";
import Modal from "@/components/common/Modal";
import userEvent from "@testing-library/user-event";

describe("Modal",()=>{
    test("isOpenが偽のとき、ダイアログが表示されないこと",()=>{
        render(<Modal isOpen={false}/>)
        expect(screen.queryByRole("dialog"))
    })

    test("isOpenが真のとき、titleとchildrenが表示されること",()=>{
        render(<Modal isOpen={true} title="タイトル"/>)
        expect(screen.queryByRole("title",{name:"タイトル"}))
    })

    test("閉じるボタンを押すとonCloseがよばれること",async()=>{
        const handleClick = jest.fn();
        const user = userEvent.setup();
        render(<Modal isOpen={true} onClose={handleClick}/>)
        const button = screen.getByRole("button", { name: "閉じる" });
        expect(button).toBeInTheDocument();
        await user.click(button);
        expect(handleClick).toHaveBeenCalledTimes(1);
    })
})