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
TAKEOFF_FRAMES = 8
FLIGHT_FRAMES = 16
LANDING_FRAMES = 8
BRAKE_FRAMES = 24


@dataclass(frozen=True)
class Pose:
    near_x: float = 0
    near_lift: float = 0
    far_x: float = 0
    far_lift: float = 0
    swing: float = 0
    crouch: float = 0
    spread: float = 0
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
        joint = min(1, max(0, (y - .67) / .17))
        lower += (ease(joint) - lower) * pose.spread
        # Follow the displaced paws during the leap so the feet keep their shape.
        near = bump(
            x, y, .49 + .43 * pose.near_x * pose.spread, .87 - .42 * pose.near_lift * pose.spread,
            .081 + .018 * pose.spread, .19,
        ) * lower
        far = bump(
            x, y, .591 + .43 * pose.far_x * pose.spread, .87 - .42 * pose.far_lift * pose.spread,
            .074 + .018 * pose.spread, .19,
        ) * lower
        near_wrist = bump(x, y, .529, .64, .069, .124)
        far_wrist = bump(x, y, .647, .632, .065, .115)
        torso = bump(x, y, .523, .60, .178, .22) * (1 - lower)
        head = bump(x, y, .548, .298, .216, .28)

        dx = (near * pose.near_x + far * pose.far_x) * (1 - .24 * pose.spread)
        dx += pose.swing * (.061 * near_wrist - .046 * far_wrist + .016 * head)
        dy = (-near * pose.near_lift - far * pose.far_lift) * (1 - .13 * pose.spread)
        dy += pose.swing * (.019 * near_wrist - .025 * far_wrist)
        dy += pose.crouch * (.035 * torso + .035 * head)
        return (x - dx) * width, (y - dy) * height

    return warp(body, sample)


def render_scarf(scarf, pose):
    def sample(x, y, width, height):
        pivot = .442
        # Keep the ends extended. The wave tapers to zero at the knot.
        source_x = pivot + (x - pivot) / (1 + .024 * pose.scarf_wave * sin(pose.scarf_phase)) if x < pivot else x
        length = max(0, (pivot - source_x) / .31)
        lag = sin(pose.scarf_phase - 2.8 * length)
        flutter = .038 * pose.scarf_wave * length * lag
        return source_x * width, (y - flutter) * height

    return warp(scarf, sample)


def run(t):
    phase = 2 * pi * t
    # Each paw sweeps backward low to the snow, then lifts on its return swing.
    stroke = sin(phase)
    return Pose(
        near_x=.082 * stroke, near_lift=.11 * max(0, sin(phase + pi / 2)),
        far_x=-.077 * stroke, far_lift=.10 * max(0, -sin(phase + pi / 2)),
        swing=-stroke, crouch=.18 * sin(2 * phase),
        scarf_wave=.65, scarf_phase=2 * phase,
    )


def between(a, b, t):
    return Pose(*(a_value + (b_value - a_value) * t for a_value, b_value in zip(vars(a).values(), vars(b).values())))


def sequence(count, keys):
    for frame in range(count):
        t = frame / (count - 1)
        for (start, a), (end, b) in zip(keys, keys[1:]):
            if t <= end:
                yield between(a, b, ease((t - start) / (end - start)))
                break


def frames():
    yield Pose()

    for i in range(START_FRAMES):
        t = i / (START_FRAMES - 1)
        rise = ease(t)
        yield Pose(
            near_x=.032 * sin(pi * t), near_lift=.11 * rise,
            swing=.48 * sin(pi * t), crouch=.65 * sin(pi * t),
            scarf_wave=.65 * rise, scarf_phase=-2.1 * (1 - t),
        )

    for i in range(RUN_FRAMES):
        yield run(i / RUN_FRAMES)

    push = Pose(near_x=-.076, far_x=.082, far_lift=.11, swing=.72, crouch=-.24, spread=1, scarf_wave=.72, scarf_phase=1.1)
    reach = Pose(near_x=-.082, near_lift=.112, far_x=.116, far_lift=.023, swing=.58, spread=1, scarf_wave=.76, scarf_phase=2.9)
    contact = Pose(near_x=-.056, near_lift=.083, far_x=.078, swing=.35, crouch=.13, spread=1, scarf_wave=.72, scarf_phase=3.9)
    yield from sequence(TAKEOFF_FRAMES, [
        (0, run(0)),
        (.46, Pose(near_x=-.021, far_x=.014, far_lift=.026, swing=-.21, crouch=.84, spread=.64, scarf_wave=.57, scarf_phase=.5)),
        (1, push),
    ])
    yield from sequence(FLIGHT_FRAMES, [
        (0, push),
        (.34, Pose(near_x=-.105, near_lift=.056, far_x=.103, far_lift=.105, swing=.61, crouch=-.27, spread=1, scarf_wave=.83, scarf_phase=2)),
        (.73, reach),
        (1, contact),
    ])
    yield from sequence(LANDING_FRAMES, [
        (0, contact),
        (.34, Pose(near_x=-.049, near_lift=.059, far_x=.041, swing=.16, crouch=.94, spread=.76, scarf_wave=.65, scarf_phase=4.7)),
        (.62, Pose(near_x=.023, near_lift=.038, far_x=-.019, swing=-.28, crouch=.28, spread=.30, scarf_wave=.66, scarf_phase=5.4)),
        (1, Pose(near_lift=.11, scarf_wave=.65, scarf_phase=2 * pi)),
    ])

    for i in range(BRAKE_FRAMES):
        t = i / (BRAKE_FRAMES - 1)
        # Lead paw reaches and lands first; the trailing paw closes the stance.
        plant = ease(min(1, t / .40))
        close = ease(max(0, (t - .38) / .40))
        trail_lift = sin(pi * max(0, min(1, (t - .28) / .50)))
        yield Pose(
            near_x=.076 * sin(pi * plant) + .028 * plant * (1 - close),
            near_lift=.11 * (1 - plant),
            far_x=-.045 * plant * (1 - close), far_lift=.07 * trail_lift,
            swing=.66 * sin(2 * pi * t) * (1 - t),
            crouch=.61 * sin(pi * plant) + .34 * trail_lift,
            scarf_wave=.65 * (1 - t), scarf_phase=2 * pi * t,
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
