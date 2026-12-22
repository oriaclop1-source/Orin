cd /tmp/claude-0/s/628496023690/scratchpad/rbx
python3 smk/audio.py > smk/audio.log 2>&1 &
pgrep -f "http.server 8765" >/dev/null || (python3 -m http.server 8765 >/dev/null 2>&1 &)
sleep 2
rm -rf framesS; N=5852; Q=$((N/4))
for k in 0 1 2 3; do A=$((k*Q)); B=$(( k==3 ? N : (k+1)*Q )); node capS.js $A $B > smk/r$k.log 2>&1 & done
wait
ls framesS | wc -l
