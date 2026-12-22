set -e
cd /tmp/claude-0/s/628496023690/scratchpad/rbx
python3 v9/split.py 2>&1 | grep -v Warn
python3 - <<'PY'
import json,subprocess
L=json.load(open('v9/L.json')); out=[]
for i,s in enumerate(L):
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'v9/l{i}.wav','-af','silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse,afade=t=in:d=0.01','-ac','1','-ar','44100',f'v9/t{i}.wav'],check=True)
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'v9/t{i}.wav']))
    out.append({'text':s,'dur':round(d,3)})
json.dump(out,open('v9/lines.json','w'),ensure_ascii=False,indent=1)
PY
for i in $(seq 0 21); do mv v9/t$i.wav v9/l$i.wav; done
python3 v9/align.py 2>&1 | grep -v Warn
python3 v9/audio9.py
N=$(python3 -c "import json;print(int((json.load(open('v3/timeline.json'))['total']+2.2)*30))")
echo N=$N
rm -rf frames4
python3 -m http.server 8765 >/dev/null 2>&1 & SRV=$!
sleep 2
A=$((N/3)); B=$((2*N/3))
node cap4.js 0 $A > r1.log 2>&1 & node cap4.js $A $B > r2.log 2>&1 & node cap4.js $B $N > r3.log 2>&1 & wait %2 %3 %4
kill $SRV
ls frames4 | wc -l
ffmpeg -loglevel error -y -framerate 30 -i frames4/f_%04d.jpg -i v9/mix.wav -i v7/badge.png -filter_complex "[2]format=rgba,colorchannelmixer=aa=0.95[b];[0][b]overlay=W-w-45:150" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart v9/out.mp4
ffmpeg -v error -i v9/out.mp4 -f null - 2>&1 | head -2
echo DONE
