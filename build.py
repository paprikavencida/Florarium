"""Creates florarium-single.html (one file, opens with a double click) from the source files."""
import re
from pathlib import Path

root = Path(__file__).parent
read = lambda name: (root / name).read_text(encoding='utf-8')
html = read('index.html')
html = re.sub(r'<link rel="stylesheet" href="(.+?)">', lambda m: f'<style>\n{read(m[1])}</style>', html)
html = re.sub(r'<script src="(.+?)"></script>', lambda m: f'<script>\n{read(m[1]).replace("</script", "<\\/script")}</script>', html)
(root.parent / 'florarium-single.html').write_text(html, encoding='utf-8')
