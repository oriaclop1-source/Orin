# name kind deg col extra
R(){ timeout 900 python3 room.py $2 -1 ${OUT:-lx}/$1.jpg ${WW:-480} ${HH:-600} ${SPP:-14} $3 $4 ${BG:-e3d8c6} "{\"th\":2,\"st\":${7:-1},\"thread\":\"$4\",\"tex\":\"$5\"$6}" >/dev/null 2>lx/$1.err || tail -2 lx/$1.err; }
mkdir -p lx lxf
job(){ case $1 in
coat) R coat coat -24 a87b4e caban ',"ns":2.5,"thick":0.004,"span":1.62,"cz":0.86';;
cape) R cape cape 20 3a2a20 caban ',"ns":2.5,"thick":0.004,"span":1.45,"cz":1.02';;
dress) R dress dress -20 66503c crepe_satin ',"satin":0.72,"ns":0.9,"mel":0.95,"thick":0.0012,"span":1.75,"cz":0.80' 0;;
turtle) R turtle turtle 24 7d7a76 knitted_fleece ',"rib":1,"ns":2.4,"thick":0.004,"span":1.22,"cz":1.12';;
knit) R knit sweat -24 e2d6c1 knitted_fleece ',"rib":1,"ns":2.6,"thick":0.004,"span":1.22,"cz":1.08' 0;;
wide) R wide wide 22 4a443f poly_wool_herringbone ',"ns":1.4,"thick":0.002,"span":1.5,"cz":0.44';;
skirt) R skirt skirt -22 3d1614 crepe_satin ',"satin":0.74,"ns":0.5,"mel":0.95,"thick":0.0014,"span":1.12,"cz":0.62' 0;;
silk) R silk silk 22 ded2bd crepe_satin ',"satin":0.5,"ns":0.5,"mel":0.96,"thick":0.0012,"span":1.05,"cz":1.08' 0;; detail) R detail coat -24 a87b4e caban ',"ns":2.8,"thick":0.004,"span":0.42,"cz":1.33,"cx":-0.05' 1;;
atelier) R atelier cape -30 3a2a20 caban ',"ns":2.5,"thick":0.004,"span":1.6,"cz":1.0,"cx":0.55';; esac; }
for p in "$@"; do job $p & [ $(jobs -r|wc -l) -ge 2 ] && wait -n; done; wait
