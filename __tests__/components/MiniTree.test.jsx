import MiniTree from "@/components/tree/MiniTree";
import { render, screen } from "@testing-library/react"

describe("MiniTree",() =>{

    test("regionとtreeを渡したとき、地域名・ゲージ・天気が表示され、リンク先が/regions/地域コードになっていること",() =>{
        const mockRegion = {
            code : "hokkaido",
            name : "北海道"
        }
        const mockTree ={
            gaugePercent: 75,
            weather : "sunny"
        }
        render(<MiniTree region={mockRegion} tree={mockTree}/>)
        expect(screen.getByText("北海道")).toBeInTheDocument();
        expect(screen.getByText("残り 75%")).toBeInTheDocument();
        expect(screen.getByText("☀️")).toBeInTheDocument();
        expect(screen.getByText("晴れ")).toBeInTheDocument();

        const link = screen.getByRole("link");
        expect(link).toHaveAttribute("href","/regions/hokkaido");
    })

    test("propsなしで<MiniTree />を描画してもエラーにならず、デフォルト表示される", () =>{
        render(<MiniTree />)

        expect(screen.getByText("地域名"));
        expect(screen.getByText("残り 0%")).toBeInTheDocument();
        expect(screen.getByText("--")).toBeInTheDocument();
    })
})