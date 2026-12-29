"""Headless Blender 5.0 3D Toon + Solidify Outline hallway renderer for @toi-histoire comparison."""

import math
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parent.parent
FACES_DIR = ROOT / "blender_faces"
FRAMES_DIR = ROOT / "frames_blender"


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_toon_mat(name: str, rgba: tuple):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (rgba[0] * 0.62, rgba[1] * 0.62, rgba[2] * 0.72, 1.0)
    ramp.color_ramp.elements[1].position = 0.28
    ramp.color_ramp.elements[1].color = rgba

    nt.links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(s2r.outputs["Color"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], out.inputs["Surface"])
    return mat


def make_outline_mat():
    mat = bpy.data.materials.new(name="ToonOutline")
    mat.use_nodes = True
    mat.use_backface_culling = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (0.14, 0.08, 0.26, 1.0)
    em.inputs["Strength"].default_value = 1.0
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_face_mat(name: str, img_path: Path):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = bpy.data.images.load(str(img_path))
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.72, 0.72, 0.82, 1.0)
    ramp.color_ramp.elements[1].position = 0.25
    ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)

    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0

    nt.links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(s2r.outputs["Color"], ramp.inputs["Fac"])
    nt.links.new(tex.outputs["Color"], mix.inputs["A"])
    nt.links.new(ramp.outputs["Color"], mix.inputs["B"])
    nt.links.new(mix.outputs["Result"], out.inputs["Surface"])
    return mat, tex


def add_solidify_outline(obj, outline_mat, thickness=-0.024):
    obj.data.materials.append(outline_mat)
    mod = obj.modifiers.new(name="Outline", type="SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.material_offset = 1
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_smooth()


def make_box(name, loc, scale, mat, outline_mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    if outline_mat:
        obj.data.materials.append(outline_mat)
        mod = obj.modifiers.new("Outline", "SOLIDIFY")
        mod.thickness = -0.018
        mod.offset = 1.0
        mod.use_flip_normals = True
        mod.material_offset = 1
    return obj


def make_char(prefix, loc, torso_col, sleeve_col, pants_col, face_img, outline_mat, hair_col=None, drawstrings=False):
    root = bpy.data.objects.new(f"{prefix}_root", None)
    bpy.context.collection.objects.link(root)
    root.location = loc

    m_torso = make_toon_mat(f"{prefix}_torso", torso_col)
    m_sleeve = make_toon_mat(f"{prefix}_sleeve", sleeve_col)
    m_pants = make_toon_mat(f"{prefix}_pants", pants_col)
    m_skin = make_toon_mat(f"{prefix}_skin", (1.0, 1.0, 1.0, 1.0) if "hero" in prefix else (0.99, 0.84, 0.67, 1.0))
    m_cyan = make_toon_mat(f"{prefix}_cyan", (0.22, 0.91, 1.0, 1.0))
    m_face, face_tex = make_face_mat(f"{prefix}_face", face_img)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=0.42, location=(0, 0, 1.56))
    head = bpy.context.active_object
    head.name = f"{prefix}_head"
    head.rotation_euler = (0, 0, math.pi / 2)
    head.data.materials.append(m_face)
    add_solidify_outline(head, outline_mat, -0.024)
    head.parent = root

    if hair_col:
        m_hair = make_toon_mat(f"{prefix}_hair", hair_col)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=0.44, location=(0, 0.04, 1.66))
        hair = bpy.context.active_object
        hair.scale = (1.0, 1.0, 0.72)
        hair.data.materials.append(m_hair)
        add_solidify_outline(hair, outline_mat, -0.02)
        hair.parent = root

    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.31, depth=0.72, location=(0, 0, 0.88))
    torso = bpy.context.active_object
    torso.data.materials.append(m_torso)
    add_solidify_outline(torso, outline_mat, -0.022)
    torso.parent = root

    if drawstrings:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.045, location=(0, -0.02, 1.18))
        collar = bpy.context.active_object
        collar.data.materials.append(m_cyan)
        collar.parent = root

    arms = []
    for side, sname in ((-1, "L"), (1, "R")):
        piv = bpy.data.objects.new(f"{prefix}_armPiv_{sname}", None)
        bpy.context.collection.objects.link(piv)
        piv.location = (side * 0.37, 0, 1.15)
        piv.parent = root
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.09, depth=0.52, location=(0, 0, -0.24))
        arm = bpy.context.active_object
        arm.data.materials.append(m_sleeve)
        add_solidify_outline(arm, outline_mat, -0.018)
        arm.parent = piv
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=10, radius=0.095, location=(0, 0, -0.52))
        hand = bpy.context.active_object
        hand.data.materials.append(m_skin)
        add_solidify_outline(hand, outline_mat, -0.018)
        hand.parent = piv
        arms.append(piv)

    legs = []
    for side, sname in ((-1, "L"), (1, "R")):
        piv = bpy.data.objects.new(f"{prefix}_legPiv_{sname}", None)
        bpy.context.collection.objects.link(piv)
        piv.location = (side * 0.14, 0, 0.54)
        piv.parent = root
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.105, depth=0.52, location=(0, 0, -0.26))
        leg = bpy.context.active_object
        leg.data.materials.append(m_pants)
        add_solidify_outline(leg, outline_mat, -0.018)
        leg.parent = piv
        legs.append(piv)

    return {"root": root, "armL": arms[0], "armR": arms[1], "legL": legs[0], "legR": legs[1], "face_tex": face_tex}


