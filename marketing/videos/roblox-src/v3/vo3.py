import json, subprocess
from gtts import gTTS
L = [
 "הוס! כל השכונה צחקה עליי בגלל החולצה שלי.",
 "בשבת היה הטורניר הכי גדול בשכונה.",
 "וכל קבוצה הגיעה עם חולצות חדשות.",
 "קווין עם האדומה עם השרוולים הלבנים.",
 "לינדה עם הוורודה עם הכוכב השחור.",
 "ואפילו סבתא הגיעה עם הכחולה החדשה.",
 "ואני? חולצה אפורה וקרועה מלפני שלוש שנים.",
 "קווין אמר לי: עם הסמרטוט הזה, אתה לא משחק איתנו.",
 "הלכתי הביתה הכי עצוב בעולם.",
 "ואז בטיקטוק קפץ לי סרטון של פְּרַיְים גֶ'רְזִי.",
 "שלוש חולצות, הרביעית מתנה, ומשלוח חינם.",
 "שלחתי הודעה בוואטסאפ, והזמנתי ארבע.",
 "יום לפני הטורניר, דפקו בדלת.",
 "פתחתי את החבילה, ואחי, וואו.",
 "אחת בשבילי, ושלוש לחברים שגם להם לא היו חולצות.",
 "הגענו לטורניר, וכל השכונה השתתקה.",
 "קווין שאל: רגע, איפה קנית את זה?",
 "אמרתי לו: לינק בביו, אחי.",
 "ובגמר, בעטתי מאמצע המגרש.",
 "גול!",
 "עכשיו כל השכונה בחולצות של פְּרַיְים גֶ'רְזִי.",
 "איזו חולצה אתם הייתם לוקחים? תכתבו בתגובות.",
]
out = []
for i, s in enumerate(L):
    gTTS(s, lang='iw').save(f'v3/raw{i}.mp3')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'v3/raw{i}.mp3','-af',
      'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,asetrate=24000*1.2,aresample=44100,atempo=1.08',
      '-ac','1','-ar','44100',f'v3/l{i}.wav'], check=True)
    d = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'v3/l{i}.wav']))
    out.append({'text': s, 'dur': round(d,3)}); print(i, round(d,2))
json.dump(out, open('v3/lines.json','w'), ensure_ascii=False, indent=1)
print('total', sum(o['dur'] for o in out))
