import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";

import Home from "./page";

afterEach(cleanup);

test("the home page renders the name menu.stream", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { name: "menu.stream" })).toBeDefined();
});
