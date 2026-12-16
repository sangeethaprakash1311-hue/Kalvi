"""Import source PDF flashcards without inventing answers. Requires pdftotext (Poppler)."""
import pathlib, subprocess,re,json
root=pathlib.Path(__file__).resolve().parents[1]
def pages(name):
    return subprocess.check_output(['pdftotext','-layout',str(root/'public/assets'/name),'-'],text=True).split('\f')
def clean(s):return re.sub(r'\s+',' ',s).strip()
def save(name,items): (root/'data'/name).write_text(json.dumps(items,ensure_ascii=False,indent=2),encoding='utf-8')
def parse():
    items=[]
    for file,typ in [('1_Quiz_Question_bank.pdf','bank'),('QUIZ 2017-18.pdf','gk')]:
        ps=pages(file); full='\n\f\n'.join(ps)
        pattern=r'(?m)^[ \t]*Q(\d+)\s*:\s*' if typ=='bank' else r'(?m)^[ \t]*(\d+)\)\s*'
        matches=list(re.finditer(pattern,full))
        seen=set()
        for i,m in enumerate(matches):
            n=int(m[1]); raw=full[m.end():matches[i+1].start() if i+1<len(matches) else len(full)]
            if typ=='bank':
                if 'SPECIAL HERITAGE ROUND' in raw: raw=raw.split('SPECIAL HERITAGE ROUND')[0]
                parts=re.split(r'(?im)^[ \t]*Ans\s*:\s*',raw,maxsplit=1)
                if len(parts)!=2:continue
                q,a=map(clean,parts)
            else:
                lines=raw.splitlines(); split=next((j for j,l in enumerate(lines) if j>0 and re.match(r'^ {7,}\S',l)),None)
                if split is None:continue
                q=clean(' '.join(lines[:split]));a=clean(' '.join(lines[split:]))
            if not q or not a or n in seen or len(a)>600:continue
            seen.add(n);items.append({'id':f'{typ}-{n}','category':'Question bank' if typ=='bank' else 'GK 2017–18','question':q,'answerText':a,'source':file,'page':full[:m.start()].count('\f')+1,'review':True})
        if typ=='bank':
            heritage=full.split('SPECIAL HERITAGE ROUND: MAHABHARATA')[-1]; blocks=heritage.split('Answers:',1)
            if len(blocks)==2:
                ans={int(n):clean(a) for n,a in re.findall(r'(?m)^\s*(\d+):\s*([^\n\f]+)',blocks[1])}
                h=list(re.finditer(pattern,blocks[0]))
                for i,m in enumerate(h):
                    n=int(m[1]);q=clean(blocks[0][m.end():h[i+1].start() if i+1<len(h) else len(blocks[0])]);
                    if n in ans and q:items.append({'id':f'heritage-{n}','category':'Heritage','question':q,'answerText':ans[n],'source':file,'page':full[:full.index('SPECIAL HERITAGE ROUND: MAHABHARATA')].count('\f')+1+blocks[0][:m.start()].count('\f'),'review':True})
    save('flashcards.json',items);print('Imported',len(items),'source flashcards')
if __name__=='__main__':parse()
