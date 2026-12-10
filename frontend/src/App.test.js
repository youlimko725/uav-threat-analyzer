import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders the Counter-UAV Threat Analyzer heading", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "Counter-UAV Threat Analyzer" })
  ).toBeInTheDocument();
  expect(screen.getByText("Drone Readings")).toBeInTheDocument();
});
