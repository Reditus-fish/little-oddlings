const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function intersection(a, b) {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  const width = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - x);
  const height = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - y);
  return {x, y, width, height};
}

function artworkOnScreen(frame, artwork) {
  return {...artwork, x: frame.x + artwork.x, y: frame.y + artwork.y};
}

function fitStay(frame, artwork, area) {
  return {
    ...frame,
    x: Math.round(clamp(frame.x, area.x - artwork.x, area.x + area.width - artwork.x - artwork.width)),
    y: Math.round(clamp(frame.y, area.y - artwork.y, area.y + area.height - artwork.y - artwork.height))
  };
}

function followOrigin(point, area, size) {
  const right = point.x + 18;
  const x = right + size <= area.x + area.width ? right : point.x - size - 18;
  return {
    x: clamp(x, area.x, area.x + area.width - size),
    y: clamp(point.y + 12, area.y, area.y + area.height - size)
  };
}

function petMenuButtonFrame(frame, pet, workArea) {
  const area = intersection(frame, workArea);
  const size = 36, gap = 4;
  const below = pet.y + pet.height + gap;
  const preferred = below + size <= area.y + area.height ? below : pet.y - size - gap;
  return {
    x: Math.round(clamp(pet.x + (pet.width - size) / 2, area.x, area.x + area.width - size)),
    y: Math.round(clamp(preferred, area.y, area.y + area.height - size)),
    width: size, height: size
  };
}

function resizedStay(frame, artwork, nextSize, ratio, area) {
  const pet = artworkOnScreen(frame, artwork);
  // The CSS pet box stays horizontally centered and 24px above the frame bottom.
  const footprint = {
    x: nextSize.width / 2 + (artwork.x - frame.width / 2) * ratio,
    y: nextSize.height - 24 + (artwork.y - frame.height + 24) * ratio,
    width: artwork.width * ratio, height: artwork.height * ratio
  };
  const left = Math.abs(pet.x - area.x) <= 2;
  const right = Math.abs(pet.x + pet.width - area.x - area.width) <= 2;
  const top = Math.abs(pet.y - area.y) <= 2;
  const bottom = Math.abs(pet.y + pet.height - area.y - area.height) <= 2;
  const x = pet.x - footprint.x + (pet.width - footprint.width) * (left ? 0 : right ? 1 : .5);
  const y = top ? area.y - footprint.y : bottom ? area.y + area.height - footprint.y - footprint.height
    : frame.y + frame.height - nextSize.height;
  return {frame: fitStay({x, y, ...nextSize}, footprint, area), footprint};
}

function contains(rect, {x, y}, margin = 0) {
  return x >= rect.x - margin && x < rect.x + rect.width + margin &&
    y >= rect.y - margin && y < rect.y + rect.height + margin;
}

module.exports = {intersection, artworkOnScreen, fitStay, followOrigin, petMenuButtonFrame, resizedStay, contains};
