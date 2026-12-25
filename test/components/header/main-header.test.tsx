import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { MainHeader } from "@/components/header/main-header/main-header";

describe("MainHeader", () => {
  it("the avatar identifies Doğan Öztürk", () => {
    render(<MainHeader lang="en" />);

    const avatar = screen.getByAltText("Doğan Öztürk");
    expect(avatar).toBeInTheDocument();
  });

  it("renders avatar with eager loading", () => {
    render(<MainHeader lang="en" />);

    const avatar = screen.getByAltText("Doğan Öztürk");
    expect(avatar).toHaveAttribute("loading", "eager");
  });

  it("the avatar measures 48 by 48 pixels", () => {
    render(<MainHeader lang="en" />);

    const avatar = screen.getByAltText("Doğan Öztürk");
    expect(avatar).toHaveAttribute("width", "48");
    expect(avatar).toHaveAttribute("height", "48");
  });

  it("renders name heading", () => {
    render(<MainHeader lang="en" />);

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("Doğan Öztürk");
  });

  it("renders info text", () => {
    render(<MainHeader lang="en" />);

    const info = screen.getByText(/Reflections on technology,/);
    expect(info).toHaveTextContent(
      "Reflections on technology, culture, and life"
    );
  });

  it("renders link to home page with locale", () => {
    render(<MainHeader lang="en" />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/en");
  });
});
