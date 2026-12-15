"""Build the two snow-covered spruce meshes with Blender in background mode."""
import bpy
from math import sin, cos, pi
from random import Random
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)

def spruce(name, detail):
    rng = Random(324)
    verts, faces, colors = [], [], []
    def branch(origin, angle, length, width, fall, snow):
        # Bow each bough under the snow, with a lifted tip and green fringe.
        start = len(verts)
        shade = rng.uniform(.72, 1)
        for t, side, elevation in [(0,0,.07),(.44,-1,-.06),(.49,0,.17),
                                   (.44,1,-.06),(1,0,-.02),(.46,0,-.32)]:
            u, v = length*t, width*side
            z = origin[2] - fall*t + width*elevation + length*.065*sin(t*pi*2)
            verts.append((origin[0]+u*cos(angle)-v*sin(angle),
                          origin[1]+u*sin(angle)+v*cos(angle),z))
            c = snow if elevation>0 else (.41 if elevation>-.1 else .035)
            colors.append((c*.81*shade,c*.95*shade,c*shade,1))
        for tri in [(0,1,2),(0,2,3),(1,4,2),(2,4,3),(0,5,1),(1,5,4),(4,5,3),(3,5,0)]:
            faces.append(tuple(start+i for i in tri))
    layers=15 if detail else 11
    for j in range(layers):
        t=j/layers
        count=8 if detail else 7
        for i in range(count):
            a=2*pi*i/count+j*2.4+rng.uniform(-.23,.23)
            h=.235+.76*t+rng.uniform(-.017,.017)
            size=(.235-.21*t)*rng.uniform(.74,1.1)
            drop=size*rng.uniform(.35,.6)
            branch((0,0,h),a,size,size*(.28 if detail else .54),drop,.95)
            if detail:
                for side in (-1,1):
                    for k in range(3):
                        u=.16+k*.22
                        pos=(u*size*cos(a),u*size*sin(a),h-u*drop+.012*size)
                        branch(pos,a+side*rng.uniform(.38,1.1),size*(.49-.065*k),
                               size*.135,drop*rng.uniform(.46,.86),rng.uniform(.6,1))
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    for poly in mesh.polygons:
        poly.use_smooth=True
    attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    for i,c in enumerate(colors):
        attr.data[i].color=c
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)

spruce('SpruceNear',True)
spruce('SpruceFar',False)
bpy.ops.export_scene.gltf(filepath=str(Path(__file__).parent/'public'/'spruce.glb'),
    export_format='GLB',export_vertex_color='ACTIVE',export_materials='NONE',
    export_normals=True,export_yup=True)
