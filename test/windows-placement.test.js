import {test} from 'node:test';
import assert from 'node:assert/strict';
import geometry from '../desktop/windows/geometry.cjs';

const {artworkOnScreen, fitStay, followOrigin, petMenuButtonFrame, resizedStay} = geometry;
test('the small pet reaches all four corners and its menu button fits inward on either monitor', () => {
  const artwork = {x: 123, y: 55, width: 94, height: 69};
  for (const area of [{x: 0,y: 0,width: 1440,height: 860}, {x: -1300,y: -500,width: 1300,height: 870}]) {
    for (const left of [true, false]) {
      for (const top of [true, false]) {
        const frame = fitStay({
          x: left ? area.x - 340 : area.x + area.width,
          y: top ? area.y - 190 : area.y + area.height,
          width: 340, height: 190
        }, artwork, area);
        const pet = artworkOnScreen(frame, artwork);
        assert.equal(left ? pet.x : pet.x + pet.width, left ? area.x : area.x + area.width);
        assert.equal(top ? pet.y : pet.y + pet.height, top ? area.y : area.y + area.height);
        const button = petMenuButtonFrame(frame, pet, area);
        assert.equal(button.width, 36);
        assert.ok(button.x >= area.x && button.x + button.width <= area.x + area.width);
        assert.ok(button.y >= area.y && button.y + button.height <= area.y + area.height);
        assert.ok(top ? button.y > pet.y + pet.height : button.y + button.height < pet.y);

        const next = resizedStay(frame, artwork, {width: 550, height: 392}, 4, area);
        const resized = artworkOnScreen(next.frame, next.footprint);
        assert.equal(left ? resized.x : resized.x + resized.width, left ? area.x : area.x + area.width);
        assert.equal(top ? resized.y : resized.y + resized.height, top ? area.y : area.y + area.height);
      }
    }
    const point = {x: area.x + area.width - 2, y: area.y + area.height - 2};
    const target = followOrigin(point, area, 170);
    assert.ok(target.x >= area.x && target.x + 170 < point.x);
    assert.equal(target.y + 170, area.y + area.height);
  }
});
