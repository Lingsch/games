import sys, importlib.util
sys.path.insert(0, '/home/claude/music')
spec = importlib.util.spec_from_file_location('b', sys.argv[1]); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
P = getattr(m, sys.argv[2])()
src = open('/home/claude/music/t_clash.py').read().split("P = mod.P")[1]
exec(src)
