"""Record the next batch of commentary lines.

tools/commentary-queue.json holds lines that are written but not yet recorded, each as [call, words]. This moves the
next N (25 unless a number is given) into tools/commentary.json as new takes of their calls and prints what it moved.
Then record and rebuild as usual:
  python3 tools/voice_batch.py 25
  .voice/venv/bin/python -I tools/voice.py
  python3 tools/captions.py
"""
import json
import os
import sys

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
QUEUE = os.path.join(ROOT, 'tools', 'commentary-queue.json')
SCRIPT = os.path.join(ROOT, 'tools', 'commentary.json')


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 25
    q = json.load(open(QUEUE))
    rows = open(SCRIPT).read().split('\n')  # the script keeps one call to a line: a take is added to its line, the rest left as it is
    take, rest = q['queue'][:n], q['queue'][n:]
    for call, words in take:
        i = next(k for k, r in enumerate(rows) if r.startswith('    ' + json.dumps(call) + ': {'))
        if json.dumps(words, ensure_ascii=False) in rows[i]:
            continue
        at = rows[i].rindex('"]') + 1
        rows[i] = rows[i][:at] + ', ' + json.dumps(words, ensure_ascii=False) + rows[i][at:]
        print(call + ': ' + words)
    text = '\n'.join(rows)
    d = json.loads(text)  # still a script
    assert all(w in d['lines'][c]['t'] for c, w in take)
    q['queue'] = rest
    open(SCRIPT, 'w').write(text)
    json.dump(q, open(QUEUE, 'w'), indent=0, ensure_ascii=False)
    print(f'moved {len(take)}, {len(rest)} left')


if __name__ == '__main__':
    main()
