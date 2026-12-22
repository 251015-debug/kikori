import { render, screen } from "@testing-library/react";
import TreeStage from "@/components/top/TreeStage";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: jest.fn() }),
}));

jest.mock("next/image", () => {
  function MockImage({ alt, ...props }) {
    return <div role="img" aria-label={alt} {...props} />;
  }

  return MockImage;
});

describe("TreeStage", () => {
  test("木、ゲージ、木こり、アイテムを表示する", () => {
    render(
      <TreeStage
        tree={{ gaugePercent: 40, variant: "notched" }}
        weather="sunny"
        lumberjackCount={2}
        canThrow
        onThrow={() => {}}
      />
    );

    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByRole("group").children).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: /アイテムを投げる/ })
    ).toBeEnabled();
  });
});
