"""Index tracked legacy files without copying their content to the UE project."""
import csv
import hashlib
import re
import subprocess
from pathlib import Path

files = subprocess.check_output(['git', 'ls-files', '-z']).decode().split('\0')
with open('Documentation/UE5_INVENTORY.csv', 'w', encoding='utf8', newline='') as output:
    writer = csv.writer(output, lineterminator='\n')
    writer.writerow(['path', 'bytes', 'sha256', 'static imports', 'exports or sections'])
    for name in files:
        path = Path(name)
        if not name or path.parts[0] in {'Migration', 'Documentation', 'Unreal'}:
            continue
        data = path.read_bytes()
        text = data.decode(errors='replace') if b'\0' not in data else ''
        imports = re.findall(r'''(?:from |import\()['"]([.\w@/-]+)['"]''', text)
        names = re.findall(r'^export (?:async )?(?:function|class|const|let) (\w+)', text, re.M)
        if path.suffix == '.md':
            names = re.findall(r'^#{1,2} (.+)$', text, re.M)
        writer.writerow([name, len(data), hashlib.sha256(data).hexdigest(),
                         ' / '.join(sorted(set(imports))), ' / '.join(names)])
