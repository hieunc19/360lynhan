import argparse
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image


def render_view(source, yaw_degrees, pitch_degrees, horizontal_fov, width, height):
    source_pixels = np.asarray(source.convert("RGB"), dtype=np.float32)
    source_height, source_width = source_pixels.shape[:2]
    focal_length = (width / 2) / math.tan(math.radians(horizontal_fov) / 2)
    yaw = math.radians(yaw_degrees)
    pitch = math.radians(pitch_degrees)
    cos_yaw, sin_yaw = math.cos(yaw), math.sin(yaw)
    cos_pitch, sin_pitch = math.cos(pitch), math.sin(pitch)
    columns = (np.arange(width, dtype=np.float32) + 0.5 - width / 2) / focal_length
    result = np.empty((height, width, 3), dtype=np.uint8)

    for row_start in range(0, height, 128):
        row_end = min(row_start + 128, height)
        rows = (height / 2 - np.arange(row_start, row_end, dtype=np.float32) - 0.5) / focal_length
        screen_x, screen_y = np.meshgrid(columns, rows)

        pitched_y = screen_y * cos_pitch + sin_pitch
        pitched_z = -screen_y * sin_pitch + cos_pitch
        world_x = screen_x * cos_yaw + pitched_z * sin_yaw
        world_z = -screen_x * sin_yaw + pitched_z * cos_yaw
        longitude = np.arctan2(world_x, world_z)
        latitude = np.arctan2(pitched_y, np.sqrt(world_x**2 + world_z**2))

        source_x = (longitude + math.pi) * (source_width / (2 * math.pi)) - 0.5
        source_y = (math.pi / 2 - latitude) * (source_height / math.pi) - 0.5
        x_floor = np.floor(source_x)
        y_floor = np.floor(source_y)
        x0 = x_floor.astype(np.int32) % source_width
        x1 = (x0 + 1) % source_width
        y0 = np.clip(y_floor.astype(np.int32), 0, source_height - 1)
        y1 = np.clip(y0 + 1, 0, source_height - 1)
        x_weight = (source_x - x_floor)[..., None]
        y_weight = (source_y - y_floor)[..., None]

        top = source_pixels[y0, x0] * (1 - x_weight) + source_pixels[y0, x1] * x_weight
        bottom = source_pixels[y1, x0] * (1 - x_weight) + source_pixels[y1, x1] * x_weight
        pixels = top * (1 - y_weight) + bottom * y_weight
        result[row_start:row_end] = np.clip(np.rint(pixels), 0, 255).astype(np.uint8)

    return Image.fromarray(result)


def main():
    project_root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description="Extract verified 16:9 previews from equirectangular panoramas.")
    parser.add_argument("--source-dir", required=True, type=Path, help="Directory containing the original panorama JPGs.")
    parser.add_argument("--mapping", type=Path, default=project_root / "assets" / "preview" / "mapping.json")
    parser.add_argument("--output-dir", type=Path, default=project_root / "assets" / "preview")
    args = parser.parse_args()

    mapping = json.loads(args.mapping.read_text(encoding="utf-8"))
    args.output_dir.mkdir(parents=True, exist_ok=True)

    for scene in mapping["scenes"]:
        if scene["status"] != "PASS":
            continue

        source_path = args.source_dir / scene["sourceFile"]
        if not source_path.is_file():
            raise FileNotFoundError(f"Missing source panorama: {source_path}")

        with Image.open(source_path) as source:
            xmp = source.info.get("xmp", b"")
            if isinstance(xmp, str):
                xmp = xmp.encode("utf-8")
            if b'GPano:ProjectionType="equirectangular"' not in xmp:
                raise ValueError(f"Source is not tagged as equirectangular: {source_path}")
            if source.width != source.height * 2:
                raise ValueError(f"Source must have a 2:1 aspect ratio: {source_path}")

            preview = render_view(
                source,
                scene["yawDegrees"],
                scene["pitchDegrees"],
                scene["horizontalFovDegrees"],
                mapping["output"]["width"],
                mapping["output"]["height"],
            )
            preview.save(
                args.output_dir / scene["previewFile"],
                "JPEG",
                quality=mapping["output"]["jpegQuality"],
                optimize=True,
                progressive=True,
            )
        print(f"Created {scene['previewFile']} from {scene['sceneId']}")


if __name__ == "__main__":
    main()
