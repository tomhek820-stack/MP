"""Deterministic Blender 3D scene renderer for MP project.json files."""
import argparse
import json
import os
import sys
import bpy
from mathutils import Vector


def build_scene(project, output_dir):
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if bpy.app.version >= (4, 2, 0) else "BLENDER_EEVEE"
    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 16
    scene.render.resolution_x = int(project.get("width", 1920))
    scene.render.resolution_y = int(project.get("height", 1080))
    scene.render.resolution_percentage = 100
    scene.render.fps = int(project.get("fps", 30))
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.world.color = (0.008, 0.012, 0.025)
    scene.view_settings.view_transform = "Standard"

    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1.25, location=(0, 0, 0))
    hero = bpy.context.object
    hero.name = "MP_Hero_Icosphere"
    mat = bpy.data.materials.new("MP_Anodized_Cyan")
    mat.diffuse_color = (0.01, 0.55, 0.8, 1)
    mat.use_nodes = True
    principled = mat.node_tree.nodes.get("Principled BSDF")
    principled.inputs["Base Color"].default_value = (0.01, 0.38, 0.62, 1)
    principled.inputs["Metallic"].default_value = 0.78
    principled.inputs["Roughness"].default_value = 0.2
    hero.data.materials.append(mat)
    bevel = hero.modifiers.new("Micro bevel", "BEVEL")
    bevel.width = 0.025
    bevel.segments = 3

    duration = project.get("durationSeconds") or sum(s["durationSeconds"] for s in project.get("scenes", [])) or 4
    scene.frame_start = 1
    scene.frame_end = max(2, int(duration * scene.render.fps))
    hero.rotation_euler = (0.2, 0.0, 0.0)
    hero.keyframe_insert(data_path="rotation_euler", frame=1)
    hero.rotation_euler.z = 6.28318
    hero.rotation_euler.x = 0.5
    hero.keyframe_insert(data_path="rotation_euler", frame=scene.frame_end)

    bpy.ops.object.text_add(location=(-2.6, -2.0, 0.0))
    title = bpy.context.object
    title.name = "MP_Title"
    title.data.body = project.get("title", "MP AI MOTION").upper()
    title.data.align_x = "CENTER"
    title.data.size = 0.48
    title.data.extrude = 0.008
    title.data.materials.append(mat)

    bpy.ops.object.camera_add(location=(0, 0, 8))
    camera = bpy.context.object
    camera.name = "MP_Camera"
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 9.5
    scene.camera = camera
    camera.location = (0, -0.2, 8)
    camera.keyframe_insert(data_path="location", frame=1)
    camera.location = (0.45, 0.2, 7.6)
    camera.keyframe_insert(data_path="location", frame=scene.frame_end)

    for name, location, energy, size in [
        ("Key", (3, 4, 5), 1800, 5),
        ("Fill", (-4, 1, 2), 900, 4),
        ("Rim", (0, -3, -3), 1400, 3),
    ]:
        bpy.ops.object.light_add(type="AREA", location=location)
        light = bpy.context.object
        light.name = "MP_" + name
        light.data.energy = energy
        light.data.shape = "DISK"
        light.data.size = size
        light.rotation_euler = (Vector((0, 0, 0)) - light.location).to_track_quat("-Z", "Y").to_euler()

    os.makedirs(output_dir, exist_ok=True)
    scene.render.filepath = os.path.join(output_dir, "frame_")
    return scene


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--project", required=True)
    parser.add_argument("--output", default="out/blender")
    parser.add_argument("--smoke-frames", type=int, default=None,
                        help="Render only the first N frames for a quick CI smoke test")
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    args = parser.parse_args(argv)
    with open(args.project, "r", encoding="utf-8") as handle:
        project = json.load(handle)
    scene = build_scene(project, args.output)
    if args.smoke_frames is not None:
        if args.smoke_frames < 1:
            parser.error("--smoke-frames must be at least 1")
        scene.frame_end = min(scene.frame_end, args.smoke_frames)
    bpy.ops.render.render(animation=True)
    print("MP_BLENDER_RENDER_OK frames={} output={}".format(scene.frame_end, args.output))


if __name__ == "__main__":
    main()
