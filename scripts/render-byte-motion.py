"""Render BYTE as crisp frames by deforming a single standing sprite with Pillow."""

from dataclasses import dataclass
from math import exp, pi, sin
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter


ASSETS = Path(__file__).resolve().parents[1] / "src" / "assets"
COLUMNS = 8
FRAME_SIZE = (396, 264)
START_FRAMES = 15
RUN_FRAMES = 24
JUMP_FRAMES = 16
BRAKE_FRAMES = 24


@dataclass(frozen=True)
class Pose:
    near_x: float = 0
    near_lift: float = 0
    far_x: float = 0
    far_lift: float = 0
    swing: float = 0
    crouch: float = 0
    scarf_drop: float = 1
    scarf_wave: float = 0
    scarf_phase: float = 0


def ease(t):
    return t * t * (3 - 2 * t)


def bump(x, y, cx, cy, rx, ry):
    return exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)


def warp(image, sample):
    width, height = image.size
    mesh = []
    for y in range(0, height, 8):
        for x in range(0, width, 8):
            right, bottom = min(x + 8, width), min(y + 8, height)
            corners = ((x, y), (x, bottom), (right, bottom), (right, y))
            quad = tuple(
                coordinate
                for px, py in corners
                for coordinate in sample(px / width, py / height, width, height)
            )
            mesh.append(((x, y, right, bottom), quad))
    return image.transform(image.size, Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)


def separate_scarf(sprite):
    """Extract the free ends of the red scarf, keeping its knot on the torso."""
    width, height = sprite.size
    red = Image.new("L", sprite.size)
    red.putdata([
        255 if y / height > .27 and y / height < .65 and r > max(g, b) * 1.38 else 0
        for y in range(height)
        for r, g, b, _ in (sprite.getpixel((x, y)) for x in range(width))
    ])
    red = red.filter(ImageFilter.MaxFilter(3))
    keep_tail = Image.new("L", sprite.size)
    keep_tail.paste(255, (0, 0, round(width * .455), height))
    remove_tail = Image.new("L", sprite.size)
    remove_tail.paste(255, (0, 0, round(width * .435), height))

    alpha = sprite.getchannel("A")
    scarf = sprite.copy()
    scarf.putalpha(ImageChops.multiply(alpha, ImageChops.multiply(red, keep_tail)))
    body = sprite.copy()
    body.putalpha(ImageChops.subtract(alpha, ImageChops.multiply(red, remove_tail)))
    return body, scarf


def render_body(body, pose):
    def sample(x, y, width, height):
        lower = min(1, max(0, (y - .70) / .16))
        near = bump(x, y, .49, .87, .081, .19) * lower
        far = bump(x, y, .591, .87, .074, .19) * lower
        near_wrist = bump(x, y, .529, .64, .069, .124)
        far_wrist = bump(x, y, .647, .632, .065, .115)
        torso = bump(x, y, .523, .60, .178, .22) * (1 - lower)
        head = bump(x, y, .548, .298, .216, .28)

        dx = near * pose.near_x + far * pose.far_x
        dx += pose.swing * (.061 * near_wrist - .046 * far_wrist + .016 * head)
        dy = -near * pose.near_lift - far * pose.far_lift
        dy += pose.swing * (.019 * near_wrist - .025 * far_wrist)
        dy += pose.crouch * (.035 * torso + .035 * head)
        return (x - dx) * width, (y - dy) * height

    return warp(body, sample)


def render_scarf(scarf, pose):
    def sample(x, y, width, height):
        pivot = .442
        # The free end tucks in as it falls, while the point inside the knot holds still.
        source_x = pivot + (x - pivot) / (1 - .56 * pose.scarf_drop) if x < pivot else x
        length = max(0, (pivot - source_x) / .31)
        lag = sin(pose.scarf_phase - 2.8 * length)
        drop = .34 * pose.scarf_drop * length ** 1.55
        flutter = .075 * pose.scarf_wave * length * lag
        return source_x * width, (y - drop - flutter) * height

    return warp(scarf, sample)


def run(t):
    phase = 2 * pi * t
    # Each paw sweeps backward low to the snow, then lifts on its return swing.
    stroke = sin(phase)
    return Pose(
        near_x=.082 * stroke, near_lift=.11 * max(0, sin(phase + pi / 2)),
        far_x=-.077 * stroke, far_lift=.10 * max(0, -sin(phase + pi / 2)),
        swing=-stroke, crouch=.18 * sin(2 * phase),
        scarf_drop=.08, scarf_wave=.65, scarf_phase=2 * phase,
    )


def frames():
    yield Pose()

    for i in range(START_FRAMES):
        t = i / (START_FRAMES - 1)
        rise = ease(t)
        yield Pose(
            near_x=.032 * sin(pi * t), near_lift=.11 * rise,
            swing=.48 * sin(pi * t), crouch=.65 * sin(pi * t),
            scarf_drop=1 - .92 * ease(t ** 1.5),
            scarf_wave=.65 * rise, scarf_phase=-2.1 * (1 - t),
        )

    for i in range(RUN_FRAMES):
        yield run(i / RUN_FRAMES)

    for i in range(JUMP_FRAMES):
        t = i / (JUMP_FRAMES - 1)
        airborne = sin(pi * t)
        reach = sin(2 * pi * t)
        yield Pose(
            near_x=.072 * reach, near_lift=.11 * (1 - airborne) + .087 * airborne,
            far_x=-.048 * reach, far_lift=.093 * airborne,
            swing=.78 * reach, crouch=-.35 * airborne,
            scarf_drop=.08 + .11 * airborne,
            scarf_wave=.65 + .25 * airborne, scarf_phase=4 * pi * t,
        )

    for i in range(BRAKE_FRAMES):
        t = i / (BRAKE_FRAMES - 1)
        # Lead paw reaches and lands first; the trailing paw closes the stance.
        plant = ease(min(1, t / .40))
        close = ease(max(0, (t - .38) / .40))
        trail_lift = sin(pi * max(0, min(1, (t - .28) / .50)))
        settle = ease(t ** 1.35)
        rebound = sin(4 * pi * t) * t * (1 - t) ** 2
        yield Pose(
            near_x=.076 * sin(pi * plant) + .028 * plant * (1 - close),
            near_lift=.11 * (1 - plant),
            far_x=-.045 * plant * (1 - close), far_lift=.07 * trail_lift,
            swing=.66 * sin(2 * pi * t) * (1 - t),
            crouch=.61 * sin(pi * plant) + .34 * trail_lift,
            scarf_drop=.08 + .92 * settle + .34 * rebound,
            scarf_wave=.65 * (1 - t), scarf_phase=3 * pi * t,
        )


def main():
    standing = Image.open(ASSETS / "byte-idle.webp").convert("RGBA").resize(FRAME_SIZE, Image.Resampling.LANCZOS)
    body, scarf = separate_scarf(standing)
    width, height = FRAME_SIZE
    poses = list(frames())
    atlas = Image.new("RGBA", (width * COLUMNS, height * ((len(poses) + COLUMNS - 1) // COLUMNS)))
    for index, pose in enumerate(poses):
        frame = render_scarf(scarf, pose)
        frame.alpha_composite(render_body(body, pose))
        atlas.paste(frame, (index % COLUMNS * width, index // COLUMNS * height))
    atlas.save(ASSETS / "byte-stride.webp", quality=87, method=5)


if __name__ == "__main__":
    main()
