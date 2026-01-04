/* eslint-disable @next/next/no-img-element */
import "@testing-library/jest-dom";
import { vi } from "vitest";
import type { ImgHTMLAttributes } from "react";

vi.mock("next/image", () => ({
  default: ({ src, alt, ...props }: ImgHTMLAttributes<HTMLImageElement>) => {
    const rest = { ...props };
    // Remove Next.js specific prop to avoid DOM warnings in tests
    // @ts-expect-error deleting non-standard prop
    delete rest.fill;
    return <img src={src?.toString()} alt={alt || "image"} {...rest} />;
  },
}));
