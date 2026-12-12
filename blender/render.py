"""Offline cinematic product renderer. Run with Blender 4.x in background mode."""
import argparse, json, os, sys
import bpy
from mathutils import Vector

def material(name, color, metallic=0.0, roughness=0.3, transmission=0.0):
    mat=bpy.data.materials.new(name); mat.diffuse_color=(*color,1); mat.use_nodes=True
    bsdf=mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value=(*color,1)
    bsdf.inputs["Metallic"].default_value=metallic
    bsdf.inputs["Roughness"].default_value=roughness
    if "Transmission" in bsdf.inputs: bsdf.inputs["Transmission"].default_value=transmission
    if "Coat Weight" in bsdf.inputs: bsdf.inputs["Coat Weight"].default_value=0.65
    return mat

def build_scene(project, output_dir):
    scene=bpy.context.scene
    scene.render.engine="BLENDER_EEVEE_NEXT" if bpy.app.version >= (4,2,0) else "BLENDER_EEVEE"
    if hasattr(scene,"eevee") and hasattr(scene.eevee,"taa_render_samples"): scene.eevee.taa_render_samples=24
    scene.render.resolution_x=int(project.get("width",1920)); scene.render.resolution_y=int(project.get("height",1080))
    scene.render.resolution_percentage=100; scene.render.fps=int(project.get("fps",30))
    scene.render.image_settings.file_format="PNG"; scene.render.film_transparent=False
    scene.view_settings.view_transform="Standard"
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get("Background"); bg.inputs[0].default_value=(0.009,0.007,0.004,1); bg.inputs[1].default_value=0.28
    bpy.ops.object.select_all(action="SELECT"); bpy.ops.object.delete(use_global=False)
    gold=material("AUREL | Brushed Champagne Gold",(0.72,0.43,0.16),0.94,0.2)
    glass=material("AUREL | Smoked Crystal",(0.11,0.075,0.035),0.18,0.12,0.28)
    dark=material("AUREL | Obsidian",(0.012,0.009,0.006),0.35,0.24)
    liquid=material("AUREL | Amber Essence",(0.42,0.16,0.025),0.12,0.16,0.08)

    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=0.82,depth=2.25,location=(0,0,0.1))
    bottle=bpy.context.object; bottle.name="AUREL_Perfume_Bottle"; bottle.data.materials.append(glass)
    bevel=bottle.modifiers.new("Optical edge bevel","BEVEL"); bevel.width=0.12; bevel.segments=5
    bottle.modifiers.new("Weighted corner normals","WEIGHTED_NORMAL")
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=0.66,depth=1.35,location=(0,0,-0.18))
    essence=bpy.context.object; essence.name="Amber_Essence"; essence.data.materials.append(liquid)
    bevel=essence.modifiers.new("Liquid bevel","BEVEL"); bevel.width=0.08; bevel.segments=4
    bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=0.3,depth=0.52,location=(0,0,1.48))
    cap=bpy.context.object; cap.name="Gold_Cap"; cap.data.materials.append(gold)
    bevel=cap.modifiers.new("Cap bevel","BEVEL"); bevel.width=0.055; bevel.segments=4
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0.08))
    plaque=bpy.context.object; plaque.name="Obsidian_Label"; plaque.dimensions=(1.25,0.055,0.62); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); plaque.data.materials.append(dark)
    bpy.ops.object.text_add(location=(0,-0.055,0.0),rotation=(1.5708,0,0))
    label=bpy.context.object; label.name="AUREL_Engraving"; label.data.body="A U R E L"; label.data.align_x="CENTER"; label.data.align_y="CENTER"; label.data.size=0.19; label.data.extrude=0.001; label.data.materials.append(gold)

    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-1.25))
    floor=bpy.context.object; floor.name="Black_Reflective_Stage"; floor.data.materials.append(dark)
    for i in range(36):
        x=((i*37)%19-9)*0.42; y=((i*17)%13-6)*0.34; z=0.4+((i*11)%17)*0.12
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=0.012+(i%3)*0.009,location=(x,y,z))
        particle=bpy.context.object; particle.name="Gold_Dust_%02d"%i; particle.data.materials.append(gold)

    bpy.ops.object.camera_add(location=(4.2,-7.8,3.1))
    camera=bpy.context.object; camera.name="AUREL_Cinematic_Camera"; camera.data.lens=58
    camera.rotation_euler=(Vector((0,0,0.1))-camera.location).to_track_quat("-Z","Y").to_euler()
    camera.data.dof.use_dof=True; camera.data.dof.focus_object=bottle; camera.data.dof.aperture_fstop=3.2; scene.camera=camera
    for name,loc,power,size,color in [
        ("Key_Softbox",(3,-4,5),1450,4.2,(1.0,0.82,0.56)),
        ("Rim_Strip",(-3,1,3),1900,2.4,(1.0,0.68,0.28)),
        ("Top_Glint",(0,2,5),1100,2.0,(1.0,0.92,0.75)),
        ("Cool_Fill",(-4,-2,0.5),420,3.0,(0.42,0.52,0.8))
    ]:
        bpy.ops.object.light_add(type="AREA",location=loc); light=bpy.context.object; light.name=name
        light.data.energy=power; light.data.shape="DISK"; light.data.size=size; light.data.color=color
        light.rotation_euler=(Vector((0,0,0))-light.location).to_track_quat("-Z","Y").to_euler()

    duration=project.get("durationSeconds") or sum(s["durationSeconds"] for s in project.get("scenes",[])) or 4
    scene.frame_start=1; scene.frame_end=max(2,int(duration*scene.render.fps))
    bottle.rotation_euler.z=-0.12; bottle.keyframe_insert(data_path="rotation_euler",frame=1)
    bottle.rotation_euler.z=0.12; bottle.keyframe_insert(data_path="rotation_euler",frame=scene.frame_end)
    camera.location=(4.2,-7.8,3.1); camera.keyframe_insert(data_path="location",frame=1)
    camera.location=(3.6,-7.1,2.75); camera.keyframe_insert(data_path="location",frame=scene.frame_end)
    os.makedirs(output_dir,exist_ok=True); scene.render.filepath=os.path.join(output_dir,"frame_")
    return scene

def main():
    parser=argparse.ArgumentParser(); parser.add_argument("--project",required=True); parser.add_argument("--output",default="out/blender")
    parser.add_argument("--smoke-frames",type=int,default=None); args=parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
    with open(args.project,encoding="utf-8") as f: project=json.load(f)
    scene=build_scene(project,args.output)
    if args.smoke_frames is not None:
        if args.smoke_frames<1: parser.error("--smoke-frames must be >= 1")
        scene.frame_end=min(scene.frame_end,args.smoke_frames)
    bpy.ops.render.render(animation=True)
    print("MP_BLENDER_RENDER_OK frames={} output={}".format(scene.frame_end,args.output))
if __name__=="__main__": main()
