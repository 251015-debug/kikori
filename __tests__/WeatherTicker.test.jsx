import { render, screen } from "@testing-library/react";
import WeatherTicker from "@/components/top/WeatherTicker";

describe("WeatherTicker", () => {
  test("messageと天気を表示する", () => {
    render(<WeatherTicker weather="sunny" message="晴れです" />);

    const ticker = screen.getByText("晴れです").parentElement;
    expect(ticker).toHaveAttribute("data-weather", "sunny");
    expect(screen.getByText("晴れです")).toHaveClass("ticker-flow");
  });

  test("停止時はticker-pausedを使う", () => {
    render(<WeatherTicker message="停止" isPaused />);

    expect(screen.getByText("停止")).toHaveClass("ticker-paused");
  });
});
