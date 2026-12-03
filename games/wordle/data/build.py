"""Build five-letter lexicons from the pinned sources in sources.json.
Usage: python3 games/wordle/data/build.py /path/to/downloaded/sources
"""
import hashlib,json,pathlib,re,sqlite3,sys,unicodedata
source=pathlib.Path(sys.argv[1]);out=pathlib.Path(__file__).parent

def normalize(word):
 return ''.join(c for c in unicodedata.normalize('NFD',word.replace('œ','oe').replace('æ','ae')) if not unicodedata.combining(c)).upper()
def five(word):return re.fullmatch('[A-Z]{5}',word) is not None
# Keep the random answer pool appropriate for a general-audience word game.
blocked_en=set('bitch cunts cocks dicks fanny fucks horny nuder nudes penis porno pussy semen shits sluts spunk vulva whore negro nigga'.upper().split())
blocked_fr=set('baise bites couil encul foutu penis petee putes salop sexe sodo vulve'.upper().split())
# Ordinary dictionary guesses remain accepted; only random answers are curated.
db=sqlite3.connect(source/'lexique383.db');fr={};rank={}
for raw,kind,freq in db.execute('select ortho,cgram,freq from Lexique'):
 key=normalize(raw)
 if not five(key) or not re.fullmatch('[a-zàâäçéèêëîïôöùûüÿœæ]+',raw):continue
 fr.setdefault(key,raw.upper());score=float(freq or 0)
 if score>rank.get(key,(-1,''))[0]:rank[key]=(score,raw.upper());fr[key]=raw.upper()
fr_answers=[k for k,(score,_) in sorted(rank.items(),key=lambda x:-x[1][0]) if score>=1 and k not in blocked_fr][:2500]
en_words=set();en_levels={}
for line in (source/'scowl-pre.txt').read_text().splitlines():
 level=re.match(r'(\d+)',line)
 if not level or int(level[1])>70:continue
 match=re.search(r':\s*([^:<>]+)\s*<([^>]+)>(?:\s*\{[^}]*\})?(?::(.*))?',line)
 if not match:continue
 lemma,tag,forms=match.groups();lemma=lemma.strip()
 if any(t in tag for t in ['abbr','name','surname','upper','pre','suf']):continue
 if lemma!='-' and not re.fullmatch('[a-z]+(?:[ -][a-z]+)*',lemma):continue
 text=(lemma+' '+(forms or '')).split('#')[0]
 for word in re.findall(r"(?<![A-Za-z'-])[a-z]{5}(?![A-Za-z'-])",text):
  key=word.upper();en_words.add(key);en_levels[key]=min(int(level[1]),en_levels.get(key,100))
en_valid=sorted(en_words)
en_set=set(en_valid);en_answers=[]
for line in (source/'en_50k.txt').read_text().splitlines():
 raw,*_=line.split();key=raw.upper()
 if key in en_set and en_levels[key]<=60 and key not in blocked_en and key not in en_answers:en_answers.append(key)
 if len(en_answers)==3000:break
for lang,valid,answers,display in [('fr',sorted(fr),fr_answers,{k:fr[k] for k in fr_answers}),('en',en_valid,en_answers,{})]:
 assert len(answers)>1000 and set(answers)<=set(valid)
 data={'language':lang,'length':5,'valid':valid,'answers':answers,'display':display,'license':'CC BY-SA 4.0 (selection and frequency data); English underlying word list: ESDB/SCOWL permissive license'}
 (out/(lang+'.json')).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
 print(lang,len(valid),'mots acceptés,',len(answers),'réponses')
meta=json.loads((out/'sources.json').read_text())
for key,name in [('french','lexique383.db'),('english','scowl-pre.txt'),('frequency','en_50k.txt')]:meta[key]['sha256']=hashlib.sha256((source/name).read_bytes()).hexdigest()
(out/'sources.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
