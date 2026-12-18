import { cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NoticeTranslation } from "@/components/site/NoticeTranslation";
import { TooltipProvider } from "@/components/ui/tooltip";
import { makeDemoNotice } from "@/lib/registry-demo";

afterEach(cleanup);

function setup() {
  render(
    <TooltipProvider>
      <NoticeTranslation notice={makeDemoNotice(0)} language="en">
        {(display, control) => (
          <>
            <div data-testid="reading" lang={display.language} />
            {control}
          </>
        )}
      </NoticeTranslation>
    </TooltipProvider>,
  );
  return screen.getByRole("button");
}

describe("Inline notice translation", () => {
  it("temporarily switches the same notice to its original language on mouse hover", () => {
    const control = setup();
    const reading = screen.getByTestId("reading");
    expect(reading.getAttribute("lang")).toBe("en");
    const hover = createEvent.pointerOver(control);
    Object.defineProperty(hover, "pointerType", { value: "mouse" });
    fireEvent(control, hover);
    expect(reading.getAttribute("lang")).toBe("kn");
    fireEvent.pointerLeave(control);
    expect(reading.getAttribute("lang")).toBe("en");
  });

  it("keeps the original language after a click and restores the selected language on another click", () => {
    const control = setup();
    const reading = screen.getByTestId("reading");
    fireEvent.click(control);
    fireEvent.pointerLeave(control);
    expect(reading.getAttribute("lang")).toBe("kn");
    fireEvent.click(control);
    expect(reading.getAttribute("lang")).toBe("en");
  });
});
