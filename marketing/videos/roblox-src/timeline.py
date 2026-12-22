import json
L = json.load(open('vo/lines.json'))
extra = {1:0.3, 2:0.5, 3:0.3, 7:0.4, 9:0.6, 11:1.2, 13:1.4, 14:1.8, 15:0.4, 16:1.6}
t = 0.25; S = []
for i, l in enumerate(L):
    S.append(round(t, 3)); t += l['dur'] + 0.35 + extra.get(i, 0)
json.dump({'S': S, 'D': [l['dur'] for l in L], 'total': round(t, 3)}, open('vo/timeline.json', 'w'))
print(S, t)
