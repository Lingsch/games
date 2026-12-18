"""Bake Batch 03 HD for Wayfarer's clipPose. Requires Python, NumPy and SciPy."""
import argparse
import csv
import json
import struct
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation, Slerp

BONES = "pelvis spine head armL foreL handL armR foreR handR legL shinL footL legR shinR footR".split()
PARENT = [None, 0, 1, 1, 3, 4, 1, 6, 7, 0, 9, 10, 0, 12, 13]
PROPS = {"axe": "Tidebreaker", "mace": "Lanternhead", "hammer": "The Humming Hammer"}


def load_glb(path):
    data = path.read_bytes()
    assert data[:4] == b"glTF" and len(data) == struct.unpack_from("<I", data, 8)[0]
    length = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20 + length])
    return doc, memoryview(data)[28 + length:]


def accessor(doc, binary, index):
    a = doc["accessors"][index]
    view = doc["bufferViews"][a["bufferView"]]
    assert a["componentType"] == 5126 and "byteStride" not in view
    width = {"SCALAR": 1, "VEC3": 3, "VEC4": 4}[a["type"]]
    offset = view.get("byteOffset", 0) + a.get("byteOffset", 0)
    return np.frombuffer(binary, "<f4", a["count"] * width, offset).reshape(-1, width)


def bake(path, family, accent, count):
    doc, binary = load_glb(path)
    nodes = doc["nodes"]
    take, = doc["animations"]
    assert take["name"] == path.stem[3:]
    times = np.arange(count) / 24
    channels = {}
    end = 0
    for c in take["channels"]:
        s = take["samplers"][c["sampler"]]
        ts = accessor(doc, binary, s["input"]).ravel().astype(float)
        vs = accessor(doc, binary, s["output"])
        end = max(end, ts[-1])
        key = c["target"]["path"]
        t = np.clip(times, ts[0], ts[-1])
        if s.get("interpolation", "LINEAR") == "STEP" or len(ts) == 1:
            values = vs[np.searchsorted(ts, t + 1e-7, side="right").clip(1, len(ts)) - 1]
        elif key == "rotation":
            values = Slerp(ts, Rotation.from_quat(vs))(t).as_quat()
        else:
            values = np.column_stack([np.interp(t, ts, col) for col in vs.T])
        channels[c["target"]["node"], key] = values
    assert abs(times[-1] - end) < 1e-5
    parent = {child: i for i, node in enumerate(nodes) for child in node.get("children", [])}
    ids = {node["name"]: i for i, node in enumerate(nodes) if node.get("name") in ("Goblin", PROPS[family])}
    def descend(i):
        yield i
        for child in nodes[i].get("children", []):
            yield from descend(child)
    actor = {nodes[i]["name"]: i for i in descend(ids["Goblin"])}
    rotations = []
    def pose(animated):
        cache = {}
        def world(i):
            if i in cache:
                return cache[i]
            node = nodes[i]
            def channel(key, default):
                rest = node.get(key, default)
                return channels.get((i, key), rest) if animated else rest
            matrix = np.tile(np.eye(4), (count if animated else 1, 1, 1))
            rot = Rotation.from_quat(channel("rotation", [0, 0, 0, 1])).as_matrix()
            scale = [1, 1, 1] if i == ids[PROPS[family]] else channel("scale", [1, 1, 1])
            matrix[:, :3, :3] = rot * np.asarray(scale)[..., None, :]
            matrix[:, :3, 3] = channel("translation", [0, 0, 0])
            cache[i] = world(parent[i]) @ matrix if i in parent else matrix
            return cache[i]
        inv = np.linalg.inv(world(ids["Goblin"]))
        def relative(i):
            return inv @ world(i)
        return relative
    rest, live = pose(False), pose(True)
    def orientation(m):
        axes = m[:, :3, :3]
        return Rotation.from_matrix(axes / np.linalg.norm(axes, axis=1)[:, None, :])
    for bone in BONES:
        source = bone.translate(str.maketrans("LR", "RL"))
        i = actor[source]
        rotations.append(orientation(live(i)) * orientation(rest(i)).inv())
    angles = []
    for i, r in enumerate(rotations):
        local = rotations[PARENT[i]].inv() * r if PARENT[i] is not None else r
        angles.append(np.unwrap(local.as_euler("XYZ"), axis=0))
    hip = actor["pelvis"]
    y = rest(hip)[0, 1, 3]
    rise = (live(hip)[:, 1, 3] - y) * (.64 / y)
    prop = orientation(live(ids[PROPS[family]]))
    wrist = rotations[8].inv() * prop
    wrist_angles = np.unwrap(wrist.as_euler("XYZ"), axis=0)
    packed = np.rint(np.column_stack([*angles, rise, wrist_angles]) * 100)
    assert packed.shape == (count, 49) and np.isfinite(packed).all()
    # Check the full quantized right arm and wrist against the authored prop orientation.
    rebuilt = Rotation.identity(count)
    for i in (0, 1, 6, 7, 8):
        rebuilt = rebuilt * Rotation.from_euler("XYZ", packed[:, i*3:i*3+3] / 100)
    rebuilt = rebuilt * Rotation.from_euler("XYZ", packed[:, -3:] / 100)
    error = np.rad2deg((rebuilt.inv() * prop).magnitude()).max()
    assert error < 4, (path, error)
    return dict(s=0, a=[accent], n=count, w=1, f=packed.astype(int).ravel().tolist()), error


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path, help="Directory with Timing.csv and extracted Clips/")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    clips = {}
    with (args.source / "Timing.csv").open() as stream:
        for i, row in enumerate(csv.DictReader(stream), 1):
            family, move = row["Move"].split(" / ")
            name = f"{family.lower()}.{move.lower().replace(' ', '-')}"
            first, accent, last, hold = [int(row[k]) for k in ("First", "Accent", "Last", "Hold")]
            assert first < accent < accent + hold + 1 <= last
            path = args.source / "Clips" / f"{i:02}-{family}-{move.replace(' ', '-')}.glb"
            clips[name], error = bake(path, family.lower(), accent-first, last-first+1)
            print(f"{name}: {last-first+1} samples, max wrist rotation error {error:.2f} degrees")
    assert len(clips) == 14
    args.output.write_text("export const HEAVY_CLIPS = " + json.dumps(clips, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    main()
