"""Bake the existing BYTE artwork into an atlas. Run with Python and Pillow."""

from math import exp, pi, sin
from pathlib import Path

from PIL import Image


ASSETS = Path(__file__).resolve().parents[1] / "src" / "assets"
FRAME_SIZE = (432, 288)
COLUMNS = 8
RUN_FRAMES = 24
JUMP_FRAMES = 12
SETTLE_FRAMES = 12


def influence(x, y, cx, cy, rx, ry):
    return exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)


def render_pose(sprite, swing, rise, twist, scarf, tuck):
    """Warp the artwork around its shoulder, wrist, hip and scarf attachment points."""
    width, height = sprite.size

    def sample(px, py):
        x, y = px / width, py / height
        legs = min(1, max(0, (y - .64) / .21))
        rear_foot = influence(x, y, .365, .865, .146, .22) * legs
        front_foot = influence(x, y, .661, .84, .157, .23) * legs
        lead_wrist = influence(x, y, .544, .608, .121, .119)
        far_wrist = influence(x, y, .691, .592, .092, .109)
        shoulders = influence(x, y, .54, .491, .21, .20)
        pack = influence(x, y, .39, .587, .113, .168)
        head = influence(x, y, .564, .263, .208, .229)
        scarf_tip = max(0, (.45 - x) / .32) * influence(x, y, .22, .44, .3, .195)
        flutter = scarf * scarf_tip * (1 + .22 * sin(x * 21 + y * 19))

        dx = (
            rear_foot * (.049 + .063 * swing + .023 * tuck)
            + front_foot * (-.069 - .060 * swing - .042 * tuck)
            + lead_wrist * (-.066 * swing + .046 * tuck)
            + far_wrist * (.046 * swing + .025 * tuck)
            + shoulders * .025 * twist
            + head * (.018 * twist + .018 * tuck)
            - .020 * flutter
        )
        dy = (
            rear_foot * (.003 + .033 * rise - .088 * tuck)
            + front_foot * (.029 - .035 * rise - .077 * tuck)
            + lead_wrist * (.018 + .048 * twist - .048 * tuck)
            + far_wrist * (.014 - .044 * twist - .032 * tuck)
            - pack * (.030 * twist + .026 * tuck)
            + head * (.014 * rise - .013 * tuck)
            + .13 * flutter
        )
        return px - dx * width, py - dy * height

    mesh = []
    for y in range(0, height, 9):
        for x in range(0, width, 9):
            right, bottom = min(x + 9, width), min(y + 9, height)
            corners = ((x, y), (x, bottom), (right, bottom), (right, y))
            quad = tuple(coordinate for point in corners for coordinate in sample(*point))
            mesh.append(((x, y, right, bottom), quad))
    return sprite.transform(sprite.size, Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)


def poses():
    for frame in range(RUN_FRAMES):
        phase = 2 * pi * frame / RUN_FRAMES
        yield (
            sin(phase), sin(2 * phase), sin(phase - .46) + sin(.46),
            .76 * (sin(2 * phase - .61) + sin(.61)), 0,
        )

    for frame in range(JUMP_FRAMES):
        progress = frame / (JUMP_FRAMES - 1)
        airborne = sin(pi * progress)
        yield (
            .73 * sin(2 * pi * progress), .34 * airborne,
            -.70 * sin(2 * pi * progress), -airborne, airborne,
        )

    for frame in range(SETTLE_FRAMES):
        progress = frame / (SETTLE_FRAMES - 1)
        sway = sin(2 * pi * progress) * (1 - progress) ** 2
        yield (.12 * sway, 0, -.64 * sway, 1.45 * sway, 0)


def main():
    sprite = Image.open(ASSETS / "byte.webp").convert("RGBA").resize(FRAME_SIZE, Image.Resampling.LANCZOS)
    width, height = FRAME_SIZE
    count = RUN_FRAMES + JUMP_FRAMES + SETTLE_FRAMES
    atlas = Image.new("RGBA", (width * COLUMNS, height * ((count + COLUMNS - 1) // COLUMNS)))
    for index, pose in enumerate(poses()):
        atlas.paste(render_pose(sprite, *pose), (index % COLUMNS * width, index // COLUMNS * height))
    atlas.save(ASSETS / "byte-stride.webp", quality=85, method=6)


if __name__ == "__main__":
    main()
