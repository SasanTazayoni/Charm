import { useCallback } from "react";

export type CascadeVariant = "gold" | "pink-outline";

const SQUARE_SIZE = 5;

const SQUARE_COLORS: Record<CascadeVariant, string> = {
  gold: "rgb(138, 109, 31)",
  "pink-outline": "rgba(242, 120, 161, 0.45)",
};

const hasSize = (element: HTMLElement) => element.offsetWidth > 0 && element.offsetHeight > 0;

export function useCascade<T extends HTMLElement>(variant: CascadeVariant) {
  return useCallback((element: T) => {
    if (hasSize(element)) return buildCascade(element, variant);

    let removeCascade: (() => void) | undefined;
    const observer = new ResizeObserver(() => {
      if (!hasSize(element)) return;
      observer.disconnect();
      removeCascade = buildCascade(element, variant);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      removeCascade?.();
    };
  }, [variant]);
}

function buildCascade(element: HTMLElement, variant: CascadeVariant) {
  const squareColor = SQUARE_COLORS[variant];
  const cols = Math.ceil(element.offsetWidth / SQUARE_SIZE);
  const rows = Math.ceil(element.offsetHeight / SQUARE_SIZE);
  const total = rows * cols;

  const revealedSquares = new Uint8Array(total);
  const squares: HTMLSpanElement[] = [];
  let isHovering = false;
  let frontierSquares: number[] = [];
  let intervalId: ReturnType<typeof setInterval> | undefined;

  const squaresContainer = document.createElement("span");
  squaresContainer.className = "squares-container";
  element.appendChild(squaresContainer);

  const fragment = document.createDocumentFragment();
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const square = document.createElement("span");
      square.className = "cascade-square";
      square.style.left = `${j * SQUARE_SIZE}px`;
      square.style.top = `${i * SQUARE_SIZE}px`;
      square.style.backgroundColor = squareColor;
      fragment.appendChild(square);
      squares.push(square);
    }
  }
  squaresContainer.appendChild(fragment);

  const isDisabled = () => element.matches(":disabled");

  function getCursorCell(e: MouseEvent): [number, number] {
    const rect = element.getBoundingClientRect();
    const col = Math.max(0, Math.min(cols - 1, Math.floor((e.clientX - rect.left) / SQUARE_SIZE)));
    const row = Math.max(0, Math.min(rows - 1, Math.floor((e.clientY - rect.top) / SQUARE_SIZE)));
    return [row, col];
  }

  function startWave(row: number, col: number): void {
    const squareIndex = row * cols + col;
    if (revealedSquares[squareIndex]) return;
    revealedSquares[squareIndex] = 1;
    squares[squareIndex]?.style.setProperty("opacity", "0");
    frontierSquares.push(squareIndex);
    if (!intervalId) intervalId = setInterval(processWave, 20);
  }

  function processWave(): void {
    if (frontierSquares.length === 0) {
      clearInterval(intervalId);
      intervalId = undefined;
      return;
    }
    const nextFrontier: number[] = [];
    for (const squareIndex of frontierSquares) {
      const row = Math.floor(squareIndex / cols);
      const col = squareIndex % cols;
      const neighbors: [number, number][] = [
        [row - 1, col], [row + 1, col],
        [row, col - 1], [row, col + 1],
      ];
      for (const [neighborRow, neighborCol] of neighbors) {
        if (neighborRow >= 0 && neighborRow < rows && neighborCol >= 0 && neighborCol < cols) {
          const neighborIndex = neighborRow * cols + neighborCol;
          if (!revealedSquares[neighborIndex]) {
            revealedSquares[neighborIndex] = 1;
            squares[neighborIndex]?.style.setProperty("opacity", "0");
            nextFrontier.push(neighborIndex);
          }
        }
      }
    }
    frontierSquares = nextFrontier;
  }

  function handleMouseEnter(e: MouseEvent): void {
    if (isDisabled()) return;
    isHovering = true;
    const [row, col] = getCursorCell(e);
    startWave(row, col);
  }

  function handleMouseMove(e: MouseEvent): void {
    if (!isHovering || isDisabled()) return;
    const [row, col] = getCursorCell(e);
    startWave(row, col);
  }

  function handleMouseLeave(): void {
    isHovering = false;
    clearInterval(intervalId);
    intervalId = undefined;
    frontierSquares = [];
    for (let i = 0; i < total; i++) {
      if (revealedSquares[i]) {
        squares[i]?.style.setProperty("opacity", "1");
        revealedSquares[i] = 0;
      }
    }
  }

  element.addEventListener("mouseenter", handleMouseEnter);
  element.addEventListener("mousemove", handleMouseMove);
  element.addEventListener("mouseleave", handleMouseLeave);

  return () => {
    element.removeEventListener("mouseenter", handleMouseEnter);
    element.removeEventListener("mousemove", handleMouseMove);
    element.removeEventListener("mouseleave", handleMouseLeave);
    squaresContainer.remove();
  };
}
