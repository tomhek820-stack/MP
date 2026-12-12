import bpy
import math
import os

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT' if bpy.app.version >= (4,2,0) else 'BLENDER_EEVEE'
scene.render.resolution_x = 960
scene.render.resolution_y = 540
scene.render.resolution_percentage = 100
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 90

world = bpy.data.worlds.new("MP_World")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.008,0.006,0.025,1)

# Hero object
bpy.ops.mesh.primitive_torus_add(
    major_radius=1.6,
    minor_radius=0.35,
    major_segments=96,
    minor_segments=32
)
hero = bpy.context.object
hero.name = "MP_Hero"

material = bpy.data.materials.new("Purple_Chrome")
material.diffuse_color = (0.3,0.12,0.8,1)
material.use_nodes = True
bsdf = material.node_tree.nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (0.22,0.08,0.75,1)
bsdf.inputs["Metallic"].default_value = 0.9
bsdf.inputs["Roughness"].default_value = 0.16
hero.data.materials.append(material)

hero.rotation_euler = (0,0,0)
hero.keyframe_insert(data_path="rotation_euler",frame=1)
hero.rotation_euler = (math.pi,math.pi,math.tau)
hero.keyframe_insert(data_path="rotation_euler",frame=90)

# Floating particles
for i in range(35):
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=12,
        ring_count=8,
        radius=0.025,
        location=(
            math.sin(i*2.4)*3,
            math.cos(i*1.7)*2,
            math.sin(i*0.8)*2
        )
    )
    particle = bpy.context.object
    particle.name = "Particle"
    particle_mat = bpy.data.materials.new("ParticleGlow")
    particle_mat.diffuse_color = (0.3,0.5,1,1)
    particle.data.materials.append(particle_mat)

# Camera
bpy.ops.object.camera_add(location=(5,-7,4))
camera = bpy.context.object
camera.rotation_euler = (-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.lens = 48
scene.camera = camera

def light(name, location, power, color, size):
    bpy.ops.object.light_add(type='AREA',location=location)
    obj = bpy.context.object
    obj.name = name
    obj.data.energy = power
    obj.data.color = color
    obj.data.shape = 'DISK'
    obj.data.size = size
    obj.rotation_euler = (-obj.location).to_track_quat('-Z','Y').to_euler()

light("Purple_Key",(3,-4,5),1800,(0.4,0.2,1),5)
light("Blue_Rim",(-4,2,3),2000,(0.1,0.4,1),4)
light("Gold_Fill",(2,3,-1),1100,(1,0.5,0.15),3)

scene.render.image_settings.file_format='FFMPEG'
scene.render.ffmpeg.format='MPEG4'
scene.render.ffmpeg.codec='H264'
scene.render.filepath=os.path.abspath('public/scene3d.mp4')
scene.view_settings.view_transform='Standard'

bpy.ops.render.render(animation=True)
print("MP 3D RENDER COMPLETE")
