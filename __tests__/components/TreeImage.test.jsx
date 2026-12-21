
    import { render, screen } from "@testing-library/react";
    import TreeImage from "@/components/tree/TreeImage";

    describe("TreeImage", () => {
      test("デフォルトで切り込みの入った木（notched）が表示される", () => {
        render(<TreeImage />);
        const img = screen.getByRole("img", { name: "切り込みの入った木" });
        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute("src"); // src属性がちゃんとあること
        expect(img).toHaveClass("h-[68vh]", "w-auto");
      });

      test("variant='fallen'のとき倒れた木が表示される", () => {
        render(<TreeImage variant="fallen" size="small" />);
        const img = screen.getByRole("img", { name: "倒れた木" });
        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute("src"); // src属性がちゃんとあること
        expect(img).toHaveClass("w-24");
      });
    });
