import { describe, expect, it } from "bun:test";
import { render, screen } from "@testing-library/react";
import { Footer } from "@/components/footer/footer";

describe("Footer", () => {
  it("renders all 4 social links", () => {
    render(<Footer />);

    expect(screen.getByText("Email")).toBeInTheDocument();
    expect(screen.getByText("X")).toBeInTheDocument();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
    expect(screen.getByText("LinkedIn")).toBeInTheDocument();
  });

  it("the Email link opens a message to the author", () => {
    render(<Footer />);

    const emailLink = screen.getByText("Email");
    expect(emailLink).toHaveAttribute("href", "mailto:doganozturk2005@gmail.com");
  });

  it("the X link opens the author’s profile", () => {
    render(<Footer />);

    const xLink = screen.getByText("X");
    expect(xLink).toHaveAttribute("href", "https://x.com/dodothebird");
    expect(xLink).toHaveAttribute("target", "_blank");
    expect(xLink).toHaveAttribute("rel", "noopener");
  });

  it("the GitHub link opens the author’s profile", () => {
    render(<Footer />);

    const githubLink = screen.getByText("GitHub");
    expect(githubLink).toHaveAttribute("href", "https://github.com/doganozturk");
    expect(githubLink).toHaveAttribute("target", "_blank");
    expect(githubLink).toHaveAttribute("rel", "noopener");
  });

  it("the LinkedIn link opens the author’s profile", () => {
    render(<Footer />);

    const linkedinLink = screen.getByText("LinkedIn");
    expect(linkedinLink).toHaveAttribute(
      "href",
      "https://linkedin.com/in/doganozturk"
    );
    expect(linkedinLink).toHaveAttribute("target", "_blank");
    expect(linkedinLink).toHaveAttribute("rel", "noopener");
  });
});
