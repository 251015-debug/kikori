import { render, screen } from "@testing-library/react";
import WeatherBackground from "@/components/top/WeatherBackground";

describe("WeatherBackground", () => {
  test("天気とchildrenを表示する", () => {
    const { container } = render(<WeatherBackground weather="rain">舞台</WeatherBackground>);

    expect(screen.getByText("舞台")).toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute("data-weather", "rain");
  });

  test("未知の天気は既定背景にする", () => {
    const { container } = render(<WeatherBackground weather="unknown">舞台</WeatherBackground>);

    expect(container.firstChild).toHaveClass("bg-slate-300");
  });
});
