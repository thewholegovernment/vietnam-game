"""Run through the full Editor with -ExecutePythonScript on a clean session."""
import os
from pathlib import Path
import unreal as ue

assets = ue.EditorAssetLibrary
tools = ue.AssetToolsHelpers.get_asset_tools()
graph = ue.MaterialEditingLibrary
prop = ue.MaterialProperty


def material(name, road=False):
    path = '/Game/Art/' + name
    if assets.does_asset_exist(path):
        ue.log('Preserving ' + path)
        return
    mat = tools.create_asset(name, '/Game/Art', ue.Material, ue.MaterialFactoryNew())
    if not mat:
        raise RuntimeError(path)

    def node(kind, x, y, **settings):
        obj = graph.create_material_expression(mat, getattr(ue, 'MaterialExpression' + kind), x, y)
        for key, value in settings.items():
            obj.set_editor_property(key, value)
        return obj

    def output(obj, channel):
        if not graph.connect_material_property(obj, '', channel):
            raise RuntimeError(str(channel))

    if road:
        wet = node('ScalarParameter', -770, 100, parameter_name='Wet', default_value=0.0)

        def blend(a, b, y, channel):
            n = node('LinearInterpolate', -250, y)
            for source, pin in [(a, 'A'), (b, 'B'), (wet, 'Alpha')]:
                if not graph.connect_material_expressions(source, '', n, pin):
                    raise RuntimeError(pin)
            output(n, channel)

        dry = node('Constant3Vector', -560, -400, constant=ue.LinearColor(.14, .13, .115, 1))
        damp = node('Constant3Vector', -560, -200, constant=ue.LinearColor(.055, .061, .07, 1))
        blend(dry, damp, -250, prop.MP_BASE_COLOR)
        blend(node('Constant', -560, 210, r=.87), node('Constant', -560, 360, r=.29),
              150, prop.MP_ROUGHNESS)
    else:
        output(node('VertexColor', -300, 0), prop.MP_BASE_COLOR)
        output(node('Constant', -300, 250, r=.65), prop.MP_ROUGHNESS)
    graph.recompile_material(mat)
    if not assets.save_loaded_asset(mat, only_if_is_dirty=False):
        raise RuntimeError(path)


material('M_Street')
material('M_Asphalt', road=True)
level = ue.get_editor_subsystem(ue.LevelEditorSubsystem)
path = '/Game/Maps/Hem47Slice'
if not assets.does_asset_exist(path):
    if not level.new_level(path) or not level.save_current_level():
        raise RuntimeError(path)

# Optional reviewed source, imported into a separate staging folder.
if os.getenv('H47_IMPORT'):
    source = Path(os.environ['H47_IMPORT']).resolve(strict=True)
    if source.suffix.lower() not in {'.fbx', '.glb', '.gltf', '.obj', '.png', '.tga'}:
        raise ValueError(str(source))
    task = ue.AssetImportTask()
    for key, value in dict(filename=str(source), destination_path='/Game/Review',
                           automated=True, replace_existing=False, save=True).items():
        task.set_editor_property(key, value)
    tools.import_asset_tasks([task])
    if not task.get_editor_property('imported_object_paths'):
        raise RuntimeError(str(source))
ue.log('HEM47_SETUP_OK')
