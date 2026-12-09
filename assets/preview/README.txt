Verified scene previews

The JPGs in this directory are 1600 x 900 perspective views rendered from the
original 8000 x 4000 equirectangular panorama files. They are separate preview
assets; the panorama tiles and scene camera settings are not modified.

Source files
------------
The 18 unique source panoramas came from the capture export folder:
C:\Users\admin\Downloads\360LyNhan-20261127T023615Z-1-001\360LyNhan

If that folder is unavailable on another machine, provide the directory holding
the same original source filenames. The source-to-scene mapping, projection,
selected yaw, pitch, horizontal field of view, output dimensions, and visual
content notes are recorded in mapping.json. The duplicate
temp_uhdr_1795746229940(1).jpg was not needed.

Re-render
---------
From the project root, install the isolated image-processing requirements and
run:

  python -m pip install -r tools\requirements-image-processing.txt
  python tools\extract-panorama-previews.py --source-dir "C:\path\to\originals"

The script requires the source JPGs to retain their equirectangular GPano
metadata and 2:1 dimensions. It will stop on a missing or invalid source.
Only scenes marked PASS in mapping.json are generated.
