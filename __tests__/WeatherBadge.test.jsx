// __tests__/WeatherBadge.test.jsx
import { render, screen } from "@testing-library/react";
import WeatherBadge from "@/components/tree/WeatherBadge";

describe("WeatherBadge", () => {
  test.each([
    ["sunny", "晴れ", "☀️"],
    ["rain", "雨", "🌧️"],
    ["snow", "雪", "❄️"],
    ["strong_wind", "強風", "💨"],
  ])("天気 %s のとき、名前「%s」とアイコン「%s」を表示する", (weather, label, icon) => {
    render(<WeatherBadge weather={weather} />);

    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText(icon)).toBeInTheDocument();
  });

  test("知らない天気のとき、「--」と❓を表示する", () => {
    render(<WeatherBadge weather="foggy" />);

    expect(screen.getByText("--")).toBeInTheDocument();
    expect(screen.getByText("❓")).toBeInTheDocument();
  });

  test("天気が未指定のときも、「--」と❓を表示して落ちない", () => {
    render(<WeatherBadge />);

    expect(screen.getByText("--")).toBeInTheDocument();
    expect(screen.getByText("❓")).toBeInTheDocument();
  });

  test("アイコンは読み上げ対象外（aria-hidden）になっている", () => {
    render(<WeatherBadge weather="rain" />);

    const icon = screen.getByText("🌧️");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });
});