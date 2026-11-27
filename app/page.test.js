import { render, screen } from "@testing-library/react";
import Page from "./page";

describe("Top Page", () => {
  it("renders page content", () => {
    render(<Page />);
    expect(screen.getByText(/木こりの森/i)).toBeInTheDocument();
  });
});
