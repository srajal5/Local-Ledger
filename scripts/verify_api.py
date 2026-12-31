"""Functional API regression suite. Uses temporary records and removes them on exit.
Set TEST_BASE_URL, TEST_ADMIN_EMAIL, TEST_ADMIN_PASSWORD. Requires requests.
"""
import os, json, uuid, concurrent.futures, struct, zlib
import requests
B=os.environ.get('TEST_BASE_URL','http://localhost:5000').rstrip('/')+'/api'
checks=0; users=[]; stores=[]; admin=None

def req(method,path,data=None,token=None,status=200,params=None):
 global checks
 r=requests.request(method,B+path,json=data,headers={'Authorization':'Bearer '+token} if token else {},params=params,timeout=45)
 assert r.status_code==status, f'{method} {path}: expected {status}, received {r.status_code}: {r.text[:160]}'
 checks+=1
 return r.json()

def account(role,name,create_admin=False):
 d=dict(name=name,email='audit-'+uuid.uuid4().hex+'@example.test',password='Audit!Pass123',address='Baner Pune',role=role)
 r=req('POST','/users' if create_admin else '/auth/register',d,admin if create_admin else None,201)
 users.append(r['user']['id'])
 t=req('POST','/auth/login',d)['token']
 return {**d,'id':r['user']['id'],'token':t}

def png():
 def chunk(kind,data):return struct.pack('!I',len(data))+kind+data+struct.pack('!I',zlib.crc32(kind+data))
 return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',1,1,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b'\0\x20\x60\x40'))+chunk(b'IEND',b'')

