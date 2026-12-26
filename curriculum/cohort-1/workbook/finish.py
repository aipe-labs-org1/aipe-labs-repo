from lxml import etree as E
from zipfile import ZipFile,ZIP_DEFLATED
import json,copy,re
z=ZipFile('base.xlsx');m=json.load(open('meta.json'));n='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
def el(p,tag,**kw):return E.SubElement(p,n+tag,**kw)
def xml(p):return E.tostring(p,encoding='UTF-8',xml_declaration=True)
s=E.fromstring(z.read('xl/styles.xml'));xf=s.find(n+'cellXfs');styles={}
def style(c,editable,pct):
 k=(int(c.get('s','0')),editable,pct)
 if k not in styles:
  a=copy.deepcopy(xf[k[0]])
  if editable:a.set('applyProtection','1');el(a,'protection',locked='0')
  if pct:a.set('numFmtId','10');a.set('applyNumberFormat','1')
  styles[k]=str(len(xf));xf.append(a);xf.set('count',str(len(xf)))
 c.set('s',styles[k])
dx=s.find(n+'dxfs')
if dx is None:dx=el(s,'dxfs')
first=len(dx)
for color in ['FFCCF3E6','FFFFD7CF']:
 el(el(el(el(dx,'dxf'),'fill'),'patternFill'),'bgColor',rgb=color)
dx.set('count',str(len(dx)))
with ZipFile('AIPE-Labs-Product-Launch-Workbook.xlsx','w',ZIP_DEFLATED) as out:
 for name in z.namelist():
  if name=='xl/styles.xml':continue
  raw=z.read(name)
  if re.match(r'xl/worksheets/sheet\d+.xml',name):
   i=int(re.search(r'(\d+)\.xml',name)[1])-1;t=m[i];root=E.fromstring(raw);cs={c.get('r'):c for c in root.iter(n+'c')}
   for a in t['edit']:style(cs[a],True,False)
   for a,(f,v) in t['forms'].items():
    c=cs[a]
    for x in list(c):c.remove(x)
    c.set('t','str' if isinstance(v,str) else 'n');el(c,'f').text=f;el(c,'v').text=str(v)
   for a in (['A5','B5','C5'] if i==2 else ['B11','C11','D11'] if i==30 else []):style(cs[a],False,True)
   root.insert(root.index(root.find(n+'sheetData'))+1,E.Element(n+'sheetProtection',sheet='1',objects='1',scenarios='1'))
   cf=el(root,'conditionalFormatting',sqref='B8:B21 D8:D21' if i in (0,2) else 'A24 D24' if i>=5 else 'D5:D11')
   for j,val in enumerate(['Done','Blocked'] if i>=5 or i in (0,2) else ['Verified','Blocked']):
    el(el(cf,'cfRule',type='cellIs',operator='equal',dxfId=str(first+j),priority=str(j+1)),'formula').text='"'+val+'"'
   if t['lists']:
    dv=el(root,'dataValidations',count=str(len(t['lists'])))
    for a,v in t['lists'].items():el(el(dv,'dataValidation',type='list',allowBlank='1',showErrorMessage='1',sqref=a),'formula1').text='"'+v+'"'
   h=el(root,'hyperlinks')
   for a,v in t['links'].items():el(h,'hyperlink',ref=a,location="'"+v+"'!A1")
   el(root,'pageMargins',left='0.3',right='0.3',top='0.4',bottom='0.4',header='0.15',footer='0.15')
   el(root,'pageSetup',orientation='portrait',paperSize='9',scale='62')
   raw=xml(root)
  out.writestr(name,raw)
 out.writestr('xl/styles.xml',xml(s))
