from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from pypdf import PdfReader
from PIL import Image, ImageChops
import re, json, hashlib, sys

ROOT=Path(__file__).resolve().parent
SOURCE=Path('/Users/abhigyankumar/Desktop/technical-paper/report-required-changes1.docx')
FINAL=ROOT.parent/'NIE_Research_Publication_Management_System_Corrected_Report.docx'
render=Path(sys.argv[1])
cache='--cache' in sys.argv
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
W='{'+ns['w']+'}'
def norm(t):return re.sub(r'\s+',' ',t).strip()
pdf=PdfReader(next(render.glob('*.pdf')))
page_text=[norm(p.extract_text()) for p in pdf.pages]
targets=json.loads((ROOT/'reference-targets.json').read_text())
locations={}
for target in targets:
    match=[i for i,t in enumerate(page_text) if i>=7 and norm(target['label']) in t]
    assert len(match)==1,(target,match)
    locations[target['anchor']]=match[0]-6

with ZipFile(FINAL) as z:
    info=z.infolist();parts={n:z.read(n) for n in z.namelist()}
root=E.fromstring(parts['word/document.xml'])
refs=[]
for p in root.xpath('.//w:p[w:r/w:instrText]',namespaces=ns):
    instr=''.join(p.xpath('./w:r/w:instrText/text()',namespaces=ns))
    m=re.search(r'PAGEREF\s+(\S+)',instr)
    if not m:continue
    anchor=m.group(1);expected=str(locations[anchor]);active=False;found=[]
    for run in p.findall('w:r',ns):
        f=run.find('w:fldChar',ns)
        if f is not None:
            kind=f.get(W+'fldCharType')
            if kind=='separate':active=True
            if kind=='end':active=False
        if active:
            for t in run.findall('w:t',ns):
                found.append(t)
    assert found,anchor
    if cache:
        found[0].text=expected
        for t in found[1:]:t.text=''
    else:
        assert ''.join(t.text or '' for t in found)==expected,(anchor,expected)
    refs.append({'anchor':anchor,'page':int(expected)})
assert len(refs)==len(targets)
if cache:
    parts['word/document.xml']=E.tostring(root,encoding='UTF-8',xml_declaration=True,standalone=True)
    with ZipFile(FINAL,'w') as z:
        for inf in info:z.writestr(inf,parts[inf.filename])

with ZipFile(SOURCE) as a,ZipFile(FINAL) as b:
    changed=[name for name in a.namelist() if a.read(name)!=b.read(name)]
    allowed={'word/document.xml','word/footer1.xml','word/footer2.xml','word/settings.xml','word/_rels/document.xml.rels'}
    assert set(changed)<=allowed,changed
    assert set(a.namelist())<=set(b.namelist())
    added=sorted(set(b.namelist())-set(a.namelist()))
    assert len(added)==4 and all(n.startswith('word/media/report-figure-') for n in added)
    source_root=E.fromstring(a.read('word/document.xml'))
    source_body=source_root.find('w:body',ns);final_body=root.find('w:body',ns)
    for i in range(134):
        if i in [111,112,113]:continue
        assert E.tostring(source_body[i])==E.tostring(final_body[i]),('preliminary element',i)
    source_secs=source_root.xpath('.//w:sectPr',namespaces=ns);final_secs=root.xpath('.//w:sectPr',namespaces=ns)
    assert len(source_secs)==len(final_secs)==9
    assert all(E.tostring(x)==E.tostring(y) for x,y in zip(source_secs,final_secs))

for i,t in enumerate(page_text[:7]):
    assert 'Dept. of ISE, NIE, Mysuru.' not in t
    # No preliminary PAGE fields remain in the referenced footers.
for name in ['word/footer1.xml','word/footer2.xml']:
    assert b'PAGE' not in parts[name]
for i,t in enumerate(page_text[7:]):
    assert re.search(r'Dept\. of ISE, NIE, Mysuru\.\s*\|\s*Page\s+'+str(i+1)+r'\b',t),(i+8,t[:100])
chapters=[]
for chapter in range(1,10):
    matches=[i for i,t in enumerate(page_text) if i>=7 and re.search(r'CHAPTER '+str(chapter)+r':',t)]
    assert len(matches)==1,(chapter,matches)
    i=matches[0]
    t=re.sub(r'Dept\. of ISE, NIE, Mysuru\.\s*\|\s*Page\s+\d+','',page_text[i]).strip()
    assert t.startswith('CHAPTER '+str(chapter)+':'),(chapter,t[:100])
    chapters.append({'chapter':chapter,'physical_page':i+1,'printed_page':i-6})
assert chapters[0]['printed_page']==1
alltext=' '.join(root.xpath('.//w:t/text()',namespaces=ns))
for bad in ['[Insert','Not inserted','(placeholder)','To be tested','planned implementation modules']:
    assert bad not in alltext,bad
assert alltext.count('Not executed')==12
assert 'TC11 – Protected Document Access' in alltext and 'TC12 – Filtered Report Export' in alltext

# Source and final preliminary-page geometry and unedited visible material agree.
visual_diffs={}
for i in [1,2,3,5]:
    src=Image.open(ROOT/'reference-render'/f'page-{i}.png').convert('RGB')
    fin=Image.open(render/f'page-{i}.png').convert('RGB')
    assert src.size==fin.size
    # Ignore only the footer zone where page numbers were intentionally removed.
    crop=(0,0,src.width,round(src.height*.91))
    difference=ImageChops.difference(src.crop(crop),fin.crop(crop))
    box=difference.getbbox();visual_diffs[str(i)]={'identical_above_footer':box is None,'difference_box':box}
    assert box is None,('preliminary visual drift',i,box)

report={'pages':len(pdf.pages),'front_matter_pages':7,'body_pages':len(pdf.pages)-7,
        'chapters':chapters,'page_references':len(refs),'changed_parts':changed,'added_parts':added,
        'initial_page_comparison':visual_diffs,'source_unchanged':hashlib.sha256(SOURCE.read_bytes()).hexdigest()=='07142de4ac927d361a6effec3bf05d9bb9dd2b6aecc6dfd0def7a5cb8b3ad28a',
        'test_execution':'not run; twelve cases explicitly unverified'}
(ROOT/('cached-pages.json' if cache else 'verification.json')).write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