try:
 req('GET','/health');req('GET','/health/db')
 admin=req('POST','/auth/login',dict(email=os.environ['TEST_ADMIN_EMAIL'],password=os.environ['TEST_ADMIN_PASSWORD'],role='ADMIN'))['token']
 baseline=req('GET','/admin/dashboard',token=admin)['stats']
 u=account('USER','A');v=account('USER','Srajal');o=account('STORE_OWNER','Functional Audit Store Owner');other=account('STORE_OWNER','Functional Other Store Owner');a=account('ADMIN','Audit Admin',True)
 for x in [u,v,o,other,a]:
  t=x['token'];assert req('GET','/auth/me',token=t)['user']['role']==x['role']
  req('POST','/auth/login',{**x,'role':'USER' if x['role']!='USER' else 'ADMIN'},status=403)
  req('POST','/auth/login',{**x,'password':'Wrong!Pass123'},status=401)
  req('GET','/users/'+str(x['id']),token=t)
  req('POST','/auth/change-password',dict(oldPassword='Wrong!Pass123',newPassword='Changed!Pass123'),t,401)
  req('POST','/auth/change-password',dict(oldPassword=x['password'],newPassword='weak'),t,400)
  req('POST','/auth/change-password',dict(oldPassword=x['password'],newPassword='Changed!Pass123'),t)
  req('POST','/auth/login',x,status=401)
  req('POST','/auth/login',{**x,'password':'Changed!Pass123'})
  req('POST','/auth/change-password',dict(oldPassword='Changed!Pass123',newPassword=x['password']),t)
 for token,role in [(None,None),(u['token'],'USER'),(o['token'],'STORE_OWNER'),(admin,'ADMIN')]:
  for endpoint,allowed in [('/admin/dashboard','ADMIN'),('/admin/users','ADMIN'),('/admin/stores','ADMIN'),('/admin/ratings','ADMIN'),('/users','ADMIN'),('/owner/dashboard','STORE_OWNER'),('/owner/ratings','STORE_OWNER')]:
   req('GET',endpoint,token=token,status=401 if not token else 200 if role==allowed else 403)
 for change in [dict(role='ADMIN'),dict(name=''),dict(name='X'*61),dict(address='X'*401),dict(email='bad'),dict(password='lowercase!'),dict(role='STORE_OWNER',name='short')]:
  req('POST','/auth/register',{**u,**change,'email':change.get('email',uuid.uuid4().hex+'@example.test')},status=400)
 req('POST','/auth/register',u,status=409)
 req('PUT','/users/'+str(u['id']),{'role':'ADMIN'},u['token'],403)
 req('PUT','/users/'+str(v['id']),{'address':'Changed'},u['token'],403)
 req('GET','/users/'+str(v['id']),token=u['token'],status=403)
 req('PUT','/users/'+str(u['id']),{'name':'Sam','address':'Hinjewadi Pune'},u['token'])
 assert req('GET','/auth/me',token=u['token'])['user']['name']=='Sam'
 for token in [o['token'],admin,o['token']]:
  s=req('POST','/stores',dict(name='Functional Audit Pune Store',email=uuid.uuid4().hex+'@example.test',address='Baner Pune',owner_id=other['id']),token,201)['store'];stores.append(s['id'])
 sid=stores[0];path='/stores/'+str(sid)
 assert req('GET','/owner/dashboard',token=o['token'])['store']['id']==sid
 assert len(req('GET','/owner/dashboard',token=o['token'])['stores'])==2
 assert req('GET','/owner/dashboard',token=o['token'],params={'store_id':stores[2]})['store']['id']==stores[2]
 req('GET','/owner/dashboard',token=o['token'],params={'store_id':stores[1]},status=404)
 req('POST','/stores',{'name':'Forbidden'},u['token'],403)
 req('PUT',path,{'address':'Hinjewadi Pune'},other['token'],403)
 req('PUT',path,{'address':'Hinjewadi Pune'},o['token'])
 req('DELETE',path,token=o['token'],status=403)
 rows=req('GET','/directory')['stores'];assert next(s for s in rows if s['id']==sid)['is_new']==1
 assert req('GET','/stores',token=u['token'],params={'search':'Hinjewadi Pune'})['stores']
 for score in [0,6,2.5,None,True]:req('POST','/ratings',{'store_id':sid,'rating':score},u['token'],400)
 for token in [admin,o['token']]:req('POST','/ratings',{'store_id':sid,'rating':4},token,403)
 rid=req('POST','/ratings',{'store_id':sid,'rating':5},u['token'],201)['rating']['id']
 req('POST','/ratings',{'store_id':sid,'rating':3},u['token'])
 req('POST','/ratings',{'store_id':sid,'rating':5},v['token'],201)
 s=req('GET',path,token=u['token'])['store'];assert int(s['total_ratings'])==2 and float(s['average_rating'])==4 and int(s['user_rating'])==3
 stats=req('GET','/owner/dashboard',token=o['token'])['stats'];assert stats['average_rating']==4 and stats['rating_distribution']['3']==1
 assert len(req('GET','/owner/ratings',token=o['token'],params={'rating':3})['ratings'])==1
 req('PUT','/ratings/'+str(rid),{'rating':2},v['token'],403)
 req('DELETE','/ratings/'+str(rid),token=v['token'],status=403)
 req('PUT','/ratings/'+str(rid),{'rating':4},u['token'])
 req('GET','/ratings/'+str(sid),token=u['token'])
 for endpoint,token,fields in [('/stores',u['token'],['name','email','address','average_rating']),('/admin/stores',admin,['name','email','address','average_rating']),('/admin/users',admin,['name','email','address','role','store_rating']),('/owner/ratings',o['token'],['user_name','user_email','rating']),('/admin/ratings',admin,['user_name','store_name','rating'])]:
  for field in fields:
   for order in ['ASC','DESC']:req('GET',endpoint,token=token,params={'sortBy':field,'sortOrder':order,'limit':2,'page':1})
 for field,value in [('name','Sam'),('email',u['email']),('address','Hinjewadi'),('role','USER')]:
  rows=req('GET','/admin/users',token=admin,params={field:value})['users'];assert any(x['id']==u['id'] for x in rows)
 for field,value in [('name','Functional'),('email',s['email']),('address','Hinjewadi')]:
  assert any(x['id']==sid for x in req('GET','/admin/stores',token=admin,params={field:value})['stores'])
 owner=req('GET','/admin/users',token=admin,params={'email':o['email']})['users'][0];assert float(owner['store_rating'])==4.5
 def upload(token,body=None,ctype='image/png'):
  return requests.post(B+path+'/photos',data=png() if body is None else body,headers={'Content-Type':ctype,**({'Authorization':'Bearer '+token} if token else {})},timeout=45)
 for token,status in [(None,401),(u['token'],403),(other['token'],403)]:assert upload(token).status_code==status;checks+=1
 for body,ctype,status in [(b'bad','image/png',400),(b'<svg/>','image/svg+xml',400),(b'x'*(3*1024*1024+1),'image/png',413)]:assert upload(o['token'],body,ctype).status_code==status;checks+=1
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:codes=list(ex.map(lambda _:upload(o['token']).status_code,range(6)))
 assert sorted(codes)==[201]*5+[409],codes;checks+=6
 photos=req('GET',path+'/photos')['photos'];assert len(photos)==5
 r=requests.get(B.removesuffix('/api')+photos[0]['url'],timeout=30);assert r.ok and r.headers['Content-Type'].startswith('image/webp') and r.content[:4]==b'RIFF';checks+=1
 assert req('GET',path,token=u['token'])['store']['cover_photo_id']==photos[0]['id']
 req('DELETE',path+'/photos/'+str(photos[0]['id']),token=other['token'],status=403)
 req('DELETE',path+'/photos/'+str(photos[0]['id']),token=o['token'])
 assert req('GET',path,token=u['token'])['store']['cover_photo_id']==photos[1]['id']
 req('DELETE','/ratings/'+str(rid),token=u['token'])
 assert req('GET',path,token=u['token'])['store']['user_rating'] is None
 print(f'Passed {checks} live functional checks.',flush=True)
finally:
 if admin:
  for sid in stores:req('DELETE','/stores/'+str(sid),token=admin)
  for uid in users:req('DELETE','/users/'+str(uid),token=admin)
  if users: req('GET','/auth/me',token=u['token'],status=401)
 print('Temporary stores, photos, ratings and users cleaned up.',flush=True)
