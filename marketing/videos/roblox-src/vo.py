import json, subprocess
from gtts import gTTS
L = [
 "בעיר הזאת, המספר על החולצה שלך קובע איזה כוח על יש לך.",
 "מי שלובש שבע, רץ הכי מהר בעיר.",
 "מי שלובש תשע, אף פעם לא מפספס.",
 "והשוער עם האחד? אף אחד לא עבר אותו. אף פעם.",
 "ואז יש את נועם.",
 "לנועם יש חולצה בלי מספר. ובלי מספר, אין כוח.",
 "כל יום הוא ניסה. וכל יום, כולם צחקו עליו.",
 "עד שבלילה אחד, מישהו השאיר חבילה ליד הדלת שלו.",
 "בלי שם. בלי שולח. רק פתק אחד.",
 "אל תפתח לפני המשחק הגדול.",
 "ביום המשחק, הקבוצה של נועם הפסידה שלוש אפס.",
 "הוא פתח את החבילה. ובפנים, היה מספר עשר.",
 "ומספר עשר לא נותן לך כוח אחד. הוא נותן לך את כולם.",
 "הוא עבר את כולם, ובעט.",
 "גול!",
 "אבל על החבילה היה כתוב עוד משהו. ומי ששלח אותה, עוד יחזור.",
 "חלק שתיים בקרוב. איזה מספר אתם הייתם לובשים? תכתבו בתגובות.",
]
out = []
for i, s in enumerate(L):
    gTTS(s, lang='iw').save(f'vo/raw{i}.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'vo/raw{i}.mp3','-af',
      'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.17,asetrate=24000*0.96,aresample=44100,atempo=1.0417',
      '-ac','1','-ar','44100',f'vo/l{i}.wav'], check=True)
    d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'vo/l{i}.wav']))
    out.append({'text': s, 'dur': round(d,3)})
    print(i, round(d,2), s)
json.dump(out, open('vo/lines.json','w'), ensure_ascii=False, indent=1)
print('total', sum(o['dur'] for o in out))
