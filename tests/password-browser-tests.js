addEventListener('load',async()=>{
 const results=[];let failures=0;
 const check=(ok,text)=>{results.push((ok?'PASS ':'FAIL ')+text);if(!ok)failures++};
 const wait=async test=>{for(let i=0;i<150;i++){if(test())return;await new Promise(r=>setTimeout(r,100))}throw Error('Timed out: '+$('#account-status').textContent)};
 const account=PASSWORD_TEST_ACCOUNT;
 try{
  await wait(()=>$('#account-menu').textContent.includes(account.username));
  if(sessionStorage.getItem('password-reload-check')){
   sessionStorage.removeItem('password-reload-check');$('#account-menu').click();
   check(!$('#account-signed-in').hidden&&$('#account-password-form').hidden,'Reload retains login and closes the password editor');
   check(![...Object.values(localStorage)].some(value=>value.includes(account.newPassword)),'The new password is not stored in app local storage');
  }else{
   const before=JSON.stringify({index,state,saved,settings});
   $('#account-menu').click();check(!$('#account-change-password').hidden&&!$('#account-signed-in').hidden,'Player exposes Change password on an already signed-in device');
   $('#account-change-password').click();
   check(!$('#account-password-form').hidden&&!$('#account-current-password'),'Changing the password requires no old-password field');
   check($('#account-password-username').value===account.username&&$('#account-new-password').autocomplete==='new-password','The password form supplies the username and new-password autocomplete hints');
   $('#account-new-password').value=account.newPassword;$('#account-new-password-confirm').value=account.newPassword+'x';$('#account-password-form').requestSubmit();
   check($('#account-status').textContent==='Passwords do not match.','Mismatched confirmation is rejected');
   $('#account-new-password').value=$('#account-new-password-confirm').value='short';
   $('#account-password-form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));check($('#account-status').textContent==='Use a password with 10\u2013128 characters.'&&$('#account-new-password').minLength===10,'Short passwords are rejected by the form');
   $('#account-password-cancel').click();check($('#account-password-form').hidden&&!$('#account-new-password').value&&!$('#account-new-password-confirm').value,'Cancel clears both password fields');
   $('#account-change-password').click();$('#account-new-password').value=account.newPassword;$('#account-new-password-confirm').value=account.newPassword;$('#account-password-form').requestSubmit();
   check($('#account-password-submit').disabled,'Repeated submissions are blocked while the update runs');
   await wait(()=>$('#account-status').textContent!=='Updating password...');
   check($('#account-status').textContent==='Password updated.','A session older than 24 hours updates its password without email or the old password');
   check(!$('#account-signed-in').hidden&&$('#account-player').textContent===account.username,'Password editing keeps the current account signed in');
   check($('#account-password-form').hidden&&!$('#account-new-password').value&&!$('#account-new-password-confirm').value,'Successful updates clear and close the password form');
   check(JSON.stringify({index,state,saved,settings})===before,'Password editing leaves lesson progress and practice settings unchanged');
   $('#account-signout').click();await wait(()=>!$('#account-signed-out').hidden);
   check($('#account-signed-in').hidden,'Signed-out players cannot access the password editor');
   $('#account-username').value=account.username;$('#account-password').value=account.password;$('#account-form').requestSubmit();
   await wait(()=>!$('#account-submit').disabled);
   check($('#account-signed-in').hidden&&$('#account-status').textContent==='Username or password is incorrect.','The old password no longer signs in');
   $('#account-password').value=account.newPassword;$('#account-form').requestSubmit();await wait(()=>!$('#account-signed-in').hidden);
   check($('#account-player').textContent===account.username,'The new password signs in through the normal Player form');
   $('#account-change-password').click();$('#account-new-password').value=account.newPassword;$('#account-close').click();$('#account-menu').click();
   check($('#account-password-form').hidden&&!$('#account-new-password').value,'Closing Player clears an unfinished password draft');
  }
  check(PROOF_ENTRY_ERRORS.length===0,'No uncaught password-editor errors');
 }catch(error){check(false,error.message+'\n'+error.stack)}
 const n=document.createElement('pre');n.id='qa-result';n.textContent=results.join('\n')+'\n'+(failures?'CHECKS FAILED':'ALL CHECKS PASSED');document.body.append(n);
});
