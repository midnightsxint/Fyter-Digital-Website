import runpy
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
import os

here=Path(__file__).resolve().parent
boundary=runpy.run_path(str(here/'fyter-operator'))
allow=boundary['authorize']
user='practice'
roles={user:['reviewer']}
request='fyter_practice_123'
def refuse(f,*args):
    try:
        f(*args)
    except PermissionError:
        return
    raise AssertionError('unexpected authorization')

allow(['review',request,'--private'],roles,1200,1200,user)
for args in [['export',request,'--approved'],['list','extra'],['review','../secret','--private'],
             ['init'],['erase',request,'--verified','PR-11111'],['review',request,'--approved']]:
    refuse(allow,args,roles,1200,1200,user)
refuse(allow,['list'],roles,1200,1500,user)
refuse(allow,['list'],{},1200,1200,user)
allow(['erase',request,'--verified','PR-11111'],{user:['privacy']},1200,1200,user)
with TemporaryDirectory() as d:
    path=Path(d)/'policy'
    path.write_text('test')
    path.chmod(0o666)
    refuse(boundary['trusted'],path)
    (Path(d)/'alias').symlink_to(path)
    refuse(boundary['trusted'],Path(d)/'alias')
assert run(['/usr/bin/python3','-I',here/'fyter-operator','list'],env={'FYTER_OPERATOR_ID':'trusted'}).returncode!=0
print('Operator allowlist, revocation, forged identity denial, distinct privacy role and unsafe policy checks passed')
assignment=['assign',request,'0','editor','1900000000000']
refuse(allow,assignment,roles,1200,1200,user)
refuse(allow,assignment,{user:['supervisor']},1200,1200,user)
allow(assignment,{user:['supervisor'],'editor':['reviewer']},1200,1200,user)
refuse(allow,['close',request,'--handled'],roles,1200,1200,user)
allow(['follow',request,'2','contacted','1900000000000'],roles,1200,1200,user)
# Even a user holding every duty role cannot run the administrator restore tools.
for command in ('recovery-delta','restore'):
    refuse(allow,[command,'/private/base.sqlite','--offline'],{user:list(boundary['ACTIONS'])},1200,1200,user)
