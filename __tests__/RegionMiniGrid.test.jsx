import { render ,screen } from "@testing-library/react";
import RegionMiniGrid from "@/components/top/RegionMiniGrid";

describe("RegionMiniGrid",() =>{

    test("regionsとtreesByRegionを渡したとき、渡した地域の数だけ名前とゲージが表示されること",()=>{
        const mockRegions = [
            { code: "hokkaido", name: "北海道" },
            { code: "kanto", name: "関東" },
        ];
        const mockTrees = {
            hokkaido: { gaugePercent: 80, weather: "sunny" },
            kanto: { gaugePercent: 30, weather: "rain" },
        };
        render(<RegionMiniGrid regions={mockRegions} treesByRegion={mockTrees} />);
        
        expect(screen.getByText("北海道")).toBeInTheDocument();
        expect(screen.getByText("残り 80%")).toBeInTheDocument();
        expect(screen.getByText("☀️")).toBeInTheDocument();
        expect(screen.getByText("晴れ")).toBeInTheDocument();
        
        expect(screen.getByText("関東")).toBeInTheDocument();
        expect(screen.getByText("残り 30%")).toBeInTheDocument();
        expect(screen.getByText("🌧️")).toBeInTheDocument();
        expect(screen.getByText("雨")).toBeInTheDocument();



    });

    test("空データやpropsなしのとき地域データがありませんと表示されること",()=>{
        render(<RegionMiniGrid />)
        expect(screen.getByText("地域データがありません")).toBeInTheDocument();
    })
})