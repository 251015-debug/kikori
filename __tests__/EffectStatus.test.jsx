import EffectStatus from "@/components/region/EffectStatus"
import { render , screen} from "@testing-library/react"
render
describe("EffectStatus",()=>{
    test("remainingMinutes={30}、extendCount={1}、maxExtend={3} を渡したとき、「残り 30 分」と「延長: 1 /  3 回（あと 2 回可能）」が表示されること",()=>{
        render(<EffectStatus remainingMinutes={30} extendCount = { 1} maxExtend={3}/>)
        expect(screen.getByText("残り 30 分")).toBeInTheDocument();
        expect(screen.getByText("延長: 1 / 3 回（あと 2 回可能）")).toBeInTheDocument();
    })

    test("remainingMinutes={0}（または未指定）のとき、「効果は発動していません」が表示されること",()=>{
        render(<EffectStatus />)
        expect(screen.getByText("効果は発動していません")).toBeInTheDocument()
    })
})