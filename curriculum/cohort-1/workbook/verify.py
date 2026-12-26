import zipfile,json,glob,lxml.etree as E
from pathlib import Path
z=zipfile.ZipFile(Path('AIPE-Labs-Product-Launch-Workbook.xlsx') if not Path('/mnt/data/AIPE-Labs-Product-Launch-Workbook.xlsx').exists() else '/mnt/data/AIPE-Labs-Product-Launch-Workbook.xlsx')
assert z.testzip() is None
names=json.load(open('data.json'))['names']
read=lambda p:E.fromstring(z.read('xl/'+p+'.xml'))
assert [s.get('name') for s in read('workbook').findall('.//{*}sheet')]==names
styles=read('styles').find('{*}cellXfs')
for i,m in enumerate(json.load(open('meta.json'))):
 t=read('worksheets/sheet'+str(i+1));cs={a.get('r'):a for a in t.iterfind('.//{*}c')}
 for a in m['edit']:
  assert styles[int(cs[a].get('s'))].find('{*}protection').get('locked')=='0'
  assert cs[a].find('{*}v') is None
 for a in m['forms']:assert cs[a].find('{*}f').text==m['forms'][a][0]
 for a in t.iterfind('.//{*}hyperlink'):assert a.get('location').split("'")[1] in names
 if i>=5:
  assert all(cs['B'+str(j)].find('{*}v') is not None for j in range(5,5+len(json.load(open('data.json'))['data'][i-5][1])))
  assert cs['D24'].find('{*}v').text=='Open'
print('33 sheets verified')
