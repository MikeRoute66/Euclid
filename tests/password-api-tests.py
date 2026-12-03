"""Exercise password editing only on a tracked disposable QA account."""
from pathlib import Path
import base64,json,re,secrets,subprocess,sys,urllib.request,urllib.error
root=Path(__file__).resolve().parents[1]
config=(root/'online-config.js').read_text(encoding='utf-8')
base=re.search(r'"url": "([^"]+)"',config).group(1)
key=re.search(r'"publishableKey": "([^"]+)"',config).group(1)
version=re.search(r'courseVersion: "([^"]+)"',config).group(1)
file=root/'.browser-check-release/password-test-session.json'
def call(body=None,token=None,path='/functions/v1/euclid-online',method='POST'):
 headers={'apikey':key,'Content-Type':'application/json','Origin':'https://mikeroute66.github.io'}
 if token:headers['Authorization']='Bearer '+token
 req=urllib.request.Request(base+path,data=None if body is None else json.dumps(body).encode(),headers=headers,method=method)
 try:
  with urllib.request.urlopen(req,timeout=45) as r:return r.status,json.load(r)
 except urllib.error.HTTPError as e:return e.code,json.load(e)
def check(ok,text):
 print(('PASS ' if ok else 'FAIL ')+text,flush=True)
 if not ok:raise AssertionError(text)
if '--prepare' in sys.argv:
 if '--reuse' in sys.argv:
  previous=json.loads(file.read_text(encoding='utf-8'));username=previous['username'];password=previous['newPassword'];assert re.fullmatch(r'Qa_[a-f0-9]{10}',username)
 else:username='Qa_'+secrets.token_hex(5);password=secrets.token_urlsafe(24)
 status,data=call({'action':'login' if '--reuse' in sys.argv else 'register','username':username,'password':password})
 check(status==200 and 'session' in data,'Created a disposable password-editing account')
 session=data['session'];owner=session['user']['id'];token=session['access_token']
 ids=root/'.browser-check-release/ranked-test-users.json'
 recorded=json.loads(ids.read_text()) if ids.exists() else []
 ids.write_text(json.dumps(list(set(recorded+[owner]))),encoding='utf-8')
 fixture={'username':username,'password':password,'newPassword':secrets.token_urlsafe(24),'session':session}
 file.write_text(json.dumps(fixture),encoding='utf-8')
 status,attempt=call({'action':'start','proposition':'1.1','courseVersion':version},token)
 check(status==200,'Started a QA attempt to test leaderboard preservation')
 events=json.loads((root/'.browser-check-release/ranked-fixtures.json').read_text())['fixtures']['1.1']
 status,result=call({'action':'finish','attempt':attempt['id'],'events':events},token)
 while status==200 and result.get('pending'):status,result=call({'action':'finish','attempt':attempt['id']},token)
 check(status==200 and result.get('bestMs',0)>0,'Recorded a QA leaderboard time before the password change')
 fixture['bestMs']=result['bestMs']
 payload=token.split('.')[1];claims=json.loads(base64.urlsafe_b64decode(payload+'='*(-len(payload)%4)))
 session_id=claims['session_id']
 assert re.fullmatch(r'[0-9a-f-]{36}',session_id) and re.fullmatch(r'[0-9a-f-]{36}',owner)
 sql="update auth.sessions set created_at=now()-interval '2 days' where id='"+session_id+"'::uuid and user_id='"+owner+"'::uuid and exists(select 1 from auth.users where id='"+owner+"'::uuid and raw_user_meta_data->>'username'='"+username+"') returning id"
 result=subprocess.run([str(root/'.local-tools/supabase/supabase.exe'),'db','query','--remote',sql,'--yes'],capture_output=True,text=True,encoding='utf-8')
 check(result.returncode==0 and session_id in result.stdout,'Aged only the QA session to simulate a device signed in over 24 hours ago')
 file.write_text(json.dumps(fixture),encoding='utf-8')
 status,_=call({'password':fixture['newPassword']},path='/auth/v1/user',method='PUT')
 check(status in [401,403],'A signed-out request cannot change a password')
else:
 fixture=json.loads(file.read_text(encoding='utf-8'));username=fixture['username']
 status,_=call({'action':'login','username':username,'password':fixture['password']})
 check(status==401,'The previous password is rejected after editing it')
 status,data=call({'action':'login','username':username,'password':fixture['newPassword']})
 check(status==200 and data['session']['user']['id']==fixture['session']['user']['id'],'The new password signs into the same account on a new device')
 status,board=call({'action':'board','proposition':'1.1'})
 own=[r for r in board.get('rows',[]) if r['username']==username]
 check(status==200 and len(own)==1 and own[0]['elapsedMs']==fixture['bestMs'],'Changing a password preserves the username and leaderboard record')
print('ALL CHECKS PASSED',flush=True)
