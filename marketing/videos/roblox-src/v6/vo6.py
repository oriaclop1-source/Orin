import json, subprocess, sys, asyncio, numpy as np
sys.path.insert(0,'v6'); from etts import go
L = [
 "כל השכונה צחקה עליי בגלל החולצה שלי... עד שזה קרה.",
 "בשבת היה הטורניר הכי גדול בשכונה.",
 "וכל קבוצה הגיעה עם חולצות חדשות.",
 "קווין, עם האדומה והשרוולים הלבנים.",
 "לינדה, עם הוורודה והכוכב השחור.",
 "ואפילו סבתא הגיעה עם הכחולה החדשה!",
 "ואני? חולצה אפורה וקרועה, מלפני שלוש שנים.",
 "קווין אמר לי: עם הסמרטוט הזה? אתה לא משחק איתנו.",
 "הלכתי הביתה הכי עצוב בעולם... ואז,",
 "קפץ לי בטיקטוק סרטון של פריים ג'רזי.",
 "שלוש חולצות, הרביעית מתנה, ומשלוח חינם!",
 "נכנסתי לאתר, והזמנתי ארבע חולצות.",
 "יום לפני הטורניר... מישהו דפק בדלת.",
 "פתחתי את החבילה, ואחי... וואו.",
 "אחת בשבילי, ושלוש לחברים שגם להם לא היו חולצות.",
 "הגענו לטורניר, וכל השכונה השתתקה.",
 "קווין שאל: רגע, איפה קנית את זה?",
 "אמרתי לו: לינק בביו, אחי.",
 "ובגמר... בעטתי מאמצע המגרש.",
 "גול!",
 "ועכשיו? כל השכונה בחולצות של פריים ג'רזי.",
 "איזו חולצה אתם לוקחים? תכתבו בתגובות!",
]
out=[]
for i,s in enumerate(L):
    rate = '+0%' if i==19 else '+8%'
    asyncio.run(go(s, f'v6/raw{i}.mp3', 'he-IL-AvriNeural', rate, '+6Hz'))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'v6/raw{i}.mp3','-af',
      'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse',
      '-ac','1','-ar','44100',f'v6/l{i}.wav'],check=True)
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'v6/l{i}.wav']))
    out.append({'text':s,'dur':round(d,3)}); print(i,round(d,2))
json.dump(out,open('v6/lines.json','w'),ensure_ascii=False,indent=1)