def lerp3(a, b, u):
    return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u)


def main() -> None:
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    clear_scene()

    scene = bpy.context.scene
    fps = 25
    total_frames = 100  # 4s @ 25fps sample for fast CPU EEVEE comparison
    scene.render.fps = fps
    scene.render.resolution_x = 960
    scene.render.resolution_y = 540
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92
    scene.render.engine = "BLENDER_EEVEE"

    if hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 2
        if hasattr(scene.eevee, "use_ssr"):
            scene.eevee.use_ssr = False

    scene.view_settings.view_transform = "Standard"

    world = bpy.data.worlds.new("Sky")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.78, 0.91, 1.0, 1.0)
        bg.inputs["Strength"].default_value = 0.85

    sun_data = bpy.data.lights.new("Sun", type="SUN")
    sun_data.energy = 2.6
    sun_data.color = (1.0, 0.94, 0.80)
    sun_data.angle = 0.08
    sun_obj = bpy.data.objects.new("Sun", sun_data)
    bpy.context.collection.objects.link(sun_obj)
    sun_obj.rotation_euler = (0.45, -0.95, 0.25)

    outline_mat = make_outline_mat()
    m_wall = make_toon_mat("Wall", (0.96, 0.89, 0.77, 1.0))
    m_locker_a = make_toon_mat("LockerA", (0.84, 0.14, 0.21, 1.0))
    m_locker_b = make_toon_mat("LockerB", (0.76, 0.11, 0.17, 1.0))
    m_rad = make_toon_mat("Radiator", (0.95, 0.96, 0.98, 1.0))

    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, 6, 0))
    floor = bpy.context.active_object
    floor.scale = (8.5, 40.0, 1.0)
    m_floor = bpy.data.materials.new("Floor")
    m_floor.use_nodes = True
    bsdf = m_floor.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.93, 0.89, 0.83, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.18
    floor.data.materials.append(m_floor)

    make_box("Ceiling", (0, 6, 5.2), (9.0, 40.0, 0.2), m_wall)
    make_box("RightWall", (4.1, 6, 2.6), (0.4, 40.0, 5.2), m_wall)
    for i in range(20):
        y = -8 + i * 1.45
        make_box(f"Locker_{i}", (3.55, y, 1.65), (0.75, 1.38, 3.3), m_locker_a if i % 2 == 0 else m_locker_b, outline_mat)

    make_box("LeftBase", (-4.1, 6, 0.75), (0.5, 40.0, 1.5), m_wall)
    make_box("LeftTop", (-4.1, 6, 4.65), (0.5, 40.0, 1.1), m_wall)
    for i in range(8):
        y = -8 + i * 4.2
        make_box(f"Pillar_{i}", (-4.1, y, 2.8), (0.55, 0.85, 2.7), m_wall)
        make_box(f"Mullion_{i}", (-4.0, y + 2.1, 2.8), (0.14, 0.14, 2.6), m_rad)
        make_box(f"Rad_{i}", (-3.7, y + 2.1, 0.65), (0.32, 1.6, 0.9), m_rad)
    make_box("BackWall", (0, 25, 2.6), (8.5, 0.4, 5.2), m_wall)

    hero = make_char(
        "hero", (1.2, 1.5, 0),
        (0.08, 0.37, 0.94, 1.0), (0.08, 0.37, 0.94, 1.0), (0.12, 0.16, 0.23, 1.0),
        FACES_DIR / "hero_sad.png", outline_mat, drawstrings=True,
    )
    leo = make_char(
        "leo", (-0.8, 10.0, 0),
        (0.53, 0.07, 0.22, 1.0), (0.99, 0.95, 0.78, 1.0), (0.07, 0.09, 0.15, 1.0),
        FACES_DIR / "leo_angry.png", outline_mat, hair_col=(0.27, 0.10, 0.01, 1.0),
    )
    leo["root"].scale = (1.12, 1.12, 1.12)

    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 35
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam

    target = bpy.data.objects.new("CamTarget", None)
    bpy.context.collection.objects.link(target)
    cns = cam.constraints.new(type="TRACK_TO")
    cns.target = target
    cns.track_axis = "TRACK_NEGATIVE_Z"
    cns.up_axis = "UP_Y"

    face_imgs = {k: bpy.data.images.load(str(FACES_DIR / f"{k}.png")) for k in (
        "hero_sad", "hero_worry", "hero_shock", "hero_calm", "hero_talk", "leo_angry", "leo_talk", "leo_smug"
    )}

    for f in range(1, total_frames + 1):
        t = (f - 1) / fps
        if t < 3.9:
            u = t / 3.9
            hero["root"].location = lerp3((1.2, 1.5, 0), (1.2, -1.0, 0), u)
            hero["root"].rotation_euler = (0, 0, math.pi)
            s = math.sin(t * 7.0) * 0.45
            hero["legL"].rotation_euler = (s, 0, 0)
            hero["legR"].rotation_euler = (-s, 0, 0)
            hero["armL"].rotation_euler = (-s * 0.7, 0, 0)
            hero["armR"].rotation_euler = (s * 0.7, 0, 0)
            leo["root"].location = (-0.8, 10.0, 0)
            hero["face_tex"].image = face_imgs["hero_sad"]
            cam.location = lerp3((0.35, -3.4, 1.55), (0.15, -4.6, 1.55), u)
            target.location = lerp3((1.0, 1.2, 1.25), (1.15, -1.0, 1.30), u)
        elif t < 6.3:
            u = (t - 3.9) / 2.4
            hero["root"].location = (1.3, -1.0, 0)
            hero["legL"].rotation_euler = (0, 0, 0)
            hero["legR"].rotation_euler = (0, 0, 0)
            hero["armL"].rotation_euler = (0, 0, 0)
            hero["armR"].rotation_euler = (0, 0, 0)
            hero["face_tex"].image = face_imgs["hero_worry"]
            cam.location = lerp3((0.65, -3.6, 1.25), (0.75, -2.8, 1.45), u)
            target.location = (1.3, -1.0, 1.63)
        elif t < 10.6:
            slammed = t > 8.1
            u = min(1.0, (t - 6.3) / 1.8)
            shake = math.exp(-(t - 8.1) * 7) * math.sin(t * 50) * 0.08 if slammed else 0.0
            leo["root"].location = (1.45, -1.15, 0) if slammed else lerp3((0.6, 1.2, 0), (1.45, -1.15, 0), u)
            leo["root"].rotation_euler = (0, 0, -math.pi * 0.45)
            leo["armR"].rotation_euler = (-1.3 if slammed else -0.4, 0, 0)
            hero["root"].location = (2.45 if slammed else 2.1, -1.15, 0)
            hero["root"].rotation_euler = (0, 0, math.pi * 0.45)
            hero["face_tex"].image = face_imgs["hero_shock"]
            leo["face_tex"].image = face_imgs["leo_angry"]
            cam.location = (-0.4 + shake, -4.2, 1.55 + shake * 0.5)
            target.location = (1.8, -1.15, 1.35)
        elif t < 14.6:
            u = (t - 10.6) / 4.0
            leo["root"].location = (1.45, -1.15, 0)
            leo["root"].rotation_euler = (0, 0, -math.pi * 0.72)
            leo["armR"].rotation_euler = (-1.25, 0, 0)
            hero["root"].location = (2.45, -1.15, 0)
            hero["face_tex"].image = face_imgs["hero_worry"]
            leo["face_tex"].image = face_imgs["leo_talk"] if (f // 3) % 2 == 0 else face_imgs["leo_angry"]
            cam.location = lerp3((2.0, -3.3, 1.15), (1.7, -2.9, 1.25), u)
            target.location = (1.55, -1.15, 1.68)
        else:
            u = (t - 14.6) / 5.4
            leo["root"].location = (1.45, -1.15, 0)
            leo["root"].rotation_euler = (0, 0, -math.pi * 0.45)
            leo["armR"].rotation_euler = (-0.5, 0, 0)
            hero["root"].location = (2.45, -1.15, 0)
            hero["root"].rotation_euler = (0, 0, math.pi * 0.85)
            leo["face_tex"].image = face_imgs["leo_smug"]
            hero["face_tex"].image = face_imgs["hero_talk"] if (17.6 <= t <= 19.5 and (f // 3) % 2 == 0) else face_imgs["hero_calm"]
            cam.location = lerp3((1.6, -3.4, 1.62), (2.15, -2.75, 1.56), u)
            target.location = (2.45, -1.15, 1.55)

        scene.render.filepath = str(FRAMES_DIR / f"f_{f:04d}.jpg")
        bpy.ops.render.render(write_still=True)

    print("Blender animation render complete!")


if __name__ == "__main__":
    main()
