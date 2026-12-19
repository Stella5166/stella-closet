"""Check the distributed text sources, sample data and built application."""
import re
from pathlib import Path

for root in (Path('stella-closet'), Path('docs'), Path('tests'), Path('README.md')):
    for path in [root] if root.is_file() else root.rglob('*'):
        if path.suffix not in {'.py','.js','.json','.html','.css','.md','.yaml','.txt'}:
            continue
        text = path.read_text(encoding='utf-8')
        assert not re.search(r'[\u3400-\u9fff\uf900-\ufaff]',text), path
        if path.suffix in {'.js','.html'}:
            assert 'switchLanguage' not in text, path
print('English distribution check passed')
