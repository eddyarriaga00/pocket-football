"""The words of every recorded line, for the captions (Settings > Comfort > Commentary captions).
Reads tools/commentary.json and writes js/captions.js, which the game fetches only when captions are on.
Run it again whenever the script changes:  python3 tools/captions.py"""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(here, 'commentary.json')))
out = {'lines': {k: [v.get('v', 'p'), v['t']] for k, v in d['lines'].items()}, 'teams': d['teams'], 'nums': d['nums']}
head = ('/* The words of the recorded lines, for the captions: call -> [who says it, its takes]. {team} and {n} are\n'
        '   filled in from the call\'s last part. Written by tools/captions.py from tools/commentary.json; do not edit by hand. */\n')
open(os.path.join(here, '..', 'js', 'captions.js'), 'w').write(head + 'window.PG.CAPS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(out['lines']), 'lines')
