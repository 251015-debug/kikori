import { render, screen } from "@testing-library/react";
import LumberjackSprite from "@/components/tree/LumberjackSprite";

describe("LumberjackSprite", () => {
  test("人数分の仮枠を表示する", () => {
    render(<LumberjackSprite count={3} label="木こり3人" />);

    expect(screen.getByRole("group", { name: "木こり3人" }).children).toHaveLength(3);
  });

  test("負の人数は表示しない", () => {
    render(<LumberjackSprite count={-1} />);

    expect(screen.getByRole("group").children).toHaveLength(0);
  });
});
